package com.bilal.havadurumu

import android.app.AlarmManager
import android.app.Application
import android.app.NotificationManager
import android.content.Intent
import androidx.compose.foundation.layout.Column
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.ListenableWorker
import androidx.work.WorkInfo
import androidx.work.WorkManager
import androidx.work.testing.TestListenableWorkerBuilder
import androidx.work.testing.WorkManagerTestInitHelper
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.arayuz.*
import com.bilal.havadurumu.arka.*
import com.bilal.havadurumu.sahne.*
import com.bilal.havadurumu.veri.*
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "w412dp-h900dp-xhdpi")
class BildirimTest {
    @get:Rule val kural = createComposeRule()
    private val c = ApplicationProvider.getApplicationContext<Application>(); private val z = ZoneId.of("Europe/Istanbul"); private val SA = 3_600_000L
    @Before fun kur() { java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Europe/Istanbul")); WorkManagerTestInitHelper.initializeTestWorkManager(c, Configuration.Builder().build()) }
    private fun an(gun: LocalDate, saat: Int) = gun.atTime(saat, 10).atZone(z).toInstant().toEpochMilli()
    private val G = LocalDate.of(2026, 12, 25)
    private fun t(saat: Int, kod: Int = 3, taban: Double = 9.0, gun: LocalDate = G) = runBlocking { OpenMeteo(SahteAg { _, _ -> Yanit(200, omYaniti(gun, saat, taban, kod)) }).al(KADIKOY, an(gun, saat)) }
    private fun Tahmin.saat(f: (Saat) -> Saat) = copy(saatler = saatler.map(f))

    @Test fun yagmurYalnizYakinVeKuruysa() {
        val kuru = t(12).saat { it.copy(yagis = 0.0, yagisIhtimali = 5, kod = 3) }.let { it.copy(simdi = it.simdi.copy(yagis = 0.0, kod = 3)) }; val a = an(G, 12)
        fun ile(saat: Int, iht: Int?, mm: Double, kod: Int = 61) = kuru.saat { if (it.an == G.atTime(saat, 0).atZone(z).toInstant().toEpochMilli()) it.copy(yagisIhtimali = iht, yagis = mm, kod = kod) else if (iht == null) it.copy(yagisIhtimali = null) else it }
        assertNull(UyariKurallari.yagmur("Kadıköy", kuru, a))
        val u = UyariKurallari.yagmur("Kadıköy", ile(13, 70, 1.0), a)!!; assertTrue(u.metin, "13:00" in u.metin && "%70" in u.metin && RESMI_DEGIL in u.metin)
        assertNull("düşük ihtimal", UyariKurallari.yagmur("Kadıköy", ile(13, 40, 1.0), a)); assertNull("uzak saat", UyariKurallari.yagmur("Kadıköy", ile(17, 90, 3.0), a))
        assertNotNull("yedek kaynakta ihtimal yok, miktar var", UyariKurallari.yagmur("Kadıköy", ile(13, null, .8), a)); assertTrue("kar" in UyariKurallari.yagmur("Kadıköy", ile(13, 80, .8, 73), a)!!.baslik)
        assertNull("zaten yağıyor", UyariKurallari.yagmur("Kadıköy", ile(13, 90, 3.0).let { it.copy(simdi = it.simdi.copy(yagis = 1.0, kod = 63)) }, a))
    }

    @Test fun sertHavaVeYineleme() {
        val a = an(G, 12); val sakin = t(12, taban = 15.0).saat { it.copy(kod = 3, ruzgar = 4.0, hamle = 8.0) }
        fun k(x: Tahmin) = UyariKurallari.sert("Kadıköy", x, a, SicaklikBirimi.C, HizBirimi.KMS).map { it.anahtar }
        assertEquals(emptyList<String>(), k(sakin)); assertEquals(listOf("don"), k(sakin.saat { it.copy(sicaklik = it.sicaklik - 20) })); assertEquals(listOf("ruzgar"), k(sakin.saat { it.copy(hamle = 20.0) })); assertEquals(listOf("firtina"), k(sakin.saat { it.copy(kod = 95) }))
        assertEquals("24 saatten sonrası", emptyList<String>(), k(sakin.saat { if (it.an > a + 25 * SA) it.copy(kod = 95, hamle = 30.0, sicaklik = -9.0) else it }))
        val l = UyariKurallari.sert("Kadıköy", sakin.saat { it.copy(hamle = 20.0) }, a, SicaklikBirimi.C, HizBirimi.KMS); assertTrue(l[0].metin, "72 km/s" in l[0].metin)
        assertEquals(0, UyariKurallari.yeni(l, mapOf("ruzgar" to a - 5 * SA), a).size); assertEquals(1, UyariKurallari.yeni(l, mapOf("ruzgar" to a - 21 * SA), a).size)
    }

    @Test fun ozetMetniVeSaati() {
        val u = UyariKurallari.ozet("Kadıköy", t(8, 61), an(G, 8), SicaklikBirimi.C, HizBirimi.KMS)!!; assertEquals("Kadıköy: Hafif yağmur", u.baslik); assertTrue(u.metin, "%62" in u.metin && "En yüksek" in u.metin)
        fun s(h: Int, m: Int, dk: Int) = LocalDateTime.ofInstant(java.time.Instant.ofEpochMilli(UyariKurallari.sonrakiOzet(dk, G.atTime(h, m).atZone(z).toInstant().toEpochMilli(), z)), z)
        assertEquals(G.atTime(8, 30), s(7, 0, 510)); assertEquals(G.plusDays(1).atTime(8, 30), s(8, 30, 510)); assertEquals(G.plusDays(1).atTime(0, 0), s(23, 59, 0))
    }

    /** İş gerçekten çalışır: ağdan alır, saklar, bildirimi bir kez gönderir; gerek kalmayınca kendini kaldırır. */
    @Test fun arkaPlanIsi() = runBlocking {
        val u = c.uygulama; shadowOf(c).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS); val bugun = LocalDate.now(z); val saat = java.time.LocalTime.now(z).hour
        u.ag = SahteAg { a, _ -> if ("//api.open-meteo" in a) Yanit(200, omYaniti(bugun, saat, taban = -10.0, kod = 3)) else Yanit(500, "") }
        u.ayarlar.updateData { Ayarlar(sehirler = listOf(KADIKOY), sertHava = true) }; Planlayici.kur(c)
        fun planli() = WorkManager.getInstance(c).getWorkInfosForUniqueWork("yenile").get().any { it.state == WorkInfo.State.ENQUEUED }
        assertTrue(planli())
        suspend fun calis() = TestListenableWorkerBuilder<YenileIsi>(c).build().doWork()
        assertEquals(ListenableWorker.Result.success(), calis()); val m = shadowOf(c.getSystemService(NotificationManager::class.java))
        val n = m.allNotifications.map { it.extras.getString("android.title") }; assertTrue("$n", n.any { "don" in it!! }); val adet = n.size
        assertTrue(u.ayarlar.data.first().gonderilen.containsKey("don")); m.apply { c.getSystemService(NotificationManager::class.java).cancelAll() }; calis(); assertEquals("yinelenmedi ($adet)", 0, m.allNotifications.size)
        u.ayarlar.updateData { it.copy(sertHava = false) }; calis(); assertFalse(planli())
        u.ayarlar.updateData { it.copy(ozet = true) }; Bildirimler.ozetKur(c); val al = shadowOf(c.getSystemService(AlarmManager::class.java)); assertEquals(1, al.scheduledAlarms.size)
        Bildirimler.ozetGonder(c); assertTrue(m.allNotifications.single().extras.getString("android.title")!!.startsWith("Kadıköy:"))
        u.ayarlar.updateData { it.copy(ozet = false) }; Bildirimler.ozetKur(c); assertEquals(0, al.scheduledAlarms.size)
    }

    @Test fun kart() {
        var a = Ayarlar(sehirler = listOf(KADIKOY)); assertFalse("başta hepsi kapalı", a.bildirimVar); val d = androidx.compose.runtime.mutableStateOf(a)
        kural.setContent { HavaTemasi(Gorunum(Isik(Stil.FENER, Hava.ACIK, Faz.GUNDUZ))) { Column { BildirimKarti(d.value, false, { d.value = it(d.value) }) {} } } }
        kural.onNodeWithText("Bildirim iznini aç").assertDoesNotExist(); kural.onNodeWithText("Günlük özet").performClick(); kural.onNodeWithText("08:00").assertExists(); kural.onNodeWithText("Bildirim iznini aç").assertExists(); a = d.value; assertTrue(a.ozet && !a.yagmur)
        kural.onNodeWithText("resmî uyarı değildir", substring = true).assertExists(); kaydet(kural.onRoot().captureToImage().asAndroidBitmap(), "bildirim-kart")
        kural.onNodeWithText("Özet saati").performClick(); kural.onNodeWithText("Tamam").performClick(); assertEquals(480, d.value.ozetSaati)
    }
}
