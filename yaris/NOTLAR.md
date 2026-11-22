# Gece Kaçağı — teknik notlar

Kurgusal liman şehri Karaliman'da geçen, hikâyeli sokak yarışı + polis kovalamacası oyunu (Android, yatay ekran).
Kullanıcı "NFS Most Wanted'a benzeyen, çok çeşitli" bir oyun istedi. **Tür ve mekanikler benzer olabilir; ama başka bir oyunun
adı, karakterleri, "Blacklist" gibi isimleri, gerçek araba markaları kullanılmaz.** Her şey kurgusal ve özgün kalmalı.

## Dosyalar (`yaris/src/main/assets/`)
| Dosya | Ne yapar |
|---|---|
| `index.html` | Ekran iskeleti (açılış, menü, diyalog, sonuç, duraklat, modal) + betik sırası |
| `stil.css` | Tüm arayüz + yarış göstergesi (HUD) + dokunmatik kontroller |
| `pist.js` | `PIST.build(def)` pist üretici (saf matematik, node'da çalışır). Pist = 2 m aralıklı merkez çizgisi; `sample(T,s,d,out)` |
| `veri.js` | `VERI`: arabalar, parçalar, görünüm seçenekleri, bölgeler, pistler, etkinlik türleri, karakterler, Gece Listesi, hikâye, polis telsizi, kariyer planı (`careerEvents`), meydan okumalar, başarımlar, polis/aranma tablosu |
| `ses.js` | `SES`: WebAudio ile motor (devir), lastik, siren, efektler ve koddan synthwave müzik (`menu/yaris/kovala/hikaye`) |
| `araba3d.js` | `ARABA3D.make(opt)`: profilden ekstrüzyonla araba modeli (8 gövde + kamyon/otobüs), jant, kit, rüzgârlık, neon, desen dokusu, polis ışığı |
| `dunya.js` | `DUNYA.build(scene,T,zone,opts)`: yol, kaldırım, binalar (instanced), bölge süsleri, gökyüzü, sis, yağmur, lambalar; kapı/radar/kontrol noktası/takip engeli/barikat üreticileri |
| `post.js` | `POST`: ekran efektleri — sahne HDR doku hedefine çizilir; parlama (bloom, 2 seviye), hız bulanıklığı, nitro renk kayması, vinyet, ACES + sRGB. Grafik Düşük'te kapalı (`draw()` doğrudan çizer) |
| `ikon.js` | `IKON` (v8): oyunun kendi SVG simge seti (~80 simge, 24×24 çizgi). Kaynakta emoji yazılır; MutationObserver ekrana giren her metindeki emojiyi simgeye çevirir (`IKON.h(metin)` → HTML). YENİ EMOJİ KULLANIRSAN `E` eşlemesine ekle, yoksa `yaris-e2e` testi `emoji:` hatası verir. Her karede değişen göstergelerde `setH(el, html)` kullan (sadece değişince yazar) |
| `ultra.js` | `ULTRA` (v11): oyuncu far spot ışığı (Yüksek+; gece 24, akşam 10), far huzmesi konileri (gece, tüm yarışçılar), polis çakar nokta ışığı (en yakın aktif polis), lastik izleri (InstancedMesh halka tampon), hız rüzgârı çizgileri. Kancalar: `start` sonunda, `stepRace` (kameradan sonra) `frame`, `stopRace` |
| `ekstra.js` | `EKSTRA` (v7): hasar görseli, kırılabilir engeller, serbest sürüş gizli parçaları, hayalet kaydı/oynatma. `yaris.js` kancaları: `start` sonunda `EKSTRA.start(R, exApi())`, `simulate`→`step`, `stepRace`→`frame`, `onLap`→`lap`, `finish`→`finish(res)`, `stopRace`→`stop`, duvar/çarpışma→`dmg(c, imp)` |
| `sehir.js` | `SEHIR` (v15): AÇIK ŞEHİR — ızgara harita, dünya koordinatında sürüş, trafik ışıkları, şeritte giden/kavşakta dönen trafik, devriye → kovalamaca (görüş hattı + sokak sokak rota), takviye, barikat, helikopter, saklanma noktası, takip kırıcı, radar, mini harita. Ayrıntı aşağıda "v15". |
| `yaris.js` | `YARIS`: yarış motoru — fizik, yapay zekâ, trafik, polis, yarış türleri, kamera, efektler, HUD, kontroller, vitrin (garaj sahnesi) |
| `oyun.js` | `A`: kayıt, kariyer, garaj, menüler, hikâye diyalogu, ödüller, günlük, başarımlar, ayarlar |
| `lib/three.min.js` | Three.js r149 (MIT). `fonts/` Plus Jakarta Sans (OFL) |

## Koordinatlar ve fizik
- Araç durumu pist uzayında: `s` (pist boyunca m), `d` (yanal, **sağ +**), `a` (yola göre açı, sağ +), `v` (m/s).
- Pist yönü `h = atan2(dx,dz)`; sürücünün sağı `(-cos h, sin h)`; `k>0` = sola dönen viraj.
- `a' = yaw + k·ṡ`, `ṡ = v·cos a / (1 + k·d)`, `d' = v·sin a`. Duvar = yol kenarı (`W/2`).
- Sürüş yardımı (`opt.assist`) virajı kısmen kendisi takip eder; el freni = drift (gövde kayma açısı `slip`, puan, nitro dolumu).
- Döngü pistte herkes çizginin gerisinde (`s<0` → `lap=-1`) başlar; tur olayı sadece yeni en yüksek turda (`maxLap`).
- Renkler: `THREE.ColorManagement.legacyMode=false` ve tüm `CanvasTexture`'lar sRGB (yaris.init içinde yamalı). Bunu kaldırırsan her şey soluk/beyaz görünür.

## Kestirmeler, rampalar, uçuş (v2)
- `PIST.shortcuts(T,3,rng)`: virajın içinden geçen Bezier ara yol (`{sA,sB,side,poly}`), kendi pisti `k.T` (W=10). Araç kestirmedeyken `c.sc=k`, yerel konum `c.ss`; `c.s` ana yol eşdeğerine eşlenir (sıralama/mesafe aynı kalır). Giriş: ana yol kenarına `sA` civarında çarpınca `enterShortcut`; çıkış `exitShortcut` (dünya konumu korunur, `rebase`). Farklı yoldaki araçlar çarpışmaz; polis kestirmedeki oyuncuyu göremez/yakalayamaz.
- Yardımcılar: `trk(c)`, `loc(c)`, `moveS(c,x)`. Yeni fizik kodunda `R.T`/`c.s` yerine bunları kullan.
- Rampalar `R.ramps` (`{sc,s0,len,d0,w,h}`), tepeler `T.bumps` (`zipla` bölge değeri). Dikey fizik `vert()`: `c.wy`, `c.vy`, `c.air`; yol aşağı kıvrılınca ya da rampa bitince havalanır, inişte `land()` (uçuş ≥0,45 sn → nitro + "UÇUŞ" yazısı).

## Grafik (v2)
- Araba gövdesi `loftBody`/`loftCabin`: profilden kesit örme (yuvarlak uçlar, çamurluk şişkinliği, eğimli yan cam). Yüksek kalitede clearcoat (MeshPhysical). Farlar/stoplar/siren HDR renk (parlama efektiyle ışır).
- Çevre: park etmiş arabalar (`ARABA3D.parkGeo`, örneklemeli), ağaç, musluk, çöp kutusu, bank, yaya geçidi, rögar, bulut katmanı, zemin kat vitrinleri.
- Kalite otomatik: bellek ≥6 GB ve ≥8 çekirdek → Yüksek; yarışta 6 sn ortalama <27 kare/sn ise `onLowFps` Orta'ya düşürür.

## Gerçek varlıklar (v3)
- `varlik.js` (`VARLIK`): açılışta Poly Haven (CC0) fotoğraf dokuları (`tex/`), gökyüzü fotoğrafları (`sky/`, ton eşlenmiş JPG, 2048×1024) ve hafif sokak modelleri (`model/`, glTF; `lib/GLTFLoader.js` r149 ESM'den genel betiğe çevrildi) yüklenir. Gökyüzünden güneş yönü/ufuk rengi çıkarılır; gerçek duvar dokularından pencereli cephe + dükkân cephesi üretilir. Yüklenemezse (ör. file://) eski koddan üretilen görünüme düşer.
- İndirme betiği: `yaris/varlik-indir/indir.py`. Ağır modeller (lamba, musluk, bariyer, bank: 25-86 bin üçgen) telefona fazla geldiği için çıkarıldı; gltfpack ile sadeleştirme izni yoktu.
- ÖNEMLİ: VARLIK dokuları/modelleri `userData.varlik` ile işaretli; sahne temizliğinde silinmez (silinirse sonraki yarışta yol kaybolur). Yol/şerit malzemesi `DoubleSide` (şerit geometrisinin yüzü aşağı bakıyor).
- `post.js` sahne hedefinde 24 bit derinlik dokusu kullanır (16 bit uzakta iç içe geçiyordu). Kamera: yakın/alçak (5.2 m geri, 1.55 m yukarı, FOV 55-72). Kariyer çoğunlukla gündüz/akşam; gündüz filtresi sıcak sarı.
- Testler artık kendi yerel sunucusunu açar (`yaris-e2e.mjs`), `varlıklar true` yazmalı.

## Yarış türleri (`cfg.tip`)
devre, sprint, drag (elle vites `input.shift`, şerit değiştirme, trafiğe sert çarpma = kaza), hiz (radar toplamı),
eleme (tur sayısı = rakip sayısı, her turun sonuncusu elenir), gise (kontrol noktası süresi pistin viraj hızlarından hesaplanır),
drift (puan hedefi), kovala (hedef: sure/etkisiz/engel/barikat/kac), kacis, serbest (büyük halka, devriye; 125 km/s üstünde polisin yanından geçince takip).
Kariyer "Liste Düellosu" = rakiple 1'e 1 sprint + devre (ikisi de kazanılmalı).

## Polis
Aranma 1–5 (`VERI.HEAT`), birim türleri (`VERI.COPS`), takviye, barikat (+çivili şerit), helikopter (4★+), takip engelleri (sarı halka),
yakalanma çubuğu (yavaş + polis yakın), kaçış çubuğu → gizlenme → kaçtın. Polis hızı oyuncunun arabasına göre sınırlı (önleyici hariç).
Yarış içindeki polis (`purs.race`) daha hafif ve yarısı rakip yarışçıları hedefler.

## Kayıt
localStorage `gece-kacagi-v1` (nesne `S`, `S.v=1`). Alan eklerken `fresh()` içine varsayılan koy; `load()` eski kayıtları birleştirir.
**Geriye uyumluluk şart.**

## Derleme
- `./gradlew :yaris:assembleDebug` → `yaris/build/outputs/apk/debug/yaris-debug.apk` → kullanıcıya `GeceKacagi-vN.apk`.
- Her sürümde `yaris/build.gradle` `versionCode` +1 ve `oyun.js` içindeki `VER`.
- İmza: `yaris/keystore/kacak.keystore` (SHA-256 `d9b78046…e49dbb`). **Değiştirme** (değişirse güncelleme kurulmaz, kayıt gider).
- Android SDK oturumda yoksa: komut satırı araçlarını `~/android-sdk`'ya kur, `local.properties` içine `sdk.dir=...` yaz.
- Maven 429 verirse biraz bekleyip yeniden dene.

## Testler (`tests/`)
- `HIZLI=1 node yaris-e2e.mjs ../yaris/src/main/assets/index.html <klasör>` → `errors []` görmelisin (~3 dk). `HIZLI` olmadan ekran görüntüsü de alır.
- `node yaris-denge.mjs [beceri]` → sanal sürücü (`YARIS._fast(sn, beceri)`) tüm kariyer etkinliklerini ekransız oynar; kazanma sayısı ve kayıp nedenleri.
  v1 ölçümü: beceri 0.9 → 22/50, 1.0 → 32/50 (telefonda dokunmatik oyuncu için "Normal" zorluk; Ayarlar'da Kolay/Zor var).
- Test makinesi WebGL'i yavaş çalıştırır (5–20 kare/sn); oyun içi süre gerçek süreden yavaş akar, bu normal.

## Sürümler
- v1: ilk sürüm — 17 araba, 7 parça × 4 seviye, görünüm (16 boya, 5 kaplama, 6 jant, kit, rüzgârlık, neon, 8 desen, cam),
  6 bölge, 26 pist + serbest sürüş halkası, 10 yarış türü, 10 rakipli Gece Listesi + hikâye (abla Defne, Bora, Komiser Sert, Kobra),
  polis sistemi, 10 meydan okuma, 20 başarım, günlük giriş + görevler, ayarlar (dokun/eğ, oto gaz, yardım, kamera, grafik).

- v2: kestirmeler (AI da kullanır), rampalar ve tepelerden uçuş, kavisli yeni araba modelleri, ekran efektleri (bloom, hız bulanıklığı), sokak ayrıntıları, kayıt birleştirme hatası düzeltildi (iç içe varsayılanlar kayboluyordu). Denge: beceri 0.9 → 37/49 (kestirme kullanan sanal sürücü).

- v3: gerçek fotoğraf dokuları, gökyüzü fotoğrafları, gerçek cepheli caddeler, şerit çizgileri, yakın kamera, sinematik filtre, çizim yükü düşürüldü (parça birleştirme, bölgesel ayıklama).

- v4: gerçek zamanlı gölgeler (güneş, kamerayı izleyen 90 m kutu; Orta 1024 / Yüksek 2048), Merkez/Otoyol cam kuleler (`VA.glass`, yansımalı), çatı korkuluğu ve çatı yapıları, yaprak dokulu ağaç tacı (`crownGeo`), arabalarda cam çıtası, büyük stop grupları, tampon bandı, üçüncü stop; garaj gerçekçi stüdyo (`realShowroom`); yarıştan dönünce garajın silinmiş ortam haritası kullanması düzeltildi; `inst` bölme sonsuz döngüsü düzeltildi.
- Gerçek araba modeli araştırıldı: Khronos CarConcept (CC-BY, 213 bin üçgen, 12 MB, logolu) telefona fazla ağır → kullanılmadı.

- v5: gltfpack (npm `gltfpack@0.21.0`, kullanıcı izin verdi; `-si <oran> -sa -noq -kn`) ile sadeleştirilmiş modeller geri geldi: cadde lambası (1,5 bin üçgen), yangın musluğu (3 bin), bank (1,4 bin). Gerçek süper araba: Khronos "CarConcept" (CC BY 4.0, Eric Chadwick / DGG) → plaka ve lastik yanağındaki logolar değiştirildi, direksiyon amblemi silindi, dokular ≤512, 15,9 bin üçgen, `model/araba/konsept.glb` (1,5 MB). `VARLIK.prepCar` tekerlekleri ayırır, gövdeyi malzemeye göre birleştirir; `ARABA3D.makeReal` sadece `super` ve `wedge` gövdelerde (Orta/Yüksek grafikte) kullanır, boya/cam/far/stop/jant oyunun malzemeleriyle değişir (kit, rüzgârlık, desen bu gövdede yok). Künye Ayarlar'da. Gece yansıma kaynağı karartıldı (`envFromSky`).

- Kalıcı izin: `.claude/settings.json` → `Bash(npx gltfpack *)` (kullanıcı istedi). Aracı `npx gltfpack ...` biçiminde çalıştır; geçici klasör yolu her oturumda değişir.
- Model araştırması (v5 sonrası): OpenGameArt'taki CC0/CC-BY araba paketleri ya çizgi film tarzı ya çok kaba (PSX Style Cars: 300-470 üçgen, 128 px doku) ya da gerçek araba taklidi ("Low Poly American Muscle" dosya adı 67camaro, "Muscle Car 3D Model" Mustang benzeri) → kullanılmadı. Poly Pizza/Free3D erişime kapalı, Sketchfab indirme hesap ister. Kullanıcı Sketchfab'dan serbest lisanslı bir model indirip gönderirse aynı yöntemle (logo temizleme + gltfpack + `prepCar`) eklenebilir.

## Fikirler (sıradaki)
- Gizli koleksiyon parçaları (serbest sürüşte), kırılabilir engeller (kasalar, çitler).
- Rakip arabalarına özel görünüm (gerçek modellerde vinil/kit görünmüyor).
- Sezonluk rekor tablosu. Sürüş hissi: kullanıcı v12'de "çok kötü" dedi, v13'te düzeltildi; telefondan geri bildirim bekleniyor.
- Telefonda performans ölçümü; release/R8 APK.

## v6 — Gerçek araba modelleri (Sketchfab, Daniel Zhabotinsky, CC BY 4.0)
- 25 model: 15 oyuncu arabası (ejder/hayalet hâlâ `konsept.glb`), 4 polis, trafik (2 sedan + kumru, t_hatch2 + serce, taksi, van, kamyon). Liste: `model/araba/LISANS.txt`.
- İndirme: Sketchfab API anahtarı ortamın ağ sırlarında (api.sketchfab.com); `GET /v3/models/{uid}/download` → glb adresi. Hızlı istekte 429 verir, 30 sn bekle.
- Dönüştürme: `python3 -I varlik-indir/araba_cevir.py girdi.glb çıktı/ ad` → ağaç dönüşümleri pişirilir (normaller n·M⁻¹!), araba +Z'ye bakar, taban y=0, tekerlekler KONUMDAN etiketlenir (FL/FR/RL/RR; adlar modelde karışık), rozetler atılır, siren sol yarı `sirenK` sağ yarı `sirenM`. Her ağın extras'ı: `{tur, base, orm, ormuv, renk, metal, puruz, saydam, teker}`; kök extras `{boy, teker}`. Dokular özet adıyla `model/araba/dok/` (512 px, ortak).
- Polis kaplaması: `varlik-indir/polis_kaplama.py` (yazı/bayrak silinir, beyaz-lacivert).
- Çalışma: `VARLIK.car(id)` hazırsa C döner, değilse sırayla yükler (null → eski çizim); açılışta önce seçili araba, sonra hepsi arka planda (`preloadCars`); yüklenen araba vitrindeyse `YARIS.carReady` yeniler. `vis.model` = araba kimliği (oyuncu/rakip `c.id`, polis `COPS.*.model`, trafik `TRAFFIC.*.modeller`).
- `makeReal`: tür `boya` → oyuncu boyası (+gövde AO), `boya`+base → kaplamalı (polis/taksi), `cam/far/sinyal/stop/plaka/sirenK/sirenM` → oyunun malzemeleri, gerisi `exMat` (ortak dokulu, MC önbelleğinde). Q=0'da eski çizim. Kit/spoiler/vinil/jant rengi gerçek modellerde görünmez.
- Görsel kontrol betikleri (karalama): galeri = 25 modeli vitrinde sırayla çek; test makinesi zayıf telefon sayılır, `S.set.q=2; YARIS.setQuality(2)` yapmadan gerçek modeller çıkmaz.

## v7 — fizik, tuşlar, hasar, engeller, gizli parçalar, hayalet
- Rakip/polis yanal hareketi (`moveLateral`): hedef çizgi yumuşatılır (`c.dTs`), yanal hız ivme sınırlı (`c.lv`, 0,6–1,3 g). Önündekinden kaçarken seçtiği yanı korur (`c.ai.avoid/goL`). Konum ışınlanınca (`place`, kestirme giriş/çıkış, polis doğuşu) `c.dTs=c.lv=null`.
- Nitro: NİTRO ve DRİFT tuşu gazı da verir; itiş en yüksek hızda da belirgin (`vmax×1.2+`, nitro bitince hız yavaş düşer, `c.nitroK`).
- Tuşlar: sağda tek dokunma alanı `#c-right` (GAZ sağ alt, NİTRO üstünde, DRİFT solunda, FREN onun üstünde); parmak kaldırmadan tuşlar arası kayılır (`elementFromPoint`). ODAK sol tarafta direksiyonun üstünde.
- Bina yarığı: zemin kat ile üst kat arasında 40 cm açık kalıyordu (`buildCity` pushBox y), kapatıldı.
- Kestirme yüksekliği `scHeights()` (yaris.js): ana yolun kenar zemin şeritlerinin (dunya.js `ribbon` W/2+3..W/2+90) kestirmeyi örttüğü noktalarda yol onların 8 cm üstüne çıkar. Profil dunya.js ile aynı olmalı; dağda sol (kaya) taraftaki kestirmeler çıkarıldı.
- Hasar: `c.dmg` 0–1; boya malzemeleri (`userData.paints`) kararır/pürüzlenir, %55+ kaputtan duman (`smokeFront`). Oyuna etkisi yok (görsel). Sonuçta "Araç hasarı %".
- Kırılabilir engeller: koni dizileri, kasa yığınları, bariyer (her 120–280 m'de, kestirme ağzı/rampa yakını hariç) + kestirme içinde kasalar. Çarpan araç hafif yavaşlar, parçalar uçar (`flyFrame`). Oyuncuya kırık başına 10 💰, başarım `kirici` (100).
- Gizli parçalar: serbest sürüşte bölge başına 10 (`KOL_N`; kestirme ortası, rampa ardında havada, yol kenarı; tohum `4242+bölge*97`). Kayıt `S.kol[bölge]=[id]`, parça başına +500💰 +100🔥, hepsi +10.000💰 +2.500🔥, başarım `parca1`. Işık sütunu 260 m içinde görünür.
- Rekorlar/hayalet: `cfg.pistId` her yarışta; döngüde tur süreleri, sprintte toplam süre → `S.rek[pist]={tur,sure}`. Hayalet kaydı ayrı anahtar `gece-kacagi-hayalet` (pist → {t, p:[x,y,z,yön,s ×10 tamsayı, 10 Hz], vis}). Menü "⏱ Rekorlar" → `A.ttStart(id)`: rakipsiz/trafiksiz, `cfg.hayalet=true`, üstte ± fark. Başarım `hayalet`.
- Denge (0.9): eski 33/50, v7 32/50 (fark rastgelelik).

## v8 — simgeler
- Bütün emojiler `ikon.js` simgeleriyle değişti (menü, rozetler, karakter yüzleri, başarımlar, parçalar, gösterge, tuşlar). Kanvas dokularındaki ok/yıldız (dunya.js tabelalar) metin olarak kaldı.
- Test: `IKON.find()` sayfada kalan emojiyi listeler; e2e menülerde, yarışlarda ve sonuç ekranında kontrol eder.

## v9 — tabelalar ve şehir süsleri (dunya.js, "v9" bloğu `inst` tanımının hemen altında)
- `textTex(metin, zemin, yazı, w, h, {frame})`: metinde `{<} {>} {^} {v} {/}` çizilmiş ok, `{*}` yıldız (yazı karakteri değil; `drawArrow`, `drawStar`).
- Keskin virajların dış kenarında sarı-siyah viraj uyarı levhaları (|k|≥0,011, en az 24 m süren virajlar, 13 m arayla), bölgeye göre hız sınırı levhası (her 520 m), rampa öncesi "RAMPA ↑" levhası, düz kesimlerde şeritlere beyaz yol okları (260 m), kurgusal reklam panoları (8 marka; şehirde kaldırımda ışıklı pano, otoyol/dağ/sahilde dev pano, gece ışıklı), şehirde otobüs durakları (cam, bank, reklam, DURAK levhası). Otoyol köprü tabelaları 7 farklı yazı + ok.

## v10 — direksiyon ve yarış içi ayarlar
- Oyuncu direksiyonu (`playerPhysics`): giriş eğrisi `|x|^1.35`, hıza göre direksiyon hızı (bırakınca 9/sn), dönüş gücü `yawMax = clamp(grip·g·1.55/v, 0.42, 1.9)` (eskiden 1.12 ve alt sınır yok: orta hızda viraj tam kilit istiyordu), dönüş ataleti `c.w` (~0,09 sn, driftte 0,16), yardımın düzleştirmesi yumuşatıldı.
- Tüm araçlarda gövde yönü yumuşak izlenir (`c.hv`), gövde yatışı gerçek dönüş hızından (`c.yr`, `c.roll`).
- Elle vites `manualGear` (`input.gUp/gDn`, sol tarafta −/+ tuşları), devir sınırında ivme kesilir, vites göstergesi kırmızı.
- Yeni ayarlar (`S.set`): `trafik` (0/0.5/1/1.6/2.4, yarışta canlı: `YARIS.setTraffic`), `vites` oto/manuel, `dirTip` kaydir/tus, `dirHassas`, `tusBoyut` (CSS `--ctl`), `tusSaydam` (`--ctlop`), `harita`, `sarsinti`, `hizBirim` kmh/mph. `ayarHTML(race)` menüde ve duraklat → AYARLAR penceresinde ortak; kontrol değişince `YARIS.refreshHud()`.
- `#modal` artık `position: fixed` (duraklatma ekranının arkasında kalıyordu).
- Denge (0.9): 30–32/50 (önceki 32–33). Sanal sürücü (`botDrive`) yeni direksiyona uyarlandı; duvar sürtmesi sanal sürücüde 336 → 432 arttı (insan oyuncuda değil, PD denetleyicisinin ataletle salınımı).

## v11 — Ultra grafik ve yeni mekanikler
- Kalite 3 = Ultra: piksel oranı 2,2'ye kadar, 4096 gölge haritası, ekran uzayı ortam gölgelemesi (post.js `ao`, derinlik dokusundan 8 örnek), sis/görüş ×1,35, daha çok park etmiş araba. Otomatik seçim: ≥6 GB ve ≥8 çekirdek → Ultra; eski kayıtta Yüksek olan bir kez Ultra'ya geçer (`S.u11`). Kare hızı Ultra'da <40 ise bir kademe düşer (`onLowFps`).
- Gövde eğilmesi: gazda burun kalkar, frende iner (`c.pitch`, syncModel).
- Süzülme: öndeki aracın 4–32 m arkasında, yanal fark <1,7 m → `c.draft`; +ivme, en yüksek hız +%5, nitro dolar, "SÜZÜLME" yazısı, rüzgâr çizgileri.
- Mükemmel kalkış: geri sayımda (oto gaz kapalıyken) gazla devir 0,60–0,82'de tutulursa 1,8 sn itiş (`c.launch`); >0,92 ise patinaj (`c.launchSpin`). Gösterge `#hud-launch`.
- Savurma: oyuncu bir rakibe sert (imp>8) vurursa rakip 2,4 sn döner (`spinOut`), oyuncu +0,25 nitro, kısa ağır çekim (`R.slowHit`), sonuçta "Savurduğun rakip".
- Denge (0.9): 30/50.

## v12 — bina ayrıntıları ve yağmur
- `buildCity` yola bakan cepheye `DET` listelerini doldurur (klima, Yüksek+'ta balkon + cam korkuluk, zemin katta renkli tenteler, merkez/liman/sahilde dikey neon tabelalar); örnekli çizim "v12 bina ayrıntıları" bloğunda (`inst` tanımından sonra, çünkü `buildCity` ondan önce çağrılır).
- Yağmurda: yolda yansıtıcı su birikintileri (dunya.js), yola düşen damla halkaları (ultra.js `dropFrame`).
- Bilinen: gece bazı bina yan yüzleri test makinesinde düz/bloklu görünüyor (telefonda doğrulanmadı).

## v13 — fotoğraf modu, ganimet kartları, polis, sürüş hissi, ayar düzeni
- Kullanıcı: "3 yarışta polis hiç kovalamadı, sürüş hissi çok kötü, ayarlar birbirine girmiş".
- Polis: `careerEvents` artık ilk bölgeden polis koyar (sprint/hız/gişe hep, devre/eleme yarısı; ilk eğitim yarışı hariç). 50 etkinliğin 25'i polisli.
- Sürüş (`playerPhysics`): tuşla direksiyonda basınca `c.steer` anında 0,4'ten başlar, dönüş hızı 5,5 (önce 4,2), bırakınca 12; yardımın hizalama terimi direksiyon çevrilirken 0,12 (önce 0,35, oyuncuyla kavga ediyordu). `walls`: oyuncu duvardan sekmez (`c.a*=-0.1`), çarpma kaybı en çok %30, sürtme kaybı 0,22/sn (önce 0,5). Kamera yönü `R.camH` ile gecikmeli izler (7/sn; `snapCam` sıfırlar).
- Yarış içi ayarlar (`.rset`): CSS sütunları (column-span) telefonda başlıkları karıştırıyordu → grid (`auto-fill minmax(290px)`, `h3.grp` tüm satır).
- Fotoğraf modu: duraklat → FOTOĞRAF. `YARIS.photo(on)`, `photoFrame` (döngüde `PH` varken yarış yerine çizilir), `photoShot(filtre, çerçeve)` → JPEG dataURL (2B kanvasta `ctx.filter`, sinema şeridi/vinyet, "GECE KAÇAĞI" yazısı). Sürükle=döndür, iki parmak=yakınlaş, kaydırıcılar uzaklık/açı/eğim, 7 filtre, arabayı gizle. Kayıt: Android `AndroidBridge.saveImage(ad, base64)` → Galeri/Resimler/GeceKacagi; tarayıcıda indirme. Başarım `foto`.
- Ganimet Kartları: Liste rakibi yenilince `ganimet(no)`: 3 kapalı kart (havuz: para, Ün, bedava parça +1, rakibin imza boyası+neonu `S.imza[no]`, rakibin arabası). Seçilmeden geri tuşu kapatmaz. İmza boyaları garaj Boya'da bedava satır. `S.gan` sayacı, başarım `ganimet` (5). Test kancası `A._ganimet(no)`.
- Denge (0.9): 32/50.

## v14 — gerçek araç dinamiği (kullanıcı: "Most Wanted gibi sürüş hissi/dinamikleri olsun")
- `dynStep(c, dt, grip, k, acc, gas, hb)` (yaris.js, `endDrift` üstünde): bisiklet modeli, 4 alt adım. Durum: `c.ba` gövdenin yola göre açısı, `c.vy` gövdeye göre yanal hız, `c.yaw` dönüş hızı; `c.v` gövde ileri hızı; hareket yönü `c.a = ba + β`; `c.slip = ba − a`. Lastik: basit Pacejka `D·sin(1.45·atan(8.5·α))`, `lf 1.2 / lr 1.4`; ağırlık aktarımı (fren öne), el freni arka tutuşu ×0,38, gazla arka biraz hafifler; direksiyon açısı hızla küçülür (`0.5/(1+u/12)`).
- Arcade yardımlar: otomatik kontra (β×(0,3+0,5·yardım)), yardım viraj ileri beslemesi (`−k·L·0,9`) + bırakınca hizalama, kayma açısı sınırı (el freninde 0,85, değilse 0,55 rad) ve toparlanma torku, kayarken hız kaybının %50–70'i geri verilir. Drift puanı artık her kaymada (el freni şart değil).
- Dış etkiler (`walls`, çarpışma, kestirme ışınlaması) `c.a`'yı değiştirirse bir sonraki adımda `c._a` farkıyla gövde de döner.
- Ayar `S.set.surus`: 'gercek' (varsayılan) / 'klasik' (`opt.klasik`, eski yol-takip modeli). Drag yarışı ve `spinOut` hep eski yol.
- Sanal sürücü yeni modelde ayrı direksiyon (konum+açı+dönüş hızı sönümü). Denge (0.9): 30/50; duvar sürtmesi sanal sürücüde 453 → 1022 (sanal sürücünün hız tahmini).
- Ölçüm betiği fikri: hızlı yarışta `YARIS._fast(1/60,0)` + `YARIS.input` ile senaryo (tam direksiyon / el freni / bırak) ve `pl.slip, pl.yaw` kaydı.
- Sıradaki büyük adım (kullanıcıya önerildi): kavşaklı açık şehir (şu an pistler duvarlı koridor).

## v15 — kullanıcı: "araba hâlâ dönmüyor, araçlar birden beliriyor, kalkışta rakiple çarpışıp bug, 30 sn kovalamaca bitmiyor, drift'te araba olmasın, ses/müzik, hikâye animasyonu, açık şehir"
- Dönüş: `dynStep`'te otomatik kontra ve toparlama normal viraj kaymasında da direksiyonu geri alıyordu → sadece |β|>0,14'ün fazlasına (`bx`). Arcade yanal tutuş `DYN.GX=1.5`, `B=10`, direksiyon açısı `0.6/(1+u/18)`, gidiş yönü gövdeye hizalanır (el freninde değil). Ölçüm betiği fikri: hız sabitken tam direksiyon, 30° dönme süresi ve gidiş açısı `a`.
- Doğuş: `visD()` = min(sis uzaklığı+40, 780) — trafik/polis önden bunun arkasında doğar; sprint sonunda yer yoksa oyuncunun arkasına.
- Kalkış: oyuncu ızgarada iki sıranın arasındaki boş koridorda (d=0); rakipler ilk 4 sn en az oyuncu kadar hızlanır (`r.goT`); ilk 3 sn oyuncu–rakip teması yumuşak (sekme/hasar yok).
- Kovalamaca: ilk bölgeye `kovala l3 sure 35` eklendi (ilk rakibin 30 sn şartı için); kovala/kaçış görevleri döngü pistlerine taşındı (ucu açık pistte sonda duvara dayanıp kalıyordu); süre gizlenirken de sayılır; `window.onPursTime` en uzun kovalamacayı canlı kaydeder; kovala görevinde polis hızı oyuncuyla eşit. Denge 36/51.
- Drift görevlerinde trafik 0.
- Ses (`ses.js` baştan): harmonik dalgalı motor + emme gürültüsü + turbo ıslığı + gaz bırakınca "pısss" ve egzoz patlamaları, vites geçişinde kesik; iki bantlı lastik; yankı (konvolüsyon `revIn`); müzik: her modda 2–3 parça (`SONGS`), melodi üretici (`makeMotif`), 8 ölçüde davul geçişi + zil, bölümler (giriş/ana/ara/doruk), bas davulda pad/bas nefesi (`duck`); müzik seviyesi `MUSK=1.6` (eskiden motorun altında kayboluyordu). Yeni efektler `swoosh`, `hit`, `riser`. Test kancası `SES._tap()`.
- Hikâye (`story`): sinematik şeritler (`#dlg.cine`), vitrinde `sinema` modu ve 6 çekim (`YARIS.cine(n)`, `cineFx(sarsıntı, renk)`), konuşmacı değişince yeni çekim + yandan giriş + ses; rakip konuşurken rakibin arabası (`rivalVis(no)`); rakip tanıtım kartı (`#rcard`, sadece yarış öncesi; yenilgi sonrası `{kart:false}`); polis/telsiz konuşurken kırmızı-mavi çakar. Test kancası `A._hikaye(no, satırlar)`.
- AÇIK ŞEHİR (`sehir.js`, menü: Serbest Sürüş → ŞEHRE ÇIK; `A.cityStart`, çıkış `cityEnd`): 8×8 blok, blok 104 m, yol 20 m (4 şerit), kavşaklar arası `P=124`. Bloklar: merkez (cam kuleler), mahalle, liman (güney sıra, ötesi deniz), park (ağaçlı, içinden geçilir, saklanma noktası); blokların yarısında ara sokak (kestirme). Binalar eksen hizalı kutular (`C.map.boxes`, blok başına liste) → çarpışma 2 daireyle; ağaçlar daire. Yarışın lastik modeli dünya koordinatında (`playerPhysics`, başlık `h`, sağa dönüş `h` azaltır; ileri `(sin h, cos h)`, sağ `(-cos h, sin h)`). Araç–araç: yönlü dikdörtgen SAT + itme. Trafik: şerit (`ax`, `line`, `dir`, `lane`, `p`), kavşakta düz/sağ/sol (Bezier yay), 22 sn'lik ışık döngüsü (`lightState`), görüş dışında doğar (`los`). Polis: devriye trafikle gezer, 115 km/s üstü / polise çarpma / gören polis varken kaza / radar 160+ → kovalamaca. Takipte: geniş görüş hattı varsa doğrudan, yoksa ızgarada düğüm düğüm (`nextNode`); bir polis görünce konum hepsine (`p.lx`); takılırsa geri vites (`c.rev`); hasarı çarpan taraf verir. Kaçış: hiçbir polis görmezse `evade`, sonra gizlenme (saklanma noktasında ×2,5). Takip kırıcı (sarı halka) yakındaki polisleri düşürür. Radar rekorları `S.sehir.radar`. Yarış motoruna kapılar: `YARIS.kit()`, `YARIS.setCity()`, döngüde `CITY.step`, `active` şehirde de true. Test: `SEHIR._fast(sn)`, `SEHIR._dbg`; e2e'de "şehir" satırı.
- Bilinen/sonraki: şehirde etkinlik noktaları (yarış başlatma), gece neon tabelalar, şehirde gizli parçalar; telefonda kare hızı ölçülmedi (bina sayısı 341, birleştirilmiş ağlar).

## v17 — kullanıcı: "Most Wanted'a hiç benzemiyor, çok basit" → kariyer açık şehre taşındı
- KARİYER ŞEHRİ (`A.cityCareer(spawn)`, oyun.js): Kariyer sekmesinin başındaki "ŞEHRE ÇIK" ile şehir açılır; sıradaki rakibin bölge yarışları, rakip meydan okuması (şartlar tamamsa renkli, değilse gri), son kaçış ve SIĞINAK (garaj/menü) şehirde ışık sütunu + yerde halka olarak durur (`cityEvents()`). Yarışlar yine kendi pistlerinde koşulur; sadece başlangıç noktası şehirde.
- sehir.js: `cfg.etkinlik` → `placeEvents` (yer, etkinlik kimliğinin özetinden: aynı etkinlik hep aynı sokakta; aralarında ≥200 m), `eventsStep` (halkaya <55 km/s ile girince `cfg.onEvent(ev, {h})`; kovalamacada girilmez, `e.lock` noktadan 15 m uzaklaşınca açılır), üstte yön oku + mesafe (`#hud-gps`), mini haritada noktalar (harita dışındakiler kenarda). `cfg.spawn` = yarıştan dönüşte noktanın 16 m ilerisinde, sağ şeritte.
- Akış: `cityEvent` → şehir duraklar (`Y.pause`), pencere (`onModalClose` kapanınca şehir devam eder) → YARIŞ: `cityEnd(next)` → `fromCity` → `run` içinde `meta.city` → sonuç ekranında DEVAM → `cityCareer(meta.city)`. Hikâyeli dönüşler (ilk yarış, rakip yenilgisi, final) eskisi gibi menüye.
- Kovalamaca (şehir): aranma arttıkça açıklama yazısı, polis telsizi (`scanner`, `VERI.SCANNER`; takip başı, 10–18 sn'de bir, kayıp, polis düşünce, takip kırıcı), barikatı geçmek `onStat('barikat')` (+150×aranma Ün), `HEAT.civi` olasılığıyla barikat boşluğuna çivili şerit (`spike`, `spikesStep`): üstünden geçince 14 sn `pl.flat` (en yüksek hız ×0,6, tutuş ×0,72). Kovalamaca bitince şeritler silinir.
- Kariyer şehri akşam (gecede bina yan yüzleri düz/bloklu görünüyordu), %25 yağmur.
- Test: e2e'de "kariyer şehri", "şehir yarışı 1/2" (nokta → pencere → yarış → bitir → şehre dönüş, `bitti:true`), "çivili şerit". Ana testin bitiş beklemesi 150 sn (yavaş bilgisayarda oyun zamanı çok yavaş akar).
- Windows'ta derleme: Gradle 8.14 Java 25'i tanımaz → `JAVA_HOME=~/.jdks/jdk-21.0.13.1+2`; proje yolunda "Masaüstü" (ASCII dışı) olduğu için Android eklentisi durur → klasörü `subst K: <yol>` ile sürücü yapıp `K:` içinden derle, sonra `MSYS2_ARG_CONV_EXCL='*' subst K: /D`.
- Sonraki fikirler: şehirde rakip yapay zekâsıyla sokak yarışı (kavşaklı rota), gece için bina yan yüzü dokusu, şehirde gizli parçalar, kovalamaca sonrası "sicil" (aranma kalıcılığı).

## v18 — kullanıcı: "yeni özellik yerine oynanış, sürüş, trafik/rakip etkileşimi, ses, hikâye"
- Rakip (`aiRacer`): ileri bakış hızla uzar (`28 + v·0,7` m, trafiğe geç tepki veriyordu). Savunma: oyuncu 4–32 m arkadaysa çizgisini oyuncunun `d`'sine kaydırır (Liste rakibi 0,7, diğerleri beceriye göre ≤0,45; Kolay'da ×0,4). Liste rakibi yan yanayken arada bir 0,55 sn omuz atar (`c.ai.shoveT`).
- Rakip trafiğe sert çarparsa (imp>6) trafik savrulur, rakip 2 sn sendeler (`recT`), yakındaysa "… trafiğe çarptı!".
- Trafik (`trafficAI`): oyuncu aynı şeritte hızla gelirse korna (`SES.sfx('korna', k)`) ve şeridin içinde kenara kaçar (`c.dodge`); şeridine yumuşak döner.
- Rakip konuşmaları: `VERI.RAKIP_SOZ` (gecildi/gecti/savrul/kaza) → `rivalSay(c, tür)` `#hud-radio`'da, rakibin yüzü/rengiyle (Liste rakibine `bas` geçer), 6 sn'de en çok bir.
- Ters yön / sıkışma: 1,2 sn ters giderse "TERS YÖN!", gaz basılıyken 3 sn takılı kalırsan (ya da 4 sn ters) `recoverPlayer()` yola düz koyar.
- Şehir: `cfg.mesajlar` → Bora telefonda sıradaki hedefi söyler (`boraMesaj`: eksik şartı öne alır; yarıştan dönüşte kısa).
- Denge (0.9): 34/50 (v17 öncesi 36/51; fark rastgelelik sınırında).

## v19 — kullanıcı: "her şey basit, tarayıcı oyunu gibi; ses = müzik ve araç sesleri"
- GERÇEK SES (kullanıcı indirme izni verdi): `assets/ses/` — müzik Ogg Vorbis q1 (APK 30 MB altında kalsın diye) (menu, yaris, yaris2, sehir, sehir2, kovala1-3, hikaye; q0–q1), motor.ogg (gerçek motor döngüsü, temel ateşleme ~43,5 Hz). Künye `ses/LISANS.txt` + Ayarlar alt yazısı (CC BY: Bogart VGM, Tomasz Kucza, AndyGun11, qubodup; hepsi OpenGameArt). Toplam ~9 MB. APK 30 MB altında kalmalı (uzaktan gönderim sınırı); DİKKAT: artımlı derleme silinen dosyaların yerini APK içinde boş bırakıyor, teslimden önce `:yaris:clean :yaris:assembleDebug`.
- ses.js: `music(mod)` önce `filePlay` (HTMLAudio → `createMediaElementSource` → `musG`; çapraz geçiş, aynı parça art arda gelmez, `FILEK` seviye); dosya hata verirse `fileFail` → eski koddan üretilen müzik. Yeni mod `sehir` (şehirde serbest dolaşma). Bağlam askıya alınınca (arka plan) parça da durur (`ctx.onstatechange`). Motor: `motor.ogg` iki katman (alçak geçiren + bant geçiren), `playbackRate = f/43,5`, sentez gövde ×0,55. Test kancaları `SES._muzik`, `SES._motor`.
- Gece binaları: pencere ışığı 0,6 → 0,34 (sıcak renk), duvar tonu açıldı, gece ortam ışığı 0,3 → 0,6 (fotoğraf gökyüzünde), karartılmış gökyüzünde 0,28 → 0,62; dükkân ışığı 0,55 → 0,38. Önceden beyaz-siyah bloklar gibi görünüyordu.
- Kamera (`updateCamera`): hızla alçalıp geri çekilir, ivmede geride kalır / frende yaklaşır (`r.camAcc`), nitroda +0,5 m, 180 km/s üstü ince titreşim, virajda en çok 0,045 rad yatış (`r.camRoll`).
- Hikâye: `EK` ile rakip sonrası sahneler genişledi (Kobra telefonda tehdit eder, fren ipucu, rapor, Sert'in dağ takibi).
- Telsiz/Bora yazısı artık satır kırar (kesilmiyordu).

## v20 — kullanıcı: "APK istediği kadar büyüyebilir, yeter ki her yönden profesyonel görünsün"
- APK boyutu artık sınır değil (kullanıcı bilgisayardan alır; uzaktan gönderim 30 MB'ı aşınca gitmez, bunu söyle).
- Müzik q5'e döndü ve 6 parça eklendi (Bogart VGM "Retroracing" serisi + "90s Racer Techno" + "Neon City"): `MFILES` yaris 5 parça, sehir 4, kovala 3 döngü + yaris5, yeni mod `sonuc` (sonuç ekranında `SES.music('sonuc')`).
- Gerçek efekt kayıtları `ses/efekt/` (`EFX`, `loadEfx`, `playEfx(adlar, kazanç, t, hız, yankı)`): lastik döngüsü (Tom Haigh, CC BY 3.0) sentez cıyağının yerini alır (`skid`), çarpma/vuruş/cam/kırılma (rubberduck, CC0) `crash`, `bump`, `boom`, `breaker` sentezinin üstüne çalınır. Yüklenemezse sadece sentez.
- Dokular yüksek çözünürlük (`varlik-indir/indir_hd.py`, Poly Haven CC0): asfalt 2048 (renk/normal/pürüz), duvarlar/kaldırım/zemin 1024, gökyüzü 4096×2048. Cephe/dükkân/cam tuvalleri `HD`=2 kat (bellek <4 GB ise 1). `indir_hd.py` PIL ister: `python indir_hd.py` (`-I` kullanıcı paketlerini görmez).

## v21 — kullanıcı: "hepsini ekle (arayüz, sokak yarışı, araba, efekt) + gece görüntüleri hâlâ kötü"
- GECE: pencere ışığı artık düz blok değil (`makeFacade`): tavan ışığı gradyanı, %25–100 rastgele parlaklık, jaluzi, eşya gölgesi, yarı kapalı perde, kayıt çizgisi, bazı karanlık odalarda mavi TV ışığı. Vitrin (`makeShop`): %30 kapalı kepenk, açıklarda gradyan + raf ve eşya gölgeleri. Gece asfalt hafif nemli (pürüz 0,62, yansıma 0,8). Gece/yağmurda lambaların yolda 22 m'lik yansıma izleri (`streaks`, dunya.js ışık havuzlarının altında).
- KAZA PARÇALARI (yaris.js `debris`, `debrisStep`; `initFx` içinde örnekli 48 kaporta + 48 cam parçası): oyuncu çarpmasında imp>9 → dönerek uçar, sekip yerde kalır, 2,5–4,5 sn sonra küçülerek kaybolur.
- GARAJ (`realShowroom`): karanlık stüdyo, ıslak parlak beton zemin, tepe spot ışığı (gölgeli) + yerde ışık halkası, pembe/turkuaz kenar ışıkları, duvarda neon tüpler, zeminde neon çizgiler; boya yansıması akşam şehri gökyüzünden (`envFromSky(...'aksam')`).
- SOKAK YARIŞI (sehir.js `streetRace(ev, {rakipler, cp, onEnd})`, `srRoute`, `srAI`, `srStep`, `srEnd`): etkinlik noktasından başlar, ızgarada geri dönmeden rastgele rota (tohum = etkinlik kimliği, hep aynı rota), sarı kapılar (sıradaki 2 görünür, son kapı beyaz), 3,6 sn geri sayım, 3 rakip (`srAI`: kavşakta virajı görünce yavaşlar, segmente dik kaydırma `lo`, takılırsa geri vites, hafif lastik bandı), trafik ve devriye devrede (kovalamaca başlayabilir; yakalanırsan yarış biter), 520 m rotadan çıkarsan iptal. Üstte sıra/kontrol/mesafe/süre, mini haritada sarı rota. Kariyer: bölge başına 2 (`sk<rakip>_0` kısa 8 kapı, `_1` uzun 12 kapı), kayıt `S.kar.sokak[id]` (1 = kazandı, diğer = en iyi sıra), ödül `streetEnd`.
- Araba modelleri: v22

## v22 — yeni araba modelleri (Sketchfab, Daniel Zhabotinsky, CC BY 4.0)
- Ejder X → "APX '70" (`ejder.glb`), Hayalet → "Roadster '00" (`hayalet.glb`); artık `konsept.glb`'ye takma ad yok (`TAKMA = {}`). Trafiğe 4 model: `t_ace`, `t_tozzo`, `t_carter`, `t_lasley` (`VERI.TRAFFIC` sedan/hatch). Künye `model/araba/LISANS.txt`.
- Anahtar: kullanıcının Sketchfab API anahtarı `~/.sketchfab_token` dosyasında (depoda DEĞİL, asla yazdırma). İndirme `GET /v3/models/{uid}/download` → `glb.url`; dönüştürme `python -P varlik-indir/araba_cevir.py girdi.glb src/main/assets/model/araba ad` (`-I` kullanıcı paketlerindeki numpy/PIL'i görmez; `-P` betik klasörünü yola eklemez). Arkadan görünüşe dikkat: kamera hep arkada (Sqarebird '70 arkadan makine kutusu gibi göründüğü için elendi).
- Yazarın kullanılmamış ~60 modeli var (sf araması: kullanıcı adı DanielZhabotinsky, indirilebilir, "CC Attribution").
