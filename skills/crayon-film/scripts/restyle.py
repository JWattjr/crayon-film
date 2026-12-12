"""Make a crayon study of an existing SDR clip, preserving its action and first audio track."""
import argparse
from fractions import Fraction
from pathlib import Path
import shutil
import subprocess

import cv2 as cv
import numpy as np

class Paper:
    """The paper stays fixed. Broad strokes follow short-term backward motion."""
    def __init__(self,w,h,strength):
        self.dims=w,h
        self.strength=strength
        self.small=max(8,w//4),max(8,h//4)
        self.xy=np.stack(np.meshgrid(*[np.arange(i,dtype='f') for i in self.small]),-1)
        self.previous=None
        r=np.random.default_rng(852)
        self.unit=max(.66,min(w,h)/720)
        def noise():
            return r.standard_normal((h,w),dtype=np.float32)
        def marks(angle,length,width):
            k=round(length*self.unit)
            y,x=np.mgrid[-k:k+1,-k:k+1]
            along=np.cos(angle)*x+np.sin(angle)*y
            across=np.cos(angle)*y-np.sin(angle)*x
            kernel=np.exp(-2*(along/k)**2-.5*(across/(width*self.unit))**2)
            return cv.filter2D(noise(),-1,(kernel/np.linalg.norm(kernel)).astype('f'))
        self.tooth=noise()*4.7+marks(.05,2,.65)*3+marks(.07,14,3)*1.67
        self.wax=marks(-1.09,14,.52)*.6+marks(-.63,8,.53)*.36+marks(-1.17,29,2.1)*.53
        self.warp=np.stack([marks(0,8,3),marks(.3,10,3)],-1)*(.38*self.unit)
        self.coords=np.stack(np.meshgrid(np.arange(w,dtype='f'),np.arange(h,dtype='f')),-1)
        self.offset=np.zeros_like(self.xy)

    def paint(self,frame):
        grey=cv.cvtColor(frame,cv.COLOR_BGR2GRAY)
        small=cv.resize(grey,self.small,interpolation=cv.INTER_AREA)
        if self.previous is not None and cv.absdiff(small,self.previous).mean()<33:
            flow=cv.calcOpticalFlowFarneback(small,self.previous,None,.5,3,17,3,5,1.15,0)
            old=cv.remap(self.offset,self.xy+flow,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
            self.offset=.965*old+flow
        else:
            self.offset.fill(0)
        self.previous=small
        offset=cv.resize(self.offset,self.dims)*(np.array(self.dims,'f')/np.array(self.small,'f'))
        strokes=cv.remap(self.wax,self.coords+offset,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT)
        ink=cv.bilateralFilter(frame,7,42,3)
        ink=cv.remap(ink,self.coords+self.warp,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT)
        light=cv.cvtColor(ink,cv.COLOR_BGR2GRAY).astype('f')
        sm=cv.GaussianBlur(light,(0,0),.66*self.unit)
        dx=cv.Sobel(sm,-1,1,0)
        dy=cv.Sobel(sm,-1,0,1)
        # Equivalent brightness can hide boundaries between opposing hues.
        chroma=cv.cvtColor(ink,cv.COLOR_BGR2YCrCb)[:,:,1:]
        chroma=cv.GaussianBlur(chroma,(0,0),.71*self.unit)
        a=cv.Sobel(chroma,cv.CV_32F,1,0)
        b=cv.Sobel(chroma,cv.CV_32F,0,1)
        signal=cv.magnitude(dx,dy)+.47*np.sqrt(np.sum(a*a+b*b,axis=2))
        edge=np.clip((signal-37)*self.unit/161,0,1)
        edge=cv.GaussianBlur(edge,(0,0),.50*self.unit)
        dark=np.clip((cv.GaussianBlur(light,(0,0),4*self.unit)-light)/52,0,1)
        tooth=self.tooth
        pigment=ink.astype('f')*1.16-light[:,:,None]*.16
        pigment=(pigment-126)*1.045+126
        pigment+=np.array([3,-6,6],'f')*dark[:,:,None]
        pigment-=dark[:,:,None]*13
        stock=np.array([213,232,246],'f')
        gap=np.clip(.117+strokes*.084+tooth*.005,.015,.46)
        page=pigment+(stock-pigment)*gap[:,:,None]
        line=np.minimum(page,np.array([51,42,68],'f'))
        page+=(line-page)*(.875*edge[:,:,None])
        page+=(tooth+strokes*4.7)[:,:,None]
        return cv.addWeighted(frame,1-self.strength,np.clip(page,0,255).astype('uint8'),self.strength,0)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--seconds',type=float,help='limit test to the first N seconds')
    p.add_argument('--width',type=int,help='output width, keeping aspect ratio')
    p.add_argument('--fps',type=str,help='constant output rate, e.g. 30000/1001')
    p.add_argument('--strength',type=float,default=1.)
    a=p.parse_args()
    if a.out.exists() or a.out.suffix.lower()!='.mp4':p.error('Choose a new MP4')
    if not a.source.is_file():p.error('Source file missing')
    if not 0<=a.strength<=1:p.error('Use strength between zero and one')
    if a.seconds is not None and a.seconds<=0:p.error('Specify positive seconds')
    src=str(a.source.resolve())
    probe=cv.VideoCapture(src)
    iw,ih=probe.get(cv.CAP_PROP_FRAME_WIDTH),probe.get(cv.CAP_PROP_FRAME_HEIGHT)
    rate=probe.get(cv.CAP_PROP_FPS)
    probe.release()
    if min(iw,ih)<2:p.error('OpenCV cannot read this source. Transcode to SDR MP4 first.')
    fps=Fraction(a.fps or rate).limit_denominator(1001)
    if not 0<fps<=240:p.error('Supply the source rate with --fps')
    w=int(iw) if a.width is None else a.width
    h=2*round(w*ih/iw/2)
    if min(w,h)<8 or w%2:p.error('Use an even width and at least 8 pixels per side')
    ff=shutil.which('ffmpeg')
    if not ff:
        from imageio_ffmpeg import get_ffmpeg_exe
        ff=get_ffmpeg_exe()
    base=[ff,'-nostdin','-v','error','-xerror','-n']
    limit=['-t',str(a.seconds)] if a.seconds else []
    read=[*base,'-i',src,*limit,'-map','0:v:0','-vf',f'fps={fps},scale={w}:{h}:flags=lanczos','-pix_fmt','bgr24','-f','rawvideo','pipe:1']
    write=[*base,'-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(fps),'-i','pipe:0','-i',src,
           '-map','0:v:0','-map','1:a:0?','-af','aresample=async=1:first_pts=0,apad','-shortest','-c:a','aac','-b:a','224k',
           '-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','15',
           '-movflags','+faststart',str(a.out.resolve())]
    a.out.parent.mkdir(parents=True,exist_ok=True)
    paper=Paper(w,h,a.strength)
    count=0
    with subprocess.Popen(read,stdout=subprocess.PIPE) as dec, subprocess.Popen(write,stdin=subprocess.PIPE) as enc:
        try:
            while True:
                buf=dec.stdout.read(w*h*3)
                if not buf:break
                frame=np.frombuffer(buf,'uint8').reshape(h,w,3)
                enc.stdin.write(paper.paint(frame).tobytes())
                count+=1
            enc.stdin.close()
            if dec.wait() or enc.wait() or not count:raise RuntimeError('Transcode failed')
        finally:
            for proc in (dec,enc):
                if proc.poll() is None:proc.kill()
    print(f'{count} frames at {fps} fps, {w}x{h}')

if __name__=='__main__':
    main()
