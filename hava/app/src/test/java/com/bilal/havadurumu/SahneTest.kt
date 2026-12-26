package com.bilal.havadurumu

import android.graphics.Bitmap
import android.graphics.Canvas
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import java.io.File

fun kaydet(b: Bitmap, ad: String) { val d = File(System.getProperty("cikti")!!).apply { mkdirs() }; File(d, "$ad.png").outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 90, it) } }

/** Her stil, her hava ve her saat çizilebiliyor; sonuç göz denetimi için tek kâğıda dizilir. */
@RunWith(RobolectricTestRunner::class)
class SahneTest {
    private fun sayfa(stil: Stil) {
        val w = 360f; val h = 760f; val o = .62f; val b = Bitmap.createBitmap((w * o * 7).toInt(), (h * o * 2).toInt(), Bitmap.Config.ARGB_8888); val c = Canvas(b)
        val l = Hava.entries.mapIndexed { i, x -> x to if (i % 2 == 0) Faz.GUNDUZ else Faz.GECE } + Hava.entries.mapIndexed { i, x -> x to when (i) { 0 -> Faz.GECE; 1 -> Faz.GUNBATIMI; 2 -> Faz.SAFAK; 3 -> Faz.GUNDUZ; 4 -> Faz.GUNBATIMI; 5 -> Faz.GUNDUZ; else -> Faz.GECE } }
        l.forEachIndexed { i, (hv, f) ->
            val n = c.save(); c.translate(i % 7 * w * o, i / 7 * h * o); c.scale(o, o); c.clipRect(0f, 0f, w, h)
            Sahne.kur(w, h, Isik(stil, hv, f), Sahne.uygulama(w, h, 34f, 286f)).ciz(c); c.restoreToCount(n)
        }
        kaydet(b, "sahne-${stil.name.lowercase()}")
    }
    @Test fun fener() = sayfa(Stil.FENER)
    @Test fun vadi() = sayfa(Stil.VADI)
    @Test fun piksel() = sayfa(Stil.PIKSEL)
    @Test fun sade() = sayfa(Stil.SADE)
}
