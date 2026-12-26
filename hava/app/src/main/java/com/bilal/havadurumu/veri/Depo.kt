package com.bilal.havadurumu.veri

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.core.DataStoreFactory
import androidx.datastore.core.Serializer
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.Stil
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import java.io.File
import java.io.InputStream
import java.io.OutputStream

@Serializable
data class WidgetAyari(val sehirId: String, val stil: Stil, /** Saat ve tarih de yazılsın. */ val saat: Boolean = true, /** Yağış, bulut ve fener ışığı hareket etsin. */ val canli: Boolean = true)

@Serializable
data class Ayarlar(
    val sicaklik: SicaklikBirimi = SicaklikBirimi.C,
    val hiz: HizBirimi = HizBirimi.KMS,
    val stil: Stil = Stil.FENER,
    /** Arka planda güncelleme aralığı, dakika. */
    val siklik: Int = 30,
    val ozet: Boolean = false,
    val ozetSaati: Int = 8 * 60,
    val yagmur: Boolean = false,
    val sertHava: Boolean = false,
    val sehirler: List<Sehir> = emptyList(),
    val seciliId: String? = null,
    val konumSoruldu: Boolean = false,
    val widgetlar: Map<Int, WidgetAyari> = emptyMap(),
    /** Aynı bildirimin yinelenmemesi için: anahtar → gönderildiği an. */
    val gonderilen: Map<String, Long> = emptyMap(),
) {
    val bildirimVar get() = ozet || yagmur || sertHava
}

@Serializable
data class Onbellek(
    val tahminler: Map<String, Tahmin> = emptyMap(),
    /** Open-Meteo sınırı dolduysa bu ana kadar denenmez. */
    val omBekle: Long = 0,
)

class JsonSerializer<T>(private val s: KSerializer<T>, override val defaultValue: T) : Serializer<T> {
    override suspend fun readFrom(input: InputStream): T = try {
        JSON.decodeFromString(s, input.readBytes().decodeToString())
    } catch (e: IllegalArgumentException) { throw androidx.datastore.core.CorruptionException("okunamadı", e) }
    override suspend fun writeTo(t: T, output: OutputStream) = output.write(JSON.encodeToString(s, t).encodeToByteArray())
}

object Depolar {
    private fun <T> kur(c: Context, ad: String, s: KSerializer<T>, ilk: T): DataStore<T> =
        DataStoreFactory.create(JsonSerializer(s, ilk), ReplaceFileCorruptionHandler { ilk }) { File(c.filesDir, "depo/$ad.json") }
    fun ayarlar(c: Context) = kur(c, "ayarlar", Ayarlar.serializer(), Ayarlar())
    fun onbellek(c: Context) = kur(c, "tahminler", Onbellek.serializer(), Onbellek())
}
