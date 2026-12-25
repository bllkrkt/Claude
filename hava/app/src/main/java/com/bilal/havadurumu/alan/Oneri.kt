package com.bilal.havadurumu.alan

import java.time.Instant
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.roundToInt

private const val SA = 3_600_000L

/** "Ne giysem?": önümüzdeki 12 saatin hissedilenine, yağışına ve rüzgârına göre en çok üç kısa cümle. */
object Giyim {
    fun oneri(t: Tahmin, an: Long, b: SicaklikBirimi): List<String> {
        val simdi = t.simdiki(an) ?: return emptyList(); val z = Zaman.dilim(t.dilim)
        val l = listOf(simdi) + t.saatler.filter { it.an > an && it.an < an + 12 * SA }
        fun his(s: Saat) = s.hissedilen ?: s.sicaklik
        val dusuk = l.minOf(::his); val yuksek = l.maxOf(::his)
        val giysi = when {
            yuksek >= 33 -> "Çok sıcak: ince ve açık renk giyin, su almayı unutma"
            dusuk < 0 -> "Kalın mont, atkı ve eldiven giy"
            dusuk < 8 -> "Mont giy" + if (yuksek >= 16) ", gün içinde üstünü hafifletebilirsin" else ""
            dusuk < 14 -> if (yuksek >= 20) "Yanına bir ceket al, gün içinde tişört yeter" else "Ceket ya da kalın bir kazak giy"
            dusuk < 19 -> "İnce bir ceket ya da hırka al"
            else -> "Tişört yeter"
        }
        val enSoguk = l.minBy { it.sicaklik }
        val dusus = if (simdi.sicaklik - enSoguk.sicaklik >= 4) ", ${vakit(enSoguk.an, z)} ${Birim.derece(enSoguk.sicaklik, b)} olacak" else ""
        val akis = YagisAkisi.kur(t, an)?.takeIf { it.basi != null && it.basi < an + 12 * SA }
        val hamle = l.maxOf { it.hamle ?: 0.0 }; val uv = l.maxOf { it.uv ?: 0.0 }
        return listOfNotNull(
            "$giysi$dusus.",
            akis?.let { if (it.kar) "Kaymayan bir ayakkabı giy." else if (hamle >= 14) "Yağmurluk al, bu rüzgârda şemsiye zor açılır." else "Şemsiyeni unutma." },
            if (uv >= 5.5) "Güneş kremi sür." else null,
            if (akis == null && hamle >= 14) "Rüzgâr sert, rüzgâr geçirmeyen bir şey giy." else null,
        ).take(3)
    }

    private fun vakit(x: Long, z: java.time.ZoneId) = when (Instant.ofEpochMilli(x).atZone(z).hour) { in 5..10 -> "sabah"; in 11..16 -> "gün içinde"; in 17..21 -> "akşam"; else -> "gece" }
}

enum class Ugras(val ad: String) { YURUYUS("Yürüyüş"), BALIK("Balık tutma"), ARABA("Araba yıkama"), CAMASIR("Çamaşır kurutma") }

/** [gun] boşsa bu hafta uygun gün yok. */
class UygunGun(val ugras: Ugras, val gun: Long?, val neden: String)

object GunSecici {
    private const val ESIK = 55.0

