package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.*
import com.bilal.havadurumu.veri.*
import java.time.ZoneId
import kotlin.math.max
import kotlin.math.min

data class AnaDurum(val veri: EkranVerisi, val yenilenen: Set<String>, val hatalar: Map<String, Hata>, val konumAraniyor: Boolean, val konumSorunu: KonumSonucu?, val an: Long)

interface AnaIslem {
    fun yenile(id: String); fun sec(id: String); fun sehirler(); fun ayarlar(); fun gun(id: String, gun: Long); fun konum(); fun konumAyari()
}

/** Bir şehrin şu anki ışığı; veri yoksa saate göre sakin bir sahne. */
fun isikFor(stil: Stil, t: Tahmin?, an: Long): Isik {
    val s = t?.simdiki(an)
    if (s != null) return Isik(stil, HavaKodu.hava(s.kod), FazHesabi.faz(an, t.gunler, s.gunduz))
    val saat = java.time.Instant.ofEpochMilli(an).atZone(ZoneId.systemDefault()).hour
    return Isik(stil, Hava.PARCALI, if (saat in 7..18) Faz.GUNDUZ else Faz.GECE)
}

@Composable
fun AnaEkran(d: AnaDurum, i: AnaIslem) {
    val a = d.veri.ayarlar; val sehirler = a.sehirler
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val yogunluk = LocalDensity.current; val ust = with(yogunluk) { WindowInsets.statusBars.getTop(this).toDp() } + 4.dp
        val w = maxWidth; val h = maxHeight; val genis = w > h
        val yaziBuyume = yogunluk.fontScale.coerceIn(1f, 2f)
        val yaziAlt = ust.value + 52 + (if (a.stil == com.bilal.havadurumu.sahne.Stil.VADI) 236 else 200) * yaziBuyume
        val kahraman = max(min(h.value * (if (genis) .84f else .62f), 600f), yaziAlt + 24).dp
        if (sehirler.isEmpty()) {
            val g = Gorunum(isikFor(a.stil, null, d.an))
            HavaTemasi(g) {
                SahneKatmani(SahneAnahtari(a.stil, g.isik.hava, g.isik.faz, w.value, h.value, ust.value, ust.value + 120), { 0f })
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding().padding(16.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) { IconButton(i::ayarlar) { Icon(Simge.Ayar, "Ayarlar") } }
                    Text("Hava Durumu", style = MaterialTheme.typography.headlineLarge.golgeli(g), modifier = Modifier.padding(start = 6.dp))
                    Spacer(Modifier.height((h.value * .42f).dp - 60.dp))
                    if (d.konumAraniyor) BekleyenKart("Bulunduğun şehir aranıyor…", "Telefonun konum servisi kullanılıyor.")
                    else {
                        val (b, m) = konumAciklamasi(d.konumSorunu)
                        DurumKarti(Simge.Konum, b, m, dugme = "Şehir ara", bas = i::sehirler, ikinci = if (d.konumSorunu == KonumSonucu.Kapali) "Konumu aç" else "Konumumu kullan", ikinciBas = if (d.konumSorunu == KonumSonucu.Kapali) i::konumAyari else i::konum)
                    }
                }
            }
            return@BoxWithConstraints
        }
        val ilk = sehirler.indexOfFirst { it.id == a.seciliId }.coerceAtLeast(0)
        val sayfa = rememberPagerState(ilk) { sehirler.size }
        // Listeden ya da widget'tan seçilince o sayfaya git; kaydırınca seçimi kaydet.
        LaunchedEffect(a.seciliId, sehirler.map { it.id }) { val n = sehirler.indexOfFirst { it.id == a.seciliId }; if (n >= 0 && n != sayfa.currentPage && !sayfa.isScrollInProgress) sayfa.scrollToPage(n) }
        val simdikiListe by rememberUpdatedState(sehirler)
        LaunchedEffect(sayfa) { var once = sayfa.settledPage; snapshotFlow { sayfa.settledPage }.collect { if (it != once) { once = it; simdikiListe.getOrNull(it)?.let { s -> i.sec(s.id) } } } }
        val gorunen = sehirler[sayfa.currentPage.coerceIn(sehirler.indices)]
        val g = remember(a.stil, d.veri.tahminler[gorunen.id], d.an) { isikFor(a.stil, d.veri.tahminler[gorunen.id], d.an) }.let { l -> remember(l.stil, l.hava, l.faz) { Gorunum(l) } }
        val kaymalar = remember { mutableStateMapOf<String, ScrollState>() }
        HavaTemasi(g) {
            SahneKatmani(SahneAnahtari(a.stil, g.isik.hava, g.isik.faz, w.value, h.value, ust.value, yaziAlt), { kaymalar[gorunen.id]?.value?.toFloat() ?: 0f })
            // kartlar yukarı çıktıkça sahne zemin rengine çekilir
            Box(Modifier.fillMaxSize().drawBehind { val k = (kaymalar[gorunen.id]?.value ?: 0) / (h.toPx() * .5f); drawRect(g.zemin, alpha = (k * .8f).coerceIn(0f, .8f)) })
            HorizontalPager(sayfa, Modifier.fillMaxSize(), key = { sehirler.getOrNull(it)?.id ?: it }) { n ->
                val s = sehirler.getOrNull(n) ?: return@HorizontalPager
                val kay = rememberScrollState(); DisposableEffect(s.id) { kaymalar[s.id] = kay; onDispose { kaymalar.remove(s.id) } }
                SehirSayfasi(s, d, i, kay, ust, kahraman, w, yaziBuyume)
            }
            // kartlar üst düğmelerin altına girerken yumuşakça kaybolur
            Box(Modifier.fillMaxWidth().height(ust + 72.dp).drawBehind { val k = ((kaymalar[gorunen.id]?.value ?: 0) / 60.dp.toPx()).coerceIn(0f, 1f); drawRect(Brush.verticalGradient(0f to g.zemin, .72f to g.zemin.copy(alpha = .94f), 1f to g.zemin.copy(alpha = 0f)), alpha = k) })
            Row(Modifier.fillMaxWidth().padding(top = ust, start = 20.dp, end = 8.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) {
                if (sehirler.size > 1) Row(Modifier.weight(1f).semantics { contentDescription = "${sayfa.currentPage + 1}. şehir, toplam ${sehirler.size}" }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (sehirler.size <= 10) repeat(sehirler.size) { Box(Modifier.size(if (it == sayfa.currentPage) 18.dp else 7.dp, 7.dp).clip(CircleShape).background(g.yazi.copy(alpha = if (it == sayfa.currentPage) .85f else .35f))) }
                    else Text("${sayfa.currentPage + 1} / ${sehirler.size}", style = MaterialTheme.typography.labelMedium)
                } else Spacer(Modifier.weight(1f))
                for ((ikon, ad, f) in listOf(Triple(Simge.Liste, "Şehirler ve arama", i::sehirler), Triple(Simge.Ayar, "Ayarlar", i::ayarlar))) {
                    Box(Modifier.size(48.dp).clip(CircleShape).clickable(onClickLabel = ad, role = Role.Button, onClick = f), contentAlignment = Alignment.Center) {
                        Box(Modifier.size(40.dp).clip(CircleShape).background(g.zemin.copy(alpha = .55f)), contentAlignment = Alignment.Center) { Icon(ikon, ad, Modifier.size(22.dp)) }
                    }
                }
            }
        }
    }
}

