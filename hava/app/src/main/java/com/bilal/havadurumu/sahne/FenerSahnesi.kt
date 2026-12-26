package com.bilal.havadurumu.sahne

import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.Shader
import com.bilal.havadurumu.alan.Hava
import kotlin.math.*

/** Deniz feneri: suluboya. Tek ışık kaynağı göğe, denize ve kuleye yayılır. */
class FenerSahnesi(w: Float, h: Float, l: Isik, y: Yerlesim) : Sahne(w, h, l, y) {
    private val b = y.b; private val s = y.s; private val r = y.ustR
    private val gx = if (l.alcak) y.alcakX else y.ustX
    private val gy = if (l.alcak) b - r * .35f else y.ustY
    private val gr = if (l.alcak) r * 1.1f else r
    private val yan = if (gx > y.x) 1f else -1f
    private val lambaY = b - 90 * s
    private val firtina = l.hava == Hava.FIRTINA

    override val fener = if (l.huzme) Fener(y.x, lambaY, s, if (lambaY + (y.x - y.yaziX) * .13f - 5 * s > y.yaziY) 165 * s else min(165 * s, y.x - y.yaziX)) else null

    override val yildizlar = if (l.gece && l.acik) Rastgele(5).let { r -> List((w * b / 2600).toInt().coerceIn(45, 150)) { val q = r.sonraki(); Yildiz(r.sonraki() * w, r.sonraki() * b * .9f, .4f + q * q * 1.0f, r.sonraki() * 6.28f) }.filter { y.bos(it.x, it.y, 3f) || it.r < .6f } } else emptyList()

    override val bulutlar = buildList {
        if (!l.acik && l.hava != Hava.SIS || l.hava == Hava.PARCALI) {
            if (!l.acik || !l.alcak) add(Bulut(y.alcakX - r, b - 9 * s, r * 2.1f, .6f, 33, -1f))
            if (!l.acik) { add(Bulut(y.ustX + r * .9f, y.ustY - r * .1f, r * 2.5f, .85f, 12, -1f)); add(Bulut(y.ustX - r * .6f, y.ustY + r * 1.5f, r * 2.1f, .9f, 21)) }
            val m = if (l.gece && l.acik) .7f else .2f
            add(Bulut(y.ustX + r * m, y.ustY + r * (.9f + m * .7f), r * 2, 1f, 5))
        }
    }

    override fun arka(c: Cizer) {
        gokyuzu(c)
        if (l.acik) kureCiz(c)
        if (firtina && y.bos(y.alcakX + r, b - r, r * .5f)) {
            c.benek(y.alcakX + r, b - r, r * 2, rgb(255, 240, 190), .7f)
            c.at(y.alcakX + r, b - r * 1.9f, r / 52) {
                c.cizgi(yol("M6 0L-4 24L3 28L-6 55L0 58L-9 100"), hex("FFE9A8"), 1f, 6f)
                c.cizgi(yol("M6 0L-4 24L3 28L-6 55L0 58L-9 100M3 28L13 41L12 50L19 60"), hex("FFFDF0"), 1f, 2.6f)
            }
        }
    }

    override fun yildiz(c: Cizer) { val p = Path(); yildizlar.forEach { p.daire(it.x, it.y, it.r) }; c.boya(p, hex("FFFAE8")) }

