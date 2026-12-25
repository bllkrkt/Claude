package com.bilal.havadurumu.veri

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import androidx.core.os.CancellationSignal
import com.bilal.havadurumu.alan.Sehir
import com.bilal.havadurumu.alan.TR
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.time.ZoneId
import kotlin.coroutines.resume
import kotlin.math.round

const val KONUM_ID = "konum"

sealed interface KonumSonucu {
    data class Bulundu(val sehir: Sehir) : KonumSonucu
    data object IzinYok : KonumSonucu
    data object Kapali : KonumSonucu
    data object Bulunamadi : KonumSonucu
}

/** Yalnız telefonun kendi konum servisi; IP adresinden tahmin yok. */
class KonumServisi(private val c: Context) {
    fun izinVar() = ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    suspend fun bul(): KonumSonucu {
        if (!izinVar()) return KonumSonucu.IzinYok
        val lm = c.getSystemService(LocationManager::class.java) ?: return KonumSonucu.Bulunamadi
        if (!LocationManagerCompat.isLocationEnabled(lm)) return KonumSonucu.Kapali
        val k = konum(lm) ?: return KonumSonucu.Bulunamadi
        // 3 ondalık (~100 m) hava için fazlasıyla yeterli
        val enlem = round(k.latitude * 1000) / 1000; val boylam = round(k.longitude * 1000) / 1000
        return KonumSonucu.Bulundu(sehirYap(adres(enlem, boylam), enlem, boylam))
    }

    @SuppressLint("MissingPermission")
    private suspend fun konum(lm: LocationManager): Location? {
        val acik = lm.getProviders(true)
        val sira = listOf("fused", LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER).filter { it in acik }
        val son = sira.mapNotNull { p -> runCatching { lm.getLastKnownLocation(p) }.getOrNull() }.maxByOrNull { it.time }
        if (son != null && System.currentTimeMillis() - son.time < 30 * 60_000L) return son
        for (p in sira) {
            val yeni = withTimeoutOrNull(12_000L) {
                suspendCancellableCoroutine<Location?> { s ->
                    val iptal = CancellationSignal(); s.invokeOnCancellation { iptal.cancel() }
                    runCatching { LocationManagerCompat.getCurrentLocation(lm, p, iptal, ContextCompat.getMainExecutor(c)) { if (s.isActive) s.resume(it) } }.onFailure { if (s.isActive) s.resume(null) }
                }
            }
            if (yeni != null) return yeni
        }
        return son
    }

    private suspend fun adres(enlem: Double, boylam: Double): Address? {
        if (!Geocoder.isPresent()) return null
        val g = Geocoder(c, TR)
        return withTimeoutOrNull(8_000L) {
            if (Build.VERSION.SDK_INT >= 33) suspendCancellableCoroutine { s ->
                g.getFromLocation(enlem, boylam, 1, object : Geocoder.GeocodeListener {
                    override fun onGeocode(a: MutableList<Address>) { if (s.isActive) s.resume(a.firstOrNull()) }
                    override fun onError(m: String?) { if (s.isActive) s.resume(null) }
                })
            } else withContext(Dispatchers.IO) { @Suppress("DEPRECATION") runCatching { g.getFromLocation(enlem, boylam, 1)?.firstOrNull() }.getOrNull() }
        }
    }

    companion object {
        fun sehirYap(a: Address?, enlem: Double, boylam: Double): Sehir {
            val il = a?.adminArea.orEmpty(); val ilce = a?.subAdminArea ?: a?.locality ?: a?.subLocality
            return Sehir(KONUM_ID, ilce ?: il.ifEmpty { "Bulunduğum yer" }, "", il, a?.countryName.orEmpty(), enlem, boylam, ZoneId.systemDefault().id, konumdan = true)
        }
    }
}
