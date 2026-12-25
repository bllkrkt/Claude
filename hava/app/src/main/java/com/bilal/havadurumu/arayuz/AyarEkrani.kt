package com.bilal.havadurumu.arayuz

import android.graphics.Bitmap
import android.graphics.Canvas as ACanvas
import android.graphics.RectF
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import android.appwidget.AppWidgetManager
import android.content.Intent
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.bilal.havadurumu.BuildConfig
import com.bilal.havadurumu.widget.*
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.*
import com.bilal.havadurumu.veri.Ayarlar
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Stil seçerken görülen küçük resim: gerçek sahnenin kendisi. */
fun kucukSahne(stil: Stil, l: Isik, olcek: Float): Bitmap {
    val w = 150f; val h = 104f; val b = Bitmap.createBitmap((w * olcek).toInt(), (h * olcek).toInt(), Bitmap.Config.ARGB_8888); val c = ACanvas(b); c.scale(olcek, olcek)
    val y = Yerlesim(104f, 78f, .62f, 30f, 30f, 13f, 34f, listOf(RectF()), if (stil == Stil.SADE) -10f else 30f, 40f, 5000)
    Sahne.kur(w, h, Isik(stil, l.hava, l.faz), y).ciz(c); return b
}

@Composable
fun StilSecici(secili: Stil, isik: Isik, sec: (Stil) -> Unit) {
    val g = LocalGorunum.current; val y = LocalDensity.current.density.coerceAtMost(2.5f)
    val resimler by produceState<Map<Stil, Bitmap>>(emptyMap(), isik.hava, isik.faz) { value = withContext(Dispatchers.Default) { Stil.entries.associateWith { kucukSahne(it, isik, y) } } }
    for (sira in Stil.entries.chunked(2)) Row(Modifier.fillMaxWidth().padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        for (s in sira) Column(Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).border(if (s == secili) 3.dp else 1.dp, if (s == secili) g.vurgu else g.cizgi, RoundedCornerShape(14.dp)).selectable(s == secili, role = Role.RadioButton) { sec(s) }) {
            Box(Modifier.fillMaxWidth().aspectRatio(150f / 104f).background(g.cizgi)) { resimler[s]?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
            Text(s.ad, style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(start = 12.dp, top = 8.dp)); Text(s.aciklama, style = MaterialTheme.typography.bodySmall, color = g.yaziSoluk, modifier = Modifier.padding(start = 12.dp, end = 8.dp, bottom = 10.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun <T> Secim(baslik: String, secenekler: List<Pair<T, String>>, secili: T, sec: (T) -> Unit) {
    Text(baslik, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(bottom = 6.dp))
    SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
        secenekler.forEachIndexed { n, (v, ad) -> SegmentedButton(v == secili, { sec(v) }, SegmentedButtonDefaults.itemShape(n, secenekler.size), label = { Text(ad, maxLines = 1) }) }
    }
}

@Composable
fun Anahtar(baslik: String, aciklama: String, acik: Boolean, degis: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().toggleable(acik, role = Role.Switch, onValueChange = degis).padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f).padding(end = 12.dp)) { Text(baslik, style = MaterialTheme.typography.titleSmall); Text(aciklama, style = MaterialTheme.typography.bodyMedium, color = LocalGorunum.current.yaziSoluk) }
        Switch(acik, null)
    }
}

@Composable
fun AyarEkrani(a: Ayarlar, isik: Isik, degis: ((Ayarlar) -> Ayarlar) -> Unit, geri: () -> Unit, bildirimler: @Composable ColumnScope.() -> Unit = {}) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
        UstCubuk("Ayarlar", geri)
        Column(Modifier.widthIn(max = 720.dp).fillMaxSize().verticalScroll(rememberScrollState()).navigationBarsPadding().padding(start = 14.dp, end = 14.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Kart("Görünüm") { StilSecici(a.stil, isik) { s -> degis { it.copy(stil = s) } } }
            Kart("Birimler") {
                Secim("Sıcaklık", SicaklikBirimi.entries.map { it to it.simge }, a.sicaklik) { v -> degis { it.copy(sicaklik = v) } }
                Secim("Rüzgâr hızı", HizBirimi.entries.map { it to it.simge }, a.hiz) { v -> degis { it.copy(hiz = v) } }
            }
            Kart("Güncelleme sıklığı") {
                Secim("Widget ve bildirimler için arka planda", listOf(30 to "30 dk", 60 to "1 sa", 180 to "3 sa", 360 to "6 sa"), a.siklik) { v -> degis { it.copy(siklik = v) } }
                Text("Uygulamayı açtığında tahmin zaten yenilenir. Widget ya da bildirim kullanmıyorsan arka planda hiç çalışmaz.", style = tip.bodyMedium, color = g.yaziSoluk)
            }
            bildirimler()
            WidgetKarti(a)
            Kart("Hakkında") {
                Text("Hava Durumu ${BuildConfig.VERSION_NAME}", style = tip.titleMedium)
                Text("Reklam, üyelik ve takip yok. Konumun yalnız hava tahmini istemek için yaklaşık olarak kullanılır; ayarların ve şehirlerin telefonunda kalır.", style = tip.bodyMedium, color = g.yaziSoluk, modifier = Modifier.padding(top = 4.dp, bottom = 10.dp))
                val uri = LocalUriHandler.current
                for ((ad, ne, adres) in KAYNAKLAR) Column(Modifier.fillMaxWidth().clickable(onClickLabel = "Sitesini aç") { runCatching { uri.openUri(adres) } }.padding(vertical = 8.dp)) {
                    Text(ad, style = tip.titleSmall, color = g.vurgu); Text(ne, style = tip.bodyMedium, color = g.yaziSoluk)
                }
                Text("Veriler uygulamada yuvarlanır ve birimi çevrilir. Tahminler bilgi amaçlıdır; resmî uyarılar için Meteoroloji Genel Müdürlüğü'nü izle.", style = tip.bodyMedium, color = g.yaziSoluk, modifier = Modifier.padding(top = 6.dp))
            }
        }
    }
}

