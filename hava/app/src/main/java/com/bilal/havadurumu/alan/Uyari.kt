package com.bilal.havadurumu.alan

import kotlin.math.max
import kotlin.math.min

/** Gönderilecek bildirim. [anahtar] aynı haberin yinelenmesini önler, [ara] en az bekleme süresidir. */
data class Uyari(val anahtar: String, val baslik: String, val metin: String, val ara: Long)

const val RESMI_DEGIL = "Bu bir tahmindir, resmî uyarı değildir."

/** Tahminden bildirim çıkarır; Android'den habersizdir. */
object UyariKurallari {
    private const val SA = 3_600_000L
    const val YAGMUR_IHTIMAL = 60
    const val DON = 0.0; const val RUZGAR = 13.9; const val HAMLE = 17.0

    private fun Saat.kapsar(bas: Long, son: Long) = an < son && an + sure * SA > bas
    private fun Saat.yagisli() = (yagis ?: 0.0) >= .1 || HavaKodu.hava(kod).let { it == Hava.YAGMUR || it == Hava.FIRTINA || it == Hava.KAR }

    fun ozet(ad: String, t: Tahmin, an: Long, b: SicaklikBirimi, h: HizBirimi): Uyari? {
        val z = Zaman.dilim(t.dilim); val g = t.gunler.firstOrNull { it.gun == Zaman.gunNo(an, z) } ?: return null; val simdi = t.simdiki(an)
        val yuksek = max(g.enYuksek, simdi?.sicaklik ?: g.enYuksek); val dusuk = min(g.enDusuk, simdi?.sicaklik ?: g.enDusuk)
        val yagis = when { g.yagisIhtimali != null && g.yagisIhtimali >= 20 -> "Yağış ihtimali %${g.yagisIhtimali}" + ((g.yagis ?: 0.0).takeIf { it >= .1 }?.let { ", ${Birim.yagis(it)}" } ?: ""); g.yagisIhtimali == null && (g.yagis ?: 0.0) >= .1 -> "Beklenen yağış ${Birim.yagis(g.yagis!!)}"; else -> "Yağış beklenmiyor" }
        return Uyari("ozet", "$ad: ${HavaKodu.ad(g.kod, true)}", listOfNotNull("En yüksek ${Birim.derece(yuksek, b)}, en düşük ${Birim.derece(dusuk, b)}", yagis, g.ruzgar?.let { "Rüzgâr en çok ${Birim.hizYazi(it, h)}" }).joinToString(". ") + ".", 0)
    }

    /** Şu an kuruysa ve iki saat içinde yağış olasıysa. */
    fun yagmur(ad: String, t: Tahmin, an: Long): Uyari? {
        val simdi = t.simdiki(an) ?: return null; if (simdi.yagisli()) return null
        val s = t.saatler.filter { it.kapsar(an, an + 2 * SA) }.firstOrNull { if (it.yagisIhtimali != null) it.yagisIhtimali >= YAGMUR_IHTIMAL else (it.yagis ?: 0.0) >= .3 * it.sure } ?: return null
        val kar = HavaKodu.hava(s.kod) == Hava.KAR; val ne = if (kar) "kar" else "yağmur"
        val zaman = if (s.an <= an) "Bir saat içinde" else "Saat ${Zaman.saat(s.an, Zaman.dilim(t.dilim))} gibi"
        return Uyari("yagmur", if (kar) "$ad: yakında kar yağabilir" else "$ad: yakında yağmur yağabilir", "$zaman $ne bekleniyor" + (s.yagisIhtimali?.let { " (ihtimal %$it)" } ?: "") + ". $RESMI_DEGIL", 6 * SA)
    }

    /** Önümüzdeki 24 saatte don, kuvvetli rüzgâr, fırtına. */
    fun sert(ad: String, t: Tahmin, an: Long, b: SicaklikBirimi, h: HizBirimi): List<Uyari> {
        val l = t.saatler.filter { it.kapsar(an, an + 24 * SA) }; val z = Zaman.dilim(t.dilim); if (l.isEmpty()) return emptyList()
        fun saat(s: Saat) = Zaman.gunBasligi(Zaman.gunNo(max(s.an, an), z), Zaman.gunNo(an, z)).lowercase(TR) + " ${Zaman.saat(max(s.an, an), z)}"
        return listOfNotNull(
            l.firstOrNull { it.kod >= 95 }?.let { Uyari("firtina", "$ad: fırtına bekleniyor", "Gök gürültülü fırtına tahmini: ${saat(it)} civarı. $RESMI_DEGIL", 20 * SA) },
            l.filter { (it.hamle ?: 0.0) >= HAMLE || (it.ruzgar ?: 0.0) >= RUZGAR }.maxByOrNull { max(it.hamle ?: 0.0, it.ruzgar ?: 0.0) }?.let { Uyari("ruzgar", "$ad: kuvvetli rüzgâr bekleniyor", "${Birim.hizYazi(max(it.hamle ?: 0.0, it.ruzgar ?: 0.0), h)} hıza ulaşabilir, en kuvvetli ${saat(it)} civarı. $RESMI_DEGIL", 20 * SA) },
            l.minBy { it.sicaklik }.takeIf { it.sicaklik <= DON }?.let { Uyari("don", "$ad: don bekleniyor", "Sıcaklık ${saat(it)} civarı ${Birim.derece(it.sicaklik, b)} olabilir. $RESMI_DEGIL", 20 * SA) },
        )
    }

    /** Yakında gönderilmiş olanlar elenir. */
    fun yeni(l: List<Uyari>, gonderilen: Map<String, Long>, an: Long) = l.filter { u -> gonderilen[u.anahtar]?.let { an - it !in 0 until u.ara } ?: true }

    /** Seçilen saatin bir sonraki gelişi. */
    fun sonrakiOzet(dakika: Int, an: Long, z: java.time.ZoneId): Long {
        val simdi = java.time.Instant.ofEpochMilli(an).atZone(z); val bugun = simdi.toLocalDate().atTime(dakika / 60, dakika % 60).atZone(z)
        return (if (bugun.isAfter(simdi)) bugun else simdi.toLocalDate().plusDays(1).atTime(dakika / 60, dakika % 60).atZone(z)).toInstant().toEpochMilli()
    }
}
