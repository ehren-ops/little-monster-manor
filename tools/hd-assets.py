# Copies finished HD art into art/hd with a fingerprint in each file name, and writes js/hd-assets.js.
# Rooms: tools/hd-src/rooms/<d|s><n>.jpg (already stitched to 5 px per world unit).
# Characters: tools/hd-src/chars/<key>.png plus <key>.json ({"n":..,"cw":..,"ch":..,"box":[x,y,w,h]}).
import hashlib, json, os, shutil, glob
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, 'tools', 'hd-src')
def fp(path): return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]
rooms, chars = {}, {}
for d in ('rooms', 'chars'):
    out = os.path.join(root, 'art', 'hd', d); os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(os.path.join(out, f))
for p in sorted(glob.glob(os.path.join(src, 'rooms', '*.jpg'))):
    k = os.path.splitext(os.path.basename(p))[0]; name = f'{k}.{fp(p)}.jpg'
    shutil.copy(p, os.path.join(root, 'art', 'hd', 'rooms', name)); rooms[k] = name
for p in sorted(glob.glob(os.path.join(src, 'chars', '*.png'))):
    k = os.path.splitext(os.path.basename(p))[0]; meta = json.load(open(p[:-4] + '.json'))
    name = f'{k}.{fp(p)}.png'; shutil.copy(p, os.path.join(root, 'art', 'hd', 'chars', name)); meta['file'] = name; chars[k] = meta
js = '// Written by tools/hd-assets.py. Lists the painted HD art that exists, so nothing missing is ever requested.\n'
js += 'export const HD_ROOMS = ' + json.dumps(rooms) + ';\n'
js += 'export const HD_CHARS = ' + json.dumps(chars) + ';\n'
open(os.path.join(root, 'js', 'hd-assets.js'), 'w').write(js)
print(len(rooms), 'rooms,', len(chars), 'characters')
