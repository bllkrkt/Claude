// Çizim atölyesi: node atolye.mjs onizle <çıktı.png> <ad,ad…> [ölçek] [anim,anim]   |   node atolye.mjs uret [ad öneki,…]
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const B = path.dirname(fileURLToPath(import.meta.url)), SPR = path.join(B, '../../src/main/assets/spr'), JS = ['kukla.js', 'kahraman.js', 'dusman.js', 'boss.js', 'doga.js', 'esya.js', 'koy.js', 'kitap6.js'].filter(f => fs.existsSync(path.join(B, f)));
const [is, a1, a2, a3, a4] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('HATA', e.message)); await p.setContent('<body></body>'); await p.addScriptTag({ content: JS.map(f => fs.readFileSync(path.join(B, f), 'utf8')).join('\n') });
if (is === 'onizle') {
  const r = await p.evaluate(([L, k, an]) => {
    const S = (L[0] === '*' ? Object.keys(SAYFA) : L.flatMap(q => q.endsWith('*') ? Object.keys(SAYFA).filter(a => a.startsWith(q.slice(0, -1))) : [q])).map(ad => { const { cv, tasan } = ciz(ad), o = SAYFA[ad].o; let sat = Object.values(o.a).map(a => a[0]); if (an && ad[0] === "h") sat = an.map(q => o.a[q] ? o.a[q][0] : -1).filter(q => q >= 0); sat = [...new Set(sat)]; return { ad, cv, tasan, c: o.c, sat }; });
    const H = []; let W = 0, y = 0, x = 0, sh = 0; const MW = 1500; for (const s of S) { const w = s.cv.width * k + 6, h = s.sat.length * s.c * k + 4; if (x + w > MW && x) { x = 0; y += sh; sh = 0; } H.push([s, x, y]); x += w; W = Math.max(W, x); sh = Math.max(sh, h); }
    const q = document.createElement('canvas'); q.width = W; q.height = y + sh; const c = q.getContext('2d'); c.fillStyle = '#8fbfae'; c.fillRect(0, 0, W, q.height); c.imageSmoothingQuality = 'high';
    for (const [s, X, Y] of H) s.sat.forEach((r, j) => c.drawImage(s.cv, 0, r * s.c, s.cv.width, s.c, X, Y + j * s.c * k, s.cv.width * k, s.c * k));
    return { u: q.toDataURL('image/png'), t: S.filter(s => s.tasan.length).map(s => s.ad + ': ' + s.tasan.join(' ')) };
  }, [a2.split(','), +(a3 || .5), a4 ? a4.split(',') : null]);
  fs.writeFileSync(a1, Buffer.from(r.u.split(',')[1], 'base64')); console.log(r.t.length ? 'TAŞAN ' + r.t.join(' | ') : 'taşan yok');
} else {
  const ad = (await p.evaluate(() => Object.keys(SAYFA))).filter(q => !a1 || a1.split(',').some(k => q.startsWith(k))); let top = 0; const dk = await p.evaluate(() => Object.fromEntries(Object.entries(SAYFA).filter(e => e[1].o.dekor).map(e => [e[0], e[1].o.dekor])));
  for (const q of ad) for (const m of [null, ...(await p.evaluate(q => SAYFA[q].o.m ? ['b', 'c'] : [], q))]) { const u = await p.evaluate(([q, m]) => (SAYFA[q].o.dekor ? kirp : a => a)(ciz(q, m).cv).toDataURL('image/webp', m ? .8 : .9), [q, m]), d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(dk[q] ? path.join(SPR, '../dekor', dk[q] + '.webp') : path.join(SPR, q + (m ? '_' + m : '') + '.webp'), d); top += d.length; }
  fs.writeFileSync(path.join(B, 'meta.json'), JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.entries(META).filter(e => !SAYFA[e[0]].o.dekor))))); console.log(ad.length, 'sayfa,', (top / 1e6).toFixed(1), 'MB');
}
await b.close();
