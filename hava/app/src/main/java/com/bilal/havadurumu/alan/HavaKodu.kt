package com.bilal.havadurumu.alan

/** Sahnenin çizdiği hava. Referans widget'taki "kind" ile aynı. */
enum class Hava { ACIK, PARCALI, BULUTLU, YAGMUR, FIRTINA, KAR, SIS }

/** WMO hava kodları; adlar referans widget'tan. */
object HavaKodu {
    private class Satir(val kod: Int, val hava: Hava, val ad: String, val gunduzAdi: String = ad)

    private val TABLO = listOf(
        Satir(0, Hava.ACIK, "Açık", "Güneşli"),
        Satir(2, Hava.PARCALI, "Parçalı bulutlu"),
        Satir(3, Hava.BULUTLU, "Bulutlu"),
        Satir(45, Hava.SIS, "Sisli"),
        Satir(51, Hava.YAGMUR, "Çisenti"),
        Satir(56, Hava.YAGMUR, "Donan yağmur"),
        Satir(61, Hava.YAGMUR, "Hafif yağmur"),
        Satir(63, Hava.YAGMUR, "Yağmurlu"),
        Satir(65, Hava.YAGMUR, "Yoğun yağmur"),
        Satir(66, Hava.YAGMUR, "Donan yağmur"),
        Satir(68, Hava.KAR, "Karla karışık"),
        Satir(71, Hava.KAR, "Hafif kar"),
        Satir(73, Hava.KAR, "Karlı"),
        Satir(75, Hava.KAR, "Yoğun kar"),
        Satir(77, Hava.KAR, "Karlı"),
        Satir(80, Hava.YAGMUR, "Sağanak"),
        Satir(82, Hava.YAGMUR, "Yoğun yağmur"),
        Satir(85, Hava.KAR, "Kar sağanağı"),
        Satir(95, Hava.FIRTINA, "Gök gürültülü"),
        Satir(96, Hava.FIRTINA, "Dolulu fırtına"),
    )

    private fun satir(kod: Int) = TABLO.last { it.kod <= kod.coerceAtLeast(0) }
    fun hava(kod: Int): Hava = satir(kod).hava
    fun ad(kod: Int, gunduz: Boolean): String = satir(kod).let { if (gunduz) it.gunduzAdi else it.ad }

    private val SIMGELER = listOf(
        "thunder" to 95, "sleet" to 68, "heavysnow" to 75, "lightsnow" to 71, "snow" to 73,
        "heavyrain" to 65, "lightrain" to 61, "rain" to 63, "fog" to 45, "partlycloudy" to 2, "cloudy" to 3,
    )

    /** MET Norway simge adını WMO koduna çevirir. */
    fun metSimgesi(simge: String): Int = SIMGELER.firstOrNull { it.first in simge }?.second ?: 0
}
