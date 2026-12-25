"""Start a film from the base worksheet, never from a blank canvas.
usage: python new_film.py <folder> [--blueprint flow|scene|teaser|ui-demo] [--modules <existing node_modules dir>]

Pick the blueprint from templates/blueprints/README.md. Default: flow. flow and scene are both in the starter.

Copies templates/starter + video-taste's taste-kit.tsx + flow-kit.tsx + templates/worksheet.md into <folder>.
node_modules: links to --modules if given, else tells you to run `npm i`.
"""
import os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(HERE)
KIT = os.path.join(os.path.dirname(SKILL), 'video-taste', 'kit', 'taste-kit.tsx')

def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    dst = os.path.abspath(args[0])
    mods = args[args.index('--modules') + 1] if '--modules' in args else None
    bp = args[args.index('--blueprint') + 1] if '--blueprint' in args else 'flow'
    over = os.path.join(SKILL, 'templates', 'blueprints', bp)
    if bp not in ('flow', 'scene') and not os.path.isdir(over):
        sys.exit(f'no blueprint "{bp}": see templates/blueprints/README.md')
    if os.path.exists(dst) and os.listdir(dst):
        sys.exit(f'refusing: {dst} is not empty')
    shutil.copytree(os.path.join(SKILL, 'templates', 'starter'), dst, dirs_exist_ok=True)
    shutil.copy(KIT, os.path.join(dst, 'src', 'taste-kit.tsx'))
    for k in ('flow-kit.tsx', 'composer.tsx'):
        shutil.copy(os.path.join(os.path.dirname(KIT), k), os.path.join(dst, 'src', k))
    shutil.copy(os.path.join(SKILL, 'templates', 'worksheet.md'), os.path.join(dst, 'WORKSHEET.md'))
    shutil.copy(os.path.join(SKILL, 'templates', 'board.json'), os.path.join(dst, 'board.json'))
    if os.path.isdir(over):  # last, so a blueprint's own kit and board win
        shutil.copytree(over, dst, dirs_exist_ok=True)
    for d in ('public/music', 'public/sfx', 'public/img', 'out'):
        os.makedirs(os.path.join(dst, d), exist_ok=True)
    if mods:
        if os.name == 'nt':  # junction, not symlink: works without admin
            subprocess.run(['cmd', '/c', 'mklink', '/J', os.path.normpath(os.path.join(dst, 'node_modules')), os.path.normpath(mods)], check=True, capture_output=True)
        else:
            os.symlink(os.path.abspath(mods), os.path.join(dst, 'node_modules'))
        print('node_modules ->', mods)
        print('WARNING: shared install owned by another project. NEVER run npm i/install here; to add a package, delete the node_modules junction first and run npm i.')
    else:
        print('packages: run `npm i` in', dst)
    print('ready:', dst)
    comp = 'SceneFilm' if bp == 'scene' else 'Film'
    print('blueprint:', bp)
    print('next: fill WORKSHEET.md and board.json, get the board approved, then',
          '`node record.mjs page/index.html out/silent.mp4 --loop`' if bp == 'ui-demo' else f'`npx remotion still src/index.ts {comp} out/s.png --frame=0`')

if __name__ == '__main__':
    main()
