package com.bilal.havadurumu

import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.*
import java.time.LocalDate
import java.time.ZoneId
import kotlin.math.cos
import kotlin.math.PI

fun kaynak(ad: String) = object {}.javaClass.getResource("/$ad")!!.readText()
val KADIKOY = Sehir("1", "Kadıköy", "", "İstanbul", "Türkiye", 40.9833, 29.0333, "Europe/Istanbul")

/** Belgedeki alan adlarıyla kurulmuş Open-Meteo yanıtı: 8 gün, saatlik. */
fun omYaniti(gun: LocalDate = LocalDate.of(2026, 12, 25), saat: Int = 14, taban: Double = 9.0, kod: Int = 61, gunduz: Int = 1): String {
    val z = ZoneId.of("Europe/Istanbul"); val b = gun.atStartOfDay(z).toEpochSecond(); val n = 192
    fun l(f: (Int) -> Any?) = (0 until n).joinToString(",", "[", "]") { f(it).toString() }
    fun g(f: (Int) -> Any?) = (0 until 8).joinToString(",", "[", "]") { f(it).toString() }
    fun c(i: Int) = taban - 4 * cos((i % 24 - 3) / 24.0 * 2 * PI) + i / 24 * .6
    val kodlar = listOf(kod, 3, 2, 0, 71, 95, 45, 63)
    return """{"latitude":41,"longitude":29,"utc_offset_seconds":10800,"timezone":"Europe/Istanbul",
"current":{"time":${b + saat * 3600},"interval":900,"temperature_2m":${taban + 3.4},"apparent_temperature":${taban + .8},"relative_humidity_2m":71,"precipitation":0.2,"weather_code":$kod,"is_day":$gunduz,"pressure_msl":1017.6,"wind_speed_10m":5.4,"wind_direction_10m":32,"wind_gusts_10m":11.2},
"hourly":{"time":${l { b + it * 3600L }},"temperature_2m":${l { c(it) }},"apparent_temperature":${l { c(it) - 2 }},"relative_humidity_2m":${l { 60 + it % 24 }},"precipitation_probability":${l { if (it % 24 in 15..22) 40 + it % 24 else 3 }},
"precipitation":${l { if (it % 24 in 15..22) (it % 5) * .5 else 0.0 }},"weather_code":${l { if (it < 24) (if (it in 15..22) kod else 3) else kodlar[it / 24] }},"pressure_msl":${l { 1018.0 - it * .5 }},"visibility":${l { if (it == n - 1) null else 24140 }},
"wind_speed_10m":${l { 4.0 + it % 6 }},"wind_direction_10m":${l { 32 }},"wind_gusts_10m":${l { 9.0 + it % 8 }},"uv_index":${l { if (it % 24 in 8..16) 1.8 else 0.0 }},"is_day":${l { if (it % 24 in 8..16) 1 else 0 }}},
"daily":{"time":${g { b + it * 86400L }},"weather_code":${kodlar},"temperature_2m_max":${g { taban + 4 + it * .6 }},"temperature_2m_min":${g { taban - 4 + it * .6 }},"sunrise":${g { b + it * 86400L + 8 * 3600 + 26 * 60 }},"sunset":${g { b + it * 86400L + 17 * 3600 + 41 * 60 }},
"precipitation_sum":${g { if (it % 2 == 0) 5.5 else 0.0 }},"precipitation_probability_max":${g { if (it % 2 == 0) 62 else 3 }},"uv_index_max":${g { 1.9 }},"wind_speed_10m_max":${g { 9.0 }},"wind_gusts_10m_max":${g { 16.0 }},"wind_direction_10m_dominant":${g { 32 }}}}"""
}

/** Adrese göre yanıt veren ve istekleri sayan sahte ağ. */
class SahteAg(val f: (String, Map<String, String>) -> Yanit) : Ag {
    val istekler = mutableListOf<Pair<String, Map<String, String>>>()
    override suspend fun al(adres: String, basliklar: Map<String, String>): Yanit { synchronized(istekler) { istekler += adres to basliklar }; return f(adres, basliklar) }
    fun say(parca: String) = istekler.count { parca in it.first }
}