    private fun gokyuzu(c: Cizer) {
        val koyu = karis(l.pece, if (l.gece) rgb(16, 26, 60) else rgb(86, 100, 146), .5f); val g = l.gok; val d = l.parilti; val bl = l.bulut
        val olcek = s.coerceAtMost(1.35f)
        c.yuzey(0f, 0f, w, b + 2, (y.ornek * .74f).toInt()) { x, yy ->
            val u = x / olcek; val v = yy / olcek; val n1 = c.n(u * .011f + 3, v * .017f + 7); val n2 = c.n(u * .034f + n1 * 1.6f, v * .045f + 20)
            val t = yy / b + n1 * .16f; val rr = hypot(x - gx, yy - gy) / gr + n2 * .5f + n1 * .5f
            val e1 = yumusak(0f, .55f, t); val e2 = yumusak(.5f, 1f, t) * .92f; val e3 = yumusak(.04f, .62f, n1 * .7f + n2 * .45f) * (if (l.gece) .18f else .6f)
            val e4 = yumusak(-.05f, .5f, -n1 * .6f - n2 * .5f) * l.agir; val e5 = if (l.acik) (1 - yumusak(.7f, 4.6f, rr)) * .9f else 0f
            val iz = (1 - yumusak(0f, .04f, abs(n1 * .8f + n2 * .3f + .19f))) * 5 + (c.r() - .5f) * 5
            fun k(a0: Float, a1: Float, a2: Float, cl: Float, dk: Float, gl: Float, f: Float): Int {
                var q = a0 + (a1 - a0) * e1; q += (a2 - q) * e2; q += (cl - q) * e3; q += (dk - q) * e4; q += (gl - q) * e5
                return (q - iz * f).toInt().coerceIn(0, 255)
            }
            (255 shl 24) or (k(g[0].r, g[1].r, g[2].r, bl.r, koyu.r, d.r, 1.3f) shl 16) or (k(g[0].g, g[1].g, g[2].g, bl.g, koyu.g, d.g, .8f) shl 8) or k(g[0].b, g[1].b, g[2].b, bl.b, koyu.b, d.b, .3f)
        }
    }

    private fun kureCiz(c: Cizer) {
        val (a, z) = l.kure
        if (l.gece) {
            c.benek(gx, gy, gr * 2.4f, rgb(200, 210, 240), .35f)
            return c.at(gx, gy, gr * .08f) { c.yika(yol(AY), c.gecis(-9f, -9f, 9f, 9f, a, z), rgb(214, 176, 130), .6f) }
        }
        c.benek(gx, gy, gr * 2.3f, a, .55f)
        c.yika(c.damla(gx, gy, gr, 5f), c.gecis(gx - gr, gy - gr, gx + gr * .6f, gy + gr, a, karis(a, z, .45f), z), karis(z, rgb(214, 84, 50), .5f), .6f)
        c.benek(gx - gr * .28f, gy - gr * .3f, gr * .52f, rgb(255, 250, 212), .8f, true)
    }

    private class Lob(val p: Float, val r: Float, val z: Float)
    private val loblar = listOf(Lob(-.68f, .3f, .2f), Lob(-.27f, .4f, .43f), Lob(.2f, .42f, .58f), Lob(.64f, .34f, .3f))

    override fun bulut(c: Cizer, b: Bulut) {
        val (x, yy, ww, a) = listOf(b.x, b.y, b.w, b.a); val t = b.tohum.toFloat(); val n = 40; val k = l.bulut
        val koyu = l.t(karis(k, rgb(112, 126, 178), if (l.acik) .42f else .5f), .5f)
        val ust = FloatArray((n + 1) * 2)
        for (i in 0..n) {
            val u = i / n.toFloat() * 2 - 1; val q = loblar.maxOf { sqrt(max(0f, 1 - ((u * b.yon - it.p) / it.r).pow(2))) * it.z }
            ust[i * 2] = x + u * ww + c.n(i * .5f, t) * ww * .03f; ust[i * 2 + 1] = yy - q * ww + c.n(i * .4f, t + 11) * ww * .05f
        }
        val alt = FloatArray(22); for (i in 0..10) { val q = 1 - i / 5f; alt[i * 2] = x + q * ww; alt[i * 2 + 1] = yy + (1 - q * q) * ww * .2f + c.n(i * .6f, t + 30) * ww * .08f }
        val p = iz(ust + alt)
        val nn = c.c.save()
        c.boya(p, c.gecis(0f, yy - ww * .6f, 0f, yy + ww * .2f, k.int(a), k.int(a), k.int(a * .8f), k.int(0f))); c.c.clipPath(p)
        for (q in loblar) c.benek(x + (q.p * b.yon - .1f) * ww, yy - q.z * ww * .08f, q.r * ww * 1.05f, koyu, .62f * a, false, .62f)
        c.benek(x, yy + ww * .08f, ww * .95f, koyu, .6f * a, false, .2f)
        if (l.acik) c.benek(x + ww * .1f, yy - ww * .5f, ww * .42f, l.parilti, .6f * a)
        c.benek(x + ww * .34f * b.yon, yy - ww * .2f, ww * .15f, k, .7f * a, true)
        c.c.restoreToCount(nn)
        val kenar = karis(koyu, ARDUVAZ, .5f)
        for (i in 3 until n - 3 step 3) c.cizgi(iz(ust.copyOfRange(i * 2, (i + 4) * 2), false, true), kenar, a * (.14f + .4f * max(0f, .5f + c.n(i * .3f, t + 60))), .8f)
    }

