package com.bilal.havadurumu.alan

import java.text.Normalizer

/** Arama için Türkçe harfleri sadeleştirir: "KADIKÖY", "Kadıköy" ve "kadikoy" aynı olur. */
object Turkce {
    fun sade(s: String): String {
        val b = StringBuilder(s.length)
        for (h in s) b.append(when (h) { 'İ', 'I', 'ı' -> 'i'; else -> h })
        return Normalizer.normalize(b.toString().lowercase(java.util.Locale.ROOT), Normalizer.Form.NFD)
            .replace(Regex("\\p{M}+"), "").replace(Regex("[^a-z0-9]+"), " ").trim()
    }

    val ILLER = ("Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl," +
        "Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane," +
        "Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli," +
        "Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak," +
        "Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak").split(",")

    /** "ist" → "İstanbul": yazılmakta olan il adını tamamlar. */
    fun ilTamamla(parca: String): String? = sade(parca).takeIf { it.length >= 2 }?.let { p -> ILLER.firstOrNull { sade(it).startsWith(p) } }
}
