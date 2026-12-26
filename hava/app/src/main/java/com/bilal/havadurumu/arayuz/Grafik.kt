package com.bilal.havadurumu.arayuz

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.PointerInputScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bilal.havadurumu.alan.*
import com.bilal.havadurumu.sahne.Stil
import com.bilal.havadurumu.veri.Ayarlar
import java.time.ZoneId
import kotlin.math.max
import kotlin.math.roundToInt

/** Aynı saat eksenini paylaşan iki ayrı grafik: üstte sıcaklık çizgisi, altta yağış çubukları. Dokununca ya da parmak gezdirince o saatin değeri okunur. */
@Composable
fun SicaklikYagisGrafigi(saatler: List<Saat>, z: ZoneId, a: Ayarlar) {
    if (saatler.size < 2) return
    val g = LocalGorunum.current; val olcer = rememberTextMeasurer(); val yazi = LocalDensity.current.fontScale.coerceAtMost(1.5f)
    var secili by remember(saatler) { mutableStateOf<Int?>(null) }
    val enSicak = saatler.indices.maxBy { saatler[it].sicaklik }; val enSoguk = saatler.indices.minBy { saatler[it].sicaklik }
    val yagisUst = max(1.0, saatler.maxOf { it.yagis ?: 0.0 }); val toplam = saatler.sumOf { it.yagis ?: 0.0 }
    val i = secili
    Column(Modifier.semantics(mergeDescendants = true) {
        contentDescription = "Sıcaklık ve yağış grafiği. En yüksek ${Birim.derece(saatler[enSicak].sicaklik, a.sicaklik)} saat ${Zaman.saat(saatler[enSicak].an, z)}, en düşük ${Birim.derece(saatler[enSoguk].sicaklik, a.sicaklik)} saat ${Zaman.saat(saatler[enSoguk].an, z)}, toplam yağış ${Birim.yagis(toplam)}."
    }) {
        Text(
            if (i == null) "Parmağını sağa sola kaydır, saatleri gör" else "${Zaman.saat(saatler[i].an, z)}  ·  ${Birim.derece(saatler[i].sicaklik, a.sicaklik)}  ·  ${Birim.yagis(saatler[i].yagis ?: 0.0)}" + (saatler[i].yagisIhtimali?.let { "  ·  %$it" } ?: ""),
            style = MaterialTheme.typography.bodyMedium, fontWeight = if (i == null) FontWeight.Normal else FontWeight.SemiBold, color = if (i == null) g.yaziSoluk else g.yazi,
        )
        Spacer(Modifier.height(8.dp))
        val etiket = TextStyle(fontFamily = Govde, fontSize = 12.sp, color = g.yaziSoluk); val deger = etiket.copy(color = g.yazi, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
        Canvas(Modifier.fillMaxWidth().height((190 + 40 * (yazi - 1)).dp)
            .pointerInput(saatler) { detectTapGestures { o -> val n = saatNo(o.x, saatler.size); secili = if (secili == n) null else n } }
            // Yalnız yatay sürükleme alınır: yukarı aşağı kaydırma sayfada kalır, şehir sayfası da yerinden oynamaz.
            .pointerInput(saatler) { detectHorizontalDragGestures(onDragStart = { secili = saatNo(it.x, saatler.size) }) { d, _ -> d.consume(); secili = saatNo(d.position.x, saatler.size) } }) {
            val sol = 14.dp.toPx(); val en = size.width - 2 * sol; val satir = 17.sp.toPx(); val altYazi = size.height - satir
            val cubukUst = altYazi - 46.dp.toPx(); val cizUst = satir + 6.dp.toPx(); val cizAlt = cubukUst - satir - 14.dp.toPx()
            fun x(k: Int) = sol + en * k / (saatler.size - 1)
            val lo = saatler[enSoguk].sicaklik; val hi = saatler[enSicak].sicaklik; val fark = max(4.0, hi - lo); val orta = (hi + lo) / 2
            fun y(c: Double) = (cizAlt - (c - (orta - fark / 2)) / fark * (cizAlt - cizUst)).toFloat()
            // eksenler
            for (yy in listOf(cizAlt + 4.dp.toPx(), altYazi - 2.dp.toPx())) drawLine(g.cizgi, Offset(0f, yy), Offset(size.width, yy), 1.dp.toPx())
            val etiketEni = olcer.measure("00:00", etiket).size.width * 1.35f; val adim = listOf(1, 2, 3, 4, 6, 8, 12).firstOrNull { en / (saatler.size - 1) * it >= etiketEni } ?: 12
            var k = 0; while (k < saatler.size) {
                val m = olcer.measure(Zaman.saat(saatler[k].an, z), etiket); drawText(m, topLeft = Offset((x(k) - m.size.width / 2).coerceIn(0f, size.width - m.size.width), altYazi)); k += adim
            }
            // sıcaklık
            val cizgi = Path(); val piksel = g.stil == Stil.PIKSEL
            saatler.forEachIndexed { n, s -> val px = x(n); val py = y(s.sicaklik)
                if (n == 0) cizgi.moveTo(px, py) else if (piksel) { cizgi.lineTo(px, y(saatler[n - 1].sicaklik)); cizgi.lineTo(px, py) } else { val ox = x(n - 1); val oy = y(saatler[n - 1].sicaklik); cizgi.cubicTo((ox + px) / 2, oy, (ox + px) / 2, py, px, py) } }
            val alan = Path().apply { addPath(cizgi); lineTo(x(saatler.lastIndex), cizAlt + 4.dp.toPx()); lineTo(x(0), cizAlt + 4.dp.toPx()); close() }
            drawPath(alan, Brush.verticalGradient(listOf(g.sicak.copy(alpha = .26f), g.sicak.copy(alpha = .02f)), cizUst, cizAlt))
            drawPath(cizgi, g.sicak, style = Stroke((if (piksel) 3f else 2.5f).dp.toPx(), join = if (piksel) StrokeJoin.Miter else StrokeJoin.Round, cap = StrokeCap.Round))
            // yağış
            val gen = (en / saatler.size - 2.dp.toPx()).coerceIn(2.dp.toPx(), 20.dp.toPx()); val r = CornerRadius(if (piksel) 0f else 4.dp.toPx()); val taban = altYazi - 2.dp.toPx()
            saatler.forEachIndexed { n, s -> val v = s.yagis ?: 0.0; if (v > 0) {
                val yuk = max(2.dp.toPx(), (v / yagisUst * (taban - cubukUst - satir * .1f)).toFloat())
                drawPath(Path().apply { addRoundRect(RoundRect(Rect(x(n) - gen / 2, taban - yuk, x(n) + gen / 2, taban), topLeft = r, topRight = r)) }, g.yagis, alpha = if (i == null || i == n) 1f else .5f)
            } }
            val yy = olcer.measure(if (toplam > 0) "Yağış: toplam ${Birim.yagis(toplam)}" else "Yağış beklenmiyor", etiket); drawText(yy, topLeft = Offset(0f, cizAlt + 7.dp.toPx()))
            // en yüksek ve en düşük doğrudan etiketli
            fun isaretle(n: Int) {
                val p = Offset(x(n), y(saatler[n].sicaklik)); drawCircle(g.kart.copy(alpha = 1f), 6.dp.toPx(), p); drawCircle(g.sicak, 4.dp.toPx(), p)
                val m = olcer.measure(Birim.derece(saatler[n].sicaklik, a.sicaklik), deger)
                drawText(m, topLeft = Offset((p.x - m.size.width / 2).coerceIn(0f, size.width - m.size.width), p.y - m.size.height - 5.dp.toPx()))
            }
            if (i == null) { isaretle(enSicak); if (enSoguk != enSicak) isaretle(enSoguk) }
            else { drawLine(g.yaziSoluk, Offset(x(i), y(saatler[i].sicaklik)), Offset(x(i), taban), 1.dp.toPx()); isaretle(i) }
        }
    }
}

private fun PointerInputScope.saatNo(x: Float, adet: Int) = ((x - 14.dp.toPx()) / (size.width - 28.dp.toPx()) * (adet - 1)).roundToInt().coerceIn(0, adet - 1)

/** 0-1 arası ölçek üzerinde tek işaretli ince gösterge. */
@Composable
fun Olcek(oran: Float, renkler: List<Color>, modifier: Modifier = Modifier) {
    val g = LocalGorunum.current
    Canvas(modifier.fillMaxWidth().height(14.dp)) {
        val h = 6.dp.toPx(); val y = (size.height - h) / 2; val r = if (g.stil == Stil.PIKSEL) 0f else h / 2
        drawRoundRect(Brush.horizontalGradient(renkler), Offset(0f, y), Size(size.width, h), CornerRadius(r))
        val x = (oran.coerceIn(0f, 1f) * size.width).coerceIn(size.height / 2, size.width - size.height / 2); val o = Offset(x, size.height / 2)
        if (g.stil == Stil.PIKSEL) { val b = size.height; drawRect(g.kart.copy(alpha = 1f), Offset(x - b / 2, 0f), Size(b, b)); drawRect(g.yazi, Offset(x - b / 3, b / 6), Size(b * 2 / 3, b * 2 / 3)) }
        else { drawCircle(g.kart.copy(alpha = 1f), size.height / 2, o); drawCircle(g.yazi, size.height / 2 - 2.dp.toPx(), o) }
    }
}

@Composable
fun GunesYayi(dogus: Long, batis: Long, an: Long, modifier: Modifier = Modifier) {
    val g = LocalGorunum.current
    Canvas(modifier.fillMaxWidth().height(64.dp)) {
        val taban = size.height - 6.dp.toPx(); val yuk = taban - 8.dp.toPx(); val sol = 10.dp.toPx(); val en = size.width - 2 * sol
        fun nokta(t: Float) = Offset(sol + en * t, taban - yuk * 4 * t * (1 - t))
        val yol = Path(); for (i in 0..40) nokta(i / 40f).let { if (i == 0) yol.moveTo(it.x, it.y) else yol.lineTo(it.x, it.y) }
        drawPath(yol, g.yazi.copy(alpha = .3f), style = Stroke(2.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 5.dp.toPx())))); drawLine(g.cizgi, Offset(0f, taban), Offset(size.width, taban), 1.dp.toPx())
        val t = ((an - dogus).toFloat() / (batis - dogus))
        if (t in 0f..1f) {
            val gecen = Path(); val n = (t * 40).toInt(); for (i in 0..n) nokta(i / 40f).let { if (i == 0) gecen.moveTo(it.x, it.y) else gecen.lineTo(it.x, it.y) }; nokta(t).let { gecen.lineTo(it.x, it.y) }
            drawPath(gecen, Color(0xFFE99A2C), style = Stroke(3.dp.toPx(), cap = StrokeCap.Round)); drawCircle(Color(0x55FFC85A), 11.dp.toPx(), nokta(t)); drawCircle(Color(0xFFF7B13C), 7.dp.toPx(), nokta(t))
        }
    }
}

