package com.bilal.havadurumu.widget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.lifecycleScope
import com.bilal.havadurumu.alan.Tahmin
import com.bilal.havadurumu.arayuz.*
import com.bilal.havadurumu.arka.Planlayici
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.veri.Ayarlar
import com.bilal.havadurumu.veri.WidgetAyari
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Widget eklenirken ve sonradan düzenlenirken açılır: şehir ve stil o widget'a özeldir. */
class WidgetAyarActivity : ComponentActivity() {
    override fun onCreate(b: Bundle?) {
        enableEdgeToEdge(); super.onCreate(b)
        val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val sonuc = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id); setResult(RESULT_CANCELED, sonuc)
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID) return finish()
        val u = uygulama; val tur = Widgetlar.tur(this, id)
        setContent {
            val a by u.ayarlar.data.collectAsStateWithLifecycle(null); val o by u.hava.akis.collectAsStateWithLifecycle(null)
            val ay = a ?: return@setContent; val on = o ?: return@setContent
            WidgetAyarEkrani(ay, on.tahminler, id, tur, simdikiAn(), geri = ::finish, sehirEkle = { startActivity(Intent(this, MainActivity::class.java)) }, gece = { g ->
                val s = if (g) SystemBarStyle.dark(0) else SystemBarStyle.light(0, 0x66000000); enableEdgeToEdge(s, s)
            }) { w ->
                lifecycleScope.launch {
                    u.ayarlar.updateData { it.copy(widgetlar = it.widgetlar + (id to w)) }
                    setResult(RESULT_OK, sonuc); Planlayici.kur(this@WidgetAyarActivity); Planlayici.hemen(this@WidgetAyarActivity); Widgetlar.tazele(this@WidgetAyarActivity); finish()
                }
            }
        }
    }
}

@Composable
fun WidgetAyarEkrani(a: Ayarlar, tahminler: Map<String, Tahmin>, id: Int, tur: Tur, an: Long, geri: () -> Unit, sehirEkle: () -> Unit, gece: (Boolean) -> Unit = {}, kaydet: (WidgetAyari) -> Unit) {
    val ilk = remember { a.widgetIcin(id).second }
    var sehirId by remember { mutableStateOf(ilk.sehirId) }; var stil by remember { mutableStateOf(ilk.stil) }; var saat by remember { mutableStateOf(ilk.saat) }; var canli by remember { mutableStateOf(ilk.canli) }
    val sehir = a.sehirler.firstOrNull { it.id == sehirId } ?: a.sehirler.lastOrNull(); val t = sehir?.let { tahminler[it.id] }
    val isik = isikFor(stil, t, an); val g = remember(stil, isik.hava, isik.faz) { Gorunum(isik) }; LaunchedEffect(g.gece) { gece(g.gece) }
    val c = LocalContext.current; val (en, boy) = when (tur) { Tur.KUCUK -> 170f to 170f; Tur.GENIS -> 340f to 165f; Tur.BUYUK -> 340f to 340f }
    HavaTemasi(g) {
        Column(Modifier.fillMaxSize().background(g.zemin), horizontalAlignment = Alignment.CenterHorizontally) {
            UstCubuk("${tur.ad} widget", geri)
            Column(Modifier.weight(1f).widthIn(max = 720.dp).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                val resim by produceState<androidx.compose.ui.graphics.ImageBitmap?>(null, sehir, t, stil, saat, a.sicaklik) {
                    value = withContext(Dispatchers.Default) { WidgetResmi(WidgetVerisi.kur(sehir, t, stil, a.sicaklik, an), YaziTipleri.al(c, stil), saat, an).ciz(tur, en, boy, 2f, c.resimSiniri()).asImageBitmap() }
                }
                Box(Modifier.widthIn(max = en.dp).fillMaxWidth().aspectRatio(en / boy).clip(RoundedCornerShape(24.dp)).background(g.cizgi)) { resim?.let { Image(it, "Widget önizlemesi", Modifier.fillMaxSize()) } }
                Kart("Şehir", modifier = Modifier.fillMaxWidth()) {
                    if (a.sehirler.isEmpty()) Text("Henüz şehir eklemedin. Önce uygulamada bir şehir ekle.", style = MaterialTheme.typography.bodyMedium, color = g.yaziSoluk)
                    for (s in a.sehirler) Row(Modifier.fillMaxWidth().selectable(s.id == sehir?.id, role = Role.RadioButton) { sehirId = s.id }.heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
                        RadioButton(s.id == sehir?.id, null); Spacer(Modifier.width(12.dp))
                        Column { Text(s.ad, style = MaterialTheme.typography.titleSmall); Text(if (s.konumdan) "Bulunduğun yer" else s.altSatir, style = MaterialTheme.typography.bodySmall, color = g.yaziSoluk) }
                    }
                    TextButton(sehirEkle, contentPadding = PaddingValues(0.dp)) { Text("Başka şehir ekle") }
                }
                Kart(null, modifier = Modifier.fillMaxWidth()) {
                    Row(Modifier.fillMaxWidth().toggleable(saat, role = Role.Switch) { saat = it }.heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("Saat ve tarih", Modifier.weight(1f), style = MaterialTheme.typography.titleSmall); Switch(saat, null)
                    }
                    HorizontalDivider(color = g.cizgi)
                    Row(Modifier.fillMaxWidth().toggleable(canli, role = Role.Switch) { canli = it }.heightIn(min = 60.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) { Text("Hareketli widget", style = MaterialTheme.typography.titleSmall); Text("Yağmur, kar, bulut ve fener oynar. Ana ekran açıkken biraz pil harcar.", style = MaterialTheme.typography.bodySmall, color = g.yaziSoluk) }
                        Spacer(Modifier.width(12.dp)); Switch(canli, null)
                    }
                }
                Kart("Stil", modifier = Modifier.fillMaxWidth()) { StilSecici(stil, isik) { stil = it } }
            }
            Button({ sehir?.let { kaydet(WidgetAyari(it.id, stil, saat, canli)) } }, enabled = sehir != null, modifier = Modifier.widthIn(max = 720.dp).fillMaxWidth().navigationBarsPadding().padding(14.dp).height(52.dp)) { Text("Kaydet") }
        }
    }
}
