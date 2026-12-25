package com.bilal.havadurumu.sahne

import android.graphics.Path
import com.bilal.havadurumu.alan.Hava
import kotlin.math.*

const val PIKSEL = 3f
fun izgara(v: Float) = round(v / PIKSEL) * PIKSEL

/** Piksel köy: her şey 3 dp'lik ızgarada. */
class PikselSahnesi(w: Float, h: Float, l: Isik, y: Yerlesim) : Sahne(w, h, l, y) {
    private val q = PIKSEL; private val s = y.s; private val kar = l.kar; private val zemin = izgara(y.b + 8 * s); private val r = (y.ustR / q * .95f).roundToInt()
    private fun g(v: Float) = izgara(v)
    private fun Path.px(u: Float, v: Float, n: Float = 1f, m: Float = 1f) = kare(u, v, n * q + .15f, m * q + .15f)

    override val yildizlar = if (l.gece && l.acik) Rastgele(8).let { a -> List((w * zemin / 3600).toInt().coerceIn(40, 100)) { Yildiz(g(a.sonraki() * w), g(a.sonraki() * zemin * .75f), q / 2, a.sonraki() * 6.28f) }.filter { y.bos(it.x, it.y, 5f) } } else emptyList()

    private val ck = karis(l.bulut, if (l.gece) rgb(112, 126, 178) else BEYAZ, if (l.gece) .3f else .5f)
    private val dk = karis(ck, if (l.gece) rgb(34, 44, 88) else rgb(120, 134, 178), .35f)
    private val z = max(1f, (y.ustR / 18 * 2).roundToInt() / 2f)
    override val bulutlar = buildList {
        if (l.hava == Hava.PARCALI) { add(Bulut(if (l.alcak) w - 34 * z else min(y.ustX, w - 30) - 9, y.ustY + 24 * z, 27 * z, 1f, 1, renk = ck)); if (h > 420) add(Bulut(w * .26f, y.yaziY + 30, 27f, 1f, 2, renk = ck)) }
        else if (!l.acik && l.hava != Hava.SIS) {
            add(Bulut(w - 14 * z, y.ustY + 6, 27 * z * 1.2f, 1f, 3, renk = dk)); add(Bulut(w - 34 * z, y.ustY + 21 * z, 27 * z, 1f, 4, renk = ck))
            if (w - y.yaziX > 130) add(Bulut(y.yaziX + 34, y.ustY + 9, 22f, 1f, 5, renk = karis(ck, dk, .5f)))
        }
    }

    override fun arka(c: Cizer) {
        val n = 7; val bh = zemin / n
        fun k(t: Float) = if (t < .5f) karis(l.gok[0], l.gok[1], t * 2) else karis(l.gok[1], l.gok[2], t * 2 - 1)
        for (i in 0 until n) {
            val yy = if (i > 0) g(i * bh) else 0f; c.kutu(0f, yy, w, zemin - yy + 6, k(i / (n - 1f)))
            if (i > 0) { val p = Path(); var u = 0f; var j = 0; while (u < w + q) { p.px(u, yy - q); if (j % 2 == 0) p.px(u + q, yy - 3 * q); u += 2 * q; j++ }; c.boya(p, k(i / (n - 1f))) }
        }
        if (l.acik) {
            val cx = g(if (l.alcak) y.alcakX else min(y.ustX, w - (r + 3) * q)); val cy = g(if (l.alcak) zemin - r * q * .7f - 24 * s else y.ustY + 3); val (a, zz) = l.kure
            fun disk(dx: Float, dy: Float, r: Int, f: (Int, Int) -> Boolean = { _, _ -> true }) = Path().also { p -> for (v in -r..r) for (u in -r..r) if (u * u + v * v <= (r + .3f) * (r + .3f) && f(u, v)) p.px(cx + dx + u * q, cy + dy + v * q) }
            if (l.gece) c.boya(disk(0f, 0f, r) { u, v -> (u + r * .55f).pow(2) + (v + r * .35f).pow(2) > r * r * .85f }, a)
            else { c.boya(disk(0f, 0f, r + 2) { u, v -> (u + v) % 2 == 0 }, l.parilti, .75f); c.boya(disk(0f, 0f, r), karis(a, zz, .55f)); c.boya(disk(-q, -q, r - 1), a) }
        }
        if (l.hava == Hava.FIRTINA) { val p = Path(); listOf(3 to 0, 2 to 1, 1 to 2, 1 to 3, 2 to 3, 3 to 3, 2 to 4, 1 to 5, 0 to 6, 0 to 7).forEach { (u, v) -> p.px(g(w - 34 * z) + u * q, g(y.ustY + 24 * z) + v * q, 2f) }; c.boya(p, hex("FFD75A")) }
    }

    override fun yildiz(c: Cizer) { val p = Path(); yildizlar.forEach { p.px(it.x, it.y) }; c.boya(p, hex("FFF1C4")) }

