package com.bilal.havadurumu.sahne

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.RectF
import com.bilal.havadurumu.alan.Hava
import kotlin.math.max
import kotlin.math.min

/**
 * Sahnenin yerleşimi: x ana yapı (fener/ev), b ufuk, s ölçek, ustX/ustY/ustR gündüz güneşi, alcakX ufuktaki güneş,
 * sakin yazıların durduğu kutular (buraya ayrıntı çizilmez), yaziX/yaziY yazıların bittiği köşe.
 */
class Yerlesim(
    val x: Float, val b: Float, val s: Float, val ustX: Float, val ustY: Float, val ustR: Float, val alcakX: Float,
    val sakin: List<RectF>, val yaziX: Float, val yaziY: Float, val ornek: Int,
) {
    fun bos(px: Float, py: Float, m: Float = 0f) = sakin.none { px + m > it.left && px - m < it.right && py > it.top && py < it.bottom }
}

class Bulut(val x: Float, val y: Float, val w: Float, val a: Float, val tohum: Int, val yon: Float = 1f, val renk: R3? = null)
class Yildiz(val x: Float, val y: Float, val r: Float, val faz: Float)
class Fener(val x: Float, val y: Float, val s: Float, val erim: Float)

/** Bir stilin resmi, arkadan öne katmanlar hâlinde. Uygulamada katmanlar ayrı canlanır, widget'ta üst üste tek resim olur. */
abstract class Sahne(val w: Float, val h: Float, val l: Isik, val y: Yerlesim) {
    protected val duz = l.stil != Stil.FENER
    open val yildizlar: List<Yildiz> = emptyList()
    open val bulutlar: List<Bulut> = emptyList()
    open val fener: Fener? = null
    abstract fun arka(c: Cizer)
    open fun bulut(c: Cizer, b: Bulut) {}
    open fun on(c: Cizer) {}
    /** Durgun yağış: widget ve "animasyon kapalı" için. */
    open fun yagis(c: Cizer) {}
    open fun yildiz(c: Cizer) {}

    /** [huzmeli] kapalıysa fener ışığı çizilmez: widget'ta üstüne dönen hâli konur. */
    fun ciz(canvas: Canvas, huzmeli: Boolean = true) {
        fun c(t: Int) = Cizer(canvas, t, duz)
        arka(c(54)); yildiz(c(1)); bulutlar.forEach { bulut(c(it.tohum), it) }; on(c(21)); yagis(c(8))
        if (huzmeli) fener?.let { f -> huzmeCiz(c(2), f.x, f.y, f.s, l, f.erim, 120 * f.s) }
    }

    /** Canlı widget'ın arka katmanı: bulutlar ve yağış ayrı resimdir, [on] öndeki resme çizilir. */
    fun cizArka(canvas: Canvas) { arka(Cizer(canvas, 54, duz)); yildiz(Cizer(canvas, 1, duz)) }
    fun cizOn(canvas: Canvas, huzmeli: Boolean) { on(Cizer(canvas, 21, duz)); if (huzmeli) fener?.let { f -> huzmeCiz(Cizer(canvas, 2, duz), f.x, f.y, f.s, l, f.erim, 120 * f.s) } }
    fun cizBulutlar(canvas: Canvas) = bulutlar.forEach { bulut(Cizer(canvas, it.tohum, duz), it) }

    /** Kendini yukarıdan aşağı yineleyen yağış: üst üste iki kopyası kayınca kesintisiz yağar. */
    fun cizYagis(canvas: Canvas, yakin: Boolean) {
        val c = Cizer(canvas, 1, true); val r = Rastgele(if (yakin) 31 else 57); val s = y.s.coerceIn(.7f, 1.4f)
        val n = (w * h / 54_400 * (if (l.kar) 34 else if (l.hava == Hava.FIRTINA) 40 else 28)).toInt().coerceIn(14, 90)
        repeat(n) { i ->
            var x = r.sonraki() * w; var y0 = r.sonraki() * h; val q = r.sonraki(); val k = if (yakin) 1f else .65f; val a = if (yakin) .8f else .5f
            for (kay in -1..1) {
                var yy = y0 + kay * h
                when {
                    l.stil == Stil.PIKSEL -> { x = izgara(x); yy = izgara(yy); c.kutu(x, yy, PIKSEL * k, PIKSEL * k * (if (l.kar) 1 else 3), pikselYagisRengi(l), a) }
                    l.kar -> c.benek(x, yy, (1.6f + q * q * 2.6f) * s * k * 1.35f, if (l.stil == Stil.FENER) KAGIT else BEYAZ, a)
                    else -> { val renk = if (l.stil == Stil.FENER) yagmurRengi(l, i % 2) else if (l.gece) rgb(140, 176, 232) else rgb(66, 122, 184); val ll = (8 + q * 10) * s * k; c.cizgi(iz(floatArrayOf(x, yy, x, yy + ll), acik = true), renk, a * .8f, 1.2f * k + .2f, true) }
                }
            }
        }
    }

