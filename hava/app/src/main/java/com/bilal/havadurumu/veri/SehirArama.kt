package com.bilal.havadurumu.veri

import com.bilal.havadurumu.alan.Sehir
import com.bilal.havadurumu.alan.Turkce
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import java.net.URLEncoder

class SehirArama(private val ag: Ag) {
    /** "Kadıköy", "Kadıköy, İstanbul", "Kadıköy İstanbul" ve yarım yazılmış "Kadıköy ist" çalışır. */
    suspend fun ara(yazi: String): List<Sehir> = coroutineScope {
        val q = yazi.trim().replace(Regex("\\s+"), " ")
        if (q.length < 2) return@coroutineScope emptyList()
        val denemeler = denemeler(q)
        val sonuc = denemeler.map { async { iste(it) } }.awaitAll()
        // Yer adı ve il birlikte tuttuysa yalnız onlar; tutmadıysa düz arama.
        val nitelikli = sonuc.drop(1).flatten()
        var hepsi = if (nitelikli.isNotEmpty() && sonuc[0].none { Turkce.sade(it.name) == Turkce.sade(q) }) nitelikli else sonuc[0]
        // Aynı adlı köyler listeyi doldurup İstanbul'daki ilçeyi dışarıda bırakabiliyor ("Kadıköy").
        if (denemeler.size == 1 && ',' !in q && hepsi.size >= 10 && hepsi.none { ilceMerkezi(it) }) hepsi = hepsi + iste("$q, İstanbul")
        sirala(hepsi, q)
    }

    private suspend fun iste(q: String): List<Yer> {
        val y = ag.al("https://geocoding-api.open-meteo.com/v1/search?name=${URLEncoder.encode(q, "UTF-8")}&count=10&language=tr&format=json", emptyMap())
        if (y.kod != 200) throw SunucuHatasi(y.kod, y.govde.take(200))
        return JSON.decodeFromString<Cevap>(y.govde).results
    }

    companion object {
        fun denemeler(q: String): List<String> {
            if (',' in q) {
                val (ad, il) = q.split(",", limit = 2).map { it.trim() }
                return listOf(if (il.isEmpty()) ad else "$ad, ${Turkce.ilTamamla(il) ?: il}")
            }
            val p = q.split(" ")
            return listOf(q) + (1..2).filter { p.size > it }.map { n ->
                val il = p.takeLast(n).joinToString(" "); p.dropLast(n).joinToString(" ") + ", " + (Turkce.ilTamamla(il) ?: il)
            }
        }

        private fun ilceMerkezi(y: Yer) = Turkce.sade(ilce(y.admin2)) == Turkce.sade(y.name) || Turkce.sade(y.admin1.orEmpty()) == Turkce.sade(y.name)
        private fun ilce(s: String?) = s.orEmpty().removeSuffix(" İlçesi")
        private fun ulke(s: String?) = when (s) { null -> ""; "Türkiye Cumhuriyeti" -> "Türkiye"; else -> s }

        internal fun sirala(yerler: List<Yer>, q: String): List<Sehir> {
            val ad = Turkce.sade(q.substringBefore(','))
            return yerler.filter { it.tur.startsWith("PPL") || it.tur.startsWith("ADM") }.distinctBy { it.id }
                .sortedByDescending { y ->
                    val n = Turkce.sade(y.name)
                    (if (n == ad || ad.startsWith("$n ")) 1000.0 else 0.0) + (if (ilceMerkezi(y)) 300 else 0) +
                        Math.log10((y.nufus ?: 0) + 1.0) * 60 + (if (y.ulkeKodu == "TR") 120 else 0)
                }
                .map { Sehir(it.id.toString(), it.name, ilce(it.admin2), it.admin1.orEmpty(), ulke(it.country), it.latitude, it.longitude, it.timezone) }
                .distinctBy { listOf(it.ad, it.ilce, it.il, it.ulke) }
                .take(10)
        }
    }

    @Serializable class Cevap(val results: List<Yer> = emptyList())
    @Serializable class Yer(
        val id: Long, val name: String, val latitude: Double, val longitude: Double, val timezone: String? = null, @SerialName("feature_code") val tur: String = "",
        @SerialName("country_code") val ulkeKodu: String? = null, val country: String? = null, val admin1: String? = null, val admin2: String? = null, @SerialName("population") val nufus: Long? = null,
    )
}
