package com.bilal.havadurumu.arayuz

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.bilal.havadurumu.alan.Sehir
import com.bilal.havadurumu.alan.Tahmin
import com.bilal.havadurumu.arka.Bildirimler
import com.bilal.havadurumu.arka.Planlayici
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.widget.Widgetlar
import com.bilal.havadurumu.veri.*
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

sealed interface AramaDurumu {
    data object Bos : AramaDurumu
    data object Araniyor : AramaDurumu
    data class Sonuc(val liste: List<Sehir>) : AramaDurumu
    data class Bulunamadi(val yazi: String) : AramaDurumu
    data class Hatali(val hata: Hata) : AramaDurumu
}

data class EkranVerisi(val ayarlar: Ayarlar, val tahminler: Map<String, Tahmin>)

@OptIn(FlowPreview::class)
class AnaModel(app: Application) : AndroidViewModel(app) {
    private val u = app.uygulama

    /** null: depo henüz okunmadı. */
    val veri: StateFlow<EkranVerisi?> = combine(u.ayarlar.data, u.hava.akis) { a, o -> EkranVerisi(a, o.tahminler) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val yenilenen = MutableStateFlow<Set<String>>(emptySet())
    val hatalar = MutableStateFlow<Map<String, Hata>>(emptyMap())
    val konumAraniyor = MutableStateFlow(false)
    /** Konum denemesinin son sorunu; ekranda açıklanır. */
    val konumSorunu = MutableStateFlow<KonumSonucu?>(null)

    /** Widget dokunuşu: ana ekrana dönülsün diye artar. */
    var anaya by mutableStateOf(0)
    var aramaYazisi by mutableStateOf(""); private set
    private val sorgu = MutableStateFlow("" to 0)
    val arama: StateFlow<AramaDurumu> = sorgu.debounce { if (it.first.trim().length < 2) 0L else 350L }.transformLatest<Pair<String, Int>, AramaDurumu> { (ham, _) ->
        val q = ham.trim()
        if (q.length < 2) return@transformLatest emit(AramaDurumu.Bos)
        emit(AramaDurumu.Araniyor)
        emit(try { u.arama.ara(q).let { if (it.isEmpty()) AramaDurumu.Bulunamadi(q) else AramaDurumu.Sonuc(it) } }
        catch (e: CancellationException) { throw e } catch (e: Exception) { AramaDurumu.Hatali(if (e is SunucuHatasi) Hata.SUNUCU else Hata.INTERNET_YOK) })
    }.stateIn(viewModelScope, SharingStarted.Eagerly, AramaDurumu.Bos)

    init {
        // Ayar ya da tahmin değişince ekrandaki widget'lar da değişsin.
        viewModelScope.launch { veri.filterNotNull().distinctUntilChanged().debounce(700).collect { Widgetlar.tazele(app) } }
        viewModelScope.launch { u.ayarlar.data.map { Triple(it.siklik, it.yagmur || it.sertHava, it.widgetlar.keys) }.distinctUntilChanged().collect { Planlayici.kur(app) } }
        viewModelScope.launch { u.ayarlar.data.map { it.ozet to it.ozetSaati }.distinctUntilChanged().collect { Bildirimler.ozetKur(app) } }
    }

    fun ara(s: String) { aramaYazisi = s; sorgu.value = s to sorgu.value.second }
    fun yenidenAra() { sorgu.value = sorgu.value.first to sorgu.value.second + 1 }

    private fun degistir(f: (Ayarlar) -> Ayarlar) = viewModelScope.launch { u.ayarlar.updateData { f(it) } }
    fun ayar(f: (Ayarlar) -> Ayarlar) { degistir(f) }

    fun yenile(id: String, elle: Boolean) = viewModelScope.launch {
        val s = veri.filterNotNull().first().ayarlar.sehirler.firstOrNull { it.id == id } ?: return@launch
        if (id in yenilenen.value) return@launch
        yenilenen.update { it + id }
        try {
            if (elle && s.konumdan) konumuGuncelle()
            val guncel = u.ayarlar.data.first().sehirler.firstOrNull { it.id == id } ?: s
            u.hava.yenile(guncel, if (elle) 60_000L else 10 * 60_000L); hatalar.update { it - id }
        } catch (e: HavaHatasi) { hatalar.update { it + (id to e.tur) } }
        finally { if (elle) delay(350); yenilenen.update { it - id } }
    }

    /** İlk açılışta ve kullanıcı isteyince: bulunca listenin başına koyup seçer. */
    fun konumBul() = viewModelScope.launch {
        if (konumAraniyor.value) return@launch
        konumAraniyor.value = true; konumSorunu.value = null
        try { konumuGuncelle(sec = true)?.let { yenile(it.id, false) } } finally { konumAraniyor.value = false }
    }

    private suspend fun konumuGuncelle(sec: Boolean = false): Sehir? = when (val r = u.konum.bul()) {
        is KonumSonucu.Bulundu -> {
            konumSorunu.value = null
            u.ayarlar.updateData { a ->
                val i = a.sehirler.indexOfFirst { it.konumdan }
                // Adres servisi yanıt vermezse aynı yerin bilinen adı korunur.
                val eski = a.sehirler.getOrNull(i)
                val yeni = if (r.sehir.il.isEmpty() && eski != null && Math.abs(eski.enlem - r.sehir.enlem) < .05 && Math.abs(eski.boylam - r.sehir.boylam) < .05) r.sehir.copy(ad = eski.ad, il = eski.il, ulke = eski.ulke) else r.sehir
                a.copy(sehirler = if (i < 0) listOf(yeni) + a.sehirler else a.sehirler.toMutableList().also { it[i] = yeni }, seciliId = if (sec) KONUM_ID else a.seciliId)
            }
            r.sehir
        }
        else -> { konumSorunu.value = r; null }
    }

    /** Uygulama öne gelince: konum şehri tazelenir, görünen şehrin tahmini 10 dakikadan eskiyse yenilenir. */
    fun oneGeldi() = viewModelScope.launch {
        val a = veri.filterNotNull().first().ayarlar
        if (a.sehirler.any { it.konumdan } && u.konum.izinVar()) konumuGuncelle()
        (a.seciliId?.takeIf { s -> a.sehirler.any { it.id == s } } ?: a.sehirler.firstOrNull()?.id)?.let { yenile(it, false) }
    }

    fun sec(id: String) { degistir { if (it.seciliId == id) it else it.copy(seciliId = id) }; yenile(id, false) }
    fun ekle(s: Sehir) = viewModelScope.launch {
        u.ayarlar.updateData { a -> a.copy(sehirler = if (a.sehirler.any { it.id == s.id }) a.sehirler else a.sehirler + s, seciliId = s.id) }
        ara(""); yenile(s.id, false)
    }
    fun sil(id: String) = degistir { a -> a.copy(sehirler = a.sehirler.filter { it.id != id }, seciliId = if (a.seciliId == id) a.sehirler.firstOrNull { it.id != id }?.id else a.seciliId) }
    fun geriAl(s: Sehir, yer: Int) = degistir { a -> if (a.sehirler.any { it.id == s.id }) a else a.copy(sehirler = a.sehirler.toMutableList().also { it.add(yer.coerceIn(0, it.size), s) }) }
    fun tasi(id: String, yon: Int) = degistir { a ->
        val i = a.sehirler.indexOfFirst { it.id == id }; val j = i + yon
        if (i < 0 || j !in a.sehirler.indices) a else a.copy(sehirler = a.sehirler.toMutableList().also { it.add(j, it.removeAt(i)) })
    }
}
