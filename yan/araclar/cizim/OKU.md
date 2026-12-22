# Efsane Yolu çizim atölyesi (v31)
Oyundaki bütün resimler buradaki kodla çizilir, dışarıdan resim/model alınmaz.
- `kukla.js` ortak çizim yardımcıları · `kahraman.js` sınıflar · `dusman.js` canavarlar · `boss.js` bosslar · `koy.js` köy ve köylüler · `esya.js` eşya, simge, yoldaş · `doga.js` ağaç, taş, çiçek.
- `NODE_PATH` Playwright'ın `node_modules` klasörünü göstermeli.
- Bak: `bash a.sh onizle cikti.png h_war,e_bat .4` (taşan kareleri de yazar)
- Üret: `bash a.sh uret e_` (ön ek yoksa hepsi) → `assets/spr`, `assets/dekor`, `meta.json`
- Hücre boyu değişirse `meta.json`'daki ölçüyü `index.html`'deki `META` tablosuna da geçir.
