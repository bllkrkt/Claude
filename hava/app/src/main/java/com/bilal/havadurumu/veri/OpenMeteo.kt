package com.bilal.havadurumu.veri

import com.bilal.havadurumu.alan.*
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.time.ZoneId
import java.util.Locale

val JSON = Json { ignoreUnknownKeys = true; explicitNulls = false; coerceInputValues = true }

/** Koordinat en çok 4 ondalık: MET Norway fazlasını 403 ile geri çevirir. */
fun koordinat(v: Double): String = String.format(Locale.ROOT, "%.4f", v).trimEnd('0').trimEnd('.')

class OpenMeteo(private val ag: Ag) {
    suspend fun al(s: Sehir, an: Long): Tahmin {
        fun adres(ceyrek: String) = "https://api.open-meteo.com/v1/forecast?latitude=${koordinat(s.enlem)}&longitude=${koordinat(s.boylam)}" +
                "&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,is_day,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m" +
                "&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,weather_code,pressure_msl,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,is_day" +
                "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant" +
                ceyrek + "&wind_speed_unit=ms&timeformat=unixtime&timezone=auto&forecast_days=8"
        var y = ag.al(adres("&minutely_15=precipitation&forecast_minutely_15=48"), emptyMap())
        // 15 dakikalık yağış olmazsa olmaz değil: istek reddedilirse onsuz alınır.
        if (y.kod == 400) y = ag.al(adres(""), emptyMap())
        if (y.kod != 200) throw SunucuHatasi(y.kod, y.govde.take(200))
        return cevir(y.govde, an)
    }

    companion object {
        fun cevir(govde: String, an: Long): Tahmin {
            val r = JSON.decodeFromString<Cevap>(govde)
            val dilim = if (runCatching { ZoneId.of(r.timezone) }.isSuccess) r.timezone else ZoneId.ofOffset("UTC", java.time.ZoneOffset.ofTotalSeconds(r.fark)).id
            val z = ZoneId.of(dilim); val h = r.hourly; val g = r.daily
            val saatler = h.time.indices.mapNotNull { i ->
                val c = h.sicaklik.getOrNull(i) ?: return@mapNotNull null
                // Yağış, ihtimal ve UV "önceki saat" için verilir: kaydın kendi saatine kaydırılır.
                Saat(
                    an = h.time[i] * 1000, sicaklik = c, hissedilen = h.hissedilen.getOrNull(i), nem = h.nem.getOrNull(i),
                    yagisIhtimali = h.ihtimal.getOrNull(i + 1)?.toInt(), yagis = h.yagis.getOrNull(i + 1), kod = h.kod.getOrNull(i) ?: 3,
                    basinc = h.basinc.getOrNull(i), gorus = h.gorus.getOrNull(i), ruzgar = h.ruzgar.getOrNull(i), yon = h.yon.getOrNull(i),
                    hamle = h.hamle.getOrNull(i), uv = h.uv.getOrNull(i + 1), gunduz = h.gunduz.getOrNull(i) != 0,
                )
            }
            val gunler = g.time.indices.mapNotNull { i ->
                val hi = g.yuksek.getOrNull(i) ?: return@mapNotNull null; val lo = g.dusuk.getOrNull(i) ?: return@mapNotNull null
                Gun(
                    gun = Zaman.gunNo(g.time[i] * 1000 + 6 * 3_600_000L, z), enYuksek = hi, enDusuk = lo, kod = g.kod.getOrNull(i) ?: 3,
                    dogus = g.dogus.getOrNull(i)?.takeIf { it > 0 }?.times(1000), batis = g.batis.getOrNull(i)?.takeIf { it > 0 }?.times(1000),
                    yagis = g.yagis.getOrNull(i), yagisIhtimali = g.ihtimal.getOrNull(i)?.toInt(), uv = g.uv.getOrNull(i),
                    ruzgar = g.ruzgar.getOrNull(i), hamle = g.hamle.getOrNull(i), yon = g.yon.getOrNull(i),
                )
            }
            if (saatler.isEmpty() || gunler.isEmpty()) throw SunucuHatasi(200, "boş tahmin")
            val c = r.current; val en = saatler.lastOrNull { it.an <= c.time * 1000 } ?: saatler.first()
            val simdi = Saat(
                an = c.time * 1000, sicaklik = c.sicaklik ?: en.sicaklik, hissedilen = c.hissedilen ?: en.hissedilen, nem = c.nem ?: en.nem,
                yagisIhtimali = en.yagisIhtimali, yagis = en.yagis, kod = c.kod ?: en.kod, basinc = c.basinc ?: en.basinc, gorus = en.gorus,
                ruzgar = c.ruzgar ?: en.ruzgar, yon = c.yon ?: en.yon, hamle = c.hamle ?: en.hamle, uv = en.uv, gunduz = c.gunduz?.let { it != 0 } ?: en.gunduz,
            )
            // 15 dakikalık yağış da "önceki 15 dakika" için verilir.
            val ceyrek = r.ceyrek?.let { q -> q.time.indices.mapNotNull { i -> q.yagis.getOrNull(i)?.let { Ceyrek((q.time[i] - 900) * 1000, it) } } }.orEmpty()
            return Tahmin(Kaynak.OPEN_METEO, an, an + 60_000L, null, dilim, simdi, saatler, gunler, ceyrekler = ceyrek)
        }
    }

