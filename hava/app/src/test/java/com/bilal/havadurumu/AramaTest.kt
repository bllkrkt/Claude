package com.bilal.havadurumu

import com.bilal.havadurumu.alan.Turkce
import com.bilal.havadurumu.veri.*
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Test
import java.net.URLDecoder

class AramaTest {
    private fun ad(a: String) = URLDecoder.decode(a.substringAfter("name=").substringBefore("&"), "UTF-8")
    private val ag = SahteAg { a, _ -> assertTrue("language=tr" in a && "count=10" in a); when (ad(a)) { "Kadıköy" -> Yanit(200, kaynak("kadikoy.json")); "Kadıköy, İstanbul" -> Yanit(200, kaynak("kadikoy_istanbul.json")); else -> Yanit(200, "{}") } }

    @Test fun turkceHarfler() {
        for (s in listOf("KADIKÖY", "Kadıköy", "kadikoy", "kadıköy")) assertEquals("kadikoy", Turkce.sade(s))
        assertEquals(Turkce.sade("İSTANBUL"), Turkce.sade("istanbul")); assertEquals("isparta", Turkce.sade("ISPARTA")); assertEquals("isparta", Turkce.sade("ısparta"))
        assertEquals("sisli", Turkce.sade("ŞİŞLİ")); assertEquals("igdir", Turkce.sade("Iğdır")); assertEquals("igdir", Turkce.sade("İĞDIR")); assertEquals("cankiri", Turkce.sade("ÇANKIRI"))
        assertEquals("İstanbul", Turkce.ilTamamla("ist")); assertEquals("Iğdır", Turkce.ilTamamla("ığ")); assertEquals("Şanlıurfa", Turkce.ilTamamla("ŞANLI")); assertEquals("İzmir", Turkce.ilTamamla("İZMİR")); assertEquals(81, Turkce.ILLER.size)
    }
    @Test fun kadikoyIstanbulYazimi() = runBlocking {
        for (q in listOf("Kadıköy İstanbul", "Kadıköy, İstanbul", "Kadıköy ist", "  Kadıköy   istanbul ")) {
            val r = SehirArama(ag).ara(q); assertEquals(q, "Kadıköy", r[0].ad); assertEquals("Kadıköy", r[0].ilce); assertEquals("İstanbul", r[0].il); assertEquals("Türkiye", r[0].ulke); assertEquals("İstanbul, Türkiye", r[0].altSatir)
        }
    }
    @Test fun yalinKadikoydeIlceBasta() = runBlocking {
        val r = SehirArama(ag).ara("Kadıköy"); assertEquals("İstanbul", r[0].il); assertEquals("Kadıköy", r[0].ilce); assertTrue(r.size > 5); assertTrue(r.map { it.il }.contains("Yalova")); assertEquals(r.size, r.map { it.id }.distinct().size)
    }
    @Test fun bosVeKisa() = runBlocking { assertTrue(SehirArama(ag).ara("a").isEmpty()); assertTrue(SehirArama(ag).ara("yokböyle").isEmpty()) }
}
