package com.bilal.havadurumu.sahne

import com.bilal.havadurumu.alan.Faz
import com.bilal.havadurumu.alan.Hava
import kotlinx.serialization.Serializable

@Serializable
enum class Stil(val ad: String, val aciklama: String) {
    FENER("Deniz feneri", "Suluboya kıyı"),
    VADI("Kâğıt vadi", "Kesme kâğıt tepeler"),
    PIKSEL("Piksel köy", "Işıklı piksel köy"),
    SADE("Sade", "Düz renk, tek simge"),
}

private class FazRengi(val gok: List<R3>, val deniz: List<R3>, val ton: R3, val dim: Float, val parilti: R3, val kure: List<R3>, val murekkep: R3)
private class HavaRengi(val pece: R3, val guc: Float, val bulut: R3, val agir: Float)

private val FAZLAR = mapOf(
    Faz.SAFAK to FazRengi(listOf(rgb(176, 200, 236), rgb(240, 214, 222), rgb(255, 216, 172)), listOf(rgb(250, 218, 200), rgb(168, 194, 224)), rgb(206, 150, 170), .14f, rgb(255, 226, 168), listOf(rgb(255, 214, 120), rgb(252, 150, 104)), LACIVERT),
    Faz.GUNDUZ to FazRengi(listOf(rgb(138, 194, 232), rgb(198, 225, 241), rgb(254, 228, 208)), listOf(rgb(208, 230, 236), rgb(140, 194, 220)), rgb(120, 150, 200), 0f, rgb(255, 236, 182), listOf(rgb(255, 222, 104), rgb(250, 160, 84)), LACIVERT),
    Faz.GUNBATIMI to FazRengi(listOf(rgb(166, 176, 226), rgb(238, 184, 198), rgb(255, 190, 138)), listOf(rgb(248, 194, 174), rgb(160, 170, 216)), rgb(130, 90, 150), .22f, rgb(255, 206, 140), listOf(rgb(255, 190, 100), rgb(244, 112, 92)), LACIVERT),
    Faz.GECE to FazRengi(listOf(rgb(24, 40, 86), rgb(46, 72, 128), rgb(126, 130, 178)), listOf(rgb(78, 98, 150), rgb(26, 46, 94)), rgb(30, 46, 98), .5f, rgb(128, 146, 196), listOf(rgb(255, 246, 214), rgb(246, 218, 160)), rgb(252, 248, 238)),
)
private val HAVALAR = mapOf(
    Hava.ACIK to HavaRengi(KAGIT, 0f, KAGIT, 0f), Hava.PARCALI to HavaRengi(KAGIT, 0f, KAGIT, 0f),
    Hava.BULUTLU to HavaRengi(rgb(192, 204, 220), .62f, rgb(243, 243, 246), .3f), Hava.YAGMUR to HavaRengi(rgb(166, 184, 206), .72f, rgb(200, 210, 224), .42f),
    Hava.FIRTINA to HavaRengi(rgb(148, 162, 194), .86f, rgb(158, 168, 198), .55f), Hava.KAR to HavaRengi(rgb(206, 214, 230), .74f, rgb(246, 247, 252), .24f),
    Hava.SIS to HavaRengi(rgb(224, 228, 232), .84f, rgb(250, 248, 244), .08f),
)

/** Saat ve havaya göre renkler (referanstaki "air"). */
class Isik(val stil: Stil, val hava: Hava, val faz: Faz) {
    private val p = FAZLAR.getValue(faz); private val h = HAVALAR.getValue(hava)
    val gece = faz == Faz.GECE
    val alcak = faz == Faz.SAFAK || faz == Faz.GUNBATIMI
    val acik = h.guc == 0f
    val kar = hava == Hava.KAR
    val agir = h.agir
    val parilti = p.parilti; val kure = p.kure; val murekkep = p.murekkep
    val pece = karis(h.pece, p.ton, if (gece) .74f else p.dim)
    private val v = if (alcak) h.guc * .72f else h.guc
    val gok = p.gok.mapIndexed { i, k -> karis(k, pece, if (i > 1) v * .5f else v) }
    val deniz = p.deniz.map { karis(it, pece, v * .7f) }
    fun t(k: R3, f: Float = 1f) = karis(k, p.ton, p.dim * f)
    val bulut = t(h.bulut, if (gece) 1.1f else .8f)
    val huzme = gece || hava == Hava.SIS
    val lamba = huzme || hava == Hava.FIRTINA || faz == Faz.GUNBATIMI

    /** Sahnenin altındaki zemin rengi: kartların arkası ve kenarlar buna akar. */
    val zemin: R3 = when (stil) {
        Stil.FENER -> karis(deniz[1], deniz[0], if (hava == Hava.SIS) .5f else .2f)
        Stil.VADI -> hex(yakin(listOf("F8E6DC", "F4EDD8", "F7DCCB", "1C284F"), listOf("F8F1F2", "F7F9FC", "F2E6F0", "2B3A6C")))
        Stil.PIKSEL -> hex(yakin(listOf("D3E3B4", "B9DE94", "E6C79C", "1B3348"), listOf("EFEDF5", "EDF4FB", "E6DCEE", "2C3D6E")))
        Stil.SADE -> karis(gok[0], gok[1], if (gece) .25f else .7f)
    }
    private fun yakin(a: List<String>, b: List<String>) = (if (kar) b else a)[faz.ordinal]
}
