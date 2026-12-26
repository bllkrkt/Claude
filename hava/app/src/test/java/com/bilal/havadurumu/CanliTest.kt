package com.bilal.havadurumu

import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.*
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Test

/** Gerçek sunuculara birer istek. Yalnız HAVA_CANLI=1 iken çalışır; olağan testler internet istemez. */
class CanliTest {
    private val ag = GercekAg()
    private fun canli(ad: String, f: suspend () -> String) { assumeTrue(System.getenv("HAVA_CANLI") == "1"); println("CANLI $ad: " + runBlocking { runCatching { f() }.getOrElse { println("CANLI $ad HATA: $it"); throw it } }) }
    private fun ozet(t: Tahmin): String { assertTrue(t.saatler.size >= 24 && t.gunler.size >= 7 && t.simdi.sicaklik in -60.0..60.0); return "${Birim.derece(t.simdi.sicaklik, SicaklikBirimi.C)} ${HavaKodu.ad(t.simdi.kod, true)}, ${t.saatler.size} saat, ${t.gunler.size} gün, hissedilen ${t.simdi.hissedilen}, uv ${t.simdi.uv}, görüş ${t.simdi.gorus}, ihtimal ${t.saatler[5].yagisIhtimali}" }

    @Test fun openMeteo() = canli("Open-Meteo") { ozet(OpenMeteo(ag).al(KADIKOY, System.currentTimeMillis())) }
    @Test fun metNorway() = canli("MET Norway") { ozet(MetNorway(ag).al(KADIKOY, System.currentTimeMillis(), null)) }
    @Test fun havaKalitesi() = canli("Hava kalitesi") { "endeks " + HavaKalitesiServisi(ag).al(KADIKOY)!!.endeks }
    @Test fun deniz() = canli("Deniz") { val kiyi = DenizServisi(ag).al(KADIKOY, 0).dalga; val ankara = DenizServisi(ag).al(KADIKOY.copy(enlem = 39.93, boylam = 32.85), 0).dalga; assertTrue(kiyi.isNotEmpty() && ankara.isEmpty()); "$kiyi" }
    @Test fun polen() = canli("Polen") { "${HavaKalitesiServisi(ag).al(KADIKOY)!!.polen.also { assertTrue(it.size == 6) }}" }
    @Test fun ceyrek() = canli("Çeyrek") { val t = OpenMeteo(ag).al(KADIKOY, System.currentTimeMillis()); assertTrue(t.ceyrekler.size >= 40); YagisAkisi.kur(t, System.currentTimeMillis())!!.cumle() }
    @Test fun arama() = canli("Arama") { SehirArama(ag).ara("Kadıköy İstanbul").first().let { "${it.ad}, ${it.altSatir}" } }
}
