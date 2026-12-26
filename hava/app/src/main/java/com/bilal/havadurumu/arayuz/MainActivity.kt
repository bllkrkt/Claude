package com.bilal.havadurumu.arayuz

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.animation.*
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.bilal.havadurumu.alan.Sehir
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.veri.KonumSonucu
import kotlinx.coroutines.delay

const val ANA = "ana"; const val SEHIRLER = "sehirler"; const val AYARLAR = "ayarlar"

class MainActivity : ComponentActivity() {
    private val model: AnaModel by viewModels()

    override fun onCreate(b: Bundle?) {
        enableEdgeToEdge(); super.onCreate(b)
        if (b == null) niyet(intent)
        setContent { Kok(model) { gece -> val s = if (gece) SystemBarStyle.dark(Color.Transparent.toArgb()) else SystemBarStyle.light(Color.Transparent.toArgb(), Color(0x66000000).toArgb()); enableEdgeToEdge(s, s) } }
    }

    override fun onNewIntent(i: Intent) { super.onNewIntent(i); setIntent(i); niyet(i) }

    /** Widget'a dokununca o şehirle açılır. */
    private fun niyet(i: Intent?) { i?.data?.takeIf { it.scheme == "havadurumu" }?.lastPathSegment?.let { model.sec(it); model.anaya++ } }
}

@Composable
fun simdikiAn(): Long {
    var an by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { an = System.currentTimeMillis() }
    LaunchedEffect(Unit) { while (true) { delay(60_000 - System.currentTimeMillis() % 60_000); an = System.currentTimeMillis() } }
    return an
}

@Composable
fun Kok(model: AnaModel, cubuklar: (Boolean) -> Unit) {
    val c = LocalContext.current; val veri by model.veri.collectAsStateWithLifecycle(); val v = veri ?: return
    val yenilenen by model.yenilenen.collectAsStateWithLifecycle(); val hatalar by model.hatalar.collectAsStateWithLifecycle()
    val araniyor by model.konumAraniyor.collectAsStateWithLifecycle(); val sorun by model.konumSorunu.collectAsStateWithLifecycle(); val arama by model.arama.collectAsStateWithLifecycle()
    val an = simdikiAn(); val d = AnaDurum(v, yenilenen, hatalar, araniyor, sorun, an)
    var ekran by rememberSaveable { mutableStateOf(ANA) }
    LaunchedEffect(model.anaya) { if (model.anaya > 0) ekran = ANA }

    val izin = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { verildi ->
        if (verildi) model.konumBul() else { model.konumSorunu.value = KonumSonucu.IzinYok; if (v.ayarlar.sehirler.isEmpty()) ekran = SEHIRLER }
    }
    fun konum() { if (c.uygulama.konum.izinVar()) model.konumBul() else izin.launch(Manifest.permission.ACCESS_COARSE_LOCATION) }
    fun konumAyari() { runCatching { c.startActivity(if (model.konumSorunu.value == KonumSonucu.IzinYok) Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", c.packageName, null)) else Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)) } }

    // İlk açılış: konum izni bir kez kendiliğinden sorulur.
    LaunchedEffect(Unit) { if (v.ayarlar.sehirler.isEmpty() && !v.ayarlar.konumSoruldu) { model.ayar { it.copy(konumSoruldu = true) }; konum() } }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { model.oneGeldi() }

    val secili = v.ayarlar.sehirler.firstOrNull { it.id == v.ayarlar.seciliId } ?: v.ayarlar.sehirler.firstOrNull()
    val isik = isikFor(v.ayarlar.stil, secili?.let { v.tahminler[it.id] }, an); val g = remember(isik.stil, isik.hava, isik.faz) { Gorunum(isik) }
    LaunchedEffect(g.gece) { cubuklar(g.gece) }
    BackHandler(ekran != ANA) { ekran = ANA; model.ara("") }

    HavaTemasi(g) {
        Box(Modifier.fillMaxSize().background(g.zemin)) {
            // Üstünde başka ekran varken ekran okuyucu alttakini okumasın.
            Box(if (ekran == ANA) Modifier else Modifier.clearAndSetSemantics {}) {
                AnaEkran(d, object : AnaIslem {
                    override fun yenile(id: String) { model.yenile(id, true) }
                    override fun sec(id: String) = model.sec(id)
                    override fun sehirler() { ekran = SEHIRLER }
                    override fun ayarlar() { ekran = AYARLAR }
                    override fun gun(id: String, gun: Long) { ekran = "gun/$gun/$id" }
                    override fun konum() = konum()
                    override fun konumAyari() = konumAyari()
                })
            }
            AnimatedContent(ekran, transitionSpec = { (fadeIn(tween(200)) + slideInHorizontally(tween(260)) { it / 8 }) togetherWith (fadeOut(tween(150)) + slideOutHorizontally(tween(200)) { it / 8 }) }, label = "ekran") { e ->
                if (e == ANA) return@AnimatedContent
                Box(Modifier.fillMaxSize().background(g.zemin).yut()) {
                    val geri = { ekran = ANA; model.ara("") }
                    when {
                        e == SEHIRLER -> SehirEkrani(d, model.aramaYazisi, arama, object : SehirIslem {
                            override fun geri() = geri()
                            override fun yaz(s: String) = model.ara(s)
                            override fun yenidenAra() = model.yenidenAra()
                            override fun ekle(s: Sehir) { model.ekle(s); ekran = ANA }
                            override fun ac(id: String) { model.sec(id); ekran = ANA }
                            override fun sil(s: Sehir) { model.sil(s.id) }
                            override fun geriAl(s: Sehir, yer: Int) { model.geriAl(s, yer) }
                            override fun tasi(id: String, yon: Int) { model.tasi(id, yon) }
                            override fun konum() = konum()
                            override fun konumAyari() = konumAyari()
                        })
                        e == AYARLAR -> AyarEkrani(v.ayarlar, isik, model::ayar, geri) { BildirimBolumu(v.ayarlar, model::ayar) }
                        e.startsWith("gun/") -> {
                            val (_, gun, id) = e.split("/", limit = 3); val s = v.ayarlar.sehirler.firstOrNull { it.id == id }; val t = v.tahminler[id]
                            if (s == null || t == null) LaunchedEffect(Unit) { ekran = ANA } else GunEkrani(s, t, gun.toLong(), v.ayarlar, an, geri)
                        }
                    }
                }
            }
        }
    }
}

/** Üstteki ekrana yapılan dokunuş alttakine geçmesin. */
private fun Modifier.yut() = pointerInput(Unit) { awaitPointerEventScope { while (true) awaitPointerEvent().changes.forEach { it.consume() } } }