    @Serializable class Cevap(val timezone: String = "UTC", @SerialName("utc_offset_seconds") val fark: Int = 0, val current: Anlik, val hourly: Saatlik, val daily: Gunluk, @SerialName("minutely_15") val ceyrek: Ceyreklik? = null)
    @Serializable class Ceyreklik(val time: List<Long> = emptyList(), @SerialName("precipitation") val yagis: List<Double?> = emptyList())

    @Serializable class Anlik(
        val time: Long, @SerialName("temperature_2m") val sicaklik: Double? = null, @SerialName("apparent_temperature") val hissedilen: Double? = null,
        @SerialName("relative_humidity_2m") val nem: Double? = null, @SerialName("weather_code") val kod: Int? = null, @SerialName("is_day") val gunduz: Int? = null,
        @SerialName("pressure_msl") val basinc: Double? = null, @SerialName("wind_speed_10m") val ruzgar: Double? = null,
        @SerialName("wind_direction_10m") val yon: Double? = null, @SerialName("wind_gusts_10m") val hamle: Double? = null,
    )

    @Serializable class Saatlik(
        val time: List<Long>, @SerialName("temperature_2m") val sicaklik: List<Double?> = emptyList(), @SerialName("apparent_temperature") val hissedilen: List<Double?> = emptyList(),
        @SerialName("relative_humidity_2m") val nem: List<Double?> = emptyList(), @SerialName("precipitation_probability") val ihtimal: List<Double?> = emptyList(),
        @SerialName("precipitation") val yagis: List<Double?> = emptyList(), @SerialName("weather_code") val kod: List<Int?> = emptyList(),
        @SerialName("pressure_msl") val basinc: List<Double?> = emptyList(), @SerialName("visibility") val gorus: List<Double?> = emptyList(),
        @SerialName("wind_speed_10m") val ruzgar: List<Double?> = emptyList(), @SerialName("wind_direction_10m") val yon: List<Double?> = emptyList(),
        @SerialName("wind_gusts_10m") val hamle: List<Double?> = emptyList(), @SerialName("uv_index") val uv: List<Double?> = emptyList(), @SerialName("is_day") val gunduz: List<Int?> = emptyList(),
    )

    @Serializable class Gunluk(
        val time: List<Long>, @SerialName("weather_code") val kod: List<Int?> = emptyList(), @SerialName("temperature_2m_max") val yuksek: List<Double?> = emptyList(),
        @SerialName("temperature_2m_min") val dusuk: List<Double?> = emptyList(), @SerialName("sunrise") val dogus: List<Long?> = emptyList(), @SerialName("sunset") val batis: List<Long?> = emptyList(),
        @SerialName("precipitation_sum") val yagis: List<Double?> = emptyList(), @SerialName("precipitation_probability_max") val ihtimal: List<Double?> = emptyList(),
        @SerialName("uv_index_max") val uv: List<Double?> = emptyList(), @SerialName("wind_speed_10m_max") val ruzgar: List<Double?> = emptyList(),
        @SerialName("wind_gusts_10m_max") val hamle: List<Double?> = emptyList(), @SerialName("wind_direction_10m_dominant") val yon: List<Double?> = emptyList(),
    )
}

