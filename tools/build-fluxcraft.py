#!/usr/bin/env python3
"""Turn a single-file build of the Eaglercraft client into fluxcraft/.

    python3 tools/build-fluxcraft.py "path/to/the client.html"

Two things change:
  - the built-in asset pack moves to its own file, because Cloudflare refuses files
    over 25 MB (and the whole deploy with them) and jsDelivr refuses files over 20 MB
  - the name people see becomes Fluxcraft; storage keys keep their old lowercase names,
    so settings saved by an earlier build still load
"""
import base64
import pathlib
import re
import sys

LIMIT = 20_000_000
OUT = pathlib.Path(__file__).resolve().parent.parent / 'fluxcraft'

html = pathlib.Path(sys.argv[1]).read_bytes().decode('utf-8')

packs = re.findall(r'assetsURI = "data:application/octet-stream;base64,([^"]+)"', html)
if len(packs) != 1:
    sys.exit('Expected one built-in asset pack, found %d.' % len(packs))
pack = base64.b64decode(packs[0], validate=True)
if not pack.startswith(b'EAGPKG$$'):
    sys.exit('The built-in asset pack is not an EPK file.')
html = html.replace('data:application/octet-stream;base64,' + packs[0], 'assets.epk')

for old, new in [('"FLUXUS","XP"', '"FLUX","CRAFT"'),
                 ('FLUXUS<span>XP</span>', 'FLUX<span>CRAFT</span>'),
                 ('content="fluxus, eaglercraft', 'content="fluxcraft, eaglercraft'),
                 # a player name holds 16 letters and a number goes after this one
                 ('"FluxusXP_User"', '"FluxcraftUser"'),
                 ('FluxusXP', 'Fluxcraft')]:
    if old not in html:
        sys.exit('Could not find %s, so the name would be wrong somewhere.' % old)
    html = html.replace(old, new)

OUT.mkdir(exist_ok=True)
for name, data in (('index.html', html.encode('utf-8')), ('assets.epk', pack)):
    if len(data) > LIMIT:
        sys.exit('%s is %d bytes, too big for jsDelivr.' % (name, len(data)))
    (OUT / name).write_bytes(data)
    print(name, len(data))
