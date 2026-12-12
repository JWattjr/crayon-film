"""Seek scene.js by absolute time, output a PNG or encode a square, wide or vertical MP4."""
import argparse, base64, shutil, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes

ROOT = Path(__file__).resolve().parent

class Files(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        f = (ROOT / unquote(urlsplit(self.path).path).lstrip('/')).resolve()
        if ROOT not in f.parents or not f.is_file():
            return self.send_error(404)
        key=f.relative_to(ROOT).parts[0]
        if key not in ('index.html','scene.js','src','vendor','media'):
            return self.send_error(403)
        mime={'.js':'text/javascript','.mjs':'text/javascript','.vert':'text/plain','.frag':'text/plain'}
        self.send_response(200)
        self.send_header('Content-Type',mime.get(f.suffix) or mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(f.stat().st_size))
        self.end_headers()
        with f.open('rb') as src: shutil.copyfileobj(src,self.wfile)

def encoder():
    if shutil.which('ffmpeg'):return 'ffmpeg'
    from imageio_ffmpeg import get_ffmpeg_exe
    return get_ffmpeg_exe()

def encode(a,w,h,count):
    cmd=[encoder(),'-loglevel','error','-nostdin','-n','-f','image2pipe','-framerate',str(a.fps),'-c:v','mjpeg','-i','pipe:0']
    if a.audio:cmd+=['-ss',str(a.start),'-i',str(a.audio),'-map','0:v:0','-map','1:a:0','-af','apad','-c:a','aac','-ar','48000','-b:a','256k']
    else:cmd+=['-an']
    vf=f'scale={w}:{h}:flags=lanczos:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709'
    cmd+=['-t',str(count/a.fps),'-vf',vf,'-c:v','libx264','-preset','fast','-crf',str(a.crf),'-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',str(a.out)]
    return subprocess.Popen(cmd,stdin=subprocess.PIPE)

def render(browser,url,a,w,h,count):
    page=browser.new_page(viewport={'width':w,'height':h})
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto(url)
    page.wait_for_function('window.ready || window.problem',timeout=60000)
    reason=page.evaluate('window.problem')
    if reason or errors:raise RuntimeError(reason or errors[0])
    print('Renderer',page.evaluate('window.ready'),flush=True)
    pipe=None
    try:
        if a.still is None:pipe=encode(a,w,h,count)
        begin=time.monotonic()
        for i in range(count):
            t=a.still if a.still is not None else a.start+i/a.fps
            b=page.evaluate("""([t,w,h,png,exposure,samples])=>{
               const canvas=document.querySelector('#print');
               let target=canvas;
               if(samples===1)window.draw(t);
               else {
                 target=window.shutter??=document.createElement('canvas');
                 target.width=canvas.width;target.height=canvas.height;
                 const c=target.getContext('2d',{alpha:false});
                 for(let j=0;j<samples;j++){
                   window.draw(Math.max(0,t+((j+.5)/samples-.5)*exposure));
                   c.globalAlpha=1/(j+1);c.drawImage(canvas,0,0)
                 }
               }
               if(png && target.width!==w){
                 const mini=document.createElement('canvas');mini.width=w;mini.height=h;
                 const c=mini.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(target,0,0,w,h);
                 target=mini;
               }
               return target.toDataURL(png?'image/png':'image/jpeg',.989).split(',')[1]
            }""",[t,w,h,a.still is not None,a.exposure/a.fps,a.samples])
            if errors:raise RuntimeError(errors[0])
            frame=base64.b64decode(b)
            if pipe: pipe.stdin.write(frame)
            else:
                with a.out.open('xb') as f:f.write(frame)
            if i==0 or i==count-1 or (i+1)%round(a.fps*2)==0:
                print(f'{i+1}/{count} frames, {time.monotonic()-begin:.2f}s elapsed',flush=True)
        if pipe:
            pipe.stdin.close()
            if pipe.wait():raise RuntimeError('FFmpeg failed')
    finally:
        if pipe and pipe.poll() is None:pipe.kill();pipe.wait()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--size',default='1280x720')
    p.add_argument('--scale',type=int,choices=(1,2,3),default=1)
    p.add_argument('--fps',type=float,default=60)
    p.add_argument('--start',type=float,default=0.)
    p.add_argument('--still',type=float,help='absolute seconds for a single PNG')
    p.add_argument('--seconds',type=float,help='duration of MP4')
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--audio',type=Path,help='full-length soundtrack from timeline zero')
    p.add_argument('--crf',type=int,default=15)
    p.add_argument('--samples',type=int,choices=(1,2,3,4,6,8),default=1)
    p.add_argument('--exposure',type=float,default=.30,help='fraction of a frame')
    p.add_argument('--channel',help='playwright browser channel, e.g. chrome or msedge')
    a=p.parse_args()
    try:w,h=map(int,a.size.lower().split('x'))
    except ValueError:p.error('Use --size WIDTHxHEIGHT')
    if min(w,h)<2 or w%2 or h%2 or a.fps<1 or a.start<0:p.error('Use positive even dimensions, fps >= 1 and start >= 0')
    if a.out.exists():p.error('Output exists. Choose a new file.')
    if a.still is None and (not a.seconds or round(a.seconds*a.fps)<1 or a.out.suffix.lower()!='.mp4'):p.error('Supply --seconds and an MP4 output')
    if a.still is not None and (a.still<0 or a.out.suffix.lower()!='.png'):p.error('Supply a nonnegative still time and a PNG output')
    if a.audio and not a.audio.is_file():p.error('Audio file missing')
    count=1 if a.still is not None else round(a.seconds*a.fps)
    a.out.parent.mkdir(parents=True,exist_ok=True)
    from playwright.sync_api import sync_playwright, Error
    with ThreadingHTTPServer(('127.0.0.1',0),Files) as server,sync_playwright() as pw:
        url=f'http://127.0.0.1:{server.server_port}/index.html?w={w*a.scale}&h={h*a.scale}'
        threading.Thread(target=server.serve_forever,daemon=True).start()
        flags=['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']
        if sys.platform=='win32':flags.append('--use-angle=d3d11')
        channels=[a.channel] if a.channel else ['chrome',None]
        try:
            for channel in channels:
                try:
                    browser=pw.chromium.launch(channel=channel,args=flags,headless=True)
                    break
                except Error:
                    if channel==channels[-1]:raise
            try:render(browser,url,a,w,h,count)
            finally:browser.close()
        finally:server.shutdown()
if __name__=='__main__':main()
