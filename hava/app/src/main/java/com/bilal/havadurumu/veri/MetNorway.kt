package com.bilal.havadurumu.veri

import com.bilal.havadurumu.alan.*
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import java.time.Instant
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter

/** Yedek kaynak. Yağış ihtimali, UV ve görüş mesafesi vermez; gün doğumu, batımı ve hissedilen telefonda hesaplanır. */
class MetNorway(private val ag: Ag) {
    /** [eski] MET'ten gelmiş önceki tahmindir: Expires dolmadan istek atılmaz, sonra If-Modified-Since ile sorulur. */
    suspend fun al(s: Sehir, an: Long, eski: Tahmin?): Tahmin {
        val once = eski?.takeIf { it.kaynak == Kaynak.MET_NORWAY }
        if (once != null && an < once.gecerli) return once
        val y = ag.al(
            "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${koordinat(s.enlem)}&lon=${koordinat(s.boylam)}",
            once?.sonDegisti?.let { mapOf("If-Modified-Since" to it) } ?: emptyMap(),
        )
        val gecerli = tarih(y.basliklar["expires"]) ?: (an + 30 * 60_000L)
        if (y.kod == 304 && once != null) return once.copy(alindi = an, gecerli = gecerli)
        if (y.kod != 200 && y.kod != 203) throw SunucuHatasi(y.kod, y.govde.take(200))
        return cevir(y.govde, s, an).copy(gecerli = gecerli, sonDegisti = y.basliklar["last-modified"])
    }

    companion object {
        fun tarih(s: String?): Long? = s?.let { runCatching { ZonedDateTime.parse(it, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant().toEpochMilli() }.getOrNull() }

        fun cevir(govde: String, s: Sehir, an: Long): Tahmin {
            val z = Zaman.dilim(s.dilim)
            val hepsi = JSON.decodeFromString<Cevap>(govde).properties.timeseries.mapNotNull { k ->
                val d = k.data.instant.details; val c = d.sicaklik ?: return@mapNotNull null
                val sure = if (k.data.bir != null) 1 else if (k.data.alti != null) 6 else return@mapNotNull null
                val p = (k.data.bir ?: k.data.alti)!!
                val t = Instant.parse(k.time).toEpochMilli(); val simge = p.summary?.symbol_code.orEmpty()
                val gun = Gunes.hesapla(Zaman.gunNo(t, z), s.enlem, s.boylam)
                Saat(
                    an = t, sicaklik = c, hissedilen = hissedilen(c, d.nem, d.ruzgar), nem = d.nem, yagis = p.details?.yagis, kod = HavaKodu.metSimgesi(simge),
                    basinc = d.basinc, ruzgar = d.ruzgar, yon = d.yon, sure = sure,
                    gunduz = if ("_day" in simge) true else if ("_night" in simge) false else gun?.let { t in it.first..it.second } ?: true,
                )
            }
            if (hepsi.isEmpty()) throw SunucuHatasi(200, "boş tahmin")
            val gunler = hepsi.groupBy { Zaman.gunNo(it.an, z) }.entries.filterIndexed { i, (_, l) -> i == 0 || l.size > 2 }.take(8).map { (g, l) ->
                val gunduz = l.filter { it.gunduz }.ifEmpty { l }; val gunes = Gunes.hesapla(g, s.enlem, s.boylam); val sert = l.maxByOrNull { it.ruzgar ?: 0.0 }
                Gun(
                    gun = g, enYuksek = l.maxOf { it.sicaklik }, enDusuk = l.minOf { it.sicaklik }, kod = gunduz.maxOf { it.kod },
                    dogus = gunes?.first, batis = gunes?.second, yagis = l.sumOf { it.yagis ?: 0.0 }, ruzgar = sert?.ruzgar, yon = sert?.yon,
                )
            }
            val simdi = hepsi.lastOrNull { it.an <= an } ?: hepsi.first()
            return Tahmin(Kaynak.MET_NORWAY, an, an, null, z.id, simdi, hepsi.filter { it.an < an + 8 * 86_400_000L }, gunler)
        }
    }

    @Serializable class Cevap(val properties: Ozellik)
    @Serializable class Ozellik(val timeseries: List<Kayit>)
    @Serializable class Kayit(val time: String, val data: Veri)
    @Serializable class Veri(val instant: Anlik, @SerialName("next_1_hours") val bir: Donem? = null, @SerialName("next_6_hours") val alti: Donem? = null)
    @Serializable class Anlik(val details: Ayrinti)
    @Serializable class Donem(val summary: Ozet? = null, val details: DonemAyrinti? = null)
    @Serializable class Ozet(val symbol_code: String = "")
    @Serializable class DonemAyrinti(@SerialName("precipitation_amount") val yagis: Double? = null)
    @Serializable class Ayrinti(
        @SerialName("air_temperature") val sicaklik: Double? = null, @SerialName("relative_humidity") val nem: Double? = null,
        @SerialName("air_pressure_at_sea_level") val basinc: Double? = null, @SerialName("wind_speed") val ruzgar: Double? = null, @SerialName("wind_from_direction") val yon: Double? = null,
    )
}
