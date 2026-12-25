package com.bilal.havadurumu

import android.app.Application
import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.compose
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.core.app.ApplicationProvider
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.*
import com.bilal.havadurumu.veri.*
import com.bilal.havadurumu.widget.*
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.time.LocalDate
import java.time.ZoneId

@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "w412dp-h900dp-xhdpi")
class WidgetTest {
    @org.junit.Before fun dilim() = java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Europe/Istanbul"))
    @get:Rule val kural = createComposeRule()
    private val c = ApplicationProvider.getApplicationContext<Application>()
    private fun an(saat: Int) = LocalDate.of(2026, 12, 25).atTime(saat, 20).atZone(ZoneId.of("Europe/Istanbul")).toInstant().toEpochMilli()
    private fun tahmin(saat: Int, kod: Int, taban: Double) = runBlocking { OpenMeteo(SahteAg { _, _ -> Yanit(200, omYaniti(saat = saat, kod = kod, taban = taban, gunduz = if (saat in 8..17) 1 else 0)) }).al(KADIKOY, an(saat)) }
    private fun ciz(tur: Tur, en: Float, boy: Float, stil: Stil, saat: Int, kod: Int, taban: Double = 9.0, ad: String = "Kadıköy", b: SicaklikBirimi = SicaklikBirimi.C, bosMu: Boolean = false, saatli: Boolean = false): Bitmap {
        val v = WidgetVerisi.kur(KADIKOY.copy(ad = ad), if (bosMu) null else tahmin(saat, kod, taban), stil, b, an(saat)); return WidgetResmi(v, YaziTipleri.al(c, stil), saatli, an(saat)).ciz(tur, en, boy, 2f, 1_000_000f, 22f)
    }
    private fun dok(ad: String, en: Int, l: List<Bitmap>) {
        var x = 10; var y = 10; var satir = 0; val b = Bitmap.createBitmap(en, 2400, Bitmap.Config.ARGB_8888); val k = Canvas(b); k.drawColor(0xFF555B66.toInt())
        for (r in l) { if (x + r.width > en) { x = 10; y += satir + 10; satir = 0 }; k.drawBitmap(r, x.toFloat(), y.toFloat(), null); x += r.width + 10; satir = maxOf(satir, r.height) }
        kaydet(Bitmap.createBitmap(b, 0, 0, en, (y + satir + 10).coerceAtMost(2400)), ad)
    }

    @Test fun kucukler() = dok("widget-kucuk", 1480, Stil.entries.flatMap { s -> listOf(ciz(Tur.KUCUK, 170f, 180f, s, 13, 2), ciz(Tur.KUCUK, 170f, 180f, s, 21, 73, -12.0), ciz(Tur.KUCUK, 170f, 180f, s, 14, 95, 5.0, "Afyonkarahisar"), ciz(Tur.KUCUK, 170f, 160f, s, 21, 0)) })
    @Test fun genisler() = dok("widget-genis", 1420, Stil.entries.flatMap { s -> listOf(ciz(Tur.GENIS, 340f, 170f, s, 17, 1), ciz(Tur.GENIS, 340f, 170f, s, 21, 63, -30.0, "Llanfairpwllgwyngyll")) })
    @Test fun buyukler() = dok("widget-buyuk", 2100, Stil.entries.flatMap { s -> listOf(ciz(Tur.BUYUK, 340f, 360f, s, 13, 61), ciz(Tur.BUYUK, 340f, 360f, s, 21, 1, -14.0, b = SicaklikBirimi.C)) })
    @Test fun ozelDurumlar() = dok("widget-ozel", 1500, listOf(ciz(Tur.KUCUK, 170f, 180f, Stil.FENER, 13, 2, bosMu = true), ciz(Tur.BUYUK, 290f, 430f, Stil.FENER, 13, 45), ciz(Tur.GENIS, 380f, 200f, Stil.VADI, 13, 2, b = SicaklikBirimi.F, taban = 38.0), ciz(Tur.BUYUK, 340f, 170f, Stil.SADE, 13, 2), ciz(Tur.GENIS, 300f, 96f, Stil.FENER, 13, 2), ciz(Tur.KUCUK, 110f, 110f, Stil.PIKSEL, 13, 2)))

