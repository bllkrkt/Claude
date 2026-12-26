package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.Ayarlar
import kotlin.math.roundToInt

@Composable
fun GunEkrani(s: Sehir, t: Tahmin, gun: Long, a: Ayarlar, an: Long, geri: () -> Unit) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography; val z = remember(t.dilim) { Zaman.dilim(t.dilim) }
    val x = t.gunler.firstOrNull { it.gun == gun }; val saatler = remember(t, gun) { t.saatler.filter { Zaman.gunNo(it.an, z) == gun } }
    val genis = LocalDensity.current.fontScale > 1.3f
    Column(Modifier.fillMaxSize()) {
        UstCubuk("${Zaman.gunBasligi(gun, Zaman.gunNo(an, z))}, ${Zaman.gunAy(gun)}", geri)
        LazyColumn(contentPadding = PaddingValues(start = 14.dp, end = 14.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxSize().navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            item {
                Column(Modifier.widthIn(max = 720.dp).fillMaxWidth().padding(horizontal = 6.dp)) {
                    Text(s.ad, style = tip.bodyLarge, color = g.yaziSoluk)
                    if (x != null) Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.semantics(mergeDescendants = true) {}) {
                        Column(Modifier.weight(1f)) {
                            Text("${Birim.derece(x.enYuksek, a.sicaklik)} / ${Birim.derece(x.enDusuk, a.sicaklik)}", style = tip.headlineLarge)
                            Text(HavaKodu.ad(x.kod, true), style = tip.titleMedium)
                            val r = x.ruzgar?.let { "Rüzgâr en çok ${Birim.hizYazi(it, a.hiz)}" }; val y = "Yağış ${x.yagisIhtimali?.let { "%$it, " } ?: ""}${Birim.yagis(x.yagis ?: 0.0)}"
                            val dalga = t.deniz?.dalga?.get(gun)?.let { "Denizde dalga en çok ${Birim.ondalik((it * 10).roundToInt() / 10.0)} m" }
                            listOfNotNull(y, r, dalga).forEach { Text(it, style = tip.bodyMedium, color = g.yaziSoluk) }
                        }
                        HavaSimgesi(x.kod, true, 96.dp)
                    }
                }
            }
            if (saatler.isEmpty()) item { DurumKarti(Simge.Bulutsuz, "Saatlik ayrıntı yok", "Bu gün için kaynakta saatlik bilgi bulunmuyor.") }
            if (saatler.size > 3) item { Kart("Sıcaklık ve yağış", modifier = Modifier.widthIn(max = 720.dp).fillMaxWidth()) { SicaklikYagisGrafigi(saatler, z, a) } }
            if (saatler.isNotEmpty()) item {
                Kart(if (saatler.any { it.sure > 1 }) "6 saatlik dilimler" else "Saat saat", modifier = Modifier.widthIn(max = 720.dp).fillMaxWidth()) {
                    saatler.forEachIndexed { n, h ->
                        if (n > 0) HorizontalDivider(color = g.cizgi)
                        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(vertical = 4.dp).semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
                            Text(Zaman.saat(h.an, z), style = tip.bodyLarge, modifier = Modifier.widthIn(min = 52.dp)); HavaSimgesi(h.kod, h.gunduz, 34.dp, Modifier.padding(horizontal = 4.dp))
                            Text(Birim.derece(h.sicaklik, a.sicaklik), style = tip.titleMedium, modifier = Modifier.widthIn(min = 50.dp).padding(start = 4.dp), maxLines = 1)
                            Column(Modifier.weight(1f).padding(start = 6.dp)) {
                                Text(HavaKodu.ad(h.kod, h.gunduz) + (h.hissedilen?.let { ", hissedilen ${Birim.derece(it, a.sicaklik)}" } ?: ""), style = tip.bodyMedium)
                                val y = h.yagisIhtimali?.takeIf { it >= 5 }?.let { "%$it" }; val m = h.yagis?.takeIf { it >= .1 }?.let { Birim.yagis(it) }
                                Text(listOfNotNull(listOfNotNull(y, m).joinToString(" ").ifEmpty { null }?.let { "Yağış $it" }, h.ruzgar?.let { "Rüzgâr ${Birim.hizYazi(it, a.hiz)}" }, h.nem?.takeIf { !genis }?.let { "Nem %${it.roundToInt()}" }).joinToString("  ·  "), style = tip.bodySmall, color = g.yaziSoluk)
                            }
                        }
                    }
                }
            }
        }
    }
}
