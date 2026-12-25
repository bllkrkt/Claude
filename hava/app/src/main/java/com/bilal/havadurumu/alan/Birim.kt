package com.bilal.havadurumu.alan

import kotlinx.serialization.Serializable
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.util.Locale
import kotlin.math.roundToInt

val TR: Locale = Locale.forLanguageTag("tr-TR")

@Serializable enum class SicaklikBirimi(val simge: String) { C("°C"), F("°F") }
@Serializable enum class HizBirimi(val simge: String) { KMS("km/s"), MS("m/s") }

object Birim {
    fun sicaklik(c: Double, b: SicaklikBirimi): Int = (if (b == SicaklikBirimi.F) c * 1.8 + 32 else c).roundToInt()

    /** "−3°": gerçek eksi işareti, "−0" asla çıkmaz. */
    fun derece(c: Double, b: SicaklikBirimi): String = sicaklik(c, b).let { if (it < 0) "−${-it}°" else "$it°" }

    /** Türkçe "km/s" kilometre bölü saattir. */
    fun hiz(ms: Double, b: HizBirimi): Int = (if (b == HizBirimi.KMS) ms * 3.6 else ms).roundToInt()
    fun hizYazi(ms: Double, b: HizBirimi) = "${hiz(ms, b)} ${b.simge}"

    fun yagis(mm: Double): String = when {
        mm <= 0.0 -> "0 mm"
        mm < 0.1 -> "<0,1 mm"
        mm < 10 -> ondalik(mm) + " mm"
        else -> "${mm.roundToInt()} mm"
    }

    fun ondalik(v: Double): String = String.format(TR, "%.1f", v).removeSuffix(",0")

    fun gorus(m: Double): String = if (m < 1000) "${(m / 50).roundToInt() * 50} m" else "${ondalik(if (m < 10000) m / 1000 else (m / 1000).roundToInt().toDouble())} km"

    private val YONLER = listOf("Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı")

    /** Rüzgârın estiği yön (nereden geldiği). */
    fun yon(derece: Double): String = YONLER[((derece % 360 + 360) % 360 / 45).roundToInt() % 8]

    fun uv(v: Double): String = when {
        v < 2.5 -> "Düşük"; v < 5.5 -> "Orta"; v < 7.5 -> "Yüksek"; v < 10.5 -> "Çok yüksek"; else -> "Aşırı"
    }

    fun disariTavsiyesi(e: Int): String = when {
        e <= 40 -> "Dışarıda spor yapmak için uygun."; e <= 60 -> "Çoğu kişi için sorun yok; astımın varsa uzun koşuyu kısalt."
        e <= 80 -> "Dışarıda ağır spor yapma, pencereyi uzun süre açık bırakma."; else -> "Dışarıda olabildiğince az kal, pencereleri kapalı tut."
    }

    /** Avrupa Hava Kalitesi Endeksi basamakları. */
    fun havaKalitesi(e: Int): String = when {
        e <= 20 -> "İyi"; e <= 40 -> "Makul"; e <= 60 -> "Orta"; e <= 80 -> "Kötü"; e <= 100 -> "Çok kötü"; else -> "Aşırı kötü"
    }
}

object Zaman {
    fun dilim(ad: String?): ZoneId = runCatching { ZoneId.of(ad) }.getOrElse { ZoneId.systemDefault() }
    fun gunNo(an: Long, z: ZoneId): Long = Instant.ofEpochMilli(an).atZone(z).toLocalDate().toEpochDay()
    private val SAAT = DateTimeFormatter.ofPattern("HH:mm", TR)
    private val GUN_AY = DateTimeFormatter.ofPattern("d MMMM", TR)
    private val GUN_AY_SAAT = DateTimeFormatter.ofPattern("d MMMM HH:mm", TR)
    fun saat(an: Long, z: ZoneId): String = Instant.ofEpochMilli(an).atZone(z).format(SAAT)
    fun gunAy(gun: Long): String = LocalDate.ofEpochDay(gun).format(GUN_AY)
    fun gunAdi(gun: Long, kisa: Boolean = false): String =
        LocalDate.ofEpochDay(gun).dayOfWeek.getDisplayName(if (kisa) TextStyle.SHORT else TextStyle.FULL, TR).replaceFirstChar { it.titlecase(TR) }

    fun gunBasligi(gun: Long, bugun: Long): String = when (gun - bugun) { 0L -> "Bugün"; 1L -> "Yarın"; else -> gunAdi(gun) }

    /** "14:20" ya da başka gündeyse "24 Aralık 14:20". */
    fun guncelleme(an: Long, simdi: Long, z: ZoneId = ZoneId.systemDefault()): String =
        if (gunNo(an, z) == gunNo(simdi, z)) saat(an, z) else Instant.ofEpochMilli(an).atZone(z).format(GUN_AY_SAAT)

    fun gunBasi(gun: Long, z: ZoneId): Long = LocalDate.ofEpochDay(gun).atStartOfDay(z).toInstant().toEpochMilli()
}
