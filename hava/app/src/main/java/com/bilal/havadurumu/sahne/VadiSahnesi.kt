package com.bilal.havadurumu.sahne

import android.graphics.Path
import android.graphics.RectF
import com.bilal.havadurumu.alan.Hava
import kotlin.math.*

/** Kâğıt vadi: üst üste kesilmiş kâğıtlar, her biri arkasındakine gölge düşürür. */
class VadiSahnesi(w: Float, h: Float, l: Isik, y: Yerlesim) : Sahne(w, h, l, y) {
    private val b = y.b; private val s = y.s; private val r = y.ustR; private val kar = l.kar
    private val gx = if (l.alcak) y.alcakX else min(y.ustX, w - r * 1.5f)
    private val gy = if (l.alcak) b - r * .5f - 26 * s else y.ustY + 4
    private val gr = if (l.alcak) r * 1.1f else r
    private val yakin = l.zemin

    override val yildizlar = if (l.gece && l.acik) Rastgele(21).let { q -> List((w * b / 3400).toInt().coerceIn(40, 110)) { Yildiz(q.sonraki() * w, q.sonraki() * b * .8f, .6f + q.sonraki() * .9f, q.sonraki() * 6.28f) }.filter { y.bos(it.x, it.y, 3f) || it.r < .8f } } else emptyList()

    private val ck = karis(l.bulut, if (l.gece) rgb(120, 134, 186) else BEYAZ, if (l.gece) .25f else .55f)
    private val dk = karis(ck, if (l.gece) rgb(30, 40, 84) else rgb(116, 130, 176), .4f)
    private val cr = max(.8f, r / 17)
    override val bulutlar = buildList {
        if (l.hava == Hava.PARCALI) { add(Bulut(if (l.alcak) w - 40 * cr else gx - r * .5f, if (l.alcak) y.ustY + 14 else gy + r * 1.15f, 17 * cr, 1f, 1, renk = ck)); if (h > 420) add(Bulut(w * .3f, y.yaziY + 26, 11 * cr, 1f, 2, renk = ck)) }
        else if (!l.acik && l.hava != Hava.SIS) {
            add(Bulut(w - 18 * cr, y.ustY + 2 * cr, 21 * cr, 1f, 3, renk = dk)); add(Bulut(w - 44 * cr * min(1f, (w - y.yaziX) / 80), y.ustY + 17 * cr, 18 * cr, 1f, 4, renk = ck))
            if (w - y.yaziX > 130) add(Bulut(y.yaziX + 34, y.ustY + 6, 13 * cr, 1f, 5, renk = karis(ck, dk, .4f)))
        }
    }

    /** Bir kâğıt: yumuşak gölge, kâğıdın kendisi, ışık alan kesik kenar. */
    private fun kagit(c: Cizer, p: Path, k: R3, z: Float = 1f) {
        val g = if (l.gece) rgb(4, 8, 30) else rgb(52, 48, 92)
        for (i in 5 downTo 1) c.at(-i * .35f * z, -i * .8f * z, 1f) { c.boya(p, g, .055f) }
        c.boya(p, k); c.kirp(p) { c.at(.3f, .7f, 1f) { c.cizgi(p, karis(k, BEYAZ, if (l.gece) .25f else .6f), .8f, 1.1f) } }
    }

    override fun arka(c: Cizer) {
        c.kutu(0f, 0f, w, h, c.gecis(0f, 0f, 0f, b, l.gok[0], karis(l.gok[0], l.gok[1], .8f), l.gok[2]))
        if (l.acik) {
            fun disk(q: Float) = Path().apply { daire(gx, gy, gr * q) }
            val (a, z) = l.kure
            if (!l.alcak) for ((q, t) in listOf(2.3f to .22f, 1.6f to .45f)) kagit(c, disk(q), karis(l.gok[1], l.parilti, if (l.gece) t * .5f else t), .5f)
            if (l.gece) c.at(gx, gy, gr * .1f) { kagit(c, yol(AY), a, .8f) } else { kagit(c, disk(1f), karis(a, z, .35f), .6f); c.boya(disk(.7f), a, .55f) }
        }
        if (l.hava == Hava.FIRTINA) c.at(w - 30 * cr, y.ustY + 16 * cr, cr * 1.5f) { kagit(c, yol("M2 0L-6 13H-1L-5 25L7 9H1L6 0Z"), rgb(255, 206, 84), .5f) }
    }

    override fun yildiz(c: Cizer) { val p = Path(); yildizlar.forEach { p.daire(it.x, it.y, it.r) }; c.boya(p, hex("FFF3CF")) }

    override fun bulut(c: Cizer, b: Bulut) = c.at(b.x, b.y, b.w / 17) { kagit(c, yol("M-15 0A6 6 0 0 1-14.5-11A8.5 8.5 0 0 1-1-16.5A10 10 0 0 1 14.5-10.5A5.4 5.4 0 0 1 15 0Z"), b.renk!!, .6f / max(.6f, b.w / 17)) }