fun TextStyle.golgeli(g: Gorunum) = copy(shadow = Shadow(g.isik.gok[1].renk(.9f), blurRadius = 22f))

private fun konumAciklamasi(s: KonumSonucu?) = when (s) {
    KonumSonucu.IzinYok -> "Konum izni verilmedi" to "Sorun değil: şehrini adıyla arayıp ekleyebilirsin."
    KonumSonucu.Kapali -> "Telefonun konumu kapalı" to "Konumu açabilir ya da şehrini adıyla arayabilirsin."
    KonumSonucu.Bulunamadi -> "Konum bulunamadı" to "Telefon şu an yerini belirleyemedi. Şehrini adıyla arayabilirsin."
    else -> "Hangi şehre bakalım?" to "Bulunduğun yeri kullanabilir ya da bir şehir arayabilirsin."
}

@Composable
private fun BekleyenKart(baslik: String, aciklama: String) {
    val g = LocalGorunum.current
    Column(Modifier.fillMaxWidth().kagit().padding(24.dp).semantics { liveRegion = LiveRegionMode.Polite }, horizontalAlignment = Alignment.CenterHorizontally) {
        CircularProgressIndicator(Modifier.size(40.dp), color = g.vurgu); Spacer(Modifier.height(14.dp))
        Text(baslik, style = MaterialTheme.typography.titleLarge); Spacer(Modifier.height(4.dp)); Text(aciklama, style = MaterialTheme.typography.bodyLarge, color = g.yaziSoluk)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SehirSayfasi(s: Sehir, d: AnaDurum, i: AnaIslem, kay: ScrollState, ust: Dp, kahraman: Dp, w: Dp, buyume: Float) {
    val a = d.veri.ayarlar; val t = d.veri.tahminler[s.id]; val hata = d.hatalar[s.id]; val simdi = t?.simdiki(d.an); val g = LocalGorunum.current
    val yenileniyor = s.id in d.yenilenen
    PullToRefreshBox(yenileniyor && t != null, { i.yenile(s.id) }, Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().verticalScroll(kay).semantics { customActions = listOf(CustomAccessibilityAction("Yenile") { i.yenile(s.id); true }) }, horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.fillMaxWidth().heightIn(min = kahraman).padding(top = ust + 50.dp, start = 22.dp)) { Kahraman(s, t, simdi, a, d.an, (w.value * .56f).dp.coerceAtMost(420.dp)) }
            Column(Modifier.widthIn(max = 720.dp).fillMaxWidth().padding(horizontal = 14.dp).navigationBarsPadding().padding(bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                when {
                    t == null && hata == null -> BekleyenKart("Tahmin alınıyor…", s.ad)
                    t == null -> DurumKarti(Simge.Bulutsuz, if (hata == Hata.INTERNET_YOK) "İnternet yok" else "Tahmin alınamadı",
                        if (hata == Hata.INTERNET_YOK) "Bağlantın gelince yeniden dene. Bir kez alınan tahmin sonra internetsiz de görünür." else "Hava durumu servisleri şu an yanıt vermiyor. Biraz sonra yeniden dene.", dugme = "Yeniden dene", bas = { i.yenile(s.id) })
                    else -> {
                        if (hata != null || simdi == null) Seritt(if (hata == Hata.INTERNET_YOK) "İnternet yok" else if (hata != null) "Yeni tahmin alınamadı" else "Tahmin eski", "Son güncelleme: ${Zaman.guncelleme(t.alindi, d.an)}") { i.yenile(s.id) }
                        TahminKartlari(s, t, simdi, a, d.an, w, buyume) { i.gun(s.id, it) }
                        Text("Kaynak: ${t.kaynak.ad}" + (if (t.kaynak == Kaynak.MET_NORWAY) " (yedek)" else "") + "  ·  Güncellendi: ${Zaman.guncelleme(t.alindi, d.an)}", style = MaterialTheme.typography.bodySmall, color = g.yaziSoluk, modifier = Modifier.align(Alignment.CenterHorizontally).padding(8.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun Seritt(baslik: String, alt: String, yenile: () -> Unit) {
    val g = LocalGorunum.current
    Row(Modifier.fillMaxWidth().kagit().padding(start = 16.dp, end = 8.dp, top = 8.dp, bottom = 8.dp).semantics { liveRegion = LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically) {
        Icon(Simge.Bulutsuz, null, tint = g.uyari); Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) { Text(baslik, style = MaterialTheme.typography.titleSmall); Text(alt, style = MaterialTheme.typography.bodyMedium, color = g.yaziSoluk) }
        TextButton(yenile) { Text("Yenile") }
    }
}

@Composable
private fun Kahraman(s: Sehir, t: Tahmin?, simdi: Saat?, a: Ayarlar, an: Long, en: Dp) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    Column(Modifier.width(en).semantics(mergeDescendants = true) {}) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (s.konumdan) { Icon(Simge.Konum, "Bulunduğun yer", Modifier.size(20.dp)); Spacer(Modifier.width(4.dp)) }
            Text(s.ad, style = tip.headlineLarge.golgeli(g).copy(fontSize = adBoyu(s.ad, tip.headlineLarge, en - if (s.konumdan) 24.dp else 0.dp), lineHeight = 1.15f.em()), maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
        if (s.il.isNotEmpty() && s.il != s.ad) Text(s.il, style = tip.bodyMedium.golgeli(g), color = g.yaziSoluk, maxLines = 1, overflow = TextOverflow.Ellipsis)
        val der = simdi?.let { Birim.derece(it.sicaklik, a.sicaklik) } ?: "–"
        Spacer(Modifier.height(4.dp))
        if (g.stil == Stil.PIKSEL && PikselRakam.olur(der)) PikselSayi(der, (min(78f, en.value / PikselRakam.en(der) * 7)).dp, Modifier.padding(vertical = 12.dp))
        else BasicText(der, style = TextStyle(fontFamily = g.baslik, fontWeight = FontWeight.Light, color = g.yazi, lineHeight = 1.05f.em(), lineHeightStyle = SatirAyari).golgeli(g), maxLines = 1, softWrap = false, autoSize = TextAutoSize.StepBased(40.sp, 92.sp, 2.sp))
        if (simdi != null && t != null) {
            val gunduz = g.isik.faz != Faz.GECE
            Text(HavaKodu.ad(simdi.kod, gunduz), style = tip.titleLarge.golgeli(g)); Spacer(Modifier.height(3.dp))
            simdi.hissedilen?.let { Text("Hissedilen ${Birim.derece(it, a.sicaklik)}", style = tip.bodyLarge.golgeli(g)) }
            val bugun = t.gunler.firstOrNull { it.gun == Zaman.gunNo(an, Zaman.dilim(t.dilim)) }
            if (bugun != null) FlowRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                for (x in listOf("Yüksek ${Birim.derece(max(bugun.enYuksek, simdi.sicaklik), a.sicaklik)}", "Düşük ${Birim.derece(min(bugun.enDusuk, simdi.sicaklik), a.sicaklik)}")) Text(x, style = tip.bodyLarge.golgeli(g), fontWeight = FontWeight.SemiBold)
            }
        }
    }
}
/** En uzun kelime bölünmeden sığsın: yer adı ortasından kırılmaz, çok uzunsa küçülür. */
@Composable
private fun adBoyu(ad: String, stil: TextStyle, en: Dp): androidx.compose.ui.unit.TextUnit {
    val olcer = androidx.compose.ui.text.rememberTextMeasurer(); val y = LocalDensity.current
    return remember(ad, stil.fontFamily, en, y) {
        val ust = 28f * min(1.35f, y.fontScale) / y.fontScale; val alt = 16f / y.fontScale.coerceAtLeast(1f)
        // Android'in yazı büyütmesi doğrusal değil: orantı kurmak yerine sığana dek küçültülür.
        val kelime = ad.split(" ").maxBy { it.length }; val sinir = with(y) { en.toPx() } * .98f; var b = ust
        while (b > alt && olcer.measure(kelime, stil.copy(fontSize = b.sp), softWrap = false, maxLines = 1).size.width > sinir) b -= .5f
        b.coerceAtLeast(alt).sp
    }
}
private fun Float.em() = androidx.compose.ui.unit.TextUnit(this, androidx.compose.ui.unit.TextUnitType.Em)

@Composable
private fun TahminKartlari(s: Sehir, t: Tahmin, simdi: Saat?, a: Ayarlar, an: Long, w: Dp, buyume: Float, gunAc: (Long) -> Unit) {
    val z = remember(t.dilim) { Zaman.dilim(t.dilim) }; val bugun = Zaman.gunNo(an, z)
    val yirmiDort = remember(t, an) { t.saatler.filter { it.an > an - it.sure * 3_600_000L && it.an < an + 24 * 3_600_000L }.take(24) }
    val gunler = remember(t, bugun) { t.gunler.filter { it.gun >= bugun }.take(7) }
    if (simdi != null) OzetKarti(t, a, an)
    if (yirmiDort.isNotEmpty()) Kart("24 saat", ic = 0.dp, modifier = Modifier.fillMaxWidth().padding(0.dp)) { SaatSeridi(yirmiDort, z, a, an) }
    if (yirmiDort.size > 1) Kart("Sıcaklık ve yağış", modifier = Modifier.fillMaxWidth()) { SicaklikYagisGrafigi(yirmiDort, z, a) }
    if (gunler.isNotEmpty()) Kart("${gunler.size} gün", modifier = Modifier.fillMaxWidth()) { GunListesi(gunler, bugun, a, gunAc) }
    if (simdi != null) UygunGunKarti(t, a, an, bugun)
    simdi?.let { AyrintiKartlari(t, it, gunler.firstOrNull { g -> g.gun == bugun }, yirmiDort, z, a, an, tek = w < 340.dp || buyume > 1.3f) }
}

@Composable
private fun SaatSeridi(l: List<Saat>, z: ZoneId, a: Ayarlar, an: Long) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography
    LazyRow(contentPadding = PaddingValues(horizontal = 10.dp), modifier = Modifier.padding(bottom = 14.dp)) {
        itemsIndexed(l) { n, s ->
            Column(Modifier.widthIn(min = 60.dp).padding(horizontal = 4.dp).semantics(mergeDescendants = true) {}, horizontalAlignment = Alignment.CenterHorizontally) {
                Text(if (n == 0 && s.an <= an) "Şimdi" else Zaman.saat(s.an, z), style = tip.bodyMedium, color = g.yaziSoluk, maxLines = 1)
                HavaSimgesi(s.kod, s.gunduz, 38.dp, Modifier.padding(vertical = 4.dp), aciklama = true)
                Text(Birim.derece(s.sicaklik, a.sicaklik), style = tip.titleMedium)
                val y = s.yagisIhtimali; val m = s.yagis ?: 0.0
                Text(if (y != null) (if (y >= 5) "%$y" else " ") else if (m >= .1) Birim.yagis(m) else " ", style = tip.labelSmall, color = g.soguk, maxLines = 1)
            }
        }
    }
}

@Composable
private fun GunListesi(l: List<Gun>, bugun: Long, a: Ayarlar, ac: (Long) -> Unit) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography; val lo = l.minOf { it.enDusuk }; val hi = l.maxOf { it.enYuksek }; val fark = max(1.0, hi - lo); val buyuk = LocalDensity.current.fontScale > 1.3f
    l.forEachIndexed { n, x ->
        if (n > 0) HorizontalDivider(color = g.cizgi)
        Row(Modifier.fillMaxWidth().clickable(onClickLabel = "Saatlik ayrıntıyı aç") { ac(x.gun) }.padding(vertical = 6.dp).heightIn(min = 48.dp).semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1.15f)) {
                Text(if (buyuk && x.gun - bugun > 1) Zaman.gunAdi(x.gun, kisa = true) else Zaman.gunBasligi(x.gun, bugun), style = tip.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                val y = x.yagisIhtimali; val m = x.yagis ?: 0.0
                Text(if (y != null && y >= 5) (if (buyuk) "%$y" else "%$y  ${Birim.yagis(m)}") else if (y == null && m >= .1) Birim.yagis(m) else if (buyuk) "Yok" else "Yağış yok", style = tip.bodySmall, color = if ((y ?: 0) >= 5 || m >= .1) g.soguk else g.yaziSoluk, maxLines = 2)
            }
            HavaSimgesi(x.kod, true, 36.dp, Modifier.padding(horizontal = 6.dp), aciklama = true)
            Text(Birim.derece(x.enDusuk, a.sicaklik), style = tip.bodyLarge, color = g.yaziSoluk, modifier = Modifier.widthIn(min = 40.dp), textAlign = androidx.compose.ui.text.style.TextAlign.End, maxLines = 1)
            if (buyuk) Text("/", style = tip.bodyLarge, color = g.yaziSoluk, modifier = Modifier.padding(horizontal = 4.dp)) else BoxWithConstraints(Modifier.weight(1f).padding(horizontal = 10.dp).height(6.dp).clip(if (g.stil == Stil.PIKSEL) androidx.compose.ui.graphics.RectangleShape else CircleShape).background(g.yazi.copy(alpha = .1f))) {
                val b = maxWidth * ((x.enDusuk - lo) / fark).toFloat(); val u = maxWidth * ((x.enYuksek - x.enDusuk) / fark).toFloat()
                Box(Modifier.padding(start = b).width(u.coerceAtLeast(6.dp)).fillMaxHeight().clip(if (g.stil == Stil.PIKSEL) androidx.compose.ui.graphics.RectangleShape else CircleShape).background(Brush.horizontalGradient(listOf(g.soguk, g.sicak), startX = 0f)))
            }
            Text(Birim.derece(x.enYuksek, a.sicaklik), style = tip.titleSmall.copy(fontSize = 16.sp), modifier = Modifier.widthIn(min = 38.dp), maxLines = 1)
            Icon(Simge.Ileri, null, Modifier.size(16.dp), tint = g.yaziSoluk)
        }
    }
}
