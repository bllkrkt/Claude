package com.bilal.havadurumu.alan

import kotlinx.serialization.Serializable

/** Birimler hep aynı saklanır: °C, m/s, mm, hPa, metre, epoch milisaniye. Çevirme yalnız gösterirken yapılır. */
@Serializable
data class Sehir(
    val id: String,
    val ad: String,
    val ilce: String = "",
    val il: String = "",
    val ulke: String = "",
    val enlem: Double,
    val boylam: Double,
    val dilim: String? = null,
    val konumdan: Boolean = false,
) {
    /** "Kadıköy · İstanbul, Türkiye": ad yinelenmez. */
    val altSatir: String
        get() = listOf(ilce, il, ulke).filter { it.isNotBlank() && it != ad }.distinct().joinToString(", ")
}

@Serializable
enum class Kaynak(val ad: String) { OPEN_METEO("Open-Meteo"), MET_NORWAY("MET Norway") }

@Serializable
data class Saat(
    val an: Long,
    val sicaklik: Double,
    val hissedilen: Double? = null,
    val nem: Double? = null,
    val yagisIhtimali: Int? = null,
    val yagis: Double? = null,
    val kod: Int = 3,
    val basinc: Double? = null,
    val gorus: Double? = null,
    val ruzgar: Double? = null,
    val yon: Double? = null,
    val hamle: Double? = null,
    val uv: Double? = null,
    val gunduz: Boolean = true,
    /** Bu kaydın kapsadığı süre (saat). MET Norway ileri günlerde 6 saatlik verir. */
    val sure: Int = 1,
)

@Serializable
data class Gun(
    /** Yerel tarih, 1970'ten beri gün sayısı. */
    val gun: Long,
    val enYuksek: Double,
    val enDusuk: Double,
    val kod: Int,
    val dogus: Long? = null,
    val batis: Long? = null,
    val yagis: Double? = null,
    val yagisIhtimali: Int? = null,
    val uv: Double? = null,
    val ruzgar: Double? = null,
    val hamle: Double? = null,
    val yon: Double? = null,
)

@Serializable
data class HavaKalitesi(
    val an: Long,
    val endeks: Int,
    val pm25: Double? = null,
    val pm10: Double? = null,
    val ozon: Double? = null,
    val no2: Double? = null,
    /** Metreküpte polen tanesi. Yalnız Avrupa ve çevresi için gelir. */
    val polen: Map<Polen, Double> = emptyMap(),
)

/** Denizdeki günlük en yüksek dalga (metre), gün numarasına göre. Yakında deniz yoksa boş. */
@Serializable
data class Deniz(val an: Long, val dalga: Map<Long, Double> = emptyMap())

/** [an] ile başlayan 15 dakikadaki yağış, mm. */
@Serializable
data class Ceyrek(val an: Long, val yagis: Double)

@Serializable
data class Tahmin(
    val kaynak: Kaynak,
    /** Verinin sunucudan alındığı an. */
    val alindi: Long,
    /** Bu andan önce aynı istek yinelenmez (MET Norway Expires başlığı). */
    val gecerli: Long,
    val sonDegisti: String? = null,
    val dilim: String,
    val simdi: Saat,
    val saatler: List<Saat>,
    val gunler: List<Gun>,
    val havaKalitesi: HavaKalitesi? = null,
    /** Önümüzdeki 12 saatin 15 dakikalık yağışı; yedek kaynakta yok. */
    val ceyrekler: List<Ceyrek> = emptyList(),
    val deniz: Deniz? = null,
)