    override fun on(c: Cizer) {
        denizCiz(c)
        c.at(y.x, b - 8 * s, s) { kara(c); kule(c) }
        if (l.hava == Hava.SIS) for ((q, a) in listOf(floatArrayOf(.1f, 0f, .62f) to .9f, floatArrayOf(.62f, -16f, .4f) to .75f, floatArrayOf(.95f, 6f, .5f) to .85f, floatArrayOf(.5f, 12f, .55f) to .7f))
            c.benek(q[0] * w, b + q[1] * s, q[2] * w, if (l.gece) rgb(120, 136, 178) else rgb(247, 246, 244), a, false, .14f / q[2] * s)
        // kâğıdın dokusu
        for ((k, a) in listOf(KAGIT to (if (l.gece) .12f else .42f), ARDUVAZ to .16f)) { val p = Path(); for (i in 0 until (w * h / 190).toInt()) p.kare(c.r() * w, c.r() * h, .8f, .7f); c.boya(p, k, a) }
    }

    private fun denizCiz(c: Cizer) {
        val dh = min(h - b, 230f * s.coerceAtLeast(1f)); val d0 = l.deniz[0]; val d1 = l.deniz[1]; val yz = if (l.gece) d0 else KAGIT; val gl = l.parilti
        c.yuzey(0f, b - 1, w, h - b + 1, (y.ornek * .3f).toInt()) { x, yy ->
            val t = (yy - b) / dh; val m = c.n(x * .012f + 50, yy * .06f); val q = c.n(x * .03f, yy * .17f + 9)
            val e1 = yumusak(0f, .9f, t + m * .3f); val e2 = yumusak(.05f, .7f, m * .6f + q * .55f) * .42f
            val e3 = if (l.acik) (exp(-((x - gx - q * 12) / (gr * (.9f + t * .6f))).pow(2)) * (.85f - t * .5f) * (if (l.gece) .5f else 1f)).coerceAtLeast(0f) else 0f
            val iz = (c.r() - .5f) * 6
            fun k(a: Float, bb: Float, p: Float, g: Float): Int { var v = a + (bb - a) * e1; v += (p - v) * e2; v += (g - v) * e3; return (v + iz).toInt().coerceIn(0, 255) }
            (255 shl 24) or (k(d0.r, d1.r, yz.r, gl.r) shl 16) or (k(d0.g, d1.g, yz.g, gl.g) shl 8) or k(d0.b, d1.b, yz.b, gl.b)
        }
        val derin = karis(d1, if (l.gece) rgb(12, 24, 60) else rgb(40, 84, 130), .62f)
        c.kutu(0f, b - .4f, w, .8f, derin, .4f)
        for (tur in 0..1) {
            val p = Path(); val sayi = (46 * (w * (h - b) / 45_000f).coerceIn(1f, 3f)).toInt()
            for (i in 0 until sayi) {
                val q = c.r(); val yy = b + 3 + q * q * (h - b); val ll = (4 + c.r() * 15 * (.5f + q)) * s; val z = (.7f + q) * s
                val x = if (tur == 1 && l.acik && i < sayi / 2) gx + (c.r() - .5f) * gr * 2 else c.r() * w
                if (!y.bos(x, yy, ll)) continue
                p.moveTo(x - ll, yy); p.quadTo(x - ll * .2f, yy - z, x + ll, yy + .4f); p.quadTo(x + ll * .1f, yy + z, x - ll, yy)
            }
            if (tur == 1) c.boya(p, if (l.gece) rgb(196, 210, 240) else KAGIT, if (l.gece) .5f else .82f) else c.boya(p, derin, .34f)
        }
        if (firtina) for (i in 0 until 40) {
            val q = i / 39f; val yy = b + 4 * s + q * (h - b); val z = (.5f + q * .7f) * s; val x = (i * .382f + .1f) % 1 * (w + 20) - 10
            if (y.bos(x, yy, z * 12)) c.at(x, yy, z * (1 + c.r() * .6f), z) {
                c.boya(yol("M-21 3Q-8 1.4-.6-4.6Q7 1 21 3Q0 5-21 3Z"), c.gecis(0f, -5f, 0f, 5f, derin.int(.85f), derin.int(0f)))
                c.boya(yol("M-10 .4Q-6-.8-3.6-3L-2.4-2.8L-.4-5.2L1.2-3.8L2.6-4Q5-1.6 10-.2L6.6 0L5 1.2L3-.4L1 .8L-1.4-.8L-3.8 1L-5.6 0Z"), l.t(KAGIT, .4f))
            }
        }
    }