/** Ekrandaki widget'lar buradan da düzenlenir: eski telefonlarda basılı tutunca düzenleme çıkmaz. */
@Composable
private fun WidgetKarti(a: Ayarlar) {
    val c = LocalContext.current; val g = LocalGorunum.current; val tip = MaterialTheme.typography
    var liste by remember { mutableStateOf(Widgetlar.hepsi(c)) }; LifecycleResumeEffect(a.widgetlar) { liste = Widgetlar.hepsi(c); onPauseOrDispose {} }
    Kart("Widget'lar", modifier = Modifier.fillMaxWidth()) {
        for ((id, tur) in liste) { val (s, w) = a.widgetIcin(id)
            Row(Modifier.fillMaxWidth().clickable(onClickLabel = "Düzenle") { c.startActivity(Intent(c, WidgetAyarActivity::class.java).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)) }.heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Text("${tur.ad}: ${s?.ad ?: "şehir seçilmedi"}", style = tip.titleSmall); Text(w.stil.ad, style = tip.bodyMedium, color = g.yaziSoluk) }
                Text("Düzenle", style = tip.labelLarge, color = g.vurgu)
            }
        }
        Text("Eklemek için ana ekranda boş bir yere basılı tut, Widget'lar'ı aç ve Hava Durumu'nu bul. Her widget'ın şehri ve stili ayrı seçilir.", style = tip.bodyMedium, color = g.yaziSoluk)
    }
}

private val KAYNAKLAR = listOf(
    Triple("Open-Meteo", "Ana tahmin ve şehir arama kaynağı. Lisans: CC BY\u00A04.0", "https://open-meteo.com/"),
    Triple("MET Norway", "Yedek tahmin kaynağı: Norveç Meteoroloji Enstitüsü. Lisans: CC BY 4.0 ve NLOD 2.0", "https://api.met.no/"),
    Triple("CAMS (Copernicus)", "Hava kalitesi ve polen verisi, Open-Meteo üzerinden", "https://atmosphere.copernicus.eu/"),
    Triple("GeoNames", "Yer adları, Open-Meteo üzerinden. Lisans: CC BY 4.0", "https://www.geonames.org/"),
    Triple("Yazı tipleri", "Fraunces, Baloo 2, Pixelify Sans ve Figtree. Lisans: SIL Open Font License 1.1", "https://openfontlicense.org/"),
)
