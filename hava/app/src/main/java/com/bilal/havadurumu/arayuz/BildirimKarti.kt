package com.bilal.havadurumu.arayuz

import android.Manifest
import android.content.Intent
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.bilal.havadurumu.arka.Bildirimler
import com.bilal.havadurumu.veri.Ayarlar

/** İzni isteyen, asıl kartı saran bölüm. */
@Composable
fun BildirimBolumu(a: Ayarlar, degis: ((Ayarlar) -> Ayarlar) -> Unit) {
    val c = LocalContext.current; var izin by remember { mutableStateOf(Bildirimler.izinVar(c)) }; LifecycleResumeEffect(Unit) { izin = Bildirimler.izinVar(c); onPauseOrDispose {} }
    val iste = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { izin = Bildirimler.izinVar(c) }
    BildirimKarti(a, izin, { f -> val once = a.bildirimVar; degis(f); if (!once && !izin && f(a).bildirimVar && Build.VERSION.SDK_INT >= 33) iste.launch(Manifest.permission.POST_NOTIFICATIONS) }) {
        runCatching { c.startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, c.packageName)) }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BildirimKarti(a: Ayarlar, izin: Boolean, degis: ((Ayarlar) -> Ayarlar) -> Unit, izinAyari: () -> Unit) {
    val g = LocalGorunum.current; val tip = MaterialTheme.typography; var saatAcik by remember { mutableStateOf(false) }
    Kart("Bildirimler", modifier = Modifier.fillMaxWidth()) {
        Text(Bildirimler.sehir(a)?.let { "Listendeki ilk şehir için: ${it.ad}" } ?: "Önce bir şehir ekle.", style = tip.bodyMedium, color = g.yaziSoluk, modifier = Modifier.padding(bottom = 4.dp))
        Anahtar("Günlük özet", "Her gün seçtiğin saatte", a.ozet) { v -> degis { it.copy(ozet = v) } }
        if (a.ozet) Row(Modifier.fillMaxWidth().clickable(onClickLabel = "Saati değiştir") { saatAcik = true }.heightIn(min = 48.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Özet saati", style = tip.bodyLarge, modifier = Modifier.weight(1f)); Text("%02d:%02d".format(a.ozetSaati / 60, a.ozetSaati % 60), style = tip.titleSmall, color = g.vurgu)
        }
        Anahtar("Yakında yağmur", "İki saat içinde yağış ihtimali yüksekse", a.yagmur) { v -> degis { it.copy(yagmur = v) } }
        Anahtar("Don, kuvvetli rüzgâr, fırtına", "Önümüzdeki 24 saatin tahmininde varsa", a.sertHava) { v -> degis { it.copy(sertHava = v) } }
        if (a.bildirimVar && !izin) {
            Text("Telefonun bu uygulamanın bildirimlerine izin vermiyor, o yüzden hiçbiri gelmez.", style = tip.bodyMedium, color = g.uyari, modifier = Modifier.padding(top = 6.dp))
            TextButton(izinAyari, contentPadding = PaddingValues(0.dp)) { Text("Bildirim iznini aç") }
        }
        Text("Bunlar resmî uyarı değildir, yalnız tahminden üretilir. Telefon pil tasarrufundayken gecikebilir.", style = tip.bodyMedium, color = g.yaziSoluk, modifier = Modifier.padding(top = 6.dp))
    }
    if (saatAcik) {
        val d = rememberTimePickerState(a.ozetSaati / 60, a.ozetSaati % 60, true)
        AlertDialog({ saatAcik = false }, { TextButton({ degis { it.copy(ozetSaati = d.hour * 60 + d.minute) }; saatAcik = false }) { Text("Tamam") } }, dismissButton = { TextButton({ saatAcik = false }) { Text("Vazgeç") } },
            title = { Text("Özet saati", style = tip.titleLarge) }, text = { Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) { TimeInput(d) } })
    }
}
