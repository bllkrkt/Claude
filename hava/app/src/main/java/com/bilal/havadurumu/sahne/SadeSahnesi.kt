package com.bilal.havadurumu.sahne

import android.graphics.Bitmap
import android.graphics.BlurMaskFilter
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import kotlin.math.max
import kotlin.math.min

/** Sade: sakin tek renk ve büyük bir hava simgesi. */
class SadeSahnesi(w: Float, h: Float, l: Isik, y: Yerlesim) : Sahne(w, h, l, y) {
    private val dik = h > 420 && h > w; private val dar = w < 200
    private val oda = if (h > 250) h - 84 - y.yaziY else 0f
    private val sc = if (dik) min(w * .56f / 21, (y.b - y.yaziY + 130) / 21) else if (dar) max(3f, min(5.6f, oda / 21)) else min((w - y.yaziX - 14) / 21, (y.b - 4) / 20)
    private val cx = if (dik) w * .66f else if (dar) w - 14 - sc * 10 else (y.yaziX + w) / 2 - 2
    private val cy = if (dik) y.b - sc * 6f else if (dar) (if (oda > 0) y.yaziY + oda / 2 + 2 else h * .6f) else y.b * .53f + 6

    override fun arka(c: Cizer) {
        val k = l.zemin
        c.kutu(0f, 0f, w, h, c.gecis(0f, 0f, 0f, h, k, k, karis(k, l.gok[2], .35f)))
        for ((q, a) in listOf(21f to .1f, 15f to .14f)) c.boya(Path().apply { daire(cx, cy, q * sc * (if (dik) .72f else 1f)) }, if (l.gece) rgb(150, 170, 230) else BEYAZ, if (l.gece) a * .5f else a * 1.5f)
        // simge kendi yumuşak gölgesiyle
        val g = (sc * 24).toInt().coerceAtLeast(8); val b = Bitmap.createBitmap(g * 2, g * 2, Bitmap.Config.ARGB_8888); val bc = Canvas(b); bc.scale(2f, 2f)
        Cizer(bc, 3, true).isaret(g / 2f, g / 2f, sc, l.hava, l.gece, l.gece)
        val kay = IntArray(2); val golge = b.extractAlpha(Paint().apply { maskFilter = BlurMaskFilter(2.2f * sc, BlurMaskFilter.Blur.NORMAL) }, kay)
        val n = c.c.save(); c.c.translate(cx - g / 2f, cy - g / 2f); c.c.scale(.5f, .5f)
        c.c.drawBitmap(golge, kay[0].toFloat(), kay[1] + 1.8f * sc, Paint(Paint.FILTER_BITMAP_FLAG).apply { color = if (l.gece) rgb(4, 8, 30).int(.5f) else rgb(40, 60, 120).int(.3f) })
        c.c.drawBitmap(b, 0f, 0f, Paint(Paint.FILTER_BITMAP_FLAG)); c.c.restoreToCount(n)
    }
}
