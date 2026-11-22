# v20: Poly Haven (CC0) dokularını ve gökyüzlerini yüksek çözünürlükte yeniden indirir (mevcutların üzerine yazar).
# Kullanım: python -I indir_hd.py  → ../src/main/assets/tex, sky
import json, os, urllib.request, io
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'main', 'assets')
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'gece-kacagi-varlik/1.0'})
    with urllib.request.urlopen(req, timeout=300) as r: return r.read()
def save_img(data, path, size, q=86):
    im = Image.open(io.BytesIO(data)).convert('RGB')
    if im.size != size: im = im.resize(size, Image.LANCZOS)
    im.save(path, 'JPEG', quality=q, optimize=True)
SKIES = {'gunduz': 'zwartkops_straight_afternoon', 'aksam': 'zwartkops_straight_sunset', 'gece': 'shanghai_bund',
         'kapali': 'urban_street_03', 'dag': 'versveldpas'}
TEX = {  # ad: (polyhaven id, haritalar, kaynak çözünürlük, hedef boyut)
    'asfalt': ('asphalt_02', ['diff', 'nor_gl', 'rough'], '2k', 2048),
    'kaldirim': ('square_concrete_pavers', ['diff', 'nor_gl'], '2k', 1024),
    'beton': ('concrete_wall_008', ['diff'], '2k', 1024),
    'tugla': ('brick_wall_02', ['diff'], '2k', 1024),
    'tugla2': ('red_brick_03', ['diff'], '2k', 1024),
    'siva': ('white_plaster_02', ['diff'], '2k', 1024),
    'siva2': ('yellow_plaster', ['diff'], '2k', 1024),
    'kaplama': ('exterior_wall_cladding', ['diff'], '2k', 1024),
    'cephe': ('concrete_tile_facade', ['diff'], '2k', 1024),
    'kaya': ('rock_wall_13', ['diff'], '2k', 1024),
    'toprak': ('gravel_ground_01', ['diff'], '2k', 1024),
    'cim': ('aerial_grass_rock', ['diff'], '2k', 1024),
}
for k, sid in SKIES.items():
    d = get(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/{sid}.jpg')
    save_img(d, f'{OUT}/sky/{k}.jpg', (4096, 2048), 88); print('gökyüzü', k)
for k, (tid, maps, res, sz) in TEX.items():
    files = json.loads(get(f'https://api.polyhaven.com/files/{tid}'))
    for m in maps:
        key = {'diff': 'Diffuse', 'nor_gl': 'nor_gl', 'rough': 'Rough'}[m]
        node = files.get(key) or files.get(m)
        save_img(get(node[res]['jpg']['url']), f'{OUT}/tex/{k}_{m}.jpg', (sz, sz)); print('doku', k, m, sz)