    private fun kara(c: Cizer) {
        val kar = l.kar; val yesil = l.t(rgb(150, 186, 120)); val cam = l.t(rgb(70, 122, 112)); val kaya = l.t(rgb(204, 168, 152)); val koyu = l.t(rgb(92, 88, 124))
        c.boya(yol("M-62 21L-52 26H-56L-44 31H-49L-36 37H200V21Z"), c.gecis(0f, 20f, 0f, 38f, cam.int(.5f), cam.int(0f)))
        val toprak = yol("M200 23V-12Q150-4 112-10Q80-12 52-6Q30-1 0 0H-16Q-26 1-33 4Q-40 6-44 11Q-52 13-56 19L-63 23Z")
        if (!kar) for ((x, r) in listOf(57f to 5f, 64f to 7f, 73f to 5f)) c.yika(c.damla(x, -9f, r, x, .3f), karis(cam, yesil, r / 10), cam, .6f)
        val n = c.c.save()
        c.yika(toprak, c.gecis(yan * 70, -8f, -yan * 60, 16f, karis(yesil, l.t(rgb(240, 226, 130)), .5f), yesil, karis(yesil, cam, .55f)), cam, .8f)
        c.c.clipPath(toprak)
        for ((q, k) in listOf(floatArrayOf(-22f, 6f, 16f, .5f) to cam, floatArrayOf(14f, 8f, 17f, .6f) to l.t(rgb(220, 218, 122)), floatArrayOf(34f, 4f, 15f, .5f) to cam, floatArrayOf(64f, 2f, 22f, .5f) to l.t(rgb(232, 208, 120)), floatArrayOf(92f, 6f, 18f, .45f) to cam))
            c.benek(q[0], q[1], q[2], k, q[3], true, .5f)
        if (kar) {
            c.boya(toprak, l.t(rgb(250, 251, 255), .5f), .95f)
            for ((x, yy, r) in listOf(Triple(-30f, 9f, 18f), Triple(6f, 9f, 20f), Triple(44f, 5f, 20f), Triple(80f, 4f, 22f))) c.benek(x, yy, r, l.t(rgb(150, 172, 218), .6f), .6f, true, .34f)
        } else c.boya(yol("M-2 0C4 6-22 5-18 10C-15 14-30 13-33 22H-26C-24 14-10 15-13 10C-14 6 9 7 3 0Z"), l.t(rgb(252, 232, 200)), .8f)
        c.yika(yol("M-64 24L-58 17.6-50 12-44 15-37 12.5-31 17-20 16-10 19 4 16.5 16 19 30 15.5 44 18 60 14.5 78 18 96 15 118 18.5 140 14 165 18 200 14V24Z"), c.gecis(0f, 11f, 0f, 24f, kaya, karis(kaya, koyu, .6f)), koyu, .5f)
        var x = -50f; while (x < 150) { c.benek(x, 16 + c.r() * 6, 10f, if (c.r() < .5f) l.t(rgb(244, 190, 158)) else l.t(rgb(126, 124, 168)), .6f, true, .6f); x += 17 }
        val f = Path(); x = -54f
        while (x < 150) { val yy = 15 + c.r() * 4; val z = 2 + c.r() * 5; f.moveTo(x, yy); f.lineTo(x - yan * z * .4f, 24f); f.lineTo(x - yan * z * 1.5f, 24f); f.lineTo(x - yan * z * .7f, yy + 2); f.close(); x += 4 + c.r() * 12 }
        c.boya(f, koyu, .32f); c.c.restoreToCount(n)
        val ot = Path()
        for (i in 0 until (if (kar) 10 else 34)) {
            val u = -40 + c.r() * 190; val v = (if (u < 0) -u * .17f else -min(8f, u * .1f)) + 2 + c.r() * 10
            if (kar || u < -34 || u > 6) for (q in floatArrayOf(-1f, 0f, 1.2f)) { ot.moveTo(u + q * .5f, v); ot.lineTo(u + q * 1.1f, v - 1.7f + abs(q) * .5f) }
        }
        c.cizgi(ot, cam, .6f, .45f)
        val kopuk = Path(); x = -76f
        fun bos(u: Float, v: Float, m: Float) = y.bos(y.x + u * s, b + (v - 8) * s, m * s)
        while (x < 150) { val ll = 2 + c.r() * 7; val q = 21.4f + c.r(); if (bos(x, 23.4f, ll)) { kopuk.moveTo(x - ll, 23.4f); kopuk.quadTo(x, q, x + ll, 23.6f); kopuk.quadTo(x, 24.6f, x - ll, 23.4f) }; x += 5 + c.r() * 16 }
        if (firtina) for (i in 0 until 46) { val a = c.r() * 3.1f; val q = c.r() * 18; val u = -60 + cos(a) * q; val v = 22 - sin(a) * q; val r = .3f + c.r() * (1.5f - q / 18); if (r > 0 && bos(u, v, r)) kopuk.daire(u, v, r) }
        c.boya(kopuk, l.t(KAGIT, .5f), .92f)
    }

