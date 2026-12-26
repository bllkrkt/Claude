package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.bilal.havadurumu.alan.HavaKodu
import com.bilal.havadurumu.sahne.*

/** Çizgi simgeler: tek kalınlık, 24'lük ızgara. */
object Simge {
    private fun yap(ad: String, d: String) = ImageVector.Builder(ad, 24.dp, 24.dp, 24f, 24f).addPath(
        addPathNodes(d), stroke = SolidColor(Color.Black), strokeLineWidth = 2f, strokeLineCap = androidx.compose.ui.graphics.StrokeCap.Round, strokeLineJoin = androidx.compose.ui.graphics.StrokeJoin.Round,
    ).build()
    val Ara = yap("ara", "M4 11A7 7 0 1 0 18 11A7 7 0 1 0 4 11ZM16 16L20.5 20.5")
    val Liste = yap("liste", "M8 6H20M8 12H20M8 18H20M4 6H4.01M4 12H4.01M4 18H4.01")
    val Ayar = yap("ayar", "M4 7H11M17 7H20M4 17H7M13 17H20M11 7A3 3 0 1 0 17 7A3 3 0 1 0 11 7ZM7 17A3 3 0 1 0 13 17A3 3 0 1 0 7 17Z")
    val Geri = yap("geri", "M20 12H4M10 6L4 12L10 18")
    val Konum = yap("konum", "M12 21C8 16.5 5.5 13.4 5.5 10A6.5 6.5 0 0 1 18.5 10C18.5 13.4 16 16.5 12 21ZM9.8 10A2.2 2.2 0 1 0 14.2 10A2.2 2.2 0 1 0 9.8 10Z")
    val Kapat = yap("kapat", "M6 6L18 18M18 6L6 18")
    val Yukari = yap("yukari", "M6 15L12 9L18 15")
    val Asagi = yap("asagi", "M6 9L12 15L18 9")
    val Ileri = yap("ileri", "M9 6L15 12L9 18")
    val Sil = yap("sil", "M4 7H20M9 7V4H15V7M6.5 7L7.5 20H16.5L17.5 7M10.5 11V16M13.5 11V16")
    val Damla = yap("damla", "M12 3C15.5 7.5 18 10.8 18 14A6 6 0 0 1 6 14C6 10.8 8.5 7.5 12 3Z")
    val Ruzgar = yap("ruzgar", "M3 9H14A3 3 0 1 0 11 6M3 14H18A3 3 0 1 1 15 17M3 19H9")
    val Nem = yap("nem", "M8.5 3.5C11 6.8 13 9 13 11.5A4.5 4.5 0 0 1 4 11.5C4 9 6 6.8 8.5 3.5ZM17 12C18.8 14.3 20 15.8 20 17.5A3 3 0 0 1 14 17.5C14 15.8 15.2 14.3 17 12Z")
    val Basinc = yap("basinc", "M4 14A8 8 0 1 1 20 14M12 14L16 9M4 18H20")
    val Uv = yap("uv", "M8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12ZM12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M5.6 18.4L7 17M17 7L18.4 5.6")
    val Goz = yap("goz", "M2.5 12C5 7.5 8.3 5.5 12 5.5S19 7.5 21.5 12C19 16.5 15.7 18.5 12 18.5S5 16.5 2.5 12ZM9.2 12A2.8 2.8 0 1 0 14.8 12A2.8 2.8 0 1 0 9.2 12Z")
    val Yaprak = yap("yaprak", "M5 19C5 10 10 5 20 4C20 14 15 19 9 18C7.5 17.7 6.5 17 6 16M5 21C6 16 9 12 14 9")
    val Gunes = yap("gunes", "M3 18H21M6 18A6 6 0 0 1 18 18M12 5V8M4.5 10.5L6.5 12.2M19.5 10.5L17.5 12.2")
    val Semsiye = yap("semsiye", "M12 3V4M3 13A9 9 0 0 1 21 13ZM12 13V18.5A2.2 2.2 0 0 0 16.4 18.5")
    val Giysi = yap("giysi", "M9 4L4 6.5L5.5 11L8 10V20H16V10L18.5 11L20 6.5L15 4A3 3 0 0 1 9 4Z")
    val Yuru = yap("yuru", "M11.5 4A1.5 1.5 0 1 0 14.5 4A1.5 1.5 0 1 0 11.5 4ZM12.5 8L10.5 14L14 17L15 21M10.5 14L9 17.5L6.5 21M12.5 8L8.5 10L7.5 13M12.5 8L15 11.5L18 12.5")
    val Balik = yap("balik", "M3 12C6 7 12 6 16 12C12 18 6 17 3 12ZM16 12L21 8V16ZM7.5 11.2H7.51")
    val Araba = yap("araba", "M4 17V12.5L6.5 7.5H17.5L20 12.5V17ZM4 12.5H20M6 17V19.5M18 17V19.5M7.5 14.8H8.5M15.5 14.8H16.5")
    val Camasir = yap("camasir", "M3 5C8 7.5 16 7.5 21 5M8.5 6.6L6 9.5L7.5 11.5L9 10.8V19H15V10.8L16.5 11.5L18 9.5L15.5 6.6")
    val Cicek = yap("cicek", "M9.8 9A2.2 2.2 0 1 0 14.2 9A2.2 2.2 0 1 0 9.8 9ZM12 6.8A2.4 2.4 0 1 0 9.8 9M14.2 9A2.4 2.4 0 1 0 12 6.8M12 11.2A2.4 2.4 0 1 0 14.2 9M9.8 9A2.4 2.4 0 1 0 12 11.2M12 12.5V21M12 18C14 15.5 16 15 18 15.5"
    )
    val Bulutsuz = yap("bulutsuz", "M4 4L20 20M9 6.5A5 5 0 0 1 16.5 10A4 4 0 0 1 19.5 16.5M6.5 9.5A4.5 4.5 0 0 0 7 18.5H17")
}

