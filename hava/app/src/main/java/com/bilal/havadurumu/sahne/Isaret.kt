package com.bilal.havadurumu.sahne

import android.graphics.Path
import com.bilal.havadurumu.alan.Hava

const val AY = "M3.2-9.5A10 10 0 1 1-7 7.1Q7.2 5.6 3.2-9.5Z"

/** 20 birim genişliğinde hava simgesi (referanstaki "sign"). */
fun Cizer.isaret(x: Float, y: Float, s: Float, hava: Hava, ay: Boolean, gece: Boolean, kartta: Boolean = false) {
    val parcali = hava == Hava.PARCALI; val soluk = duz && !gece && kartta
    val k = when (hava) {
        Hava.YAGMUR -> rgb(164, 180, 208); Hava.FIRTINA -> rgb(146, 156, 190)
        Hava.BULUTLU -> if (soluk) rgb(172, 186, 212) else rgb(226, 230, 240)
        else -> if (soluk) rgb(184, 198, 222) else KAGIT
    }
    val damlaR = if (gece) rgb(156, 200, 244) else rgb(44, 104, 170)
    at(x, y, s) {
        if (parcali || hava == Hava.ACIK) at(if (parcali) 3.4f else 0f, if (parcali) -3.6f else 0f, if (parcali) .64f else .8f) {
            val p = if (ay) yol(AY) else if (duz) Path().apply { daire(0f, 0f, 10f) } else damla(0f, 0f, 10f, 3f)
            yika(p, gecis(-9f, -9f, 9f, 9f, hex(if (ay) "FFF3C8" else "FFD967"), hex(if (ay) "F6CE86" else "F79A50")), if (ay) rgb(176, 128, 84) else rgb(214, 106, 50), .75f)
        }
        if (hava == Hava.SIS) cizgi(yol("M-7-5Q-2-7.6 1-5T6-5M-9.5 0Q-4-2.6 0 0T9.5 0M-5 5Q-1 2.4 2 5T8 5"), if (gece) rgb(214, 222, 240) else rgb(92, 116, 156), 1f, 1.9f, true)
        else if (hava != Hava.ACIK) at(if (parcali) -1.4f else 0f, if (parcali) 5f else if (hava == Hava.BULUTLU) 3.6f else 1.4f, if (parcali) .82f else 1f) {
            yika(yol("M-7.2 0C-12-1-10-6.6-5.4-5.2C-4-11.2 3.6-11.4 4.4-5.6C10.6-6.6 11.4 0 6.8 0Z"), gecis(0f, -10f, 0f, 0f, karis(k, KAGIT, if (soluk) .2f else .6f), k), rgb(70, 92, 142), .8f)
        }
        when (hava) {
            Hava.YAGMUR -> cizgi(yol("M-4.2 4.6L-5.8 9M.4 4.6L-1.2 9M5 4.6L3.4 9"), damlaR, 1f, 1.9f, true)
            Hava.KAR -> for ((q, v) in listOf(-5f to 6f, 0f to 9f, 5f to 6f)) at(q, v, 1f) { cizgi(yol("M0-2V2M-1.7-1L1.7 1M-1.7 1L1.7-1"), damlaR, 1f, .9f, true) }
            Hava.FIRTINA -> yika(yol("M1.4-1L-3.6 5.4L-.4 5L-2 10.6L4.2 3.2L.8 3.4L3.4-1Z"), gecis(0f, 0f, 0f, 10f, hex("FFC44E"), hex("FFC44E")), rgb(206, 96, 50), .8f)
            else -> {}
        }
    }
}