    private fun kule(c: Cizer) {
        fun t(k: R3, f: Float = .72f) = l.t(k, f)
        val kar = l.kar; val beyaz = t(if (firtina) rgb(240, 242, 248) else rgb(255, 253, 248), .5f); val golge = t(rgb(132, 146, 200)); val kenar = t(ARDUVAZ)
        val mercan = t(rgb(236, 111, 91), .5f); val kirmizi = t(rgb(184, 60, 62)); val cam = if (l.lamba) hex("FFE28A") else t(rgb(96, 124, 164))
        fun golgele(r: Float) = c.gecis(r, 0f, -r, 0f, golge.int(0f), golge.int(0f), golge.int(.5f), golge.int(.42f))
        // küçük ev
        c.yika(yol("M18 1V-8H38V1Z"), karis(beyaz, golge, .16f), kenar)
        c.yika(yol("M32-12V-17.4H35.2V-12Z"), t(rgb(220, 160, 144)), kenar)
        val cati = yol("M15.8-7.4L20.6-15.2Q28-14.6 35.6-15.4L40.2-7.8Q28-7 15.8-7.4Z")
        if (kar) c.yika(cati, beyaz, kenar, .7f) else c.yika(cati, c.gecis(16f, 0f, 40f, 0f, t(rgb(112, 132, 174)), t(rgb(156, 172, 204))), kenar, .7f)
        c.boya(yol("M22-5.4H25.2V-2H22ZM31-5.4H34.2V-2H31Z"), cam)
        c.at(0f, 0f, yan, 1f) {
            val govde = yol("M-11 .6Q-9.4-16-8.4-38L-7-70H7L8.4-38Q9.4-16 11 .6Q0 2.6-11 .6Z")
            val n = c.c.save(); c.yika(govde, beyaz, kenar, .6f); c.c.clipPath(govde)
            c.yika(yol("M-12-29Q0-31.6 12-28.6V-47.4Q0-50.6-12-47.6Z"), c.gecis(0f, -49f, 0f, -29f, karis(mercan, beyaz, .2f), mercan, karis(mercan, kirmizi, .3f)), kirmizi, .6f)
            // ikinci kırmızı kuşak: referanstaki tek kuşağa uygulamada yer var
            c.yika(yol("M-10-60Q0-62.4 10-59.8V-70H-10Z"), c.gecis(0f, -70f, 0f, -60f, karis(mercan, beyaz, .15f), mercan), kirmizi, .5f)
            c.yika(yol("M-13 3V-13Q0-15.4 13-12.8V3Z"), c.gecis(0f, -14f, 0f, 2f, mercan, karis(mercan, kirmizi, .35f)), kirmizi, .5f)
            c.kutu(-12f, -72f, 24f, 76f, golgele(11f)); c.boya(yol("M-12 4H-4.4L-4.8-18-3.1-36-3.6-54-2.9-72H-12Z"), golge, .22f); c.c.restoreToCount(n)
            c.yika(yol("M-3 1.4V-6A3 3 0 0 1 3-6V1.4Z"), t(rgb(104, 126, 170)), kenar, .7f)
            c.boya(yol("M-.9-18V-21.4A1.4 1.4 0 0 1 1.9-21.4V-18ZM-1.4-52V-55.4A1.4 1.4 0 0 1 1.4-55.4V-52Z"), cam)
            if (l.lamba) c.benek(0f, -82f, 24f, rgb(255, 226, 138), .6f)
            val sirca = t(rgb(150, 186, 214))
            c.kutu(-5f, -88.5f, 10f, 12.5f, if (l.lamba) c.gecis(-5f, 0f, 5f, 0f, hex("FFD36E"), hex("FFFBE2"), hex("FFD36E")) else c.gecis(-5f, 0f, 5f, 0f, sirca, t(rgb(240, 248, 250)), sirca))
            val balkon = yol("M-7-69.6L-10.4-73.6H10.4L7-69.6Z"); val kubbe = yol("M-7.6-88Q-5.6-96.4 0-97.4Q5.6-96.4 7.6-88Q0-89.4-7.6-88Z")
            c.yika(balkon, beyaz, kenar, .6f); c.boya(balkon, golgele(10f)); c.boya(yol("M-11.4-75.6H11.4V-73.4H-11.4Z"), if (kar) beyaz else t(rgb(92, 112, 156)))
            c.cizgi(yol("M-10.8-75V-81M-7.2-75V-81M-3.6-75V-81M3.6-75V-81M7.2-75V-81M10.8-75V-81M-11-81H11M-5-76V-88.6M-1.7-76V-88.6M1.7-76V-88.6M5-76V-88.6M0-96V-104"), t(rgb(66, 86, 132)), .9f, .7f)
            c.yika(kubbe, if (kar) beyaz else mercan, if (kar) kenar else kirmizi, .7f); c.boya(kubbe, golgele(7.6f))
            c.boya(yol("M-1.5-98.4A1.5 1.5 0 1 1 1.5-98.4A1.5 1.5 0 1 1-1.5-98.4Z"), mercan)
        }
    }

