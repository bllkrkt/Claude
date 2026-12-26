package com.bilal.havadurumu

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.Density
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.arayuz.*
import com.bilal.havadurumu.sahne.Stil
import com.bilal.havadurumu.veri.*
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

private const val NORMAL = "w393dp-h852dp-xhdpi"; private const val KUCUK = "w320dp-h568dp-xhdpi"

/** Ekranlar sabit veriyle çizilir: hem çökme ve metin denetimi hem göz denetimi için resim. */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = NORMAL, application = Uygulama::class)
class EkranTest {
    @get:Rule val k = createComposeRule()
    private val z = ZoneId.of("Europe/Istanbul")
    @org.junit.Before fun dilim() = java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Europe/Istanbul"))
    private fun an(s: Int, d: Int = 20) = LocalDateTime.of(2026, 12, 25, s, d).atZone(z).toInstant().toEpochMilli()
    private fun tahmin(saat: Int, kod: Int, taban: Double = 9.0) = OpenMeteo.cevir(omYaniti(saat = saat, kod = kod, taban = taban, gunduz = if (saat in 8..17) 1 else 0), an(saat)).copy(havaKalitesi = HavaKalitesiServisi.cevir(kaynak("kalite.json"))!!.copy(polen = mapOf(Polen.CIMEN to 32.0, Polen.ZEYTIN to 20.0, Polen.HUS to 0.0)), deniz = Deniz(an(saat), (0..7).associate { LocalDate.of(2026, 12, 25).toEpochDay() + it to .3 + it * .2 }))
    private object Bos : AnaIslem { override fun yenile(id: String) {}; override fun sec(id: String) {}; override fun sehirler() {}; override fun ayarlar() {}; override fun gun(id: String, gun: Long) {}; override fun konum() {}; override fun konumAyari() {} }

    private fun durum(stil: Stil, saat: Int, t: Tahmin?, s: Sehir = KADIKOY.copy(konumdan = true), hata: Hata? = null, b: SicaklikBirimi = SicaklikBirimi.C, an: Long = an(saat)) =
        AnaDurum(EkranVerisi(Ayarlar(stil = stil, sicaklik = b, sehirler = listOf(s, KADIKOY.copy(id = "x", ad = "Rize"), KADIKOY.copy(id = "y", ad = "Van")), seciliId = s.id), t?.let { mapOf(s.id to it) } ?: emptyMap()), emptySet(), hata?.let { mapOf(s.id to it) } ?: emptyMap(), false, null, an)