class HavaKalitesiServisi(private val ag: Ag) {
    suspend fun al(s: Sehir): HavaKalitesi? {
        val y = ag.al(
            "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${koordinat(s.enlem)}&longitude=${koordinat(s.boylam)}" +
                "&current=european_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&timeformat=unixtime&timezone=auto", emptyMap(),
        )
        if (y.kod != 200) throw SunucuHatasi(y.kod, y.govde.take(200))
        return cevir(y.govde)
    }

    companion object {
        fun cevir(govde: String): HavaKalitesi? = JSON.decodeFromString<Cevap>(govde).current.let { c ->
            c.endeks?.let { HavaKalitesi(c.time * 1000, it.toInt(), c.pm25, c.pm10, c.ozon, c.no2, listOf(Polen.KIZILAGAC to c.kizilagac, Polen.HUS to c.hus, Polen.CIMEN to c.cimen, Polen.PELIN to c.pelin, Polen.ZEYTIN to c.zeytin, Polen.AMBROSIA to c.ambrosia).mapNotNull { (p, v) -> v?.let { p to it } }.toMap()) }
        }
    }

    @Serializable class Cevap(val current: Anlik)
    @Serializable class Anlik(
        val time: Long, @SerialName("european_aqi") val endeks: Double? = null, @SerialName("pm2_5") val pm25: Double? = null,
        val pm10: Double? = null, @SerialName("ozone") val ozon: Double? = null, @SerialName("nitrogen_dioxide") val no2: Double? = null,
        @SerialName("alder_pollen") val kizilagac: Double? = null, @SerialName("birch_pollen") val hus: Double? = null, @SerialName("grass_pollen") val cimen: Double? = null,
        @SerialName("mugwort_pollen") val pelin: Double? = null, @SerialName("olive_pollen") val zeytin: Double? = null, @SerialName("ragweed_pollen") val ambrosia: Double? = null,
    )
}

/** En yakın deniz noktasının dalgası. Uzaktaysa (30 km) boş döner: iç şehirde "dalga" yazmasın. */
class DenizServisi(private val ag: Ag) {
    suspend fun al(s: Sehir, an: Long): Deniz {
        val y = ag.al("https://marine-api.open-meteo.com/v1/marine?latitude=${koordinat(s.enlem)}&longitude=${koordinat(s.boylam)}&daily=wave_height_max&timeformat=unixtime&timezone=auto&forecast_days=8&cell_selection=sea", emptyMap())
        if (y.kod != 200) throw SunucuHatasi(y.kod, y.govde.take(200))
        return cevir(y.govde, s, an)
    }

    companion object {
        fun cevir(govde: String, s: Sehir, an: Long): Deniz {
            val r = JSON.decodeFromString<Cevap>(govde); val z = Zaman.dilim(r.timezone)
            val dy = (r.latitude - s.enlem) * 111; val dx = (r.longitude - s.boylam) * 111 * kotlin.math.cos(Math.toRadians(s.enlem))
            if (dx * dx + dy * dy > 30 * 30) return Deniz(an)
            return Deniz(an, r.daily.time.indices.mapNotNull { i -> r.daily.dalga.getOrNull(i)?.let { Zaman.gunNo(r.daily.time[i] * 1000 + 6 * 3_600_000L, z) to it } }.toMap())
        }
    }

    @Serializable class Cevap(val latitude: Double, val longitude: Double, val timezone: String = "UTC", val daily: Gunluk)
    @Serializable class Gunluk(val time: List<Long> = emptyList(), @SerialName("wave_height_max") val dalga: List<Double?> = emptyList())
}
