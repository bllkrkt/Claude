package com.bilal.havadurumu.alan

import java.time.ZoneId
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Yağış ne zaman başlar, ne zaman diner: önce 15 dakikalık veri, bittiği yerden sonra saatlik tahmin. */
class YagisAkisi private constructor(private val an: Long, private val z: ZoneId, /** Yağıyorsa [an], yoksa başlayacağı an; 24 saatte yoksa boş. */ val basi: Long?, /** Ufka dek dinmiyorsa boş. */ val sonu: Long?, val kar: Boolean) {
    val yagiyor get() = basi != null && basi <= an
    private val ne get() = if (kar) "Kar" else "Yağmur"

    private fun saat(x: Long) = (if (Zaman.gunNo(x, z) != Zaman.gunNo(an, z)) "yarın " else "") + Zaman.saat(x, z)

    fun cumle(): String {
        val b = basi ?: return "24 saat içinde yağış beklenmiyor."
        val s = sonu
        if (yagiyor) return when {
            s == null -> "$ne uzun süre devam edecek gibi."
            s - an <= 10 * DK -> "$ne birazdan diniyor."
            s - an < 2 * SA -> "$ne yaklaşık ${sure(s - an)} sonra diniyor."
            else -> "$ne ${saat(s)} gibi diniyor."
        }
        val ne2 = when { b - an <= 10 * DK -> "$ne birazdan başlıyor"; b - an < 2 * SA -> "$ne yaklaşık ${sure(b - an)} sonra başlıyor"; else -> "$ne ${saat(b)} gibi başlıyor" }
        return ne2 + (if (s == null) ", uzun sürecek." else ", ${sure(s - b)} kadar sürecek.")
    }

    /** Widget için kısa hâli. Widget yarım saatte bir çizildiğinden "40 dakika sonra" değil saat yazılır. */
    fun kisa(): String? = when {
        basi == null -> null
        yagiyor -> sonu?.takeIf { it - an < 12 * SA }?.let { "${Zaman.saat(it, z)} gibi diniyor" }
        basi - an <= 3 * SA -> "${Zaman.saat(basi, z)} gibi ${ne.lowercase(TR)}"
        else -> null
    }

    companion object {
        private const val DK = 60_000L; private const val SA = 60 * DK
        private class Dilim(val bas: Long, val son: Long, val yagisli: Boolean, val kar: Boolean)

        fun sure(ms: Long): String {
            val dk = (ms / DK).toInt()
            return when {
                dk < 58 -> "${max(5, (dk / 5f).roundToInt() * 5)} dakika"
                dk < 180 -> ((dk / 15f).roundToInt() * 15).let { "${it / 60} saat" + (if (it % 60 > 0) " ${it % 60} dakika" else "") }
                else -> "${(dk / 60f).roundToInt()} saat"
            }
        }

        fun kur(t: Tahmin, an: Long): YagisAkisi? {
            val simdi = t.simdiki(an) ?: return null; val ufuk = an + 24 * SA
            fun saat(x: Long) = t.saatler.lastOrNull { it.an <= x && x < it.an + it.sure * SA }
            fun olasi(s: Saat?) = (s?.yagisIhtimali ?: 100) >= 25
            fun kar(s: Saat?) = HavaKodu.hava(s?.kod ?: 0) == Hava.KAR
            val l = t.ceyrekler.filter { it.an + 15 * DK > an }.map { val s = saat(it.an); Dilim(it.an, it.an + 15 * DK, it.yagis >= .05 && olasi(s), kar(s)) }.toMutableList()
            var son = l.lastOrNull()?.son ?: an
            for (s in t.saatler) { val bit = s.an + s.sure * SA; if (bit <= son || s.an >= ufuk) continue; l += Dilim(max(s.an, son), bit, (s.yagis ?: 0.0) >= .2 * s.sure && olasi(s), kar(s)); son = bit }
            if (l.isEmpty()) return null
            // Yarım saatten kısa aralar yağışı bölmez.
            fun sonu(i: Int): Long? { var j = i; var bit = l[i].son; while (++j < l.size) { if (l[j].yagisli) { if (l[j].bas - bit > 30 * DK) return bit; bit = l[j].son } }; return bit.takeIf { it < min(ufuk, l.last().son) } }
            val suan = HavaKodu.hava(simdi.kod).let { it == Hava.YAGMUR || it == Hava.KAR || it == Hava.FIRTINA }
            var i = l.indexOfFirst { it.yagisli }
            // Şu an yağıyor deniyor ama dilimler kuruysa: birazdan diniyor.
            if (suan && (i < 0 || l[i].bas > an + 30 * DK)) return YagisAkisi(an, z(t), an, min(l[0].son, an + 60 * DK), HavaKodu.hava(simdi.kod) == Hava.KAR)
            if (i < 0 || l[i].bas >= ufuk) return YagisAkisi(an, z(t), null, null, false)
            return YagisAkisi(an, z(t), if (suan) an else max(l[i].bas, an), sonu(i), l[i].kar)
        }
        private fun z(t: Tahmin) = Zaman.dilim(t.dilim)
    }
}
