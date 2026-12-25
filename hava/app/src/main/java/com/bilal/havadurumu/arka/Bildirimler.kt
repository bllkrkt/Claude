package com.bilal.havadurumu.arka

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.bilal.havadurumu.R
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.veri.Ayarlar
import com.bilal.havadurumu.widget.sehirNiyeti
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import java.time.ZoneId

object Bildirimler {
    private const val OZET = "com.bilal.havadurumu.OZET"
    private val KANAL = mapOf("ozet" to "Günlük özet", "yagmur" to "Yakında yağmur", "sert" to "Don, rüzgâr ve fırtına")

    fun izinVar(c: Context) = (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) && NotificationManagerCompat.from(c).areNotificationsEnabled()

    /** Bildirimler listedeki ilk şehir içindir. */
    fun sehir(a: Ayarlar) = a.sehirler.firstOrNull()

    private fun gonder(c: Context, s: Sehir, u: Uyari): Boolean {
        if (!izinVar(c)) return false
        val kanal = if (u.anahtar in KANAL) u.anahtar else "sert"
        c.getSystemService(NotificationManager::class.java).createNotificationChannel(NotificationChannel(kanal, KANAL.getValue(kanal), NotificationManager.IMPORTANCE_DEFAULT))
        val ac = PendingIntent.getActivity(c, 0, sehirNiyeti(c, s.id), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val b = NotificationCompat.Builder(c, kanal).setSmallIcon(R.drawable.bildirim).setColor(0xFF1F5FA8.toInt()).setContentTitle(u.baslik).setContentText(u.metin)
            .setStyle(NotificationCompat.BigTextStyle().bigText(u.metin)).setContentIntent(ac).setAutoCancel(true).build()
        return try { NotificationManagerCompat.from(c).notify(u.anahtar, 1, b); true } catch (_: SecurityException) { false }
    }

    /** Arka plan güncellemesinden sonra: yağmur ve sert hava. */
    suspend fun denetle(c: Context, an: Long = System.currentTimeMillis()) {
        val a = c.uygulama.ayarlar.data.first(); val s = sehir(a) ?: return; val t = c.uygulama.hava.akis.first().tahminler[s.id] ?: return
        if (an - t.alindi > 6 * 3_600_000L) return
        val l = listOfNotNull(if (a.yagmur) UyariKurallari.yagmur(s.ad, t, an) else null) + if (a.sertHava) UyariKurallari.sert(s.ad, t, an, a.sicaklik, a.hiz) else emptyList()
        val giden = UyariKurallari.yeni(l, a.gonderilen, an).filter { gonder(c, s, it) }
        if (giden.isNotEmpty()) c.uygulama.ayarlar.updateData { x -> x.copy(gonderilen = x.gonderilen + giden.associate { it.anahtar to an }) }
    }

    suspend fun ozetGonder(c: Context, an: Long = System.currentTimeMillis()) {
        val a = c.uygulama.ayarlar.data.first(); val s = sehir(a) ?: return; if (!a.ozet) return
        // Alarm bize yalnız birkaç saniye verir; yetişmezse eldeki tahmin kullanılır.
        withTimeoutOrNull(7_000) { try { c.uygulama.hava.yenile(s, 30 * 60_000L) } catch (e: CancellationException) { throw e } catch (_: Exception) {} }
        val t = c.uygulama.hava.akis.first().tahminler[s.id] ?: return
        if (an - t.alindi < 24 * 3_600_000L) UyariKurallari.ozet(s.ad, t, an, a.sicaklik, a.hiz)?.let { gonder(c, s, it) }
    }

    fun ozetNiyeti(c: Context): PendingIntent = PendingIntent.getBroadcast(c, 0, Intent(c, BildirimAlici::class.java).setAction(OZET), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    /** Kesin alarm izni istenmez: özet birkaç dakika oynayabilir. */
    suspend fun ozetKur(c: Context) {
        val a = c.uygulama.ayarlar.data.first(); val m = c.getSystemService(AlarmManager::class.java); val n = ozetNiyeti(c)
        if (!a.ozet) m.cancel(n) else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, UyariKurallari.sonrakiOzet(a.ozetSaati, System.currentTimeMillis(), ZoneId.systemDefault()), n)
    }

    fun ozetMi(i: Intent) = i.action == OZET
}

/** Özet alarmı; ayrıca telefon yeniden açılınca, saat değişince ve uygulama güncellenince alarmı yeniden kurar. */
class BildirimAlici : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val s = goAsync()
        CoroutineScope(Dispatchers.Default).launch {
            try { Bildirimler.ozetKur(c); if (Bildirimler.ozetMi(i)) Bildirimler.ozetGonder(c) else Planlayici.kur(c) } finally { runCatching { s?.finish() } }
        }
    }
}