    @Test fun saatliler() {
        dok("widget-saat-1", 1420, Stil.entries.flatMap { s -> listOf(ciz(Tur.GENIS, 340f, 170f, s, 17, 3, saatli = true), ciz(Tur.GENIS, 340f, 170f, s, 21, 63, -30.0, "Llanfairpwllgwyngyll", saatli = true)) })
        dok("widget-saat-2", 1480, Stil.entries.flatMap { s -> listOf(ciz(Tur.KUCUK, 170f, 180f, s, 13, 2, saatli = true), ciz(Tur.KUCUK, 170f, 160f, s, 21, 95, -12.0, "Afyonkarahisar", saatli = true)) } + listOf(ciz(Tur.KUCUK, 110f, 110f, Stil.PIKSEL, 13, 2, saatli = true), ciz(Tur.GENIS, 300f, 96f, Stil.FENER, 13, 2, saatli = true), ciz(Tur.GENIS, 340f, 170f, Stil.FENER, 13, 2, bosMu = true, saatli = true)))
        dok("widget-saat-3", 2100, Stil.entries.flatMap { s -> listOf(ciz(Tur.BUYUK, 340f, 360f, s, 13, 61, saatli = true)) } + ciz(Tur.BUYUK, 340f, 300f, Stil.FENER, 21, 1, -14.0, "Afyonkarahisar", saatli = true))
    }

    /** Dönen ışığın resimleri; drawable-nodpi/huzme_*.webp bunlardan yapılır. */
    @Test fun huzmeResimleri() {
        val o = 1.5f; val isik = Isik(Stil.FENER, Hava.ACIK, Faz.GECE)
        for (iki in listOf(true, false)) {
            val b = Bitmap.createBitmap((HUZME_EN * 2 * o).toInt(), (HUZME_BOY * 2 * o).toInt(), Bitmap.Config.ARGB_8888); val k = Canvas(b); k.scale(o, o); k.translate(HUZME_EN, HUZME_BOY)
            k.saveLayerAlpha(null, 217); huzmeKolu(Cizer(k, 2, false), 0f, 0f, 1f, isik, 120f, 0f, 165f); if (iki) huzmeKolu(Cizer(k, 2, false), 0f, 0f, 1f, isik, -120f, 0f, 165f); k.restore()
            kaydet(b, if (iki) "huzme_kol_iki" else "huzme_kol_sag")
        }
        val b = Bitmap.createBitmap((PARLA * 2 * o).toInt(), (PARLA * 2 * o).toInt(), Bitmap.Config.ARGB_8888); val k = Canvas(b); k.scale(o, o)
        k.drawCircle(PARLA, PARLA, PARLA, android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { shader = android.graphics.RadialGradient(PARLA, PARLA, PARLA, 0xC0FFF1C0.toInt(), 0x00FFF1C0, android.graphics.Shader.TileMode.CLAMP) }); kaydet(b, "huzme_parla")
    }

