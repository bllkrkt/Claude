package com.bilal.havadurumu.arayuz

import android.animation.ValueAnimator
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.bilal.havadurumu.alan.Hava
import com.bilal.havadurumu.sahne.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlin.math.*

/** Testte sabit bir an çizilebilsin diye dışarıdan verilebilir. */
val LocalSahneAni = staticCompositionLocalOf<Float?> { null }

data class SahneAnahtari(val stil: Stil, val hava: Hava, val faz: com.bilal.havadurumu.alan.Faz, val w: Float, val h: Float, val ust: Float, val yaziY: Float)

@Composable
fun SahneKatmani(k: SahneAnahtari, kayma: () -> Float, modifier: Modifier = Modifier) {
    val yogunluk = LocalDensity.current.density; val g = LocalGorunum.current
    fun kur() = HazirSahne(Sahne.kur(k.w, k.h, Isik(k.stil, k.hava, k.faz), Sahne.uygulama(k.w, k.h, k.ust, k.yaziY)), min(yogunluk, 2.25f).coerceAtMost(sqrt(2_600_000f / (k.w * k.h))))
    val hazir = if (LocalSahneAni.current != null) remember(k) { kur() } else produceState<HazirSahne?>(null, k) { value = withContext(Dispatchers.Default) { kur() } }.value
    val an = sahneSaati(kayma, k.h * yogunluk)
    Box(modifier.fillMaxSize().background(g.zemin).clearAndSetSemantics { }) {
        Crossfade(hazir, animationSpec = tween(500), label = "sahne") { s -> if (s != null) CanliSahne(s, an) }
    }
}

/** Saniye cinsinden sahne zamanı. Ekran arkadayken, sahne kartların altında kalınca ya da sistemde animasyon kapalıysa ilerlemez. */
@Composable
private fun sahneSaati(kayma: () -> Float, yukseklik: Float): State<Float> {
    val sabit = LocalSahneAni.current; val t = remember { mutableFloatStateOf(sabit ?: 0f) }; val yasam = LocalLifecycleOwner.current
    if (sabit == null) LaunchedEffect(yasam) {
        yasam.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            if (!ValueAnimator.areAnimatorsEnabled()) return@repeatOnLifecycle
            var son = 0L
            while (true) withFrameNanos { n ->
                // saniyede en çok ~30 kare: gözle aynı, pile daha hafif
                if (son == 0L) son = n
                val d = n - son
                if (d >= 30_000_000L) { son = n; if (kayma() < yukseklik * .75f) t.floatValue += min(d / 1e9f, .1f) }
            }
        }
    }
    return t
}

@Composable
private fun CanliSahne(s: HazirSahne, an: State<Float>) {
    val sahne = s.sahne; val l = sahne.l; val y = sahne.y
    val arka = remember(s) { s.arka.asImageBitmap() }; val on = remember(s) { s.on.asImageBitmap() }
    val bulut = remember(s) { s.bulutlar.map { it.resim.asImageBitmap() } }; val huzme = remember(s) { s.huzme?.asImageBitmap() }
    val tane = remember(s) { taneler(sahne.w, sahne.h, l.hava) }
    Canvas(Modifier.fillMaxSize()) {
        val t = an.value; val o = size.width / sahne.w
        fun ciz(b: ImageBitmap) = drawImage(b, dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()), filterQuality = FilterQuality.Low)
        ciz(arka)
        val firtina = l.hava == Hava.FIRTINA
        if (firtina) { // yumuşak tek çakım, 7 saniyede bir
            val c = (t + 3.5f) % 7f; if (c < .5f) drawRect(Color(0xFFFFF3CF), alpha = .22f * sin(c / .5f * PI.toFloat()))
        }
        for (d in sahne.yildizlar) {
            val a = .55f + .45f * sin(t * (1.1f + d.faz % 1f) + d.faz)
            if (l.stil == Stil.PIKSEL) drawRect(Color(0xFFFFF1C4), Offset(d.x * o, d.y * o), androidx.compose.ui.geometry.Size(PIKSEL * o, PIKSEL * o), alpha = if (a > .4f) 1f else .35f)
            else drawCircle(Color(0xFFFFFAE8), d.r * o, Offset(d.x * o, d.y * o), alpha = a)
        }
        s.bulutlar.forEachIndexed { i, b ->
            // her bulut kendi hızıyla sürüklenir, sağdan çıkan soldan girer
            val hiz = (if (firtina) 7f else 3.2f) * (1 + (b.b.tohum % 3) * .3f); val tur = sahne.w + b.sol * 2
            var x = (b.b.x + b.sol + t * hiz) % tur - b.sol; if (l.stil == Stil.PIKSEL) x = izgara(x)
            // yazıların arkasına girince soluklaşır
            val ort = ((sahne.y.yaziX - x) / (b.b.w * 1.4f) + .5f).coerceIn(0f, 1f); val yazida = if (b.b.y - b.b.w * .5f < sahne.y.yaziY) ort * ort * (3 - 2 * ort) else 0f
            val r = b.resim; val gw = r.width / s.olcek * o; val gh = r.height / s.olcek * o
            drawImage(bulut[i], dstOffset = IntOffset(((x - b.sol) * o).roundToInt(), ((b.b.y - b.ust) * o).roundToInt()), dstSize = IntSize(gw.roundToInt(), gh.roundToInt()), alpha = 1f - .72f * yazida, filterQuality = FilterQuality.Low)
        }
        ciz(on)
        yagisCiz(tane, sahne, t, o)
        val f = sahne.fener
        if (f != null && huzme != null) {
            // fener 10 saniyede bir döner: kollar daralır, bize bakınca lamba parlar
            val aci = t / 10f * 2 * PI.toFloat() + .55f; val c = cos(aci)
            val gw = huzme.width / s.olcek * o; val gh = huzme.height / s.olcek * o
            for (yon in floatArrayOf(-1f, 1f)) {
                val boy = c * yon; if (abs(boy) < .06f) continue
                val sol = boy < 0
                translate(f.x * o, f.y * o) { rotate(if (sol) -13f else -9f, Offset.Zero) { scale(boy, 1f + .5f * (1 - abs(boy)), Offset.Zero) {
                    drawImage(huzme, dstOffset = IntOffset((-4 * o).roundToInt(), (-gh / 2).roundToInt()), dstSize = IntSize(gw.roundToInt(), gh.roundToInt()), alpha = .35f + .5f * abs(c))
                } } }
            }
            val p = (1 - abs(c)).pow(3) * (if (sin(aci) > 0) 1f else .35f)
            drawCircle(Brush.radialGradient(listOf(Color(0xCCFFF1C0), Color(0x00FFF1C0)), Offset(f.x * o, f.y * o), (26 + 34 * p) * f.s * o), (26 + 34 * p) * f.s * o, Offset(f.x * o, f.y * o), alpha = .35f + .6f * p)
        }
    }
}

