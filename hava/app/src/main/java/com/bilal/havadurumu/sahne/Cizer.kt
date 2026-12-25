package com.bilal.havadurumu.sahne

import android.graphics.Bitmap
import android.graphics.BlurMaskFilter
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import androidx.core.graphics.PathParser
import java.util.concurrent.ConcurrentHashMap
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin
import kotlin.math.sqrt

/** 0-255 arası üç kanallı renk. */
class R3(val r: Float, val g: Float, val b: Float) {
    fun int(a: Float = 1f): Int = (yuvarla(a * 255) shl 24) or (yuvarla(r) shl 16) or (yuvarla(g) shl 8) or yuvarla(b)
    private fun yuvarla(v: Float) = (v + .5f).toInt().coerceIn(0, 255)
}

fun rgb(r: Int, g: Int, b: Int) = R3(r.toFloat(), g.toFloat(), b.toFloat())
fun hex(s: String) = s.removePrefix("#").toInt(16).let { rgb(it shr 16 and 255, it shr 8 and 255, it and 255) }
fun karis(a: R3, b: R3, t: Float) = R3(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t)
fun yumusak(a: Float, b: Float, x: Float): Float { val v = ((x - a) / (b - a)).coerceIn(0f, 1f); return v * v * (3 - 2 * v) }

val BEYAZ = rgb(255, 255, 255)
val KAGIT = rgb(255, 252, 245)
val LACIVERT = rgb(20, 44, 74)
val ARDUVAZ = rgb(84, 104, 152)

private val YOLLAR = ConcurrentHashMap<String, Path>()
fun yol(s: String): Path = YOLLAR.getOrPut(s) { PathParser.createPathFromPathData(s) }

/** Tekrarlanabilir rastgele sayı: aynı tohum hep aynı resmi verir. */
class Rastgele(private var s: Int) {
    fun sonraki(): Float { s += 0x6D2B79F5; var t = s; t = (t xor (t ushr 15)) * (t or 1); t = t xor (t + (t xor (t ushr 7)) * (t or 61)); return ((t xor (t ushr 14)) ushr 1) / 2147483648f }
}

object Gurultu {
    private val P = IntArray(512).also { p -> val r = Rastgele(7); val a = IntArray(256) { it }; for (i in 255 downTo 1) { val j = (r.sonraki() * (i + 1)).toInt(); val t = a[i]; a[i] = a[j]; a[j] = t }; for (i in p.indices) p[i] = a[i and 255] }
    private val GX = FloatArray(64) { cos(it / 64f * 6.28318f) }
    private val GY = FloatArray(64) { sin(it / 64f * 6.28318f) }

    /** Yumuşak iki boyutlu gürültü, yaklaşık -1..1. */
    fun n(x: Float, y: Float): Float {
        val fx = floor(x); val fy = floor(y); val xi = fx.toInt() and 255; val yi = fy.toInt() and 255; val u = x - fx; val v = y - fy
        fun g(ix: Int, iy: Int, dx: Float, dy: Float): Float { val h = P[P[ix and 255] + (iy and 255)] and 63; return GX[h] * dx + GY[h] * dy }
        val a = u * u * u * (u * (u * 6 - 15) + 10); val b = v * v * v * (v * (v * 6 - 15) + 10)
        val p = g(xi, yi, u, v); val q = g(xi + 1, yi, u - 1, v); val r = g(xi, yi + 1, u, v - 1); val s = g(xi + 1, yi + 1, u - 1, v - 1)
        val k = p + a * (q - p); return (k + b * (r + a * (s - r) - k)) * 1.45f
    }
}

/** Referanstaki fırça işlevlerinin Android karşılığı. */
class Cizer(val c: Canvas, tohum: Int, val duz: Boolean) {
    var rast = Rastgele(tohum)
    fun r() = rast.sonraki()
    fun n(x: Float, y: Float) = Gurultu.n(x, y)

    private val dolgu = Paint(Paint.ANTI_ALIAS_FLAG or Paint.DITHER_FLAG)
    private val kalem = Paint(Paint.ANTI_ALIAS_FLAG or Paint.DITHER_FLAG).apply { style = Paint.Style.STROKE }

    fun boya(p: Path, k: R3, a: Float = 1f) { dolgu.shader = null; dolgu.color = k.int(a); c.drawPath(p, dolgu) }
    fun boya(p: Path, s: Shader, a: Float = 1f) { dolgu.color = -0x1000000; dolgu.alpha = (a * 255).toInt(); dolgu.shader = s; c.drawPath(p, dolgu); dolgu.shader = null }
    fun kutu(x: Float, y: Float, w: Float, h: Float, k: R3, a: Float = 1f) { dolgu.shader = null; dolgu.color = k.int(a); c.drawRect(x, y, x + w, y + h, dolgu) }
    fun kutu(x: Float, y: Float, w: Float, h: Float, s: Shader) { dolgu.color = -0x1000000; dolgu.shader = s; c.drawRect(x, y, x + w, y + h, dolgu); dolgu.shader = null }
    fun cizgi(p: Path, k: R3, a: Float, z: Float, yuvarlak: Boolean = false) {
        kalem.color = k.int(a); kalem.strokeWidth = z; kalem.strokeCap = if (yuvarlak) Paint.Cap.ROUND else Paint.Cap.BUTT
        kalem.strokeJoin = if (yuvarlak) Paint.Join.ROUND else Paint.Join.MITER; c.drawPath(p, kalem)
    }