    /** Işık oynuyor, lambanın üstünde duruyor ve hiçbir dolgu eksi değil. */
    @Test fun fenerWidgettaDoner() {
        val resimler = mutableListOf<Bitmap>()
        for ((tur, o) in listOf(Tur.GENIS to (340 to 180), Tur.KUCUK to (170 to 180), Tur.BUYUK to (340 to 360), Tur.GENIS to (300 to 96))) {
            val r = WidgetResmi(WidgetVerisi.kur(KADIKOY, tahmin(21, 3, 9.0), Stil.FENER, SicaklikBirimi.C, an(21)), YaziTipleri.al(c, Stil.FENER), true, an(21), true)
            val zemin = r.ciz(tur, o.first.toFloat(), o.second.toFloat(), 2f, 1_000_000f); val y = r.huzmeYeri!!; assertEquals(tur != Tur.KUCUK, y.iki)
            val kap = android.widget.FrameLayout(c); val v = huzmeGorunumu(c, y, o.first.toFloat(), o.second.toFloat()).apply(c, kap); kap.addView(v)
            org.robolectric.Robolectric.buildActivity(android.app.Activity::class.java).setup().get().setContentView(kap, android.view.ViewGroup.LayoutParams(o.first * 2, o.second * 2)); org.robolectric.shadows.ShadowLooper.idleMainLooper()
            assertEquals(o.first * 2, v.width)
            for (id in listOf(R.id.widget_huzme_kol, R.id.widget_huzme_parla)) { val r2 = v.findViewById<android.view.View>(id); val yer = IntArray(2); var q: android.view.View = r2; while (q !== kap) { yer[0] += q.left; yer[1] += q.top; q = q.parent as android.view.View }
                assertEquals(y.x * 2, yer[0] + r2.width / 2f, 1.5f); assertEquals(y.y * 2, yer[1] + r2.height / 2f, 1.5f) }
            // Robolectric'te ekran kendisi çizilmediğinden çizim saati ilerlemez; gerçek telefonda her karede sistem yazar.
            val ek = android.view.View::class.java.getDeclaredField("mAttachInfo").apply { isAccessible = true }.get(kap)!!; val saat = ek.javaClass.getDeclaredField("mDrawingTime").apply { isAccessible = true }
            fun cek() = zemin.copy(Bitmap.Config.ARGB_8888, true).also { saat.setLong(ek, android.os.SystemClock.uptimeMillis()); kap.draw(Canvas(it)) }
            cek(); val ilk = cek(); resimler += ilk
            repeat(3) { org.robolectric.shadows.ShadowLooper.idleMainLooper(1200, java.util.concurrent.TimeUnit.MILLISECONDS); resimler += cek() }
            assertFalse("ışık döndü", ilk.sameAs(resimler.last()))
        }
        assertNull("gündüz ışık yok", WidgetResmi(WidgetVerisi.kur(KADIKOY, tahmin(13, 3, 9.0), Stil.FENER, SicaklikBirimi.C, an(13)), YaziTipleri.al(c, Stil.FENER), true, donen = true).also { it.ciz(Tur.GENIS, 340f, 170f, 2f, 1_000_000f) }.huzmeYeri)
        dok("widget-fener", 2790, resimler)
    }

    /** Telefonda görüldü: uygulama ekran yoğunluğunu yarı sanınca (1.0.106) ışık kaydı, tarih saate bindi. Ölçüler ana ekranın kendi yoğunluğuyla çözülmeli. */
    @Test fun yogunlukYanlissaDaYerindeKalir() {
        val yarim = c.createConfigurationContext(android.content.res.Configuration(c.resources.configuration).apply { densityDpi = c.resources.configuration.densityDpi / 2 })
        val g = c.resources.displayMetrics.density; assertEquals(g / 2, yarim.resources.displayMetrics.density, .01f)
        for ((tur, o) in listOf(Tur.GENIS to (340 to 180), Tur.KUCUK to (170 to 180), Tur.BUYUK to (340 to 360), Tur.GENIS to (300 to 96))) {
            val yt = YaziTipleri.al(c, Stil.FENER); val r = WidgetResmi(WidgetVerisi.kur(KADIKOY, tahmin(21, 3, 9.0), Stil.FENER, SicaklikBirimi.C, an(21)), yt, true, donen = true)
            val zemin = r.ciz(tur, o.first.toFloat(), o.second.toFloat(), g, 1_000_000f); val y = r.huzmeYeri!!; val sy = r.saatYeri!!
            fun yerler(k: android.content.Context): List<Int> {
                val kap = android.widget.FrameLayout(c)
                for (v in listOf(huzmeGorunumu(k, y, o.first.toFloat(), o.second.toFloat()), saatGorunumu(k, sy, yt, Stil.FENER, -1))) kap.addView(v.apply(c, kap))
                org.robolectric.Robolectric.buildActivity(android.app.Activity::class.java).setup().get().setContentView(kap, android.view.ViewGroup.LayoutParams((o.first * g).toInt(), (o.second * g).toInt())); org.robolectric.shadows.ShadowLooper.idleMainLooper()
                if (k === yarim) kaydet(zemin.copy(Bitmap.Config.ARGB_8888, true).also { kap.draw(Canvas(it)) }, "yarim-${o.first}-${o.second}")
                return listOf(R.id.widget_huzme_kol, R.id.widget_huzme_parla, R.id.widget_saat, R.id.widget_tarih).flatMap { id -> val v = kap.findViewById<android.view.View>(id); var l = v.paddingLeft; var t = v.paddingTop; var q = v; while (q !== kap) { l += q.left; t += q.top; q = q.parent as android.view.View }; listOf(l, t, v.width - v.paddingLeft - v.paddingRight) }
            }
            val d = yerler(c); assertEquals("$tur $o", d, yerler(yarim))
            assertEquals(sy.x * g, d[6].toFloat(), 1.5f); assertTrue("tarih saatin altında", d[10] > d[7] + sy.saatBoy * g * .5f)
        }
    }

