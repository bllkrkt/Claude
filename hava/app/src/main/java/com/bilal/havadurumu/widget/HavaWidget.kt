package com.bilal.havadurumu.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Paint
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.TypedValue
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.RadialGradient
import android.graphics.Shader
import com.bilal.havadurumu.sahne.*
import com.bilal.havadurumu.alan.*
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalContext
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.*
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.layout.Box
import androidx.glance.layout.ContentScale
import androidx.glance.layout.fillMaxSize
import com.bilal.havadurumu.R
import com.bilal.havadurumu.alan.Sehir
import com.bilal.havadurumu.alan.Tahmin
import com.bilal.havadurumu.arayuz.MainActivity
import com.bilal.havadurumu.arka.Planlayici
import com.bilal.havadurumu.sahne.Stil
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.veri.Ayarlar
import com.bilal.havadurumu.veri.WidgetAyari
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** Widget'ın ayarı yoksa ya da şehri silindiyse uygulamada seçili şehir ve stil kullanılır. */
fun Ayarlar.widgetIcin(id: Int): Pair<Sehir?, WidgetAyari> {
    val w = widgetlar[id]; val s = sehirler.firstOrNull { it.id == w?.sehirId } ?: sehirler.firstOrNull { it.id == seciliId } ?: sehirler.firstOrNull()
    return s to WidgetAyari(s?.id ?: "", w?.stil ?: stil, w?.saat ?: true)
}

fun sehirNiyeti(c: Context, id: String?): Intent = Intent(c, MainActivity::class.java).setAction(Intent.ACTION_VIEW)
    .apply { if (id != null) data = Uri.Builder().scheme("havadurumu").authority("sehir").appendPath(id).build() }.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

/** Aynı anda gösterilen resimlerin toplamı ekranın 1,5 katını geçemez; dikey ve yatay iki resim olduğundan her biri yarım ekranda tutulur. */
fun Context.resimSiniri(): Float = resources.displayMetrics.let { it.widthPixels.toFloat() * it.heightPixels * .5f }.coerceIn(150_000f, 1_100_000f)

/** Resmin üstüne oturan canlı saat ve tarih. */
fun saatGorunumu(c: Context, s: SaatYeri, yt: YaziTipleri, stil: Stil, renk: Int): RemoteViews {
    val duzen = when (stil) { Stil.FENER -> R.layout.widget_saat_fener; Stil.VADI -> R.layout.widget_saat_vadi; Stil.PIKSEL -> R.layout.widget_saat_piksel; Stil.SADE -> R.layout.widget_saat_sade }
    return RemoteViews(c.packageName, duzen).apply {
        fun koy(id: Int, f: Typeface, boy: Float, taban: Float) {
            val ust = (taban + Paint().apply { typeface = f; textSize = 100f }.fontMetrics.ascent * boy / 100).coerceAtLeast(0f)
            setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_DIP, boy); setTextColor(id, renk)
            // Yer dp olarak verilir: uygulamanın gördüğü yoğunluk ana ekranınkinden farklı çıkabiliyor (telefonda tarih saate bindi).
            if (Build.VERSION.SDK_INT >= 31) { setViewLayoutMargin(id, RemoteViews.MARGIN_LEFT, s.x, TypedValue.COMPLEX_UNIT_DIP); setViewLayoutMargin(id, RemoteViews.MARGIN_TOP, ust, TypedValue.COMPLEX_UNIT_DIP) }
            else { val yog = c.resources.displayMetrics.density; setViewPadding(id, (s.x * yog).roundToInt(), (ust * yog).roundToInt(), 0, 0) }
        }
        koy(R.id.widget_saat, yt.sayi, s.saatBoy, s.saatTaban); koy(R.id.widget_tarih, yt.kalin, s.tarihBoy, s.tarihTaban)
        setCharSequence(R.id.widget_tarih, "setFormat12Hour", s.tarihKalibi); setCharSequence(R.id.widget_tarih, "setFormat24Hour", s.tarihKalibi)
    }
}

/**
 * Resmin üstünde dönen fener ışığı. Işık, widget boyunda saydam bir resme lambanın üstüne çizilir; ana ekran yalnız o resmi lambanın düşey ekseninde daraltır.
 * Yer hiçbir zaman dolgu/kenar boşluğu/hizayla VERİLMEZ: kullanıcının telefonu bunları uygulamadı, ışık widget'ın ortasında döndü.
 */
fun huzmeGorunumu(c: Context, y: HuzmeYeri, enDp: Float, boyDp: Float): RemoteViews {
    val dizi = c.resources.obtainTypedArray(R.array.huzme_duzenleri); val duzen = dizi.getResourceId(y.yuzde - HuzmeYeri.EN_AZ, 0); dizi.recycle()
    val x = enDp * y.yuzde / 100
    fun resim(ciz: (Canvas) -> Unit) = Bitmap.createBitmap(enDp.roundToInt(), boyDp.roundToInt(), Bitmap.Config.ARGB_8888).also { b -> ciz(Canvas(b).apply { scale(b.width / enDp, b.height / boyDp) }) }
    val isik = Isik(Stil.FENER, Hava.ACIK, Faz.GECE); val uz = minOf(120 * y.s, x, enDp - x)
    return RemoteViews(c.packageName, duzen).apply {
        setImageViewBitmap(R.id.widget_huzme_kol, resim { k -> k.saveLayerAlpha(null, 217); for (yon in listOf(-1, 1)) huzmeKolu(Cizer(k, 2, false), x, y.y, y.s, isik, yon * uz, 0f, 150 * y.s); k.restore() })
        val r = 56 * y.s; setImageViewBitmap(R.id.widget_huzme_parla, resim { k -> k.drawCircle(x, y.y, r, Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = RadialGradient(x, y.y, r, 0xC0FFF1C0.toInt(), 0x00FFF1C0, Shader.TileMode.CLAMP) }) })
    }
}