    inline fun at(x: Float, y: Float, s: Float, sy: Float = s, f: () -> Unit) { val n = c.save(); c.translate(x, y); c.scale(s, sy); f(); c.restoreToCount(n) }
    inline fun kirp(p: Path, f: () -> Unit) { val n = c.save(); c.clipPath(p); f(); c.restoreToCount(n) }

    /** Suluboya sürüşü: çizgiden taşan ince kat, renk, kenarda toplanan boya, koyu kenar. */
    fun yika(p: Path, k: R3, kenar: R3, a: Float = .5f) {
        if (duz) return boya(p, k)
        at(1.3f, -1f, 1f) { boya(p, k, .32f) }; boya(p, k); kenarla(p, kenar, a)
    }
    fun yika(p: Path, s: Shader, kenar: R3, a: Float = .5f) {
        if (duz) return boya(p, s)
        at(1.3f, -1f, 1f) { boya(p, s, .32f) }; boya(p, s); kenarla(p, kenar, a)
    }
    private fun kenarla(p: Path, kenar: R3, a: Float) { kirp(p) { cizgi(p, kenar, a * .3f, 4.2f) }; cizgi(p, kenar, a, .7f) }

    /** Yumuşak benek; halka verilirse kuruma izi gibi kenarı belirgin. */
    fun benek(x: Float, y: Float, r: Float, k: R3, a: Float, halka: Boolean = false, sq: Float = 1f) {
        if (r <= 0) return
        dolgu.color = -0x1000000
        dolgu.shader = RadialGradient(0f, 0f, r, intArrayOf(k.int(a), k.int(a * (if (halka) .8f else .5f)), k.int(0f)), floatArrayOf(0f, if (halka) .74f else .45f, 1f), Shader.TileMode.CLAMP)
        at(x, y, 1f, sq) { c.drawRect(-r, -r, r, r, dolgu) }; dolgu.shader = null
    }

    fun gecis(x0: Float, y0: Float, x1: Float, y1: Float, vararg k: Int): Shader = LinearGradient(x0, y0, x1, y1, k, null, Shader.TileMode.CLAMP)
    fun gecis(x0: Float, y0: Float, x1: Float, y1: Float, vararg k: R3): Shader = gecis(x0, y0, x1, y1, *IntArray(k.size) { k[it].int() })

    /** Piksel piksel hesaplanan yüzey: küçük hesaplanır, yumuşatılarak büyütülür. */
    inline fun yuzey(x: Float, y: Float, w: Float, h: Float, ornek: Int, f: (Float, Float) -> Int) {
        if (w <= 0 || h <= 0) return
        val gw = sqrt(ornek * w / h).toInt().coerceIn(8, 700); val gh = (gw * h / w).toInt().coerceIn(4, 900)
        val px = IntArray(gw * gh)
        for (j in 0 until gh) for (i in 0 until gw) px[j * gw + i] = f(x + (i + .5f) / gw * w, y + (j + .5f) / gh * h)
        resim(Bitmap.createBitmap(px, gw, gh, Bitmap.Config.ARGB_8888), x, y, w, h)
    }
    fun resim(b: Bitmap, x: Float, y: Float, w: Float, h: Float) = c.drawBitmap(b, null, RectF(x, y, x + w, y + h), Paint(Paint.FILTER_BITMAP_FLAG or Paint.DITHER_FLAG))

    fun damla(x: Float, y: Float, r: Float, tohum: Float, oran: Float = .08f): Path {
        val p = FloatArray(28)
        for (i in 0 until 14) { val a = i / 14f * 6.2832f; val q = r * (1.02f + oran * n(cos(a) * 1.3f + tohum, sin(a) * 1.3f)); p[i * 2] = x + cos(a) * q; p[i * 2 + 1] = y + sin(a) * q }
        return iz(p, true)
    }

    fun bulanik(p: Path, s: Shader, r: Float) { val b = Paint(Paint.ANTI_ALIAS_FLAG); b.shader = s; b.maskFilter = BlurMaskFilter(r, BlurMaskFilter.Blur.NORMAL); c.drawPath(p, b) }
}

/** Noktalardan yol: düz ya da yumuşak. */
fun iz(n: FloatArray, yumusak: Boolean = false, acik: Boolean = false): Path {
    val p = Path(); val s = n.size / 2
    if (yumusak) {
        fun mx(i: Int) = (n[i % s * 2] + n[(i + 1) % s * 2]) / 2
        fun my(i: Int) = (n[i % s * 2 + 1] + n[(i + 1) % s * 2 + 1]) / 2
        p.moveTo(mx(0), my(0)); for (i in 1..s) p.quadTo(n[i % s * 2], n[i % s * 2 + 1], mx(i), my(i))
    } else for (i in 0 until s) if (i == 0) p.moveTo(n[0], n[1]) else p.lineTo(n[i * 2], n[i * 2 + 1])
    if (!acik) p.close()
    return p
}

fun Path.daire(x: Float, y: Float, r: Float) = addCircle(x, y, r, Path.Direction.CW)
fun Path.kare(x: Float, y: Float, w: Float, h: Float) = addRect(x, y, x + w, y + h, Path.Direction.CW)