    /** Widget seçicide görünen küçük resimler; onizleme klasörüne yazılır. */
    @Test fun onizlemeler() { for ((t, o) in listOf(Tur.KUCUK to (170f to 170f), Tur.GENIS to (340f to 165f), Tur.BUYUK to (340f to 340f))) kaydet(ciz(t, o.first, o.second, Stil.FENER, 13, 1, saatli = true), "onizleme_${t.name.lowercase()}") }

    @Test fun resimBellekSinirindaKalir() { val b = ciz(Tur.BUYUK, 800f, 900f, Stil.SADE, 13, 2); assertTrue(b.width * b.height <= 1_005_000); assertTrue(c.resimSiniri() <= c.resources.displayMetrics.let { it.widthPixels * it.heightPixels * .5f }) }

    @Test fun herWidgetKendiSehriniVeStiliniTasir() {
        val b = KADIKOY.copy(id = "2", ad = "Ankara"); val a = Ayarlar(sehirler = listOf(KADIKOY, b), seciliId = "1", stil = Stil.SADE, widgetlar = mapOf(5 to WidgetAyari("2", Stil.PIKSEL), 6 to WidgetAyari("silinmis", Stil.VADI)))
        assertEquals("Ankara" to Stil.PIKSEL, a.widgetIcin(5).let { it.first!!.ad to it.second.stil })
        assertEquals("silinen şehir yerine seçili", "Kadıköy" to Stil.VADI, a.widgetIcin(6).let { it.first!!.ad to it.second.stil })
        assertEquals("ayarsız widget", "Kadıköy" to Stil.SADE, a.widgetIcin(7).let { it.first!!.ad to it.second.stil })
        assertNull(Ayarlar().widgetIcin(1).first)
        assertTrue("eski kayıtta saat açık gelir", JSON.decodeFromString(WidgetAyari.serializer(), """{"sehirId":"1","stil":"FENER"}""").saat)
    }

    @Test fun icerikVeEskiVeri() {
        val t = tahmin(13, 61, 9.0); val v = WidgetVerisi.kur(KADIKOY, t, Stil.FENER, SicaklikBirimi.C, an(13)); assertEquals(6, v.saatler.size); assertEquals("14:00", v.saatler[0].ad); assertEquals(5, v.gunler.size); assertEquals("Cmt", v.gunler[0].ad); assertTrue(v.soyle, "12 derece" in v.soyle)
        assertTrue(WidgetVerisi.kur(KADIKOY, t, Stil.FENER, SicaklikBirimi.C, an(18)).durum.endsWith("13:20"))
        assertEquals("–", WidgetVerisi.kur(KADIKOY, t, Stil.FENER, SicaklikBirimi.C, an(13) + 30L * 86_400_000).derece)
    }

