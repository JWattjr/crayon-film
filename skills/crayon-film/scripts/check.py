"""Decode a complete movie, measure sound and optionally sample a proof sheet."""
import argparse
from pathlib import Path
import re
import shutil
import subprocess
import sys

def ffmpeg():
    if shutil.which('ffmpeg'):
        return 'ffmpeg'
    from imageio_ffmpeg import get_ffmpeg_exe
    return get_ffmpeg_exe()

def call(args):
    r = subprocess.run([ffmpeg(), '-nostdin', '-hide_banner', '-nostats', '-xerror',
                        '-n', *args], capture_output=True, text=True, errors='replace')
    if r.returncode:
        sys.exit(r.stderr[-2400:])
    return r.stdout, r.stderr

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('video', type=Path)
    p.add_argument('--seconds', type=float, help='expected running time')
    p.add_argument('--fps', type=float, help='expected constant frame rate')
    p.add_argument('--require-audio', action='store_true')
    p.add_argument('--sheet', type=Path, help='new PNG or JPEG contact sheet')
    a = p.parse_args()
    if not a.video.is_file(): p.error('Missing movie')
    if a.fps is not None and a.fps <= 0: p.error('Expected fps must be positive')
    if a.sheet and (a.sheet.exists() or a.sheet.suffix.lower() not in ('.jpg','.jpeg','.png')):
        p.error('Choose a new .png or .jpg path')
    args = ['-i', str(a.video.resolve())]
    progress, log = call([*args, '-map','0:v:0', '-map','0:a:0?', '-fps_mode','passthrough',
                          '-af','ebur128=peak=true:framelog=verbose',
                          '-progress','pipe:1','-f','null','-'])
    status = dict(row.split('=',1) for row in progress.splitlines() if '=' in row)
    frames = int(status.get('frame',0))
    if status.get('progress') != 'end' or frames <= 0:
        sys.exit('No decodable video frames')
    duration = int(status['out_time_us'])/1e6
    header = log.split('Stream mapping:')[0]
    info = next((s.strip() for s in header.splitlines() if 'Video:' in s),'')
    rate = re.search(r'([\d.]+) fps',info)
    fps = float(rate[1]) if rate else None
    has_audio = 'Audio:' in header
    print(info)
    print(f'Decoded {frames} frames to {duration:.4f} seconds')
    issues=[]
    if a.fps and (fps is None or abs(fps-a.fps) > .011):
        issues.append(f'Expected {a.fps} fps')
    if a.seconds is not None:
        if abs(duration-a.seconds) > max(1/(a.fps or fps or 24),.04)+.005:
            issues.append(f'Expected {a.seconds} seconds')
        if a.fps and frames != round(a.seconds*a.fps):
            issues.append(f'Expected {round(a.seconds*a.fps)} frames')
    if has_audio:
        summary = log.split('Summary:')[-1]
        for line in summary.splitlines():
            if line.strip().startswith(('I:', 'Peak:')):
                print(line.strip())
        peak = re.search(r'Peak:\s+(\S+)', summary)
        if not peak:
            print('Could not measure true peak. Check the soundtrack manually.')
        elif float(peak[1]) >= 0:
            issues.append('True peak at or above full scale')
        elif a.require_audio and float(peak[1]) < -80:
            issues.append('Audio appears silent')
    elif a.require_audio:
        issues.append('Missing soundtrack')
    else:
        print('No audio stream')
    if a.sheet:
        a.sheet.parent.mkdir(parents=True,exist_ok=True)
        n = min(frames,12)
        indices = sorted(set(round(i*(frames-1)/max(1,n-1)) for i in range(n)))
        expression = '+'.join(f'eq(n,{j})' for j in indices)
        cols = min(3,n)
        vf = (f"select='{expression}',scale=384:252:force_original_aspect_ratio=decrease,"
              f"pad=384:252:(ow-iw)/2:(oh-ih)/2:color=0x211b21,setsar=1,tile={cols}x{(n+cols-1)//cols}:nb_frames={n}")
        call([*args,'-map','0:v:0','-an','-vf',vf,'-frames:v','1','-q:v','2','-update','1',str(a.sheet.resolve())])
        print('Proof sheet',a.sheet, 'frames', *indices)
    if issues:
        sys.exit('\n'.join(issues))

if __name__ == '__main__':
    main()
