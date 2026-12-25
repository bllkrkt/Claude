package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.veri.Hata
import com.bilal.havadurumu.veri.KonumSonucu
import kotlinx.coroutines.launch

interface SehirIslem {
    fun geri(); fun yaz(s: String); fun yenidenAra(); fun ekle(s: Sehir); fun ac(id: String); fun sil(s: Sehir); fun geriAl(s: Sehir, yer: Int); fun tasi(id: String, yon: Int); fun konum(); fun konumAyari()
}

@Composable
fun SehirEkrani(d: AnaDurum, yazi: String, arama: AramaDurumu, i: SehirIslem) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography; val a = d.veri.ayarlar; val odak = LocalFocusManager.current
    var duzenle by rememberSaveable { mutableStateOf(false) }; val bar = remember { SnackbarHostState() }; val is0 = rememberCoroutineScope()
    Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().imePadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            UstCubuk("Şehirler", i::geri) { if (a.sehirler.isNotEmpty() && yazi.isBlank()) TextButton({ duzenle = !duzenle }) { Text(if (duzenle) "Bitti" else "Düzenle") } }
            OutlinedTextField(
                yazi, i::yaz, Modifier.widthIn(max = 720.dp).fillMaxWidth().padding(horizontal = 16.dp), label = { Text("Şehir, ilçe ya da köy ara") }, placeholder = { Text("Örnek: Kadıköy İstanbul") }, singleLine = true,
                leadingIcon = { Icon(Simge.Ara, null) }, trailingIcon = { if (yazi.isNotEmpty()) IconButton({ i.yaz("") }) { Icon(Simge.Kapat, "Yazıyı temizle") } },
                keyboardOptions = KeyboardOptions(KeyboardCapitalization.Words, autoCorrectEnabled = false, imeAction = ImeAction.Search), keyboardActions = KeyboardActions(onSearch = { odak.clearFocus() }),
                colors = OutlinedTextFieldDefaults.colors(focusedContainerColor = g.kart, unfocusedContainerColor = g.kart), shape = if (g.stil == com.bilal.havadurumu.sahne.Stil.PIKSEL) androidx.compose.ui.graphics.RectangleShape else OutlinedTextFieldDefaults.shape,
            )
            LazyColumn(Modifier.widthIn(max = 720.dp).fillMaxSize().navigationBarsPadding(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (yazi.isNotBlank()) aramaSonuclari(arama, a.sehirler, i) else {
                    if (a.sehirler.none { it.konumdan }) item(key = "konum-ekle") {
                        Row(Modifier.fillMaxWidth().kagit().clickable(enabled = !d.konumAraniyor, onClick = i::konum).padding(16.dp).heightIn(min = 32.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Simge.Konum, null, tint = g.vurgu); Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f)) {
                                Text("Bulunduğum yeri ekle", style = tip.titleSmall)
                                val sorun = when (d.konumSorunu) { KonumSonucu.IzinYok -> "Konum izni verilmedi. İstersen telefonun ayarlarından açabilirsin."; KonumSonucu.Kapali -> "Telefonun konumu kapalı."; KonumSonucu.Bulunamadi -> "Konum bulunamadı, birazdan yeniden dene."; else -> "Yaklaşık konum yeterli" }
                                Text(if (d.konumAraniyor) "Aranıyor…" else sorun, style = tip.bodyMedium, color = g.yaziSoluk)
                            }
                            if (d.konumAraniyor) CircularProgressIndicator(Modifier.size(24.dp)) else if (d.konumSorunu == KonumSonucu.Kapali || d.konumSorunu == KonumSonucu.IzinYok) TextButton(i::konumAyari) { Text("Ayarı aç") }
                        }
                    }
                    itemsIndexed(a.sehirler, key = { _, s -> s.id }) { n, s ->
                        val t = d.veri.tahminler[s.id]; val simdi = t?.simdiki(d.an)
                        Column(Modifier.animateItem().fillMaxWidth().kagit()) {
                            Row(Modifier.fillMaxWidth().clickable { i.ac(s.id) }.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                                Column(Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) { if (s.konumdan) { Icon(Simge.Konum, "Bulunduğun yer", Modifier.size(18.dp), tint = g.vurgu); Spacer(Modifier.width(4.dp)) }; Text(s.ad, style = tip.titleMedium) }
                                    if (s.altSatir.isNotEmpty()) Text(s.altSatir, style = tip.bodyMedium, color = g.yaziSoluk)
                                }
                                if (simdi != null) { HavaSimgesi(simdi.kod, simdi.gunduz, 36.dp, Modifier.padding(horizontal = 8.dp), aciklama = true); Text(Birim.derece(simdi.sicaklik, a.sicaklik), style = tip.headlineSmall) }
                            }
                            if (duzenle) Row(Modifier.fillMaxWidth().padding(start = 6.dp, end = 6.dp, bottom = 4.dp)) {
                                IconButton({ i.tasi(s.id, -1) }, enabled = n > 0) { Icon(Simge.Yukari, "${s.ad} yukarı taşı") }
                                IconButton({ i.tasi(s.id, 1) }, enabled = n < a.sehirler.lastIndex) { Icon(Simge.Asagi, "${s.ad} aşağı taşı") }
                                Spacer(Modifier.weight(1f))
                                TextButton({ i.sil(s); is0.launch { bar.currentSnackbarData?.dismiss(); if (bar.showSnackbar("${s.ad} silindi", "Geri al", duration = SnackbarDuration.Short) == SnackbarResult.ActionPerformed) i.geriAl(s, n) } }, colors = ButtonDefaults.textButtonColors(contentColor = g.uyari)) { Icon(Simge.Sil, null, Modifier.size(20.dp)); Spacer(Modifier.width(6.dp)); Text("Sil") }
                            }
                        }
                    }
                    if (a.sehirler.isEmpty()) item { Text("Eklediğin şehirler burada durur. Yukarıya bir ad yazarak başla.", style = tip.bodyLarge, color = g.yaziSoluk, modifier = Modifier.padding(6.dp)) }
                }
            }
        }
        SnackbarHost(bar, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(12.dp))
    }
}

