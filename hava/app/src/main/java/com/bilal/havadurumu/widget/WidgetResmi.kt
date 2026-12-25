package com.bilal.havadurumu.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import android.text.TextPaint
import android.text.TextUtils
import androidx.core.content.res.ResourcesCompat
import com.bilal.havadurumu.R
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.arayuz.isikFor
import com.bilal.havadurumu.sahne.*
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

enum class Tur(val ad: String) { KUCUK("Küçük"), GENIS("Geniş"), BUYUK("Büyük") }

class SaatOzeti(val ad: String, val derece: String, val hava: Hava, val ay: Boolean)
class GunOzeti(val ad: String, val yuksek: String, val dusuk: String, val hava: Hava)

/** Widget'ta yazan her şey; çizim yalnız bunu bilir. */
class WidgetVerisi(
    val sehir: String, val derece: String, val durum: String, val yuksek: String?, val dusuk: String?,
    val saatler: List<SaatOzeti>, val gunler: List<GunOzeti>, val isik: Isik,
) {
    /** Resim olduğu için ekran okuyucuya ayrıca söylenir. */
    val soyle get() = listOfNotNull(sehir, derece.replace("−", "eksi ").replace("°", " derece"), durum, yuksek, dusuk).joinToString(", ") { it.replace("−", "eksi ").replace("°", " derece") }

    companion object {
        private const val SA = 3_600_000L
        fun kur(s: Sehir?, t: Tahmin?, stil: Stil, b: SicaklikBirimi, an: Long): WidgetVerisi {
            val isik = isikFor(stil, t, an)
            if (s == null) return WidgetVerisi("Hava Durumu", "–", "Şehir seçmek için dokun", null, null, emptyList(), emptyList(), isik)
            val simdi = t?.simdiki(an) ?: return WidgetVerisi(s.ad, "–", if (t == null) "Tahmin bekleniyor" else "Tahmin eski, yenilemek için dokun", null, null, emptyList(), emptyList(), isik)
            val z = Zaman.dilim(t.dilim); val bugun = Zaman.gunNo(an, z); val gun = t.gunler.firstOrNull { it.gun == bugun }
            // Üç saatten eski tahminin saati yazılır: internetsiz kaldığı anlaşılsın.
            val eski = if (an - t.alindi > 3 * SA) " · ${Zaman.guncelleme(t.alindi, an)}" else ""
            return WidgetVerisi(
                s.ad, Birim.derece(simdi.sicaklik, b), HavaKodu.ad(simdi.kod, isik.faz != Faz.GECE) + eski,
                gun?.let { "Yüksek ${Birim.derece(max(it.enYuksek, simdi.sicaklik), b)}" }, gun?.let { "Düşük ${Birim.derece(min(it.enDusuk, simdi.sicaklik), b)}" },
                t.saatler.filter { it.an > an }.take(6).map { SaatOzeti(Zaman.saat(it.an, z), Birim.derece(it.sicaklik, b), HavaKodu.hava(it.kod), !it.gunduz) },
                t.gunler.filter { it.gun > bugun }.take(5).map { GunOzeti(Zaman.gunAdi(it.gun, kisa = true), Birim.derece(it.enYuksek, b), Birim.derece(it.enDusuk, b), HavaKodu.hava(it.kod)) }, isik,
            )
        }
    }
}

class YaziTipleri(val baslik: Typeface, val sayi: Typeface, val govde: Typeface, val kalin: Typeface) {
    companion object {
        fun al(c: Context, s: Stil): YaziTipleri {
            fun f(id: Int) = runCatching { ResourcesCompat.getFont(c, id) }.getOrNull() ?: Typeface.DEFAULT
            val (b, n) = when (s) {
                Stil.FENER -> R.font.fraunces_kalin to R.font.fraunces_ince; Stil.VADI -> R.font.baloo_kalin to R.font.baloo_orta
                Stil.PIKSEL -> R.font.piksel_orta to R.font.piksel_orta; Stil.SADE -> R.font.figtree_kalin to R.font.figtree_ince
            }
            return YaziTipleri(f(b), f(n), f(R.font.figtree), f(R.font.figtree_kalin))
        }
    }
}

/** Referanstaki small/wide/large/flat yerleşimleri. Sahne ve yazı tek resme çizilir. */
class WidgetResmi(private val d: WidgetVerisi, private val yt: YaziTipleri) {
    private enum class Kalip(val en: Float, val boy: Float) { KUCUK(170f, 160f), GENIS(340f, 160f), BUYUK(340f, 300f), YASSI(260f, 96f) }