@Composable
fun Pusula(derece: Double, modifier: Modifier = Modifier) {
    val g = LocalGorunum.current; val olcer = rememberTextMeasurer()
    Canvas(modifier.size(66.dp)) {
        val o = center; val r = size.minDimension / 2 - 1.dp.toPx(); drawCircle(g.yazi.copy(alpha = .28f), r, o, style = Stroke(1.5f.dp.toPx()))
        val m = olcer.measure("K", TextStyle(fontFamily = Govde, fontSize = (10 / fontScale).sp, fontWeight = FontWeight.SemiBold, color = g.yaziSoluk)); drawText(m, topLeft = Offset(o.x - m.size.width / 2, 2.dp.toPx()))
        for (k in 1..3) { val c = Math.toRadians(k * 90.0 - 90); val u = Offset(kotlin.math.cos(c).toFloat(), kotlin.math.sin(c).toFloat()); drawLine(g.yaziSoluk, o + u * (r - 6.dp.toPx()), o + u * (r - 2.dp.toPx()), 1.5f.dp.toPx()) }
        // ok, rüzgârın gittiği yönü gösterir
        rotate2(derece.toFloat() + 180f, o) { val b = r - 15.dp.toPx(); drawPath(Path().apply { moveTo(o.x, o.y - b); lineTo(o.x + 8.dp.toPx(), o.y + b * .75f); lineTo(o.x, o.y + b * .4f); lineTo(o.x - 8.dp.toPx(), o.y + b * .75f); close() }, g.vurgu) }
    }
}
private inline fun androidx.compose.ui.graphics.drawscope.DrawScope.rotate2(d: Float, o: Offset, f: androidx.compose.ui.graphics.drawscope.DrawScope.() -> Unit) { drawContext.canvas.save(); drawContext.transform.rotate(d, o); f(); drawContext.canvas.restore() }