@Composable
fun HavaSimgesi(kod: Int, gunduz: Boolean, boy: Dp, modifier: Modifier = Modifier, aciklama: Boolean = false) {
    val g = LocalGorunum.current
    Canvas(modifier.size(boy).then(if (aciklama) Modifier.semantics { contentDescription = HavaKodu.ad(kod, gunduz) } else Modifier)) {
        drawIntoCanvas { val c = Cizer(it.nativeCanvas, 3, g.stil != Stil.FENER); c.isaret(size.width / 2, size.height / 2, size.width / 23f, HavaKodu.hava(kod), !gunduz, g.gece, kartta = true) }
    }
}

/** Piksel stilinde rakamlar 5×7 karelerle çizilir. */
@Composable
fun PikselSayi(s: String, yukseklik: Dp, modifier: Modifier = Modifier) {
    val g = LocalGorunum.current; val h = yukseklik / 7
    Canvas(modifier.size(h * PikselRakam.en(s), yukseklik).clearAndSetSemantics { contentDescription = s }) {
        drawIntoCanvas { c -> Cizer(c.nativeCanvas, 1, true).boya(PikselRakam.yol(s, 0f, 0f, size.height / 7), g.isik.murekkep) }
    }
}

@Composable
fun Kart(baslik: String?, simge: ImageVector? = null, modifier: Modifier = Modifier, ic: Dp = 16.dp, icerik: @Composable ColumnScope.() -> Unit) {
    val g = LocalGorunum.current
    Column(modifier.kagit().padding(ic)) {
        if (baslik != null) Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(start = 16.dp - ic, top = 16.dp - ic, end = 16.dp - ic, bottom = 10.dp).semantics(mergeDescendants = true) { heading() }) {
            if (simge != null) { Icon(simge, null, Modifier.size(18.dp), tint = g.yaziSoluk); Spacer(Modifier.width(7.dp)) }
            Text(baslik, style = MaterialTheme.typography.titleSmall, color = g.yaziSoluk)
        }
        icerik()
    }
}

/** Boş, hata ve bekleme durumlarının ortak kartı. */
@Composable
fun DurumKarti(simge: ImageVector, baslik: String, aciklama: String, modifier: Modifier = Modifier, dugme: String? = null, bas: () -> Unit = {}, ikinci: String? = null, ikinciBas: () -> Unit = {}) {
    val g = LocalGorunum.current
    Column(modifier.fillMaxWidth().kagit().padding(horizontal = 22.dp, vertical = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(simge, null, Modifier.size(40.dp), tint = g.vurgu); Spacer(Modifier.height(12.dp))
        Text(baslik, style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center); Spacer(Modifier.height(6.dp))
        Text(aciklama, style = MaterialTheme.typography.bodyLarge, color = g.yaziSoluk, textAlign = TextAlign.Center)
        if (dugme != null) { Spacer(Modifier.height(18.dp)); Button(bas, Modifier.heightIn(min = 48.dp)) { Text(dugme, textAlign = TextAlign.Center) } }
        if (ikinci != null) { Spacer(Modifier.height(4.dp)); TextButton(ikinciBas, Modifier.heightIn(min = 48.dp)) { Text(ikinci, textAlign = TextAlign.Center) } }
    }
}

@Composable
fun UstCubuk(baslik: String, geri: () -> Unit, sag: @Composable RowScope.() -> Unit = {}) {
    Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 4.dp, end = 8.dp).heightIn(min = 60.dp), verticalAlignment = Alignment.CenterVertically) {
        IconButton(geri) { Icon(Simge.Geri, "Geri") }
        Text(baslik, style = MaterialTheme.typography.headlineSmall, modifier = Modifier.weight(1f).padding(start = 4.dp).semantics { heading() }); sag()
    }
}