    private lateinit var c: Canvas
    private val p = TextPaint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG)
    private val murekkep = d.isik.murekkep.int()

    /** [enBoy] dp; resim en çok [enCokPiksel] nokta: RemoteViews'un bellek sınırı aşılmasın. */
    fun ciz(tur: Tur, enDp: Float, boyDp: Float, yogunluk: Float, enCokPiksel: Float, koseDp: Float = 0f): Bitmap {
        val en = enDp.coerceAtLeast(40f); val boy = boyDp.coerceAtLeast(40f)
        val o = min(yogunluk, sqrt(enCokPiksel / (en * boy)))
        val b = Bitmap.createBitmap((en * o).toInt().coerceAtLeast(1), (boy * o).toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888); c = Canvas(b)
        val kalip = when {
            boy < 135 && en > 1.6f * boy -> Kalip.YASSI
            tur == Tur.KUCUK -> if (en > 1.6f * boy) Kalip.GENIS else Kalip.KUCUK
            en >= 220 && boy > .72f * en -> Kalip.BUYUK
            en > 1.35f * boy -> Kalip.GENIS
            else -> Kalip.KUCUK
        }
        val k = min(en / kalip.en, boy / kalip.boy); val w = en / k; val h = boy / k
        c.scale(b.width / en, b.height / boy)
        if (koseDp > 0) c.clipPath(Path().apply { addRoundRect(RectF(0f, 0f, en, boy), koseDp, koseDp, Path.Direction.CW) })
        c.scale(k, k)
        when (kalip) { Kalip.KUCUK -> kucuk(w, h); Kalip.GENIS -> genis(w, h); Kalip.BUYUK -> buyuk(w, h); Kalip.YASSI -> yassi(w, h) }
        return b
    }

    private fun sahne(w: Float, h: Float, y: Yerlesim) {
        c.drawColor(d.isik.zemin.int()); Sahne.kur(w, h, d.isik, y).ciz(c); p.color = murekkep
        // Yazıların arkasına havanın renginden hafif bir örtü: her sahnede okunur.
        val ortu = karis(d.isik.gok[1], if (d.isik.gece) rgb(14, 22, 54) else KAGIT, if (d.isik.gece) .45f else .55f)
        for (r in y.sakin) Cizer(c, 1, true).benek(r.left + r.width() * .42f, r.centerY(), r.width() * .62f, ortu, .5f, sq = (r.height() / r.width()).coerceIn(.3f, 1.2f))
    }

    private fun kucuk(w: Float, h: Float) {
        p.typeface = yt.kalin; p.textSize = 14f
        val iki = p.measureText(d.durum) > 116; val b = h - (if (iki) 60 else 48); val s = min(.9f, (b - 30) / 113)
        sahne(w, h, Yerlesim(w - 46, b, s, w - 24, 40f, 17f, 50f, listOf(RectF(0f, 10f, 112f, 98f), RectF(0f, h - (if (iki) 46 else 31), 112f, h + 20)), 108f, 92f, 9000))
        val y = yazi(d.sehir, 17f, 32f, 16f, 98f, 13f, 2, yt.baslik); val ikinci = y > 33
        sayi(17f, y + (if (ikinci) 42 else 49), if (ikinci) 46f else 53f, 92f)
        yazi(d.durum, 17f, h - (if (iki) 33 else 17), 14f, 116f, 12f, 2, yt.kalin)
    }

    private fun genis(w: Float, h: Float) {
        val b = h - 46; val s = min(1.12f, (b - 12) / 113)
        sahne(w, h, Yerlesim(w - 118, b, s, w - 56, 46f, 23f, 146f, listOf(RectF(0f, 8f, 134f, b), RectF(0f, h - 34, 220f, h + 20)), 138f, 108f, 16000))
        val y = yazi(d.sehir, 18f, 32f, 17f, 150f, 13f, 1, yt.baslik)
        sayi(17f, y + 49, 56f, 120f)
        yazi(d.durum, 18f, y + 71, 15f, 128f, 12f, 2, yt.kalin); yuksekDusuk(18f, h - 17, 15f)
    }

    private fun buyuk(w: Float, h: Float) {
        val sa = if (d.saatler.isNotEmpty()) 62 else 0; val gu = if (d.gunler.isNotEmpty()) 60 else 0; val ara = ((h - 300) / 10).coerceIn(0f, 14f)
        val ust = h - 13 - sa - gu - ara; val s = min(1.5f, (ust - 14) / 142); val b = ust - 29 * s
        sahne(w, h, Yerlesim(w - 104, b, s, w - 46, max(52f, b * .36f), 24 + s * 3, 158f, listOf(RectF(0f, 8f, 172f, 152f), RectF(0f, h - 24 - sa - gu - ara, w, h + 20)), 174f, 150f, 26000))
        var y = yazi(d.sehir, 20f, 34f, 19f, 170f, 14f, 1, yt.baslik)
        sayi(18f, y + 55, 64f, 146f)
        y = yazi(d.durum, 20f, y + 77, 16f, 150f, 13f, 2, yt.kalin); yuksekDusuk(20f, y + 20, 14f)
        satir(w, h - 58 - (if (gu > 0) 63 + ara else 0f), d.saatler.size) { i, x, yy, en -> d.saatler[i].let { q ->
            simge(x, yy, q.hava, q.ay); orta(q.ad, x, yy, 12.5f, en, yt.govde); orta(q.derece, x, yy + 43, 14.5f, en, yt.kalin) } }
        satir(w, h - 58, d.gunler.size) { i, x, yy, en -> d.gunler[i].let { q ->
            simge(x, yy, q.hava, false); orta(q.ad, x, yy, 12.5f, en, yt.govde)
            var z = 13.5f; val bosluk = 6f; fun olc(t: String, f: Typeface): Float { p.typeface = f; p.textSize = z; return p.measureText(t) }
            while (olc(q.yuksek, yt.kalin) + olc(q.dusuk, yt.govde) + bosluk > en - 6 && z > 10.5f) z -= .5f
            val a = olc(q.yuksek, yt.kalin); val sol = x - (a + bosluk + olc(q.dusuk, yt.govde)) / 2
            p.typeface = yt.kalin; c.drawText(q.yuksek, sol, yy + 43, p); p.typeface = yt.govde; c.drawText(q.dusuk, sol + a + bosluk, yy + 43, p) } }
    }

    private fun yassi(w: Float, h: Float) {
        val b = h - 20
        sahne(w, h, Yerlesim(w - 62, b, (b + 2) / 113, w - 26, 28f, 13f, 160f, listOf(RectF(0f, 0f, 150f, h)), 158f, 80f, 9000))
        yazi(d.sehir, 17f, 28f, 15f, 138f, 12f, 1, yt.baslik); sayi(17f, 76f, 50f, 120f)
    }

    private inline fun satir(w: Float, y: Float, n: Int, f: (Int, Float, Float, Float) -> Unit) { val en = (w - 24) / max(1, n); for (i in 0 until n) f(i, 12 + (i + .5f) * en, y, en) }
    private fun simge(x: Float, y: Float, h: Hava, ay: Boolean) = Cizer(c, 5, d.isik.stil != Stil.FENER).isaret(x, y + 17.5f, 1.05f, h, ay, d.isik.gece, kartta = true)

    private fun orta(s: String, x: Float, y: Float, boy: Float, en: Float, f: Typeface) {
        p.typeface = f; p.textSize = boy; val g = p.measureText(s); if (g > en - 2) p.textSize = boy * (en - 2) / g
        c.drawText(s, x - p.measureText(s) / 2, y, p)
    }
    private fun yuksekDusuk(x: Float, y: Float, boy: Float) { yazi(listOfNotNull(d.yuksek, d.dusuk).joinToString("   "), x, y, boy, 190f, 12f, 1, yt.kalin) }

    /** Sığmayan yazı önce küçülür, sonra ikinci satıra geçer, en son "…" ile biter. Son satırın tabanını döndürür. */
    private fun yazi(s: String, x: Float, y: Float, boy: Float, en: Float, enAz: Float, satirlar: Int, f: Typeface): Float {
        p.typeface = f; p.textSize = boy; fun tasar(t: String) = p.measureText(t) > en
        while (tasar(s) && p.textSize > enAz) p.textSize -= .5f
        var kalan = s; var yy = y
        if (tasar(s) && satirlar > 1) {
            val k = s.split(" ").toMutableList(); var ilk = k.removeAt(0)
            if (!tasar(ilk) && k.isNotEmpty()) { while (k.size > 1 && !tasar(ilk + " " + k[0])) ilk += " " + k.removeAt(0); c.drawText(ilk, x, yy, p); yy += p.textSize * 1.2f; kalan = k.joinToString(" ") }
        }
        c.drawText(TextUtils.ellipsize(kalan, p, en, TextUtils.TruncateAt.END).toString(), x, yy, p); return yy
    }

    private fun sayi(x: Float, y: Float, boy: Float, en: Float) {
        if (d.isik.stil == Stil.PIKSEL && PikselRakam.olur(d.derece)) {
            val q = min(boy * .711f / 7, en / PikselRakam.en(d.derece)); c.drawPath(PikselRakam.yol(d.derece, x + 1, y - 7 * q, q), p); return
        }
        p.typeface = yt.sayi; p.textSize = boy; val g = p.measureText(d.derece); if (g > en) p.textSize = boy * en / g
        c.drawText(d.derece, x - p.textSize * .03f, y, p)
    }
}
