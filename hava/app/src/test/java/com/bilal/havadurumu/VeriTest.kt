package com.bilal.havadurumu

import androidx.datastore.core.DataStore
import androidx.datastore.core.DataStoreFactory
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.IOException
import java.time.Instant

class VeriTest {
    @get:Rule val klasor = TemporaryFolder()
    private val ist = java.time.ZoneId.of("Europe/Istanbul")
    private val an = Instant.parse("2026-12-25T11:20:00Z").toEpochMilli()
    private var simdi = an
    private val metBaslik = mapOf("expires" to "Fri, 25 Dec 2026 11:48:40 GMT", "last-modified" to "Fri, 25 Dec 2026 11:17:27 GMT")
    private val sinir = Yanit(429, """{"error":true,"reason":"Daily API request limit exceeded. Please try again tomorrow."}""")

    private fun depo(ag: Ag): Pair<HavaDeposu, DataStore<Onbellek>> {
        val d = DataStoreFactory.create(JsonSerializer(Onbellek.serializer(), Onbellek()), scope = CoroutineScope(Dispatchers.IO + SupervisorJob())) { klasor.root.resolve("t${System.nanoTime()}.json") }
        return HavaDeposu(d, ag) { simdi } to d
    }

    @Test fun openMeteoCevirisi() {
        val t = OpenMeteo.cevir(omYaniti(), an)
        assertEquals(192, t.saatler.size); assertEquals(8, t.gunler.size); assertEquals(12.4, t.simdi.sicaklik, .01); assertEquals(5.4, t.simdi.ruzgar!!, .001)
        assertEquals(java.time.LocalDate.of(2026, 12, 25).toEpochDay(), t.gunler[0].gun); assertEquals("08:26", Zaman.saat(t.gunler[0].dogus!!, ist))
        // "önceki saatin yağışı" bir saat geri kaydırılır: 15:00 değeri 14-15 arasına aittir
        assertEquals(55, t.saatler[14].yagisIhtimali); assertEquals(3, t.saatler[13].yagisIhtimali)
        assertNull("son saatte boş değer", t.saatler.last().gorus)
        assertEquals(t.simdi, t.simdiki(an)); assertEquals(t.saatler[17], t.simdiki(an + 3 * 3_600_000L)); assertNull(t.simdiki(an + 20 * 86_400_000L))
    }

    @Test fun metNorwayCevirisi() {
        val t = MetNorway.cevir(kaynak("met.json"), KADIKOY, an)
        assertEquals(Kaynak.MET_NORWAY, t.kaynak); assertTrue(t.gunler.size >= 7); assertTrue(t.saatler.any { it.sure == 6 }); assertNotNull(t.simdi.hissedilen); assertNull(t.simdi.yagisIhtimali)
        assertTrue(t.gunler.all { it.enYuksek >= it.enDusuk && it.dogus!! < it.batis!! }); assertEquals("Europe/Istanbul", t.dilim)
    }

    @Test fun havaKalitesiCevirisi() { val h = HavaKalitesiServisi.cevir(kaynak("kalite.json"))!!; assertTrue(h.endeks in 1..200); assertNotNull(h.pm25) }

    @Test fun koordinatEnCokDortOndalik() { assertEquals("40.9833", koordinat(40.98331234)); assertEquals("-0.1", koordinat(-0.1)); assertEquals("41", koordinat(41.0)) }

    @Test fun sinirDoluncaYedegeGecerVeExpiresaUyar() = runBlocking {
        val ag = SahteAg { a, b -> when { "//api.open-meteo" in a -> sinir; "air-quality" in a -> Yanit(200, kaynak("kalite.json")); b.containsKey("If-Modified-Since") -> Yanit(304, "", mapOf("expires" to "Fri, 25 Dec 2026 12:20:00 GMT")); else -> Yanit(200, kaynak("met.json"), metBaslik) } }
        val (d, _) = depo(ag); val t = d.yenile(KADIKOY)
        assertEquals(Kaynak.MET_NORWAY, t.kaynak); assertEquals(MetNorway.tarih(metBaslik["expires"]), t.gecerli); assertNotNull(t.havaKalitesi)
        assertTrue(ag.istekler.first { "met.no" in it.first }.first.endsWith("lat=40.9833&lon=29.0333"))
        // 10 dk sonra: Expires dolmadı, MET'e yeni istek yok; sınırı dolan kaynak da bir saat zorlanmaz
        simdi += 10 * 60_000; d.yenile(KADIKOY); assertEquals(1, ag.say("met.no")); assertEquals(1, ag.say("//api.open-meteo"))
        // Expires dolunca If-Modified-Since ile sorulur, 304'te eski veri korunup saati tazelenir
        simdi = an + 35 * 60_000; val t2 = d.yenile(KADIKOY); assertEquals(2, ag.say("met.no")); assertEquals(metBaslik["last-modified"], ag.istekler.last { "met.no" in it.first }.second["If-Modified-Since"]); assertEquals(simdi, t2.alindi); assertEquals(t.saatler, t2.saatler)
        // Bir saat sonra ana kaynak yeniden denenir
        simdi = an + 61 * 60_000; d.yenile(KADIKOY); assertEquals(2, ag.say("//api.open-meteo"))
    }

    @Test fun sunucuHatasindaVeBozukYanittaYedek() = runBlocking {
        for (bozuk in listOf(Yanit(500, "hata"), Yanit(200, "{bozuk"), Yanit(200, """{"error":true}"""))) {
            val (d, _) = depo(SahteAg { a, _ -> if ("//api.open-meteo" in a) bozuk else if ("met.no" in a) Yanit(200, kaynak("met.json"), metBaslik) else throw IOException() })
            val t = d.yenile(KADIKOY); assertEquals(Kaynak.MET_NORWAY, t.kaynak); assertNull(t.havaKalitesi)
        }
    }

    @Test fun internetsizSonTahminKalir() = runBlocking {
        var acik = true
        val (d, depo) = depo(SahteAg { a, _ -> if (!acik) throw IOException("yok") else if ("//api.open-meteo" in a) Yanit(200, omYaniti()) else Yanit(200, kaynak("kalite.json")) })
        val t = d.yenile(KADIKOY); acik = false; simdi += 3_600_000
        try { d.yenile(KADIKOY); fail() } catch (e: HavaHatasi) { assertEquals(Hata.INTERNET_YOK, e.tur) }
        assertEquals(t, depo.data.first().tahminler["1"]); assertEquals(an, t.alindi)
    }

    @Test fun ceyrekReddedilirseOnsuzAlinir() = runBlocking {
        val ag = SahteAg { u, _ -> if ("minutely_15" in u) Yanit(400, """{"error":true}""") else Yanit(200, omYaniti()) }; val t = OpenMeteo(ag).al(KADIKOY, an); assertEquals(Kaynak.OPEN_METEO, t.kaynak); assertTrue(t.ceyrekler.isEmpty()); assertEquals(2, ag.istekler.size)
    }

    @Test fun yeniTahminVarkenAgaCikmaz() = runBlocking {
        val ag = SahteAg { a, _ -> if ("//api.open-meteo" in a) Yanit(200, omYaniti()) else Yanit(500, "") }; val (d, _) = depo(ag)
        d.yenile(KADIKOY); simdi += 30_000; d.yenile(KADIKOY); assertEquals(1, ag.say("//api.open-meteo"))
    }
}
