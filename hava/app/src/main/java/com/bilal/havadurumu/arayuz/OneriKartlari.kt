package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.layout.*
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.Ayarlar

/** Bir bakışta gün: yağış ne zaman, ne giymeli. */
@Composable
fun OzetKarti(t: Tahmin, a: Ayarlar, an: Long) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    val akis = remember(t, an) { YagisAkisi.kur(t, an) }; val giyim = remember(t, an, a.sicaklik) { Giyim.oneri(t, an, a.sicaklik) }
    if (akis == null && giyim.isEmpty()) return
    Kart(null, modifier = Modifier.fillMaxWidth()) {
        if (akis != null) Satir(Simge.Semsiye) { Text(akis.cumle(), style = tip.titleMedium) }
        if (akis != null && giyim.isNotEmpty()) HorizontalDivider(Modifier.padding(vertical = 10.dp), color = g.cizgi)
        if (giyim.isNotEmpty()) Satir(Simge.Giysi) { Text("Ne giysem?", style = tip.bodySmall, color = g.yaziSoluk); Text(giyim.joinToString(" "), style = tip.bodyLarge) }
    }
}

@Composable
private fun Satir(simge: ImageVector, icerik: @Composable ColumnScope.() -> Unit) = Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
    Icon(simge, null, Modifier.size(24.dp), tint = LocalGorunum.current.vurgu); Spacer(Modifier.width(14.dp)); Column(Modifier.weight(1f), content = icerik)
}

/** Haftanın hangi günü neye uygun. */
@Composable
fun UygunGunKarti(t: Tahmin, a: Ayarlar, an: Long, bugun: Long) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    val l = remember(t, an / 3_600_000, a.sicaklik, a.hiz) { GunSecici.sec(t, an, a.sicaklik, a.hiz) }; if (l.isEmpty()) return
    Kart("Hangi gün neye uygun?", modifier = Modifier.fillMaxWidth()) {
        l.forEachIndexed { n, u ->
            if (n > 0) HorizontalDivider(Modifier.padding(vertical = 8.dp), color = g.cizgi)
            Satir(when (u.ugras) { Ugras.YURUYUS -> Simge.Yuru; Ugras.BALIK -> Simge.Balik; Ugras.ARABA -> Simge.Araba; Ugras.CAMASIR -> Simge.Camasir }) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) { Text(u.ugras.ad + if (u.gun != null) ":" else "", style = tip.titleSmall); if (u.gun != null) Text(Zaman.gunBasligi(u.gun, bugun), style = tip.titleSmall, color = g.vurgu) }
                Text(u.neden, style = tip.bodyMedium, color = g.yaziSoluk)
            }
        }
    }
}

/** Havadaki polenler, çoktan aza. Bölge için veri yoksa kart çıkmaz. */
@Composable
fun PolenKarti(h: HavaKalitesi) {
    if (h.polen.isEmpty()) return
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    val l = h.polen.map { (p, v) -> Triple(p, v, p.duzey(v)) }.filter { it.third > 0 }.sortedWith(compareByDescending<Triple<Polen, Double, Int>> { it.third }.thenByDescending { it.second })
    Kart("Polen", Simge.Cicek, Modifier.fillMaxWidth()) {
        if (l.isEmpty()) Text("Şu an havada kayda değer polen yok.", style = tip.bodyLarge)
        for ((p, _, d) in l) Row(Modifier.fillMaxWidth().heightIn(min = 32.dp).semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
            Text(p.ad, style = tip.bodyLarge, modifier = Modifier.weight(1f)); Text(Polen.DUZEY[d], style = tip.titleSmall, color = if (d >= 3) g.uyari else g.yazi)
        }
        if (l.any { it.third >= 3 }) Text("Alerjin varsa pencereleri kapalı tut, dışarıdan gelince üstünü değiştir.", style = tip.bodyMedium, color = g.yaziSoluk, modifier = Modifier.padding(top = 6.dp))
    }
}
