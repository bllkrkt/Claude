package com.bilal.havadurumu.veri

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runInterruptible
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.GZIPInputStream

class Yanit(val kod: Int, val govde: String, val basliklar: Map<String, String> = emptyMap())

class SunucuHatasi(val kod: Int, mesaj: String) : IOException("HTTP $kod $mesaj")

/** Testte yerine sahtesi konabilsin diye arayüz. */
fun interface Ag {
    suspend fun al(adres: String, basliklar: Map<String, String>): Yanit
}

class GercekAg : Ag {
    override suspend fun al(adres: String, basliklar: Map<String, String>): Yanit = runInterruptible(Dispatchers.IO) {
        val b = URL(adres).openConnection() as HttpURLConnection
        try {
            b.connectTimeout = 12_000; b.readTimeout = 15_000
            b.setRequestProperty("User-Agent", KIMLIK)
            b.setRequestProperty("Accept-Encoding", "gzip")
            basliklar.forEach { (k, v) -> b.setRequestProperty(k, v) }
            val kod = b.responseCode
            val akis = if (kod >= 400) b.errorStream else b.inputStream
            val govde = akis?.let { if (b.contentEncoding.equals("gzip", true)) GZIPInputStream(it) else it }?.bufferedReader()?.use { it.readText() }.orEmpty()
            Yanit(kod, govde, b.headerFields.filterKeys { it != null }.map { (k, v) -> k.lowercase() to v.last() }.toMap())
        } finally { b.disconnect() }
    }

    companion object {
        /** MET Norway her istekte uygulamayı tanıtan bir ad ister. */
        val KIMLIK = "HavaDurumu/${com.bilal.havadurumu.BuildConfig.VERSION_NAME} (Android; reklamsiz kisisel hava durumu uygulamasi)"
    }
}
