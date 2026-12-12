"""Create an editable film directory without modifying an existing one."""
import argparse, shutil, sys
from pathlib import Path

def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('destination', type=Path)
    dest = args.parse_args().destination.resolve()
    studio = Path(__file__).resolve().parents[1] / 'assets' / 'studio'
    if dest.exists() or studio in dest.parents:
        sys.exit('Choose a new directory outside the skill. No files were changed.')
    shutil.copytree(studio, dest, ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    print('Write the subject and pose(time) in', dest / 'scene.js')
    print('In that directory run python render.py --still 0 --out first.png')

if __name__ == '__main__':
    main()