    private fun goster(yazi: Float = 1f, f: @Composable () -> Unit) = k.setContent { CompositionLocalProvider(LocalDensity provides Density(LocalDensity.current.density, yazi), LocalSahneAni provides 9.3f) { f() } }
    private fun cek(ad: String) { k.waitForIdle(); kaydet(k.onRoot().captureToImage().asAndroidBitmap(), "ekran-$ad") }
    private fun kaydir(oran: Float) { k.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(centerX, height * .9f), androidx.compose.ui.geometry.Offset(centerX, height * (.9f - oran)), 900) }; k.waitForIdle() }

    @Test fun fenerGunduz() { goster { AnaEkran(durum(Stil.FENER, 13, tahmin(13, 0)), Bos) }; k.onAllNodesWithText("Kadıköy")[0].assertIsDisplayed(); k.onNodeWithText("Güneşli").assertIsDisplayed(); cek("fener-1"); kaydir(.8f); cek("fener-2"); kaydir(.8f); cek("fener-3"); kaydir(.8f); cek("fener-4"); kaydir(.8f); cek("fener-5"); k.onNodeWithText("Ne giysem?", substring = true).assertExists(); k.onNodeWithText("Hangi gün neye uygun?").assertExists(); k.onNodeWithText("Polen").assertExists() }
    @Test fun fenerGeceYagmur() { goster { AnaEkran(durum(Stil.FENER, 21, tahmin(21, 63)), Bos) }; cek("fener-gece"); kaydir(.7f); cek("fener-gece-2"); kaydir(.8f); cek("fener-gece-3") }
    @Test fun vadi() { goster { AnaEkran(durum(Stil.VADI, 17, tahmin(17, 2)), Bos) }; cek("vadi"); kaydir(.6f); cek("vadi-2") }
    @Test fun piksel() { goster { AnaEkran(durum(Stil.PIKSEL, 21, tahmin(21, 71, -9.0)), Bos) }; cek("piksel"); kaydir(.6f); cek("piksel-2") }
    @Test fun sade() { goster { AnaEkran(durum(Stil.SADE, 13, tahmin(13, 95)), Bos) }; cek("sade"); kaydir(.6f); cek("sade-2") }

    @Test @Config(qualifiers = KUCUK) fun kucukEkranUzunAdEksi() {
        val s = KADIKOY.copy(ad = "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch", il = "Galler")
        goster { AnaEkran(durum(Stil.FENER, 21, tahmin(21, 75, -32.0), s, b = SicaklikBirimi.C), Bos) }; cek("kucuk-uzun")
    }
    @Test @Config(qualifiers = KUCUK) fun kucukEkranBuyukYazi() { goster(2f) { AnaEkran(durum(Stil.FENER, 13, tahmin(13, 96, -16.0), KADIKOY.copy(ad = "Afyonkarahisar Merkez")), Bos) }; cek("kucuk-buyukyazi"); kaydir(.8f); cek("kucuk-buyukyazi-2"); kaydir(.8f); kaydir(.8f); cek("kucuk-buyukyazi-3") }
    @Test @Config(qualifiers = "w852dp-h393dp-xhdpi") fun yatay() { goster { AnaEkran(durum(Stil.FENER, 13, tahmin(13, 3)), Bos) }; cek("yatay") }

    /** Yana kaydırma hızlı ve yavaş hareketle çalışır, seçimi kaydeder; dışarıdan seçim (widget) sayfayı değiştirir. */
    @Test fun sehirlerArasiKaydirma() {
        val ilk = durum(Stil.SADE, 13, tahmin(13, 0)); val d = androidx.compose.runtime.mutableStateOf(ilk); val secilen = mutableListOf<String>()
        fun sec(id: String) { secilen += id; d.value = d.value.copy(veri = d.value.veri.copy(ayarlar = d.value.veri.ayarlar.copy(seciliId = id))) }
        goster { AnaEkran(d.value, object : AnaIslem by Bos { override fun sec(id: String) = sec(id) }) }
        fun yana(ms: Long, sola: Boolean) { k.onRoot().performTouchInput { val y = height * .4f; swipe(androidx.compose.ui.geometry.Offset(width * if (sola) .9f else .1f, y), androidx.compose.ui.geometry.Offset(width * if (sola) .1f else .9f, y), ms) }; k.waitForIdle() }
        yana(120, true); k.onNodeWithContentDescription("2. şehir, toplam 3").assertExists(); yana(700, true); k.onNodeWithContentDescription("3. şehir, toplam 3").assertExists(); yana(120, false); assertEquals(listOf("x", "y", "x"), secilen)
        k.runOnIdle { sec("1") }; k.waitForIdle(); k.onNodeWithContentDescription("1. şehir, toplam 3").assertExists()
    }

    /** Grafikte parmak gezdikçe saat değişir, şehir sayfası oynamaz; grafikten başlayan dikey kaydırma sayfayı yine kaydırır. */
    @Test fun grafikteGezme() {
        goster { AnaEkran(durum(Stil.FENER, 13, tahmin(13, 63)), Bos) }
        val grafik = k.onNodeWithContentDescription("Sıcaklık ve yağış grafiği", substring = true); grafik.performScrollTo(); kaydir(.2f)
        val okunan = SemanticsMatcher("okunan saat") { d -> d.config.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.Text)?.any { Regex("^\\d\\d:\\d\\d  ·").containsMatchIn(it.text) } == true }
        fun metin() = k.onNode(okunan, useUnmergedTree = true).fetchSemanticsNode().config[androidx.compose.ui.semantics.SemanticsProperties.Text].first().text
        k.onAllNodes(okunan, useUnmergedTree = true).assertCountEquals(0); val gorulen = mutableListOf<String>()
        fun nokta(x: Float) = androidx.compose.ui.geometry.Offset(x, 0f)
        grafik.performTouchInput { down(androidx.compose.ui.geometry.Offset(width * .15f, height * .5f)) }
        repeat(7) { grafik.performTouchInput { moveBy(nokta(width * .1f), 40) }; k.waitForIdle(); gorulen += metin() }
        cek("grafik"); repeat(4) { grafik.performTouchInput { moveBy(nokta(-width * .1f), 40) } }; k.waitForIdle(); val geri = metin(); grafik.performTouchInput { up() }; k.waitForIdle()
        assertTrue("$gorulen", gorulen.distinct().size >= 6); assertTrue("$geri $gorulen", geri != gorulen.last()); assertEquals("parmak kalkınca seçim kalır", geri, metin())
        k.onNodeWithContentDescription("1. şehir, toplam 3").assertExists()
        val once = grafik.fetchSemanticsNode().positionInRoot.y; grafik.performTouchInput { swipe(center, center.copy(y = center.y - height * .6f), 500) }; k.waitForIdle()
        assertTrue("dikey kaydırma", grafik.fetchSemanticsNode().positionInRoot.y < once - 50); assertEquals(geri, metin())
    }

    @Test fun internetsiz() { goster { AnaEkran(durum(Stil.FENER, 13, tahmin(13, 3), hata = Hata.INTERNET_YOK, an = an(16)), Bos) }; k.onNodeWithText("İnternet yok").assertExists(); k.onNodeWithText("Son güncelleme: 13:20").assertExists(); cek("internetsiz") }
    @Test fun verisizHata() { goster { AnaEkran(durum(Stil.VADI, 13, null, hata = Hata.INTERNET_YOK), Bos) }; k.onNodeWithText("Yeniden dene").assertExists(); cek("verisiz") }
    @Test fun bekleme() { goster { AnaEkran(durum(Stil.PIKSEL, 13, null), Bos) }; k.onNodeWithText("Tahmin alınıyor…").assertExists(); cek("bekleme") }
    @Test fun izinYok() { goster { AnaEkran(AnaDurum(EkranVerisi(Ayarlar(), emptyMap()), emptySet(), emptyMap(), false, KonumSonucu.IzinYok, an(13)), Bos) }; k.onNodeWithText("Şehir ara").assertIsDisplayed(); cek("izinyok") }
    @Test fun yedekKaynak() { val t = MetNorway.cevir(kaynak("met.json"), KADIKOY, an(14)); goster { AnaEkran(durum(Stil.SADE, 14, t), Bos) }; k.onNodeWithText("(yedek)", substring = true).assertExists(); kaydir(.8f); kaydir(.8f); kaydir(.5f); cek("yedek") }

    private fun alt(stil: Stil, saat: Int, kod: Int, f: @Composable (AnaDurum) -> Unit) { val d = durum(stil, saat, tahmin(saat, kod)); goster { val g = Gorunum(isikFor(stil, d.veri.tahminler["1"], d.an)); HavaTemasi(g) { Box(Modifier.fillMaxSize().background(g.zemin)) { f(d) } } } }
    @Test fun gun() { alt(Stil.FENER, 13, 61) { GunEkrani(KADIKOY, it.veri.tahminler["1"]!!, LocalDate.of(2026, 12, 26).toEpochDay(), it.veri.ayarlar, it.an) {} }; k.onNodeWithText("Yarın, 26 Aralık").assertExists(); cek("gun") }
    private object SBos : SehirIslem { override fun geri() {}; override fun yaz(s: String) {}; override fun yenidenAra() {}; override fun ekle(s: Sehir) {}; override fun ac(id: String) {}; override fun sil(s: Sehir) {}; override fun geriAl(s: Sehir, yer: Int) {}; override fun tasi(id: String, yon: Int) {}; override fun konum() {}; override fun konumAyari() {} }
    @Test fun sehirler() { alt(Stil.VADI, 13, 0) { SehirEkrani(it, "", AramaDurumu.Bos, SBos) }; k.onNodeWithText("Düzenle").performClick(); k.onNodeWithContentDescription("Rize yukarı taşı").assertExists(); cek("sehirler") }
    @Test fun aramaSonucu() { alt(Stil.FENER, 21, 0) { SehirEkrani(it, "Kadıköy", AramaDurumu.Sonuc(kotlinx.coroutines.runBlocking { SehirArama { a, _ -> Yanit(200, kaynak(if ("stanbul" in a) "kadikoy_istanbul.json" else "kadikoy.json")) }.ara("Kadıköy") }), SBos) }; cek("arama") }
    @Test fun aramaBulunamadi() { alt(Stil.PIKSEL, 13, 0) { SehirEkrani(it, "Xqzw", AramaDurumu.Bulunamadi("Xqzw"), SBos) }; k.onNodeWithText("Şehir bulunamadı").assertExists(); cek("bulunamadi") }
    @Test fun ayarlar() { alt(Stil.FENER, 13, 2) { AyarEkrani(it.veri.ayarlar, isikFor(Stil.FENER, it.veri.tahminler["1"], it.an), {}, {}) }; Thread.sleep(2500); k.waitForIdle(); cek("ayarlar"); kaydir(.8f); cek("ayarlar-2") }
}
