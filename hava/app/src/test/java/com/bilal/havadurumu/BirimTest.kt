package com.bilal.havadurumu

import com.bilal.havadurumu.alan.*
import org.junit.Assert.*
import org.junit.Test
import java.time.LocalDate
import java.time.ZoneId

class BirimTest {
    @Test fun sicaklik() {
        assertEquals("0°", Birim.derece(-0.4, SicaklikBirimi.C)); assertEquals("−13°", Birim.derece(-12.6, SicaklikBirimi.C))
        assertEquals("32°", Birim.derece(0.0, SicaklikBirimi.F)); assertEquals("−40°", Birim.derece(-40.0, SicaklikBirimi.F)); assertEquals("68°", Birim.derece(20.0, SicaklikBirimi.F))
    }
    @Test fun hiz() { assertEquals("36 km/s", Birim.hizYazi(10.0, HizBirimi.KMS)); assertEquals("10 m/s", Birim.hizYazi(10.0, HizBirimi.MS)) }
    @Test fun yon() { assertEquals("Kuzey", Birim.yon(359.0)); assertEquals("Kuzey", Birim.yon(0.0)); assertEquals("Güneybatı", Birim.yon(225.0)); assertEquals("Doğu", Birim.yon(70.0)) }
    @Test fun yagisVeGorus() {
        assertEquals("0 mm", Birim.yagis(0.0)); assertEquals("<0,1 mm", Birim.yagis(.04)); assertEquals("1,5 mm", Birim.yagis(1.5)); assertEquals("12 mm", Birim.yagis(12.4))
        assertEquals("350 m", Birim.gorus(340.0)); assertEquals("4,2 km", Birim.gorus(4200.0)); assertEquals("24 km", Birim.gorus(24140.0))
    }
    @Test fun endeksler() { assertEquals("Orta", Birim.uv(3.0)); assertEquals("İyi", Birim.havaKalitesi(20)); assertEquals("Aşırı kötü", Birim.havaKalitesi(130)) }
    @Test fun havaAdlari() {
        assertEquals("Güneşli", HavaKodu.ad(0, true)); assertEquals("Açık", HavaKodu.ad(0, false)); assertEquals("Açık", HavaKodu.ad(1, false)); assertEquals(Hava.FIRTINA, HavaKodu.hava(99))
        assertEquals(95, HavaKodu.metSimgesi("heavyrainandthunder")); assertEquals(2, HavaKodu.metSimgesi("partlycloudy_day")); assertEquals(0, HavaKodu.metSimgesi("clearsky_night")); assertEquals(2, HavaKodu.metSimgesi("partlycloudy_night"))
    }
    @Test fun turkceGunAdlari() { val g = LocalDate.of(2026, 12, 23).toEpochDay(); assertEquals("Çarşamba", Zaman.gunAdi(g)); assertEquals("23 Aralık", Zaman.gunAy(g)); assertEquals("Bugün", Zaman.gunBasligi(g, g)) }

    @Test fun gunesIstanbul() {
        val g = LocalDate.of(2026, 6, 21).toEpochDay(); val (d, b) = Gunes.hesapla(g, 41.01, 28.98)!!; val z = ZoneId.of("Europe/Istanbul")
        assertTrue(Zaman.saat(d, z), Zaman.saat(d, z) in "05:30".."05:36"); assertTrue(Zaman.saat(b, z), Zaman.saat(b, z) in "20:36".."20:42")
        assertNull("kutup gündüzü", Gunes.hesapla(g, 78.0, 15.0))
        // Uzak doğu ve batıda da doğru yerel güne düşer
        for ((e, by, dl) in listOf(Triple(-36.8, 174.7, "Pacific/Auckland"), Triple(21.3, -157.8, "Pacific/Honolulu"))) assertEquals(g, Zaman.gunNo(Gunes.hesapla(g, e, by)!!.first, ZoneId.of(dl)))
    }
    @Test fun fazlar() {
        val sa = 3_600_000L; val g = listOf(Gun(0, 10.0, 0.0, 0, dogus = 6 * sa, batis = 18 * sa))
        assertEquals(Faz.SAFAK, FazHesabi.faz(6 * sa, g, true)); assertEquals(Faz.GUNDUZ, FazHesabi.faz(12 * sa, g, true)); assertEquals(Faz.GUNBATIMI, FazHesabi.faz(18 * sa, g, true)); assertEquals(Faz.GECE, FazHesabi.faz(22 * sa, g, false))
        assertEquals(Faz.GECE, FazHesabi.faz(22 * sa, emptyList(), false))
    }
}
