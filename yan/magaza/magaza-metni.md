# Efsane Yolu — Google Play mağaza metinleri

Buradaki metinleri Play Console'daki alanlara kopyala. `[KÖŞELİ PARANTEZ]` içini kendin doldur.

## Uygulama adı (en fazla 30 karakter)
- TR: **Efsane Yolu: Macera Oyunu**
- EN: **Efsane Yolu: Hero Platformer**

## Kısa açıklama (en fazla 80 karakter)
- TR: Koş, zıpla, savaş! 22 dev boss, 4 sınıf, internetsiz platform macerası.
- EN: Run, jump, fight! 22 giant bosses, 4 classes, a fully offline platformer.

## Uzun açıklama — Türkçe
Efsane Yolu, internetsiz oynanan yandan görünümlü bir aksiyon ve platform oyunudur. Koş, zıpla, duvarlardan sıçra, düşmanlarını biç ve köyüne umut taşı!

BEŞ KİTAPLIK MACERA
Zümrüt Orman'dan Lav Kalesi'ne, Mercan Kıyısı'ndan Yıldız Tahtı'na uzanan 22 bölüm. Her bölümün kendi havası, tuzakları, canlıları ve gizli geçitleri var.

22 DEV BOSS
Her boss'un kendine özgü saldırıları var. Duruşuna bak, saldırıyı önceden anla ve tam zamanında kaç.

4 SINIF
Savaşçı, Okçu, Büyücü ya da Suikastçı ol. İstediğin an değiştir; her biri farklı oynanır.

EŞYA TOPLA VE GÜÇLEN
7 nadirlik, setler ve özel güçler. Bul, birleştir, demircide güçlendir. Taktığın silah kahramanının elinde görünür!

KÖYÜN SENİNLE BÜYÜSÜN
Binaları geliştir. Yendiğin boss'ların heykelleri dikilir, kurtardığın köylüler meydana döner.

DAHA FAZLASI
Yoldaşlar, kostümler, günlük meydan okuma, Boss Arenası, Sonsuz Yol, Altın Avı ve Hayatta Kalma.

İNTERNETSİZ, REKLAMSIZ
Oyun internete bağlanmaz, reklam göstermez ve kişisel veri toplamaz. Türkçe ve İngilizce oynanır.

## Long description — English
Efsane Yolu ("Path of Legends") is a side-scrolling action platformer you can play fully offline. Run, jump, bounce off walls, cut through monsters and bring hope back to your village!

AN ADVENTURE IN FIVE BOOKS
22 chapters, from the Emerald Forest to the Lava Fortress, from the Coral Coast to the Star Throne. Every chapter has its own mood, traps, wildlife and secret passages.

22 GIANT BOSSES
Each boss has its own set of attacks. Watch the stance, read the attack and dodge at the right moment.

4 CLASSES
Be a Warrior, Archer, Mage or Assassin. Switch whenever you like; each one plays differently.

COLLECT GEAR, GROW STRONGER
7 rarities, gear sets and special powers. Find it, merge it, upgrade it at the smithy. The weapon you equip shows in your hero's hand!

A VILLAGE THAT GROWS WITH YOU
Upgrade the buildings. Statues of defeated bosses rise, and rescued villagers return to the square.

AND MORE
Companions, costumes, a daily challenge, Boss Arena, Endless Path, Gold Rush and Survival.

OFFLINE, NO ADS
The game never connects to the internet, shows no ads and collects no personal data. Available in Turkish and English.

## Kategori
- Oyun → Aksiyon (ya da Macera). Etiketler: Platform oyunu, Tek oyunculu, Çevrimdışı, Fantastik

## Görseller (bu klasörde hazır)
- `simge-512.png` → uygulama simgesi
- `tanitim-1024x500.png` (Türkçe), `tanitim-1024x500-en.png` (İngilizce) → öne çıkan görsel
- `tr/` ve `en/` → 8'er telefon ekran görüntüsü (1920×1080)
- Yeniden üretmek için: `node yan/araclar/magaza/uret.mjs`

## Formlar için cevaplar
- Veri güvenliği: veri toplanıyor mu **Hayır**, paylaşılıyor mu **Hayır**.
- Reklam: **Yok**. Uygulama içi satın alma: **Yok**. Erişim kısıtı (giriş vb.): **Yok**.
- İçerik derecelendirme: çizgi film tarzı fantastik şiddet; kan, kumar, sohbet, konum paylaşımı yok.
- Hedef kitle: 13 yaş ve üstü.
- Gizlilik politikası: `gizlilik.html` herkese açık bir adrese konup bağlantısı girilir. Önce içindeki `[İLETİŞİM E-POSTASI]` ve `[CONTACT EMAIL]` yerleri doldurulmalı.

## Senin yapman gerekenler
1. Play Console'da uygulamayı oluştur (Efsane Yolu, Türkçe, Oyun, Ücretsiz) ve koşulları kabul et.
2. Yeni bir yükleme anahtarı oluşturulacak; şifresi sende kalacak, depoya konmayacak. Depodaki `yol.keystore` Play için kullanılmaz.
3. Yeni anahtarla mağaza paketi (AAB) derlenip yüklenecek.
4. Kişisel hesapta yayından önce 12 kişiyle 14 günlük kapalı test gerekir.
5. Telefonundaki sürüm Play sürümüne güncellenemez: önce Ayarlar → Yedeği kaydet, sonra Play'den kur ve Yedekten yükle.