abstract class HavaWidget(private val tur: Tur) : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val u = context.uygulama; val no = GlanceAppWidgetManager(context).getAppWidgetId(id); val a0 = u.ayarlar.data.first(); val o0 = u.hava.akis.first()
        provideContent {
            val a by u.ayarlar.data.collectAsState(a0); val o by u.hava.akis.collectAsState(o0); val tik by Widgetlar.an.collectAsState()
            val (s, w) = a.widgetIcin(no)
            Icerik(s, s?.let { o.tahminler[it.id] }, w, a, maxOf(tik, System.currentTimeMillis()))
        }
    }

    @Composable
    private fun Icerik(s: Sehir?, t: Tahmin?, w: WidgetAyari, a: Ayarlar, an: Long) {
        val c = LocalContext.current; val b = LocalSize.current; val dakika = an / 60_000
        val (resim, soyle, ustler) = remember(s, t, w, a.sicaklik, b, dakika) {
            val v = WidgetVerisi.kur(s, t, w.stil, a.sicaklik, an)
            val yt = YaziTipleri.al(c, w.stil); val r = WidgetResmi(v, yt, w.saat, donen = Settings.Global.getFloat(c.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) > 0f)
            val b2 = r.ciz(tur, b.width.value, b.height.value, c.resources.displayMetrics.density.coerceAtLeast(2.5f), c.resimSiniri(), if (Build.VERSION.SDK_INT < 31) 20f else 0f)
            Triple(b2, v.soyle, listOfNotNull(r.huzmeYeri?.let { huzmeGorunumu(c, it, b.width.value, b.height.value) }, r.saatYeri?.let { saatGorunumu(c, it, yt, w.stil, v.isik.murekkep.int()) }))
        }
        val kose = if (Build.VERSION.SDK_INT >= 31) GlanceModifier.cornerRadius(android.R.dimen.system_app_widget_background_radius) else GlanceModifier
        Box(GlanceModifier.fillMaxSize().appWidgetBackground().then(kose).clickable(actionStartActivity(sehirNiyeti(c, s?.id)))) {
            Image(ImageProvider(resim), soyle, GlanceModifier.fillMaxSize(), contentScale = ContentScale.FillBounds)
            for (g in ustler) AndroidRemoteViews(g, GlanceModifier.fillMaxSize())
        }
    }
}
class KucukWidget : HavaWidget(Tur.KUCUK)
class GenisWidget : HavaWidget(Tur.GENIS)
class BuyukWidget : HavaWidget(Tur.BUYUK)

abstract class HavaAlici : GlanceAppWidgetReceiver() {
    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) { super.onUpdate(c, m, ids); arkada { Planlayici.kur(c); Planlayici.hemen(c) } }
    override fun onDeleted(c: Context, ids: IntArray) {
        super.onDeleted(c, ids)
        arkada { c.uygulama.ayarlar.updateData { it.copy(widgetlar = it.widgetlar - ids.toSet()) }; Planlayici.kur(c) }
    }
    private fun arkada(f: suspend () -> Unit) { val s = goAsync(); CoroutineScope(Dispatchers.Default).launch { try { f() } finally { runCatching { s?.finish() } } } }
}
class KucukAlici : HavaAlici() { override val glanceAppWidget = KucukWidget() }
class GenisAlici : HavaAlici() { override val glanceAppWidget = GenisWidget() }
class BuyukAlici : HavaAlici() { override val glanceAppWidget = BuyukWidget() }

object Widgetlar {
    /** Çizimin "şimdi"si; artınca açık widget oturumları da yeniden çizer. */
    val an = MutableStateFlow(0L)
    private val TURLER = listOf(Tur.KUCUK to KucukAlici::class.java, Tur.GENIS to GenisAlici::class.java, Tur.BUYUK to BuyukAlici::class.java)

    fun hepsi(c: Context): List<Pair<Int, Tur>> = AppWidgetManager.getInstance(c)?.let { m -> TURLER.flatMap { (t, k) -> m.getAppWidgetIds(ComponentName(c, k)).map { it to t } } }.orEmpty()
    fun tur(c: Context, id: Int): Tur = hepsi(c).firstOrNull { it.first == id }?.second ?: Tur.KUCUK

    suspend fun tazele(c: Context) {
        val turler = hepsi(c).map { it.second }.toSet(); if (turler.isEmpty()) return
        an.value = System.currentTimeMillis()
        for (t in turler) when (t) { Tur.KUCUK -> KucukWidget().updateAll(c); Tur.GENIS -> GenisWidget().updateAll(c); Tur.BUYUK -> BuyukWidget().updateAll(c) }
    }
}