    override fun yagis(c: Cizer) {
        val t = taneler(w, h, l.hava); if (t.isEmpty()) return
        for (tur in 0..1) {
            val p = Path()
            t.forEachIndexed { i, q -> if (i % 2 == tur && y.bos(q.x, q.y, 6f)) { val ll = (6 + q.q * 9) * s; if (l.kar) p.daire(q.x, q.y, (.7f + q.q * q.q * 1.6f) * s) else { p.moveTo(q.x, q.y); p.lineTo(q.x - ll * .3f, q.y + ll) } } }
            if (l.kar) c.boya(p, if (tur == 1) KAGIT else l.t(rgb(226, 233, 246), .5f), .92f) else c.cizgi(p, yagmurRengi(l, tur), .55f, .9f)
        }
    }
}

fun yagmurRengi(l: Isik, tur: Int): R3 = if (l.gece) rgb(170, 190, 230) else if (tur == 1) KAGIT else rgb(72, 104, 152)

/** Işığın bir kolu; [uz] eksi ise sola. */
fun huzmeKolu(c: Cizer, x: Float, y: Float, s: Float, l: Isik, uz: Float, egim: Float, boy: Float) {
    val z = abs(uz); if (z < 30 * s) return
    val k = if (l.gece) rgb(255, 238, 176) else rgb(255, 222, 132)
    for ((f, a) in listOf(.2f to .5f, .09f to .7f)) {
        fun q(v: Float) = k.int(a * v.pow(z / boy))
        val g = RadialGradient(x, y, z, intArrayOf(q(1f), q(.42f), q(.14f), k.int(0f)), floatArrayOf(0f, .3f, .6f, 1f), Shader.TileMode.CLAMP)
        c.bulanik(iz(floatArrayOf(x, y - 3 * s, x + uz, y + (egim - f) * z, x + uz, y + (egim + f) * z, x, y + 3 * s)), g, 2.4f * s)
    }
}

fun huzmeCiz(c: Cizer, x: Float, y: Float, s: Float, l: Isik, sol: Float, sag: Float) { huzmeKolu(c, x, y, s, l, -sol, .33f, 165 * s); huzmeKolu(c, x, y, s, l, sag, -.33f, 120 * s) }
