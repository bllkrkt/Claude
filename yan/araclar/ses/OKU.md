# Ses atölyesi (v33)
Müzikler ve efektler hazır kayıt kullanılmadan, numpy/scipy ile üretilir. Gerekenler: python3, numpy, scipy, ffmpeg (libvorbis).

- `calgi.py`: çalgılar (saz, ud, ney, flüt, arp, yaylı, boru, koro, müzik kutusu, davullar…), yankı odası, tepe sınırlayıcı.
- `muzik.py`: besteler. `python3 muzik.py <klasör> [t f c …]` → `<ad>.ogg`. Ezgi gam derecesiyle yazılır ("5:4" = 5. derece, 4 onaltılık). `EZ` = Efsane Yolu ezgisi, neredeyse her parçada başka kılıkta geçer. Sondan taşan kuyruk başa eklenir, döngü dikişsizdir.
- `efekt.py`: efektler. `python3 efekt.py <klasör>` → `<ad><no>.ogg`.

Parçalar: t menü, f orman, c mağara, m kıyı/gizemli, d çöl (hicaz), l kale/lav, o Oyuncak Diyarı, r rüya valsi, b ve b2 boss, bf son boss (Kadim Gölge, Rüya Hırsızı).
Üretince: müzikleri `yan/src/main/assets/ses/muzik/`, efektleri `ses/sfx/` içine kopyala. Yeni efekt adı `SFXN` + `SFXV`'ye, yeni müzik `MFK` + `MZM`/`SC`'ye (yedek sentez) eklenir. Seviye hedefi: müzik -18 LUFS (boss -16,5), efekt tepe yaklaşık -4 dB; oyundaki ses oranı `SFXV`.
