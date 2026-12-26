package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.layout.*
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.Ayarlar
import java.time.ZoneId
import kotlin.math.roundToInt

private val UvRenkleri = listOf(Color(0xFF4E9F4A), Color(0xFFE5B92C), Color(0xFFE77F2E), Color(0xFFD0402F), Color(0xFF8C4BB0))
private val HavaRenkleri = listOf(Color(0xFF45B0A8), Color(0xFF5FAE57), Color(0xFFE5C22F), Color(0xFFE0563F), Color(0xFF9A3553), Color(0xFF7A3A86))

private class Kutu(val ad: String, val simge: ImageVector, val icerik: @Composable ColumnScope.() -> Unit)

@Composable
fun AyrintiKartlari(t: Tahmin, s: Saat, bugun: Gun?, saatler: List<Saat>, z: ZoneId, a: Ayarlar, an: Long, tek: Boolean) {
    val yedekte = "Yedek kaynakta yok"
    val kutular = listOf(
        Kutu("Yağış", Simge.Damla) {
            val iht = saatler.mapNotNull { it.yagisIhtimali }.maxOrNull(); val mm = saatler.sumOf { it.yagis ?: 0.0 }
            if (iht != null) Deger("%$iht") else Deger(Birim.yagis(mm))
            Not(if (iht != null) "24 saatteki en yüksek ihtimal" else "24 saatte beklenen")
            Not(if (iht != null) "Miktar: ${Birim.yagis(mm)}" else "İhtimal yedek kaynakta yok")
        },
        Kutu("Rüzgâr", Simge.Ruzgar) {
            val r = s.ruzgar
            if (r == null) Yok() else {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) { Deger("${Birim.hiz(r, a.hiz)}", a.hiz.simge); s.yon?.let { Not(Birim.yon(it)) } }
                    s.yon?.let { Pusula(it) }
                }
                s.hamle?.let { Not("Hamle: ${Birim.hizYazi(it, a.hiz)}") }
            }
        },
        Kutu("Nem", Simge.Nem) { s.nem?.let { Deger("%${it.roundToInt()}", when { it < 30 -> "Kuru"; it <= 60 -> "Rahat"; else -> "Nemli" }); Olcek((it / 100).toFloat(), listOf(Color(0xFFD9B77A), Color(0xFF3F86C8)), Modifier.padding(top = 10.dp)) } ?: Yok() },
        Kutu("Basınç", Simge.Basinc) {
            s.basinc?.let { b ->
                val sonra = saatler.firstOrNull { it.an >= an + 3 * 3_600_000L }?.basinc
                Deger("${b.roundToInt()}", "hPa"); Not(when { sonra == null -> "Deniz seviyesinde"; sonra - b > 1 -> "Yükseliyor"; sonra - b < -1 -> "Düşüyor"; else -> "Sabit" })
            } ?: Yok()
        },
        Kutu("UV", Simge.Uv) {
            val u = s.uv
            if (u == null) Yok(yedekte) else { Deger("${u.roundToInt()}", Birim.uv(u)); Olcek((u / 11).toFloat(), UvRenkleri, Modifier.padding(top = 10.dp)); bugun?.uv?.let { Not("Bugün en yüksek: ${it.roundToInt()}") } }
        },
        Kutu("Görüş mesafesi", Simge.Goz) { s.gorus?.let { Deger(Birim.gorus(it), when { it < 1000 -> "Sisli"; it < 4000 -> "Zayıf"; it < 10000 -> "Orta"; else -> "İyi" }) } ?: Yok(yedekte) },
    )
    for (sira in kutular.chunked(if (tek) 1 else 2)) Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        for (k in sira) Kart(k.ad, k.simge, Modifier.weight(1f).fillMaxHeight().semantics(mergeDescendants = true) {}, icerik = k.icerik)
    }
    Kart("Hava kalitesi", Simge.Yaprak, Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}) {
        val h = t.havaKalitesi
        if (h == null) Yok("Şu an alınamadı") else {
            Deger("${h.endeks}", Birim.havaKalitesi(h.endeks)); Olcek(h.endeks / 120f, HavaRenkleri, Modifier.padding(vertical = 10.dp))
            Not(listOfNotNull(h.pm25?.let { "PM2.5: ${it.roundToInt()}" }, h.pm10?.let { "PM10: ${it.roundToInt()}" }, h.ozon?.let { "Ozon: ${it.roundToInt()}" }, h.no2?.let { "NO₂: ${it.roundToInt()}" }).joinToString("   ") + " µg/m³")
            Not("Avrupa endeksi, düşük olan iyidir")
            Text(Birim.disariTavsiyesi(h.endeks), style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(top = 8.dp))
        }
    }
    t.havaKalitesi?.let { PolenKarti(it) }
    val d = bugun?.dogus; val b = bugun?.batis
    if (d != null && b != null) Kart("Gün doğumu ve batımı", Simge.Gunes, Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}) {
        GunesYayi(d, b, an)
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            Column { Text(Zaman.saat(d, z), style = MaterialTheme.typography.titleLarge); Not("Doğuş") }
            Column(horizontalAlignment = Alignment.End) { Text(Zaman.saat(b, z), style = MaterialTheme.typography.titleLarge); Not("Batış") }
        }
        val dk = (b - d) / 60_000; Not("Gündüz süresi: ${dk / 60} sa ${dk % 60} dk")
    }
}

@Composable
private fun Deger(v: String, alt: String? = null) = Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
    Text(v, style = MaterialTheme.typography.headlineLarge, maxLines = 1, softWrap = false, modifier = Modifier.alignByBaseline()); if (alt != null) Text(alt, style = MaterialTheme.typography.bodyMedium, color = LocalGorunum.current.yaziSoluk, modifier = Modifier.alignByBaseline())
}

@Composable
private fun Not(s: String) = Text(s, style = MaterialTheme.typography.bodyMedium, color = LocalGorunum.current.yaziSoluk, modifier = Modifier.padding(top = 4.dp))

@Composable
private fun Yok(neden: String = "Bilgi yok") { Text("–", style = MaterialTheme.typography.headlineLarge); Not(neden) }