private fun DrawScope.yagisCiz(tane: List<Tane>, sahne: Sahne, t: Float, o: Float) {
    if (tane.isEmpty()) return
    val l = sahne.l; val h = sahne.h; val w = sahne.w; val s = sahne.y.s
    val renkler = when { l.stil == Stil.PIKSEL -> List(2) { pikselYagisRengi(l).renk() }; l.kar -> List(2) { (if (l.stil == Stil.FENER) KAGIT else BEYAZ).renk() }; l.stil == Stil.FENER -> List(2) { yagmurRengi(l, it).renk() }; else -> List(2) { (if (l.gece) rgb(140, 176, 232) else rgb(66, 122, 184)).renk() } }
    drawIntoCanvas { cv ->
        val c = Cizer(cv.nativeCanvas, 1, true); val n = cv.nativeCanvas.save(); cv.nativeCanvas.scale(o, o)
        tane.forEachIndexed { i, q ->
            var y = (q.y + t * (if (l.kar) 34f * q.hiz * (.6f + q.q) else 420f * q.hiz)) % (h + 30) - 15
            var x = if (l.kar) q.x + sin(t * .8f + q.q * 20) * 9 else ((q.x - t * (if (l.stil == Stil.FENER) 120f * q.hiz else 0f)) % (w + 40) + w + 40) % (w + 40) - 10
            // yazıların üstünden geçerken soluklaşır
            val a = if (sahne.y.bos(x, y, 4f)) .85f else .3f
            when (l.stil) {
                Stil.PIKSEL -> { x = izgara(x); y = izgara(y); drawRect(renkler[0], Offset(x * o, y * o), androidx.compose.ui.geometry.Size(PIKSEL * o, PIKSEL * o * (if (l.kar) 1 else 3)), alpha = a) }
                Stil.VADI -> if (l.kar) drawCircle(renkler[0], (1.2f + q.q * 1.5f) * o, Offset(x * o, y * o), alpha = a) else if (a > .5f) vadiTanesi(c, x, y, 1.5f + q.q * 1.5f, l)
                else -> if (l.kar) drawCircle(renkler[0], (.9f + q.q * q.q * 1.9f) * s.coerceAtMost(1.4f) * o, Offset(x * o, y * o), alpha = a)
                else { val ll = (7 + q.q * 9) * s.coerceAtMost(1.5f); drawLine(renkler[i % 2], Offset(x * o, y * o), Offset((x - ll * .29f) * o, (y + ll) * o), 1.1f * o, alpha = a * .7f) }
            }
        }
        cv.nativeCanvas.restoreToCount(n)
    }
}
