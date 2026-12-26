package com.bilal.havadurumu

import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.*
import org.junit.Assert.*
import org.junit.Test
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

class OneriTest {
    private val z = ZoneId.of("Europe/Istanbul"); private val gun0 = LocalDate.of(2026, 12, 25).toEpochDay()
    private fun an(s: Int, d: Int = 0) = LocalDateTime.of(2026, 12, 25, s, d).atZone(z).toInstant().toEpochMilli()
    /** Kuru, 12 derece, sakin bir hafta; [saat] ve [gun] tek tek değiştirir. */
    private fun tahmin(kod: Int = 3, ceyrek: List<Double> = emptyList(), basi: Long = an(12), gun: (Int, Gun) -> Gun = { _, g -> g }, deniz: Deniz? = null, saat: (Int, Saat) -> Saat = { _, s -> s }): Tahmin {
        val l = List(72) { i -> saat(i, Saat(an(0) + i * 3_600_000L, 12.0, 12.0, yagisIhtimali = 0, yagis = 0.0, kod = 3, ruzgar = 3.0, hamle = 5.0)) }
        return Tahmin(Kaynak.OPEN_METEO, basi, basi, null, z.id, Saat(basi, l[12].sicaklik, l[12].hissedilen, kod = kod), l, List(8) { i -> gun(i, Gun(gun0 + i, 15.0, 7.0, 3, yagis = 0.0, yagisIhtimali = 5, ruzgar = 3.0)) }, ceyrekler = ceyrek.mapIndexed { i, v -> Ceyrek(basi + i * 900_000L, v) }, deniz = deniz)
    }
    private fun islak(vararg s: Int, kod: Int = 61, iht: Int? = 80): (Int, Saat) -> Saat = { i, x -> if (i in s) x.copy(yagis = 1.0, yagisIhtimali = iht, kod = kod) else x }
    private fun akis(t: Tahmin, x: Long = an(12)) = YagisAkisi.kur(t, x)!!

    @Test fun kuruGun() { val a = akis(tahmin()); assertEquals("24 saat içinde yağış beklenmiyor.", a.cumle()); assertNull(a.kisa()) }
    @Test fun ceyrekIleBaslangicVeSure() {
        val t = tahmin(ceyrek = List(48) { if (it in 3..6) .3 else 0.0 }, saat = islak(12, 13))
        assertEquals("Yağmur yaklaşık 45 dakika sonra başlıyor, 1 saat kadar sürecek.", akis(t).cumle()); assertEquals("12:45 gibi yağmur", akis(t).kisa())
    }
    @Test fun kisaArayiYutar() { val t = tahmin(ceyrek = List(48) { if (it in 1..2 || it in 5..6) .3 else 0.0 }, saat = islak(12, 13)); assertEquals("Yağmur yaklaşık 15 dakika sonra başlıyor, 1 saat 30 dakika kadar sürecek.", akis(t).cumle()) }
    @Test fun yagarkenDinme() {
        assertEquals("Yağmur yaklaşık 30 dakika sonra diniyor.", akis(tahmin(61, List(48) { if (it < 2) .4 else 0.0 }, saat = islak(12))).cumle())
        val t = tahmin(61, saat = islak(12, 13, 14, 15, 16)); assertEquals("Yağmur 17:00 gibi diniyor.", akis(t).cumle()); assertEquals("17:00 gibi diniyor", akis(t).kisa())
        assertEquals("Yağmur uzun süre devam edecek gibi.", akis(tahmin(61, saat = islak(*IntArray(60) { it }))).cumle())
        assertTrue("dilimler kuru ama gökyüzü yağmurlu", akis(tahmin(61)).yagiyor)
    }
    @Test fun gecVeYarinKar() {
        assertEquals("Yağmur 18:00 gibi başlıyor, 3 saat kadar sürecek.", akis(tahmin(saat = islak(18, 19, 20))).cumle())
        val t = tahmin(saat = islak(27, 28, kod = 73)); assertEquals("Kar yarın 03:00 gibi başlıyor, 2 saat kadar sürecek.", akis(t).cumle()); assertNull("3 saatten uzak widget'a yazılmaz", akis(t).kisa())
    }
    @Test fun dusukIhtimalSayilmazIhtimalsizKaynakSayilir() { assertNull(akis(tahmin(saat = islak(14, iht = 10))).basi); assertNotNull(akis(tahmin(saat = islak(14, iht = null))).basi) }

