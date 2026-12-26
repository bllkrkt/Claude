package com.bilal.havadurumu.veri

import androidx.datastore.core.DataStore
import com.bilal.havadurumu.alan.*
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.util.concurrent.ConcurrentHashMap

enum class Hata { INTERNET_YOK, SUNUCU }
class HavaHatasi(val tur: Hata, neden: Throwable?) : Exception(neden)

/** Önce Open-Meteo, olmazsa MET Norway. Son iyi tahmin her zaman saklanır. */
class HavaDeposu(private val onbellek: DataStore<Onbellek>, ag: Ag, private val saat: () -> Long = System::currentTimeMillis) {
    private val om = OpenMeteo(ag); private val met = MetNorway(ag); private val hk = HavaKalitesiServisi(ag); private val ds = DenizServisi(ag)
    private val kilitler = ConcurrentHashMap<String, Mutex>()

    val akis = onbellek.data

    /** [enEski] ms'den yeni tahmin varsa ağa çıkmaz. */
    suspend fun yenile(s: Sehir, enEski: Long = 60_000L): Tahmin = kilitler.getOrPut(s.id) { Mutex() }.withLock {
        val an = saat(); val b = onbellek.data.first(); val eski = b.tahminler[s.id]
        if (eski != null && an - eski.alindi in 0 until enEski) return@withLock eski
        coroutineScope {
            // Hava kalitesi olmazsa olmaz değil: gelmezse eskisi (3 saatten yeniyse) kalır.
            val kalite = async { dene { hk.al(s) } ?: eski?.havaKalitesi?.takeIf { an - it.an < 3 * 3_600_000L } }
            // Dalga yavaş değişir, altı saatte bir yeter.
            val deniz = async { eski?.deniz?.takeIf { an - it.an in 0 until 6 * 3_600_000L } ?: dene { ds.al(s, an) } ?: eski?.deniz?.takeIf { an - it.an < 24 * 3_600_000L } }
            var bekle = b.omBekle
            val t = try {
                if (an < bekle) throw SunucuHatasi(429, "bekleniyor")
                om.al(s, an)
            } catch (e: CancellationException) { throw e } catch (e: Exception) {
                if (e is SunucuHatasi && e.kod == 429 && an >= bekle) bekle = an + 3_600_000L
                try { met.al(s, an, eski) } catch (e2: CancellationException) { throw e2 } catch (e2: Exception) {
                    kalite.cancel(); deniz.cancel()
                    if (bekle != b.omBekle) onbellek.updateData { it.copy(omBekle = bekle) }
                    throw HavaHatasi(if (e2 is SunucuHatasi || e is SunucuHatasi && e.kod != 429) Hata.SUNUCU else Hata.INTERNET_YOK, e2)
                }
            }
            val son = t.copy(havaKalitesi = kalite.await(), deniz = deniz.await())
            onbellek.updateData { it.copy(tahminler = it.tahminler + (s.id to son), omBekle = bekle) }
            son
        }
    }

    private suspend fun <T> dene(f: suspend () -> T?): T? = try { f() } catch (e: CancellationException) { throw e } catch (_: Exception) { null }

    suspend fun sil(id: String) { onbellek.updateData { it.copy(tahminler = it.tahminler - id) } }
}
