// Telefon ana ekranı simgesi: node simge.mjs  (NODE_PATH = Playwright bulunan node_modules)
// Uyarlanır simge katmanları (108dp = 432 px): res/drawable-xxxhdpi/ic_bg.png ve ic_fg.png. Görünen alan ortadaki 72dp; kahraman 66dp'lik güvenli daireye sığar.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const kok = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(process.argv[2] || path.join(kok, '../../src/main/res/drawable-xxxhdpi'));
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<i></i>');
for (const f of ['kukla', 'kahraman']) await p.addScriptTag({ path: path.join(kok, '../cizim', f + '.js') });
const r = await p.evaluate(() => {
  const N = 432, yap = f => { const B = document.createElement('canvas'); B.width = B.height = N * 3; const x = B.getContext('2d'); x.scale(3, 3); f(x); const s = document.createElement('canvas'); s.width = s.height = N; const y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(B, 0, 0, N, N); return s; };
  const bg = yap(y => {
    const g = y.createLinearGradient(0, 60, 0, 372); g.addColorStop(0, '#3a2a8a'); g.addColorStop(.55, '#b04a9a'); g.addColorStop(1, '#ffb04a'); y.fillStyle = g; y.fillRect(0, 0, N, N);
    y.save(); y.translate(216, 220); y.fillStyle = '#ffe9a630'; for (let i = 0; i < 12; i++) { y.rotate(Math.PI / 6); y.beginPath(); y.moveTo(0, 0); y.lineTo(-34, -330); y.lineTo(34, -330); y.fill(); } y.restore();
    for (const [c, k] of [['#2a1b3d', 0], ['#b6f06a', 6], ['#4fc963', 13]]) { y.fillStyle = c; y.beginPath(); y.ellipse(216, 410 + k, 290, 105, 0, 0, 7); y.fill(); }
  });
  const ciz = (y, k, X, Y) => { const { o, fn } = SAYFA.h_war_2; y.translate(X, Y); y.rotate(-.06); y.scale(k, k); kukla(y, D => fn(D, 'idle', 0, o.a.idle[1]), { ow: o.ow }); };
  // kahramanın gerçek sınırlarını ölç, güvenli daireye ortala
  const kutu = s => { const d = s.getContext('2d').getImageData(0, 0, N, N).data, P = []; for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) if (d[(Y * N + X) * 4 + 3] > 60) P.push([X, Y]); return P; };
  let P = kutu(yap(y => ciz(y, 3, 216, 330))), cx = 216, cy = 216, R = 1e9;
  for (let a = 0, ad = 40; a < 400; a++, ad *= .98) { let u = 0, q; for (const t of P) { const d = Math.hypot(t[0] - cx, t[1] - cy); if (d > u) { u = d; q = t; } } R = u; cx += (q[0] - cx) / u * ad * .2; cy += (q[1] - cy) / u * ad * .2; }
  const k = 3 * 138 / R, fg = yap(y => ciz(y, k, 216 - (cx - 216) * k / 3, 220 - (cy - 330) * k / 3));
  const uz = Math.max(...kutu(fg).map(t => Math.hypot(t[0] - 216, t[1] - 216)));
  const on = document.createElement('canvas'); on.width = 1440; on.height = 330; const z = on.getContext('2d'); z.fillStyle = '#d8dce4'; z.fillRect(0, 0, 1440, 330);
  [[288, 144], [288, 84], [288, 20], [96, 48], [96, 27], [48, 14]].reduce((X, [w, rr]) => { z.save(); z.beginPath(); z.roundRect(X, 20, w, w, rr); z.clip(); z.imageSmoothingQuality = 'high'; const m = w * 1.5; for (const s of [bg, fg]) z.drawImage(s, X - w / 4, 20 - w / 4, m, m); z.restore(); return X + w + 24; }, 20);
  return { bg: bg.toDataURL(), fg: fg.toDataURL(), on: on.toDataURL(), uz };
});
fs.mkdirSync(out, { recursive: true }); const yaz = (f, d) => fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
yaz(path.join(out, 'ic_bg.png'), r.bg); yaz(path.join(out, 'ic_fg.png'), r.fg); if (process.argv[3]) yaz(process.argv[3], r.on);
console.log('en uzak nokta', Math.round(r.uz), '/ 144 px (daire sınırı)'); await b.close();