    companion object {
        fun kur(w: Float, h: Float, l: Isik, y: Yerlesim): Sahne = when (l.stil) {
            Stil.FENER -> FenerSahnesi(w, h, l, y); Stil.VADI -> VadiSahnesi(w, h, l, y); Stil.PIKSEL -> PikselSahnesi(w, h, l, y); Stil.SADE -> SadeSahnesi(w, h, l, y)
        }

        /** Uygulamanın tam ekran yerleşimi. [ust] durum çubuğu, [yaziX]/[yaziY] yazıların kapladığı alan. */
        fun uygulama(w: Float, h: Float, ust: Float, yaziAlt: Float): Yerlesim {
            val genis = w > h
            val b = if (genis) h * .8f else min(h * .55f, 520f)
            val yaziX = if (genis) w * .45f else w * .58f; val yaziY = min(yaziAlt, b - 40f)
            val s = if (genis) (b - ust) / 122f else min(1.9f, min((b - ust - 40f) / 160f, w / 200f))
            val r = min(38f, w * .09f)
            return Yerlesim(
                x = w - 52f * s.coerceAtLeast(1.2f), b = b, s = s, ustX = w - r - 34f, ustY = ust + 92f + r * .2f, ustR = r, alcakX = w * .42f,
                sakin = listOf(RectF(0f, ust, yaziX, yaziY)), yaziX = yaziX, yaziY = yaziY, ornek = (w * h / 5).toInt().coerceIn(20_000, 90_000),
            )
        }
    }
}

/** Katmanları önceden çizilmiş sahne: canlı ekranda yalnız resimler kayar. */
class HazirSahne(val sahne: Sahne, val olcek: Float) {
    class HazirBulut(val resim: Bitmap, val b: Bulut, val sol: Float, val ust: Float)

    private fun resim(w: Float, h: Float, f: (Canvas) -> Unit): Bitmap =
        Bitmap.createBitmap(max(1, (w * olcek).toInt()), max(1, (h * olcek).toInt()), Bitmap.Config.ARGB_8888).also { val c = Canvas(it); c.scale(olcek, olcek); f(c) }

    private val duz = sahne.l.stil != Stil.FENER
    val arka = resim(sahne.w, sahne.h) { sahne.arka(Cizer(it, 54, duz)) }
    val on = resim(sahne.w, sahne.h) { sahne.on(Cizer(it, 21, duz)) }
    val bulutlar = sahne.bulutlar.map { b ->
        val sol = b.w * 1.35f; val ust = b.w * 1.2f
        HazirBulut(resim(sol * 2, ust * 1.9f) { it.translate(sol - b.x, ust - b.y); sahne.bulut(Cizer(it, b.tohum, duz), b) }, b, sol, ust)
    }
    /** Fenerin bir kolu; canlı ekranda döndürülmüş gibi daraltılıp genişletilir. */
    val huzme: Bitmap? = sahne.fener?.let { f -> resim(f.erim + 12, f.erim * 1.1f) { c -> c.translate(4f, f.erim * .55f); huzmeKolu(Cizer(c, 2, duz), 0f, 0f, f.s, sahne.l, f.erim, 0f, 165 * f.s) } }
}

/** Yağış taneleri: canlı katman da durgun resim de aynı listeyi kullanır. */
class Tane(val x: Float, val y: Float, val q: Float, val hiz: Float)

fun taneler(w: Float, h: Float, hava: Hava): List<Tane> {
    val sayi = when (hava) { Hava.YAGMUR -> 110; Hava.FIRTINA -> 150; Hava.KAR -> 90; else -> 0 }
    val r = Rastgele(77)
    return List((sayi * (w * h / 340_000f).coerceIn(.35f, 1.6f)).toInt()) { Tane(r.sonraki() * (w + 40) - 10, r.sonraki() * h, r.sonraki(), .8f + r.sonraki() * .5f) }
}
