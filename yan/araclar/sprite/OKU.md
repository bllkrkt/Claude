# Sprite üretimi (v27)
Quaternius CC0 FBX modellerini (OpenGameArt'tan indir, bu klasörün yanına `dl/` olarak koy) Three.js ile yandan kare kare çeker.
1. `npm i three@0.160.0` (bu klasörde), `python3 -m http.server 8765`
2. `node render.mjs heroes.json out` (kahramanlar), `en.json` (düşmanlar), `bo.json` (bosslar). Tek model: 4. argüman `Wolf,Eagle`.
3. PNG → webp (`quality=88`), adlar `h_`/`e_`/`b_` + model adı, `yan/src/main/assets/spr/`. Meta (`out/meta.json`: hücre, ayak noktası, anim satırı/kare/fps + `h`=hpx) oyundaki `SPM` sabitine gömülür.
Ayarlar: `yaw` .6 (3/4 önden, sağa bakar), `rot` modelin yönü (kurt -1.5708), `hpx` model yüksekliği (px), `cbr` dokusuz modelde renk çarpanı, `col` malzemeye elle renk.

## v28 ekleri
- `render2.html`/`render2.mjs`: glTF (Fantasy Props MegaKit), statik/dönen kare (`spin`, `roll`), kodla kurulan model (`proc`: `gear`, `sign`). Ayarlar `obj.json` (o_ eşyalar), `nat.json` (n_ arka plan ağaçları, Ultimate Nature Pack), `npc.json` (h_cleric, h_monk).
- glTF dokuları `Exports/glTF/` yanına bağlanmalı (props/Textures/*.png).

## v29
- `render2.html` artık `parts` (birden çok glTF parçasını konum/dönüş/renk ile birleştirir), `ppm` (sabit piksel/metre), `look` (sabit bakış noktası), `texAll` (FBX'te tüm malzemelere tek doku) destekler; `proc2.js` kodla kurulan modelleri ekler.
- Köy: `koy/gen.py` (5 bina × 3 kademe + inşaat; çatı dokusunun gri kopyası `Roof_RoundTiles_*_g.gltf` üretilip boyanır), `koy/castle.py` (kale). Paket: Medieval Village MegaKit (`dl/vil/glTF`).
- Eşya/menü/harita parçaları: `v29_esya.json`, arma `v29_arma.json`.

## v30
- Köy binaları adlarına göre yeniden: `koy/gen2.py` (Demirhane = ocak + sundurma + örs; Simyacı = dar kule + kazan + şişe rafı; Antrenman = çadır + kukla + hedef; Hazine = tuğla + altın kubbe + sandıklar; Tapınak = çan kulesi + salon). Yeni işlemsel parçalar `proc2.js`: forge, tent, target, dome, spire, brew, flagp, sign. Çıktı `v_<k><1-3>.webp` (416 hücre, ay .86; v_a3/v_m3 .93).