    override fun on(c: Cizer) {
        val uzak = if (l.gece) listOf(rgb(70, 88, 146), rgb(52, 68, 122), rgb(38, 54, 100), rgb(30, 58, 84)) else listOf(rgb(176, 204, 212), rgb(128, 176, 180), rgb(86, 144, 140), rgb(52, 108, 100))
        val duzH = max(3f, min(24 * s, b - y.yaziY - 8)); val x = y.x
        uzak.forEachIndexed { i, k0 ->
            val k = if (kar) karis(l.t(k0), if (l.gece) rgb(150, 166, 214) else rgb(240, 244, 252), .62f - i * .12f) else karis(l.t(k0, .9f), l.pece, if (l.acik) 0f else .3f - i * .08f)
            val hh = floatArrayOf(66f, 50f, 34f, 20f)[i] * s
            fun ust(u: Float): Float {
                val e = yumusak(y.yaziX - 24, y.yaziX + (w - y.yaziX) * .55f, u); val n = c.n(u * (.018f + i * .005f) / s + i * 9, i * 5f + 2); val m = c.n(u * .06f / s + i * 4, i + 30f)
                return b + 6 * s - max(0f, min(duzH * (.75f - i * .13f), duzH) + (hh - duzH * .6f) * e * (1 + n * .75f) + m * 3 * s)
            }
            val p = Path(); p.moveTo(-44f, h + 44); var u = -44f; while (u <= w + 44) { p.lineTo(u, ust(u)); u += 4 }; p.lineTo(w + 44, h + 44); p.close()
            kagit(c, p, k)
            if (i > 1) for (q in if (i > 2) floatArrayOf(-1.9f, -.72f, -.5f, .5f, .72f, 1f) else floatArrayOf(-2.5f, -1.3f, -.3f, .12f, .36f, .86f)) {
                val px = x + q * 44 * s; val py = ust(px) + 3; val z = s * (if (i > 2) .92f else .62f) * (1 + ((q * 7 % 1) * .12f))
                if (y.bos(px, py - 20 * z, 9 * z)) c.at(px, py, z) {
                    c.boya(yol("M-1.3 0V-5H1.3V0Z"), l.t(rgb(120, 84, 70)))
                    val g = if (kar) karis(k, BEYAZ, .45f) else karis(k, if (l.gece) rgb(14, 34, 54) else rgb(22, 78, 72), .55f)
                    for (d in listOf("M0-15L9-3H-9Z", "M0-22L7.4-10H-7.4Z", "M0-29L5.4-17H-5.4Z")) kagit(c, yol(d), g, .4f)
                }
            }
            if (i == 3) c.at(x, ust(x) + 3, s * 1.05f) {
                kagit(c, yol("M10-24V-33H14V-20Z"), l.t(rgb(176, 92, 80)), .4f)
                kagit(c, yol("M-13 2V-15H15V2Z"), l.t(rgb(255, 246, 230), .6f), .5f)
                kagit(c, yol("M-18-13L1-29L20-13Z"), if (kar) l.t(rgb(252, 253, 255), .5f) else l.t(rgb(222, 80, 66), .6f), .7f)
                val isikli = l.lamba || !l.acik
                if (isikli) c.benek(1f, -7f, 20f, rgb(255, 214, 120), .4f)
                c.boya(yol("M-9.5-11H-3.5V-4.5H-9.5ZM5.5-11H11.5V-4.5H5.5Z"), if (isikli) hex("FFD970") else l.t(rgb(112, 150, 176)))
                c.boya(yol("M-1.6 2V-7.5A2.6 2.6 0 0 1 3.6-7.5V2Z"), l.t(rgb(122, 78, 72)))
            }
        }
        // en yakın kâğıt
        val p = Path(); p.moveTo(-44f, h + 44); var u = -44f
        while (u <= w + 44) { p.lineTo(u, b + 12 * s - 5 * s * yumusak(y.yaziX, w, u) + c.n(u * .014f, 77f) * 4 * s); u += 6 }
        p.lineTo(w + 44, h + 44); p.close(); kagit(c, p, yakin, 1.2f)
        if (l.hava == Hava.SIS) for ((q, a) in listOf(floatArrayOf(.72f, -34f, .36f) to .8f, floatArrayOf(.95f, -20f, .3f) to .7f, floatArrayOf(.62f, -7f, .34f) to .75f)) {
            val ll = w * q[2]; val yy = b + q[1] * s; val t = Path().apply { addRoundRect(RectF(q[0] * w - ll / 2, yy - 4 * s, q[0] * w + ll / 2, yy + 4 * s), 4 * s, 4 * s, Path.Direction.CW) }
            c.boya(t, if (l.gece) rgb(150, 164, 204) else BEYAZ, a)
        }
        for (k in listOf(KAGIT, ARDUVAZ)) { val t = Path(); for (i in 0 until (w * h / 260).toInt()) t.kare(c.r() * w, c.r() * h, .7f + c.r(), .5f); c.boya(t, k, if (l.gece) .08f else .26f) }
    }

    override fun yagis(c: Cizer) {
        val t = taneler(w, h, l.hava).filterIndexed { i, _ -> i % 5 < 3 }; if (t.isEmpty()) return
        for (q in t) if (q.y > y.ustY + 22 && y.bos(q.x, q.y, 7f) && (kar || q.y < b + 14 * s)) vadiTanesi(c, q.x, q.y, 1.5f + q.q * 1.5f, l)
    }
}

private val DAMLA = yol("M0-3Q1.7 0 0 .9Q-1.7 0 0-3Z")
private val TANE = yol("M0-1.9V1.9M-1.65-.95L1.65 .95M-1.65 .95L1.65-.95")
fun vadiTanesi(c: Cizer, x: Float, y: Float, q: Float, l: Isik) = c.at(x, y, q) {
    if (l.kar) { if ((q * 100).toInt() % 3 == 0) c.cizgi(TANE, BEYAZ, 1f, .55f) else c.at(0f, 0f, 1f) { c.boya(yol("M-.8 0A.8.8 0 1 0 .8 0A.8.8 0 1 0-.8 0Z"), BEYAZ) } }
    else c.boya(DAMLA, if (l.gece) rgb(140, 176, 232) else rgb(66, 122, 184))
}