    override fun bulut(c: Cizer, b: Bulut) {
        val zz = b.w / 27; val a = Path(); val d = Path(); val cx = g(b.x); val cy = g(b.y)
        for (u in ceil(-9 * zz).toInt()..floor(9 * zz).toInt()) {
            val t = listOf(-5f to 3.2f, -.5f to 5.6f, 5f to 3.8f).maxOf { (m, k) -> sqrt(max(0f, (k * zz).pow(2) - (u - m * zz).pow(2))) }.roundToInt()
            if (t > 0) { a.px(cx + u * q, cy - t * q, 1f, t.toFloat()); val m = min(t, max(1, (1.3f * zz).roundToInt())); d.px(cx + u * q, cy - q * m, 1f, m.toFloat()) }
        }
        c.boya(a, b.renk!!); c.boya(d, karis(b.renk, if (l.gece) rgb(30, 40, 90) else rgb(110, 126, 176), .35f))
    }

    override fun on(c: Cizer) {
        val b = zemin; val yaziX = y.yaziX; val yakin = l.zemin
        val duzH = max(3f, min(27 * s, y.b - y.yaziY - 6))
        val tepe = if (l.gece) listOf(rgb(58, 78, 132), rgb(38, 62, 104), rgb(30, 66, 82)) else listOf(rgb(150, 190, 206), rgb(116, 176, 150), rgb(92, 160, 96))
        tepe.forEachIndexed { i, k0 ->
            val k = if (kar) karis(l.t(k0), if (l.gece) rgb(130, 148, 204) else rgb(244, 248, 255), .7f - i * .06f) else karis(l.t(k0, .8f), l.pece, if (l.acik) 0f else .26f)
            val p = Path(); val t = Path(); val n = Path(); var u = 0f
            while (u < w + q) {
                val e = yumusak(yaziX - 20, yaziX + (w - yaziX) * .5f, u); val m = c.n(u * (.02f + i * .004f) / s + i * 7, i * 3f + 11)
                val yy = g(b - max(0f, min(duzH, duzH * (.9f - i * .25f)) + (floatArrayOf(48f, 32f, 16f)[i] * s - duzH * .5f) * e * (1 + m * .8f)))
                p.px(u, yy, 1f, (b - yy) / q + 2); t.px(u, yy); if (c.r() < .16f && b - yy > 4 * q) n.px(u, yy + g(q + c.r() * (b - yy - 3 * q))); u += q
            }
            c.boya(p, k); c.boya(t, karis(k, BEYAZ, if (l.gece) .14f else .32f)); c.boya(n, karis(k, rgb(20, 50, 70), .18f))
        }
        c.kutu(0f, b, w, h - b, yakin)
        val e = Path(); var u = 0f; while (u < w + q) { e.px(u, b - q); u += 2 * q }; c.boya(e, yakin)
        val ot = Path(); val cicek = Path()
        for (i in 0 until (60 * (w * (h - b) / 30_000f).coerceIn(1f, 3f)).toInt()) { val a = g(c.r() * w); val v = g(b + 3 + c.r() * (h - b)); if (!y.bos(a, v, 8f)) continue; (if (i % 3 != 0 || kar) ot else cicek).px(a, v); if (i % 2 == 1) ot.px(a + q, v - q) }
        c.boya(ot, karis(yakin, if (l.gece) rgb(120, 150, 190) else rgb(44, 116, 90), .35f)); c.boya(cicek, l.t(rgb(240, 110, 110), .6f))
        // geniş ekranda köyün arka evleri, sonra çamlar ve ön ev
        if (h > 420) { ev(c, g(y.x - 96 * s), b - 2 * q, false); ev(c, g(w * .16f), b - q, false) }
        val zc = if (s > .85f) 1f else .8f; val buyuk = if (s > 1.4f) 1.5f else 1f
        for ((o, k) in listOf(-36 to 3, 34 to 4, 48 to 3, -48 to 2, 62 to 4, -132 to 4, -150 to 3)) { val px = y.x + o * s; 
            // Yazıların altına düşen çam, yazıya değmeyecek kadar kısa olur.
            val enCok = if (px < yaziX + 12) (((b - y.yaziY - 4) / q - 2) / 4).toInt() else 9
            if (px > -10 && enCok > 0 && y.bos(px, b - 10, 10f)) cam(c, px, min(enCok, max(2, (k * zc * buyuk).roundToInt()))) }
        ev(c, g(y.x - 4), b, true)
        if (l.hava == Hava.SIS) for (i in 0 until 12) { val a = g(yaziX * .3f + c.r() * (w - yaziX * .3f)); val v = g(b - 44 * s + i * 4 * s); val p = Path(); if (y.bos(a, v, 3f)) p.px(a - 24, v, 18f + (c.r() * 10).roundToInt()); c.boya(p, if (l.gece) rgb(150, 166, 210) else BEYAZ, .75f) }
    }