private fun androidx.compose.foundation.lazy.LazyListScope.aramaSonuclari(d: AramaDurumu, var0: List<Sehir>, i: SehirIslem) {
    when (d) {
        AramaDurumu.Bos -> item { Text("En az iki harf yaz.", style = MaterialTheme.typography.bodyLarge, color = LocalGorunum.current.yaziSoluk, modifier = Modifier.padding(6.dp)) }
        AramaDurumu.Araniyor -> item { Row(Modifier.padding(10.dp).semantics { liveRegion = LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically) { CircularProgressIndicator(Modifier.size(22.dp), strokeWidth = 2.5.dp); Spacer(Modifier.width(12.dp)); Text("Aranıyor…", style = MaterialTheme.typography.bodyLarge) } }
        is AramaDurumu.Bulunamadi -> item { DurumKarti(Simge.Ara, "Şehir bulunamadı", "“${d.yazi}” için sonuç yok. Yazımı denetle ya da yanına il adını ekle.") }
        is AramaDurumu.Hatali -> item { DurumKarti(Simge.Bulutsuz, if (d.hata == Hata.INTERNET_YOK) "İnternet yok" else "Arama şu an çalışmıyor", if (d.hata == Hata.INTERNET_YOK) "Şehir aramak için internet gerekli." else "Arama servisi yanıt vermedi. Biraz sonra yeniden dene.", dugme = "Yeniden dene", bas = i::yenidenAra) }
        is AramaDurumu.Sonuc -> itemsIndexed(d.liste, key = { _, s -> s.id }) { _, s ->
            val g = LocalGorunum.current; val ekli = var0.any { it.id == s.id }
            Row(Modifier.fillMaxWidth().kagit().clickable { i.ekle(s) }.padding(horizontal = 16.dp, vertical = 12.dp).heightIn(min = 40.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Text(s.ad, style = MaterialTheme.typography.titleMedium); Text(listOf(s.ilce, s.il, s.ulke).filter { it.isNotBlank() }.distinct().joinToString(", "), style = MaterialTheme.typography.bodyMedium, color = g.yaziSoluk) }
                Text(if (ekli) "Ekli" else "Ekle", style = MaterialTheme.typography.labelLarge, color = g.vurgu)
            }
        }
    }
}