    private fun giy(t: Tahmin) = Giyim.oneri(t, an(12), SicaklikBirimi.C).joinToString(" ")
    @Test fun giyim() {
        fun sabit(c: Double) = tahmin { _, s -> s.copy(sicaklik = c, hissedilen = c) }
        assertEquals("Kalın mont, atkı ve eldiven giy.", giy(sabit(-3.0))); assertEquals("Mont giy.", giy(sabit(5.0))); assertEquals("Ceket ya da kalın bir kazak giy.", giy(sabit(12.0))); assertEquals("Tişört yeter.", giy(sabit(24.0))); assertTrue("su almayı" in giy(sabit(35.0)))
        assertEquals("Mont giy, akşam 4° olacak.", giy(tahmin { i, s -> if (i >= 19) s.copy(sicaklik = 4.0, hissedilen = 2.0) else s }))
        assertTrue("Şemsiyeni unutma." in giy(tahmin(saat = islak(15)))); assertTrue("Kaymayan" in giy(tahmin(saat = islak(15, kod = 73))))
        assertTrue("Yağmurluk" in giy(tahmin { i, s -> islak(15)(i, s).copy(hamle = 18.0) })); assertTrue("Güneş kremi" in giy(tahmin { _, s -> s.copy(uv = 7.0) }))
    }

    private fun sec(t: Tahmin, x: Long = an(10)) = GunSecici.sec(t, x, SicaklikBirimi.C, HizBirimi.KMS).associateBy { it.ugras }
    @Test fun uygunGun() {
        val yagmurlu = setOf(0, 1, 3); val t = tahmin(gun = { i, g -> if (i in yagmurlu) g.copy(yagis = 8.0, yagisIhtimali = 90) else g.copy(enYuksek = if (i == 5) 19.0 else 13.0) }, deniz = Deniz(0, (0..7).associate { gun0 + it to if (it == 4) .2 else 1.6 }))
        val s = sec(t); assertEquals(gun0 + 5, s.getValue(Ugras.YURUYUS).gun); assertEquals("dalgası sakin gün", gun0 + 4, s.getValue(Ugras.BALIK).gun); assertTrue(s.getValue(Ugras.BALIK).neden.endsWith("dalga 0,2 m"))
        val araba = s.getValue(Ugras.ARABA); assertEquals("ertesi günü yağmurlu 2. gün değil", gun0 + 4, araba.gun); assertEquals("Kuru, sonraki 3 gün de kuru", araba.neden)
        assertTrue(sec(tahmin(gun = { _, g -> g.copy(yagis = 9.0, yagisIhtimali = 95) })).values.all { it.gun == null })
        assertTrue("akşam bugün önerilmez", sec(tahmin(), an(18)).values.all { it.gun != gun0 })
    }

    @Test fun polenVeDeniz() {
        val h = HavaKalitesiServisi.cevir("""{"current":{"time":1798218000,"european_aqi":39,"grass_pollen":25.0,"olive_pollen":0.0}}""")!!; assertEquals(mapOf(Polen.CIMEN to 25.0, Polen.ZEYTIN to 0.0), h.polen); assertEquals(3, Polen.CIMEN.duzey(25.0)); assertEquals(0, Polen.ZEYTIN.duzey(0.0))
        val b = LocalDate.of(2026, 12, 25).atStartOfDay(z).toEpochSecond(); fun y(e: Double) = """{"latitude":$e,"longitude":29.0,"timezone":"Europe/Istanbul","daily":{"time":[$b,${b + 86400}],"wave_height_max":[0.42,null]}}"""
        assertEquals(mapOf(gun0 to .42), DenizServisi.cevir(y(40.96), KADIKOY, 5).dalga); assertTrue("uzak deniz sayılmaz", DenizServisi.cevir(y(41.5), KADIKOY, 5).dalga.isEmpty())
    }
    @Test fun ceyrekCevirisiVeEskiKayit() {
        val b = an(14) / 1000; val t = OpenMeteo.cevir(omYaniti().replace("\"daily\":", "\"minutely_15\":{\"time\":[$b,${b + 900}],\"precipitation\":[0.0,0.4]},\"daily\":"), an(14)); assertEquals(listOf(Ceyrek(an(13, 45), 0.0), Ceyrek(an(14), .4)), t.ceyrekler)
        val eski = JSON.encodeToString(Tahmin.serializer(), t.copy(ceyrekler = emptyList())).replace(",\"ceyrekler\":[]", ""); assertTrue(JSON.decodeFromString(Tahmin.serializer(), eski).ceyrekler.isEmpty())
    }
}