    private fun cam(c: Cizer, x: Float, z: Int) {
        val y0 = zemin + q; val a = Path(); val ll = Path(); val m = Path(); val cx = g(x); m.px(cx, y0 - 2 * q, 1f, 2f)
        for (v in 0 until 4 * z) { val yari = floor((v % 4 + v / 3f) / 2 + .5f); a.px(cx - yari * q, y0 - (2 + 4 * z - v) * q, yari * 2 + 1); if (v % 4 < 2) ll.px(cx - yari * q, y0 - (2 + 4 * z - v) * q, if (kar) yari * 2 + 1 else max(1f, yari)) }
        c.boya(m, l.t(rgb(112, 78, 66))); c.boya(a, l.t(rgb(38, 104, 84), .9f)); c.boya(ll, if (kar) l.t(BEYAZ, .4f) else l.t(rgb(84, 156, 104), .9f))
    }

    private fun ev(c: Cizer, x: Float, taban: Float, on: Boolean) {
        fun k(renk: R3, vararg d: Int) { val p = Path(); for (i in d.indices step 4) p.px(x + d[i] * q, taban + (d[i + 1] + 1) * q, d[i + 2].toFloat(), d[i + 3].toFloat()); c.boya(p, renk) }
        val isikli = l.lamba || !l.acik; val solgun = if (on) 0f else .22f; fun f(a: R3) = karis(a, l.pece, solgun)
        val duvar = f(l.t(rgb(255, 240, 214), .7f)); val cati = f(if (kar) l.t(rgb(252, 253, 255), .4f) else if (on) l.t(rgb(224, 92, 76), .7f) else l.t(rgb(196, 112, 96), .8f))
        if (isikli) c.benek(x + 2 * q, taban - 3 * q, if (on) 38f else 24f, rgb(255, 210, 110), .45f)
        if (on) { k(l.t(rgb(150, 82, 74)), 4, -13, 2, 5); k(karis(ck, BEYAZ, .3f), 5, -15, 1, 1, 6, -17, 2, 1, 8, -19, 2, 1) }
        k(duvar, -5, -6, 13, 6); k(karis(duvar, rgb(120, 110, 160), .3f), -5, -6, 13, 1, 6, -5, 2, 5)
        k(cati, -6, -7, 15, 1, -5, -8, 13, 1, -4, -9, 11, 1, -3, -10, 9, 1, -1, -11, 5, 1); k(karis(cati, rgb(70, 30, 70), .25f), -6, -7, 15, 1)
        k(f(l.t(rgb(122, 74, 66))), 0, -4, 3, 4); k(if (isikli) hex("FFD65C") else l.t(rgb(110, 166, 206)), -4, -4, 2, 2, 5, -4, 2, 2)
    }

    override fun yagis(c: Cizer) {
        val p = Path(); val t = taneler(w, h, l.hava); if (t.isEmpty()) return
        for (a in t) if (a.y > y.ustY + 24 && y.bos(a.x, a.y, 7f)) p.px(g(a.x), g(a.y), 1f, if (kar) 1f else 3f)
        c.boya(p, pikselYagisRengi(l), if (kar) 1f else .85f)
    }
}

fun pikselYagisRengi(l: Isik) = if (l.kar) BEYAZ else if (l.gece) rgb(140, 180, 240) else rgb(58, 116, 190)

/** 5×7 piksel rakamlar. */
object PikselRakam {
    private val BITLER = mapOf(
        '0' to "01110100011001110101110011000101110", '1' to "00100011000010000100001000010001110", '2' to "01110100010000100010001000100011111", '3' to "11111000100010000010000011000101110",
        '4' to "00010001100101010010111110001000010", '5' to "11111100001111000001000011000101110", '6' to "00110010001000011110100011000101110", '7' to "11111000010001000100010000100001000",
        '8' to "01110100011000101110100011000101110", '9' to "01110100011000101111000010001001100", '−' to "00000000000000011111000000000000000", '–' to "00000000000000011111000000000000000",
        '°' to "11100101001110000000000000000000000",
    )
    fun olur(s: String) = s.isNotEmpty() && s.all { it in BITLER }
    /** Hücre cinsinden genişlik; derece işareti 3 hücre. */
    fun en(s: String) = s.sumOf { if (it == '°') 4L else 6L }.toInt() - 1
    fun yol(s: String, x: Float, y: Float, hucre: Float) = Path().also { p ->
        var u = x
        for (ch in s) { BITLER.getValue(ch).forEachIndexed { j, v -> if (v == '1') p.kare(u + j % 5 * hucre, y + j / 5 * hucre, hucre + .1f, hucre + .1f) }; u += (if (ch == '°') 4 else 6) * hucre }
    }
}
