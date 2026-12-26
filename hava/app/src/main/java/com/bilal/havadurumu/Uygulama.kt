package com.bilal.havadurumu

import android.app.Application
import android.content.Context
import com.bilal.havadurumu.veri.*

/** Elle kurulan bağımlılıklar: uygulama, widget ve arka plan işi aynı depoyu kullanır. */
class Uygulama : Application() {
    var ag: Ag = GercekAg()
    val ayarlar by lazy { Depolar.ayarlar(this) }
    val hava by lazy { HavaDeposu(Depolar.onbellek(this), { a, b -> ag.al(a, b) }) }
    val arama by lazy { SehirArama { a, b -> ag.al(a, b) } }
    val konum by lazy { KonumServisi(this) }
}

val Context.uygulama get() = applicationContext as Uygulama
