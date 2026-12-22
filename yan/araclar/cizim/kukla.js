// Efsane Yolu çizim kitaplığı (v31): bütün karakterler kodla, eklemli kukla olarak çizilir; dış hat + iki ton gölge.
const hx = h => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rg = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const p = hx(a), q = hx(b); return rg(p.map((v, i) => v + (q[i] - v) * k)); };
const dk = (h, k = .3) => mix(h, '#1a1040', k), lt = (h, k = .3) => mix(h, '#fff6dc', k);
const OUT = '#2a1b3d';
// kukla(x, çizim, {ow: dış hat kalınlığı, maske: 'b'|'c' → yalnızca kostüm parçaları gri tonla})
function kukla(x, fn, o0 = {}) {
  const OW = o0.ow ?? 1.5, M = o0.maske;
  const gx = (X, Y, r, f, s) => { x.save(); x.translate(X, Y); if (r) x.rotate(r); if (s) x.scale(s[0], s[1]); f(); x.restore(); };
  const el = (a, b, r1, r2, r) => { const q = new Path2D(); q.ellipse(a, b, Math.abs(r1), Math.abs(r2), r || 0, 0, 7); return q; };
  if (!M && OW) {
    const h = (q, o) => { if (o.ic) return; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = x.fillStyle = OUT; x.lineWidth = OW * 2; x.stroke(q); if (!o.cz) x.fill(q); };
    fn({ kat: 0, g: gx, p: (s, c, o = {}) => h(new Path2D(s), o), e: (a, b, r1, r2, c, o = {}) => h(el(a, b, r1, r2, o.r), o),
      l: (s, c, w, o = {}) => { if (!o.dis) return; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = OUT; x.lineWidth = w + OW * 2; x.stroke(new Path2D(s)); }, isik() { }, al(a, f) { f(); } });
  }
  const bas = (q, c, o) => {
    if (M) { if (o.m === M) { const G = o.gri ?? .86; const y = k => { const v = Math.round(255 * k); return `rgb(${v},${v},${v})`; }; x.fillStyle = y(G * (o.duz ? 1 : .62)); x.fill(q); if (!o.duz) { x.save(); x.clip(q); x.translate(o.dx ?? 1.5, o.dy ?? -2); x.fillStyle = y(G); x.fill(q); x.restore(); } if (!o.ic) { x.strokeStyle = y(.3); x.lineWidth = .7; x.stroke(q); } } else { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fill(q); x.restore(); } return; }
    if (o.duz) { x.fillStyle = c; x.fill(q); return; }
    x.fillStyle = dk(c, o.go ?? .32); x.fill(q); x.save(); x.clip(q); x.translate(o.dx ?? 1.5, o.dy ?? -2); x.fillStyle = c; x.fill(q); x.restore();
    if (!o.ic) { x.strokeStyle = dk(c, .62); x.lineWidth = o.iw ?? .7; x.lineJoin = 'round'; x.stroke(q); }
  };
  fn({ kat: 1, g: gx, p: (s, c, o = {}) => bas(new Path2D(s), c, o), e: (a, b, r1, r2, c, o = {}) => bas(el(a, b, r1, r2, o.r), c, o),
    l: (s, c, w, o = {}) => { x.save(); if (M) { if (o.m !== M) x.globalCompositeOperation = 'destination-out'; else c = '#6e6e6e'; } x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(s)); x.restore(); },
    isik: (a, b, r, c, al = .8) => { if (M) return; x.save(); const g = x.createRadialGradient(a, b, 0, a, b, r), h = Math.round(al * 255).toString(16).padStart(2, '0'); g.addColorStop(0, c + h); g.addColorStop(.35, c + Math.round(al * 120).toString(16).padStart(2, '0')); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); },
    al: (a, f) => { x.save(); x.globalAlpha *= a; f(); x.restore(); } });
}
const D0 = { ic: 1, duz: 1 }, TAU = Math.PI * 2;
const ara = (L, k) => { k = Math.max(0, Math.min(L.length - 1, k)); const i = Math.min(L.length - 2, k | 0); return L.length < 2 ? L[0] : L[i] + (L[i + 1] - L[i]) * (k - i); };
// iri çizgi film gözleri. t: normal|kiz(gın)|kap(alı)|x|kork
function goz(D, x1, x2, y, o = {}) {
  const t = o.t || 'normal', k = o.k || 1, R = o.r || OUT, B = o.b || '#ffffff';
  if (t === 'kap') { D.l(`M${x1 - 1.9 * k} ${y + .6} q${1.9 * k} ${1.7 * k} ${3.8 * k} 0 M${x2 - 1.5 * k} ${y + .6} q${1.5 * k} ${1.6 * k} ${3 * k} 0`, OUT, 1.1); return; }
  if (t === 'x') { for (const a of [x1, x2]) D.l(`M${a - 1.6 * k} ${y - 1.6 * k} l${3.2 * k} ${3.2 * k} m0 ${-3.2 * k} l${-3.2 * k} ${3.2 * k}`, OUT, 1.2); return; }
  D.e(x1, y, 2.2 * k, 3.3 * k, B, D0); D.e(x2, y - .2, 1.75 * k, 3.1 * k, B, D0);
  const kk = t === 'kork' ? .6 : 1; D.e(x1 + .8 * k, y + .3, 1.45 * k * kk, 2.4 * k * kk, R, D0); D.e(x2 + .5 * k, y + .3, 1.15 * k * kk, 2.2 * k * kk, R, D0);
  D.e(x1 + 1.2 * k, y - .8 * k, .6 * k, .8 * k, '#ffffff', D0); D.e(x2 + .8 * k, y - .8 * k, .5 * k, .7 * k, '#ffffff', D0);
  if (t === 'kiz') { const c = o.kas || OUT; D.l(`M${x1 - 2.6 * k} ${y - 4.4 * k} L${x1 + 2.2 * k} ${y - 2.6 * k} M${x2 - 1.4 * k} ${y - 2.7 * k} L${x2 + 2 * k} ${y - 4.4 * k}`, c, 1.5 * k); }
  else if (o.kas) D.l(`M${x1 - 2.2 * k} ${y - 4.6 * k} L${x1 + 1.8 * k} ${y - (t === 'kork' ? 5.6 : 3.9) * k} M${x2 - 1 * k} ${y - 4 * k} L${x2 + 1.8 * k} ${y - 4.6 * k}`, o.kas, 1.2 * k);
}
// ---- sayfa üretimi ----
const SAYFA = {}, META = {};
// cz(ad, {c: hücre, x,y: bağlama oranı, q: px/birim, h: dünya yüksekliği, a:{anim:[satır,kare,fps,döngü,sütun]}, m:maske listesi}, (D,anim,i,n)=>…)
function cz(ad, o, fn) { if (ad.startsWith('e_')) o.c += 32; SAYFA[ad] = { o, fn }; META[ad] = { c: o.c, x: o.x, y: o.y, a: o.a, h: +(o.h * o.q).toFixed(1) }; }
function ciz(ad, maske) {
  const { o, fn } = SAYFA[ad], A = Object.values(o.a), W = Math.max(...A.map(a => a[1] + (a[4] | 0))) * o.c, H = (Math.max(...A.map(a => a[0])) + 1) * o.c;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), ek = [];
  for (const an in o.a) { const [r, n, , , c0 = 0] = o.a[an]; for (let i = 0; i < n; i++) {
    const t = document.createElement('canvas'); t.width = t.height = o.c; const y = t.getContext('2d'); y.translate(o.x * o.c, o.y * o.c); y.scale(o.q, o.q); kukla(y, D => fn(D, an, i, n), { ow: o.ow, maske });
    if (!maske && !o.tas) { const d = y.getImageData(0, 0, o.c, o.c).data; let k = 0; for (let j = 0; j < o.c; j++) for (const p of [j, (o.c - 1) * o.c + j, j * o.c, j * o.c + o.c - 1]) if (d[p * 4 + 3] > 200) k++; if (k > 3) ek.push(an + i); }
    x.drawImage(t, (i + c0) * o.c, r * o.c); } }
  return { cv, tasan: ek };
}
// boş kenarları at (dekor resimleri)
function kirp(cv) { const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } const t = document.createElement('canvas'); t.width = c - a + 1; t.height = e - b + 1; t.getContext('2d').drawImage(cv, -a, -b); return t; }