    fun sec(t: Tahmin, an: Long, b: SicaklikBirimi, h: HizBirimi): List<UygunGun> {
        val z = Zaman.dilim(t.dilim); val bugun = Zaman.gunNo(an, z); val saat = Instant.ofEpochMilli(an).atZone(z).hour
        val hepsi = t.gunler.filter { it.gun >= bugun }.take(8); if (hepsi.size < 3) return emptyList()
        // Öğleden sonra geç olduysa bugün önerilmez.
        val adaylar = hepsi.filter { it.gun > bugun || saat < 15 }.take(7)
        return Ugras.entries.map { u ->
            val uygun = adaylar.mapNotNull { g ->
                val sonra = hepsi.filter { it.gun > g.gun }
                if (u == Ugras.ARABA && sonra.size < 2) null else g to puan(u, g, sonra, t.deniz?.dalga?.get(g.gun))
            }
            val en = uygun.maxByOrNull { (g, p) -> p - (g.gun - bugun) * .5 }
            if (en == null || en.second < ESIK) UygunGun(u, null, "Bu hafta uygun gün görünmüyor")
            else UygunGun(u, en.first.gun, neden(u, en.first, hepsi.filter { it.gun > en.first.gun }, t.deniz?.dalga?.get(en.first.gun), b, h))
        }
    }

    /** 0 kuru, 80 kesin yağışlı. */
    private fun yagis(g: Gun): Double { val mm = g.yagis ?: 0.0; return ((g.yagisIhtimali ?: if (mm >= .3) 70 else 0) * .55 + mm * 6).coerceAtMost(80.0) }
    private fun kuru(g: Gun) = yagis(g) < 25

    private fun puan(u: Ugras, g: Gun, sonra: List<Gun>, dalga: Double?): Double {
        val r = (g.ruzgar ?: 0.0) * 3.6; val c = g.enYuksek; val firtina = if (g.kod >= 95) 40 else 0
        return 100 - firtina - when (u) {
            Ugras.YURUYUS -> yagis(g) + max(0.0, abs(c - 19) - 5) * 3 + max(0.0, r - 20) * 1.5
            Ugras.BALIK -> yagis(g) * .8 + max(0.0, r - 14) * 3 + max(0.0, (dalga ?: 0.0) - .5) * 45 + max(0.0, 6 - c) * 3
            Ugras.ARABA -> yagis(g) + yagis(sonra[0]) * .7 + yagis(sonra[1]) * .4 + (if (c < 4) 50 else 0) + max(0.0, r - 35)
            Ugras.CAMASIR -> yagis(g) * 1.2 + max(0.0, 14 - c) * 2.5 + max(0.0, r - 35) * 1.5
        }
    }

    private fun neden(u: Ugras, g: Gun, sonra: List<Gun>, dalga: Double?, b: SicaklikBirimi, h: HizBirimi): String {
        val yag = if (kuru(g)) "kuru" else g.yagisIhtimali?.let { "yağış %$it" } ?: "biraz yağış"; val r = g.ruzgar?.let { "rüzgâr ${Birim.hizYazi(it, h)}" }; val c = Birim.derece(g.enYuksek, b)
        val n = sonra.takeWhile(::kuru).size
        return when (u) {
            Ugras.BALIK -> listOfNotNull(yag, r, dalga?.let { "dalga ${Birim.ondalik((it * 10).roundToInt() / 10.0)} m" })
            Ugras.ARABA -> listOf(yag, if (n > 0) "sonraki $n gün de kuru" else c)
            else -> listOfNotNull(yag, c, r)
        }.joinToString(", ").replaceFirstChar { it.titlecase(TR) }
    }
}

@kotlinx.serialization.Serializable
enum class Polen(val ad: String, private val orta: Int, private val yuksek: Int, private val cok: Int) {
    CIMEN("Çimen", 5, 20, 200), ZEYTIN("Zeytin", 15, 90, 1500), HUS("Huş ağacı", 15, 90, 1500), KIZILAGAC("Kızılağaç", 15, 90, 1500), PELIN("Pelin otu", 10, 50, 500), AMBROSIA("Ambrosia", 10, 50, 500);

    /** 0 yok, 1 az, 2 orta, 3 yüksek, 4 çok yüksek (metreküpte tane). */
    fun duzey(v: Double) = when { v < 1 -> 0; v < orta -> 1; v < yuksek -> 2; v < cok -> 3; else -> 4 }
    companion object { val DUZEY = listOf("Yok", "Az", "Orta", "Yüksek", "Çok yüksek") }
}
