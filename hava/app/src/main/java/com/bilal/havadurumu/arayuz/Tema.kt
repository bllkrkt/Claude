package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bilal.havadurumu.R
import com.bilal.havadurumu.sahne.*

val Govde = FontFamily(Font(R.font.figtree_ince, FontWeight.Light), Font(R.font.figtree, FontWeight.Normal), Font(R.font.figtree_kalin, FontWeight.SemiBold))
private val Fraunces = FontFamily(Font(R.font.fraunces_ince, FontWeight.Light), Font(R.font.fraunces_kalin, FontWeight.SemiBold))
private val Baloo = FontFamily(Font(R.font.baloo_orta, FontWeight.Light), Font(R.font.baloo_kalin, FontWeight.SemiBold))
private val Piksel = FontFamily(Font(R.font.piksel_orta, FontWeight.Light), Font(R.font.piksel_orta, FontWeight.SemiBold))

fun R3.renk(a: Float = 1f) = Color(int(a))

/** Köşeleri basamaklı piksel kutu. */
val PikselBicim: Shape = GenericShape { s, _ ->
    val q = 4f * (s.width / s.width.coerceAtLeast(1f)) * 2.6f
    moveTo(2 * q, 0f); lineTo(s.width - 2 * q, 0f); lineTo(s.width - 2 * q, q); lineTo(s.width - q, q); lineTo(s.width - q, 2 * q); lineTo(s.width, 2 * q)
    lineTo(s.width, s.height - 2 * q); lineTo(s.width - q, s.height - 2 * q); lineTo(s.width - q, s.height - q); lineTo(s.width - 2 * q, s.height - q); lineTo(s.width - 2 * q, s.height)
    lineTo(2 * q, s.height); lineTo(2 * q, s.height - q); lineTo(q, s.height - q); lineTo(q, s.height - 2 * q); lineTo(0f, s.height - 2 * q)
    lineTo(0f, 2 * q); lineTo(q, 2 * q); lineTo(q, q); lineTo(2 * q, q); close()
}

/** Havanın ve stilin ekrana yansıyan renkleri. */
@Immutable
class Gorunum(val isik: Isik) {
    val stil = isik.stil; val gece = isik.gece
    val zemin = isik.zemin.renk()
    val yazi = isik.murekkep.renk()
    val yaziSoluk = isik.murekkep.renk(if (gece) .78f else .76f)
    val kart = when (stil) {
        Stil.FENER -> if (gece) karis(isik.zemin, rgb(12, 20, 48), .55f).renk(.9f) else KAGIT.renk(.92f)
        Stil.VADI -> if (gece) rgb(30, 41, 80).renk() else rgb(255, 252, 245).renk()
        Stil.PIKSEL -> if (gece) rgb(20, 34, 62).renk(.96f) else rgb(255, 250, 236).renk(.96f)
        Stil.SADE -> if (gece) karis(isik.zemin, rgb(8, 14, 36), .45f).renk(.86f) else BEYAZ.renk(.78f)
    }
    val cizgi = isik.murekkep.renk(.13f)
    val kenar = when (stil) { Stil.PIKSEL -> isik.murekkep.renk(if (gece) .42f else .75f); Stil.FENER -> isik.murekkep.renk(.12f); else -> Color.Transparent }
    val vurgu = if (gece) Color(0xFFFFD67A) else Color(0xFF1F5FA8)
    val vurguUstu = if (gece) Color(0xFF1A2444) else Color.White
    val sicak = if (gece) Color(0xFFF08A55) else Color(0xFFCF4F28)
    val soguk = if (gece) Color(0xFF5C9BE6) else Color(0xFF2E74C2)
    val yagis = soguk
    val uyari = if (gece) Color(0xFFFFB59A) else Color(0xFFA83A18)
    val baslik: FontFamily = when (stil) { Stil.FENER -> Fraunces; Stil.VADI -> Baloo; Stil.PIKSEL -> Piksel; Stil.SADE -> Govde }
    val bicim: Shape = when (stil) { Stil.FENER -> RoundedCornerShape(20.dp); Stil.VADI -> RoundedCornerShape(8.dp); Stil.PIKSEL -> PikselBicim; Stil.SADE -> RoundedCornerShape(26.dp) }
    val golge: Dp = if (stil == Stil.VADI) 7.dp else 0.dp

    val renkSemasi = (if (gece) darkColorScheme() else lightColorScheme()).copy(
        primary = vurgu, onPrimary = vurguUstu, background = zemin, onBackground = yazi, surface = kart.copy(alpha = 1f), onSurface = yazi, onSurfaceVariant = yaziSoluk,
        surfaceContainer = kart.copy(alpha = 1f), surfaceContainerHigh = kart.copy(alpha = 1f), surfaceContainerHighest = isik.murekkep.renk(.1f), outline = isik.murekkep.renk(.55f), outlineVariant = cizgi,
        secondaryContainer = vurgu.copy(alpha = .2f), onSecondaryContainer = yazi, inverseSurface = if (gece) Color(0xFFF3EFE4) else Color(0xFF14283F), inverseOnSurface = if (gece) Color(0xFF14283F) else Color(0xFFF7F3E8), inversePrimary = if (gece) Color(0xFF1F5FA8) else Color(0xFFFFD67A),
    )
}

val LocalGorunum = staticCompositionLocalOf<Gorunum> { error("Görünüm yok") }

/** Yazı tipinin kendi üst boşluğu değil, istenen satır yüksekliği geçerli olsun. */
val SatirAyari = androidx.compose.ui.text.style.LineHeightStyle(androidx.compose.ui.text.style.LineHeightStyle.Alignment.Center, androidx.compose.ui.text.style.LineHeightStyle.Trim.None)

private fun t(b: Int, w: FontWeight = FontWeight.Normal, y: Double = 1.35, f: FontFamily = Govde) = TextStyle(fontFamily = f, fontSize = b.sp, fontWeight = w, lineHeight = (b * y).sp, lineHeightStyle = SatirAyari)

@Composable
fun HavaTemasi(g: Gorunum, icerik: @Composable () -> Unit) {
    val y = Typography(
        headlineLarge = t(30, FontWeight.SemiBold, 1.15, g.baslik), headlineSmall = t(22, FontWeight.SemiBold, 1.2, g.baslik), titleLarge = t(20, FontWeight.SemiBold, 1.25, g.baslik),
        titleMedium = t(17, FontWeight.SemiBold, 1.3, if (g.stil == Stil.PIKSEL) Govde else g.baslik), titleSmall = t(15, FontWeight.SemiBold), bodyLarge = t(16), bodyMedium = t(14), bodySmall = t(13), labelLarge = t(15, FontWeight.SemiBold), labelMedium = t(13, FontWeight.SemiBold), labelSmall = t(12, FontWeight.SemiBold),
    )
    CompositionLocalProvider(LocalGorunum provides g) {
        MaterialTheme(colorScheme = g.renkSemasi, typography = y) { CompositionLocalProvider(LocalContentColor provides g.yazi, content = icerik) }
    }
}

/** Her stilin kendi kâğıdı. */
@Composable
fun Modifier.kagit(): Modifier {
    val g = LocalGorunum.current
    val a = if (g.golge > 0.dp) shadow(g.golge, g.bicim, ambientColor = Color(0xFF34305C), spotColor = Color(0xFF34305C)) else this
    val b = a.clip(g.bicim).background(g.kart)
    return if (g.kenar == Color.Transparent) b else b.border(BorderStroke(if (g.stil == Stil.PIKSEL) 3.dp else 1.dp, g.kenar), g.bicim)
}
