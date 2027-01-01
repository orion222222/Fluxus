#!/usr/bin/env python3
"""Rebuild walls/ (the Wallpaper Engine's Collection) from github.com/dharmx/walls.

    python3 tools/build-walls.py [commit]

Writes walls/index.json and one small thumbnail per wallpaper in walls/t/.
The full pictures are not copied: the app loads them from jsDelivr at the same
commit, so the list, the thumbnails and the files always agree. Thumbnails that
already exist are kept, so a second run only fetches what is new.
Needs Pillow, and ffmpeg for the videos.
"""
import io, json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

REPO = 'dharmx/walls'
COMMIT = sys.argv[1] if len(sys.argv) > 1 else 'e8d8a42e4fbecb2cf9619995edbc7ce19610bbd8'
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'walls')
SIZE = (288, 162)
RAW = f'https://raw.githubusercontent.com/{REPO}/{COMMIT}/'
SAFE = re.compile(r'^(?!.*\.\.)[a-z0-9.-]+/[^/\\]+\.(png|jpe?g|webp|gif|mp4)$', re.I)


def get(path):
    for n in range(4):
        try:
            with urllib.request.urlopen(RAW + urllib.parse.quote(path), timeout=120) as r:
                return r.read()
        except Exception:
            if n == 3:
                raise


def thumb(f):
    """Returns None when done, or the reason it failed."""
    out = os.path.join(OUT, 't', f['path'] + '.webp')
    if os.path.exists(out):
        return None
    try:
        data = get(f['path'])
        if f['path'].lower().endswith('.mp4'):
            with tempfile.NamedTemporaryFile(suffix='.mp4') as t:
                t.write(data)
                t.flush()
                # half a second in, or the first frame of a very short clip
                for at in ('0.5', '0'):
                    data = subprocess.run(['ffmpeg', '-v', 'error', '-ss', at, '-i', t.name, '-frames:v', '1',
                                           '-f', 'image2pipe', '-c:v', 'png', '-'], check=True, capture_output=True).stdout
                    if data:
                        break
        im = Image.open(io.BytesIO(data))
        im.draft('RGB', (SIZE[0] * 2, SIZE[1] * 2))
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (0, 0, 0, 255))
        im = Image.alpha_composite(bg, im).convert('RGB')
        # fill the 16:9 tile, the way the desktop itself is painted
        k = max(SIZE[0] / im.width, SIZE[1] / im.height)
        im = im.resize((max(SIZE[0], round(im.width * k)), max(SIZE[1], round(im.height * k))), Image.LANCZOS)
        x, y = (im.width - SIZE[0]) // 2, (im.height - SIZE[1]) // 2
        os.makedirs(os.path.dirname(out), exist_ok=True)
        im.crop((x, y, x + SIZE[0], y + SIZE[1])).save(out, 'WEBP', quality=55, method=6)
    except Exception as e:
        return f"{f['path']}: {e}"


def main():
    man = json.loads(get('docs/manifest.json'))
    files = [f for f in man['files'] if SAFE.match(f['path'])]
    print(len(files), 'of', len(man['files']), 'files,', round(sum(f['bytes'] for f in files) / 1e9, 2), 'GB')
    Image.MAX_IMAGE_PIXELS = 400_000_000
    with ThreadPoolExecutor(8) as ex:
        bad = [r for r in ex.map(thumb, files) if r]
    print(*bad, sep='\n')
    files = [f for f in files if os.path.exists(os.path.join(OUT, 't', f['path'] + '.webp'))]
    used = {f['category'] for f in files}
    index = {
        'repo': REPO, 'commit': COMMIT,
        'cats': [[c['slug'], c['label']] for c in man['categories'] if c['slug'] in used],
        'files': [[f['path'], f.get('width') or 0, f.get('height') or 0, f['bytes']] for f in files],
    }
    with open(os.path.join(OUT, 'index.json'), 'w') as o:
        json.dump(index, o, ensure_ascii=False, separators=(',', ':'))
    print('wrote', len(files))


main()
