package com.bilal.havadurumu.alan

import kotlin.math.*

/** Gün doğumu ve batımı hesabı (NOAA). Yedek kaynak bu bilgiyi vermediği için telefonda hesaplanır. */
object Gunes {
    private const val GUN = 86_400_000.0

    /** (doğuş, batış) epoch ms; kutup gündüzü ya da gecesinde null. */
    fun hesapla(gun: Long, enlem: Double, boylam: Double): Pair<Long, Long>? {
        val r = PI / 180
        val n = gun + 2440587.5 - 2451545.0 + 0.5 // yerel öğleye yakın
        val j = n - boylam / 360
        val m = (357.5291 + 0.98560028 * j).mod(360.0)
        val c = 1.9148 * sin(m * r) + 0.02 * sin(2 * m * r) + 0.0003 * sin(3 * m * r)
        val l = (m + c + 180 + 102.9372).mod(360.0)
        val ogle = 2451545.0 + j + 0.0053 * sin(m * r) - 0.0069 * sin(2 * l * r)
        val egim = asin(sin(l * r) * sin(23.4397 * r))
        val cosA = (sin(-0.833 * r) - sin(enlem * r) * sin(egim)) / (cos(enlem * r) * cos(egim))
        if (cosA !in -1.0..1.0) return null
        val yari = acos(cosA) / r / 360
        fun ms(jd: Double) = ((jd - 2440587.5) * GUN).roundToLong()
        return ms(ogle - yari) to ms(ogle + yari)
    }
}

enum class Faz { SAFAK, GUNDUZ, GUNBATIMI, GECE }

object FazHesabi {
    private const val PARILTI = 35 * 60_000L

    fun faz(an: Long, gunler: List<Gun>, gunduzMu: Boolean): Faz {
        val g = gunler.filter { it.dogus != null && it.batis != null && it.batis > it.dogus }
        for (x in g) {
            val d = x.dogus!!; val b = x.batis!!
            if (an >= d - PARILTI && an < d + PARILTI) return Faz.SAFAK
            if (an >= b - PARILTI && an < b + PARILTI) return Faz.GUNBATIMI
        }
        val yakin = g.any { abs(it.dogus!! - an) < 86_400_000L }
        val gunduz = if (yakin) g.any { an >= it.dogus!! && an < it.batis!! } else gunduzMu
        return if (gunduz) Faz.GUNDUZ else Faz.GECE
    }
}

/** Hissedilen sıcaklık (Avustralya formülü): yedek kaynakta hazır gelmez. */
fun hissedilen(c: Double, nem: Double?, ruzgar: Double?): Double? {
    if (nem == null || ruzgar == null) return null
    val e = nem / 100 * 6.105 * exp(17.27 * c / (237.7 + c))
    return c + 0.33 * e - 0.7 * ruzgar - 4.0
}

/** Şu anki değer: ölçüm bir saatten eskiyse içinde bulunduğumuz saatin tahmini. */
fun Tahmin.simdiki(an: Long): Saat? {
    val s = saatler.lastOrNull { it.an <= an }
    if (simdi.an >= (s?.an ?: 0) && an - simdi.an < 3_600_000L) return simdi
    return s?.takeIf { an < it.an + it.sure * 3_600_000L }
}
