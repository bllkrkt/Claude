package com.bilal.havadurumu.arka

import android.content.Context
import androidx.work.*
import com.bilal.havadurumu.uygulama
import com.bilal.havadurumu.veri.Ayarlar
import com.bilal.havadurumu.veri.HavaHatasi
import com.bilal.havadurumu.widget.Widgetlar
import com.bilal.havadurumu.widget.widgetIcin
import kotlinx.coroutines.flow.first
import java.util.concurrent.TimeUnit
import kotlin.random.Random

/** Arka plan güncellemesi yalnız ekranda widget ya da açık bildirim varken çalışır; yoksa iş tümüyle kaldırılır. */
object Planlayici {
    private const val PERIYODIK = "yenile"; private const val HEMEN = "yenile-hemen"

    suspend fun kur(c: Context) {
        val a = c.uygulama.ayarlar.data.first(); val w = WorkManager.getInstance(c)
        if (!gerekli(c, a)) { w.cancelUniqueWork(PERIYODIK); return }
        val dk = a.siklik.coerceAtLeast(15).toLong()
        // İlk çalışma rastgele kaydırılır: bütün telefonlar sunucuya aynı anda yüklenmesin.
        w.enqueueUniquePeriodicWork(PERIYODIK, ExistingPeriodicWorkPolicy.UPDATE, PeriodicWorkRequestBuilder<YenileIsi>(dk, TimeUnit.MINUTES)
            .setInitialDelay(Random.nextLong(60, dk * 60 / 2), TimeUnit.SECONDS).setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 5, TimeUnit.MINUTES).build())
    }

    fun hemen(c: Context) { WorkManager.getInstance(c).enqueueUniqueWork(HEMEN, ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<YenileIsi>().setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 1, TimeUnit.MINUTES).build()) }

    fun gerekli(c: Context, a: Ayarlar) = a.yagmur || a.sertHava || Widgetlar.hepsi(c).isNotEmpty()
}

class YenileIsi(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result {
        val c = applicationContext; val u = c.uygulama; val a = u.ayarlar.data.first()
        if (!Planlayici.gerekli(c, a)) { Planlayici.kur(c); return Result.success() }
        val sehirler = (Widgetlar.hepsi(c).mapNotNull { a.widgetIcin(it.first).first } + listOfNotNull(a.sehirler.firstOrNull().takeIf { a.yagmur || a.sertHava })).distinctBy { it.id }
        var hata = false
        for (s in sehirler) try { u.hava.yenile(s, (a.siklik - 5).coerceIn(10, 60) * 60_000L) } catch (_: HavaHatasi) { hata = true }
        // İnternet yoksa da çizilir: "şimdi" eldeki saatlik tahminden ilerler.
        Widgetlar.tazele(c)
        Bildirimler.denetle(c)
        return if (hata && runAttemptCount < 2) Result.retry() else Result.success()
    }
}