    /** Glance'ın ürettiği gerçek RemoteViews: resim yerinde, ekran okuyucu metni ve dokunma niyeti doğru. */
    @OptIn(androidx.glance.ExperimentalGlanceApi::class)
    @Test fun gercekWidgetGorunumu() = runBlocking {
        c.uygulama.ayarlar.updateData { Ayarlar(sehirler = listOf(KADIKOY), seciliId = "1") }; c.uygulama.hava.let { d -> c.uygulama.ag = SahteAg { a, _ -> if ("//api.open-meteo" in a) Yanit(200, omYaniti(LocalDate.now(ZoneId.of("Europe/Istanbul")), java.time.LocalTime.now(ZoneId.of("Europe/Istanbul")).hour)) else Yanit(500, "") }; d.yenile(KADIKOY) }
        val resimler = mutableListOf<Bitmap>()
        for ((w, b) in listOf(KucukWidget() to DpSize(170.dp, 180.dp), GenisWidget() to DpSize(340.dp, 170.dp), BuyukWidget() to DpSize(340.dp, 380.dp))) {
            val r = w.compose(c, size = b); val v = r.apply(c, android.widget.FrameLayout(c)); val l = mutableListOf<android.widget.ImageView>()
            fun gez(x: android.view.View) { if (x is android.widget.ImageView && x.drawable != null) l += x; if (x is android.view.ViewGroup) for (i in 0 until x.childCount) gez(x.getChildAt(i)) }; gez(v); org.robolectric.Robolectric.buildActivity(android.app.Activity::class.java).setup().get().setContentView(v); org.robolectric.shadows.ShadowLooper.idleMainLooper()
            val i = l.single { it.contentDescription != null }; assertTrue("${i.contentDescription}", i.contentDescription.startsWith("Kadıköy, 12 derece")); assertTrue(i.drawable.intrinsicWidth > 100)
            val s = v.findViewById<android.widget.TextClock>(R.id.widget_saat); assertTrue("${s.text}", Regex("\\d\\d:\\d\\d").matches(s.text)); assertTrue(v.findViewById<android.widget.TextClock>(R.id.widget_tarih).text.isNotBlank())
            val (en, boy) = (b.width.value * 2).toInt() to (b.height.value * 2).toInt(); fun ol(q: Int) = android.view.View.MeasureSpec.makeMeasureSpec(q, android.view.View.MeasureSpec.EXACTLY)
            v.measure(ol(en), ol(boy)); v.layout(0, 0, en, boy); resimler += Bitmap.createBitmap(en, boy, Bitmap.Config.ARGB_8888).also { q -> v.draw(Canvas(q)) }
        }
        dok("widget-canli", 1420, resimler)
        val n = sehirNiyeti(c, "konum"); assertEquals("konum", n.data!!.lastPathSegment); assertEquals("havadurumu", n.data!!.scheme)
    }

    @Test fun ayarEkrani() {
        val b = KADIKOY.copy(id = "2", ad = "Ankara", il = "Ankara"); val t = tahmin(13, 1, 9.0); var kayit: WidgetAyari? = null
        kural.setContent { WidgetAyarEkrani(Ayarlar(sehirler = listOf(KADIKOY, b), seciliId = "1"), mapOf("1" to t, "2" to t), 9, Tur.GENIS, an(13), {}, {}) { kayit = it } }
        kural.onNodeWithText("Ankara").performScrollTo().performClick(); kural.onNodeWithText("Piksel köy").performScrollTo().performClick(); kural.onNodeWithText("Saat ve tarih").performScrollTo().performClick(); kural.waitForIdle()
        kaydet(kural.onRoot().captureToImage().let { it.asAndroidBitmap() }, "widget-ayar")
        kural.onNodeWithText("Kaydet").performClick(); assertEquals(WidgetAyari("2", Stil.PIKSEL, saat = false), kayit)
    }
}
