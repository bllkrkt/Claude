// Mağaza görselleri: node uret.mjs [klasör]  (NODE_PATH = Playwright bulunan node_modules)
// simge-512.png, tanitim-1024x500(-en).png ve tr/en klasörlerinde 1920×1080 ekran görüntüleri üretir. Sahneler oyunun kendisinden çekilir.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const kok = path.dirname(fileURLToPath(import.meta.url)), html = path.resolve(kok, '../../src/main/assets/index.html'), out = path.resolve(process.argv[2] || path.join(kok, '../../magaza'));
const U = 'file:///' + html.replace(/\\/g, '/'), A = U.replace(/index\.html$/, ''), er = [], b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), YAL = process.argv[3];
const S = [
  { ad: '1-orman', ch: 0, cls: 'war', r: 3, en: ['slime', 'archer', 'bat'], t: ['Koş, zıpla, savaş!', 'Run, jump, fight!'] },
  { ad: '2-boss', ch: 0, cls: 'war', r: 3, boss: 'slam', t: ['22 dev boss seni bekliyor', '22 giant bosses await'] },
  { ad: '3-lav', ch: 2, cls: 'arc', r: 4, en: ['imp', 'knight'], t: ['Lav kalesinden mercan kıyısına', 'From lava castles to coral shores'] },
  { ad: '4-siniflar', ch: 18, cls: 'mag', r: 4, sinif: 1, en: [], t: ['4 sınıf, 4 farklı oyun tarzı', '4 classes, 4 ways to play'] },
  { ad: '5-ejder', ch: 4, cls: 'mag', r: 3, boss: 'volley', t: ['Saldırıları oku, zamanında kaç', 'Read the attacks, dodge in time'] },
  { ad: '6-canta', ui: 'bag', t: ['Eşya topla, birleştir, güçlendir', 'Collect, merge and upgrade gear'] },
  { ad: '7-koy', ui: 'town', t: ['Köyünü büyüt, heykelini diktir', 'Grow your village, raise statues'] },
  { ad: '8-harita', ui: 'chap', t: ['Beş kitaplık büyük macera', 'A grand adventure in five books'] }];
const hazir = p => p.evaluate(async () => { for (let i = 0; i < 40; i++) { if (Object.values(SPI).every(q => q.ok || q.bad)) break; await new Promise(r => setTimeout(r, 100)); } });
async function cek(s, dil) {
  const c = await b.newContext({ viewport: { width: 860, height: 430 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => er.push(s.ad + ': ' + e.message));
  await p.addInitScript(d => { Date.prototype.getHours = () => 12; if (!localStorage.getItem('efsane-yolu-v1')) localStorage.setItem('efsane-yolu-v1', JSON.stringify({ lang: d })); }, dil);
  await p.goto(U); await p.waitForTimeout(1500);
  await p.evaluate(s => { document.getElementById('load')?.remove(); SV.talk = 0; SV.gold = 2480; SV.oz = 64; SV.plv = 18; SV.cls = s.cls || 'war'; SV.town = { d: 5, a: 4, t: 3, h: 5, m: 5 };
    ORD.forEach((n, i) => { if (i < (s.ui === 'chap' ? 9 : 17)) { SV.lvs[n].done = 1; SV.lvs[n].star = i % 4 === 3 ? 3 : 7; } });
    SL.forEach((k, i) => { for (let j = 0; j < 3; j++) { const it = mkItem(3, { s: k }); it.s = k; it.r = j ? (i + j * 2) % 5 : k === 'w' ? s.r || 3 : [3, 4, 2, 3, 4, 2][i]; SV.inv.push(it); if (!j) SV.eq[k] = it.id; } }); applyStats(true);
    for (const k in STORY) Array.isArray(SV.seen) ? SV.seen.push(k) : (SV.seen = SV.seen || {})[k] = 1; MCH = s.ch ?? 13; }, s);
  if (s.ui) { await p.evaluate(u => showScr(u), s.ui); await p.waitForTimeout(1200); }
  else {
    await p.evaluate(n => ACT.go(n), s.ch); await p.waitForTimeout(500); if (await p.evaluate(() => state) === 'story') await p.evaluate(() => storyEnd()); await p.waitForTimeout(400);
    await p.evaluate(async s => {
      window.requestAnimationFrame = () => 0; P.en = 100; P.hp = P.mhp || P.hp; ENS.length = 0; PRJ.length = 0; P.inv = 0; P.dashT = 0;
      if (s.boss) { P.x = (L.arena.x0 + 5) * TS; P.y = GT * TS - P.h; bossStart(); const B = G.boss; B.x = P.x + 175; if (B.fly) B.y = AG - B.h - 70; B.face = -1; B.hp = B.mhp * .62; bossbar(); cam.x = P.x - cam.w * .28; cam.y = LH * TS - cam.h; B.st = 'idle'; render(); await new Promise(r => setTimeout(r, 500)); B.st = s.boss; B.n = 0; for (let i = 0; i < 20; i++) { B.stT = 1 - .9 * i / 19; G.t += 1 / 60; P.on = true; P.vx = 0; render(); } }
      else { let x0 = 4; const ok = x => { for (let i = 0; i < 15; i++) if (tile(x + i, GT) !== 1 || tile(x + i, GT - 1) !== 0) return false; return true; }; while (!ok(x0) && x0 < 170) x0++; if (x0 >= 170) x0 = 4;
        P.x = (x0 + 2) * TS; P.y = GT * TS - P.h; P.vx = 0; P.on = true; P.face = 1; s.en.forEach((t, i) => { const e = mkEnemy({ t, x: (x0 + 6 + i * 2.6) * TS, y: (GT - 1) * TS }); e.y = FLY[t] ? (GT - 3.4) * TS : GT * TS - e.h; e.face = -1; ENS.push(e); }); cam.x = Math.max(0, (x0 - 1.5) * TS); cam.y = LH * TS - cam.h; }
      const bn = $('banner'); if (bn) bn.style.display = 'none'; for (const q of ['toast', 'talk', 'hint']) { const e = $(q); if (e) e.style.display = 'none'; }
    }, s);
    if (s.sinif) await p.evaluate(async () => { const c0 = SV.cls, im = []; for (const k of ['war', 'arc', 'mag', 'asn']) { SV.cls = k; P.inv = 0; render(); await new Promise(r => setTimeout(r, 500)); render(); im.push(SPI[SPH[k]]); } const _d = drawHero; drawHero = (q, g) => { if (q !== P) return _d(q, g); ['war', 'arc', 'mag', 'asn'].forEach((k, j) => { SV.cls = k; const n = SPH[k]; SPI[n] = im[j]; SPH[k]; _d(Object.assign({}, P, { x: P.x + j * 92 })); }); SV.cls = c0; }; });
    await hazir(p); await p.evaluate(() => { for (let i = 0; i < 6; i++) { G.t += 1 / 60; render(); } hud && 0; }).catch(() => { });
  }
  await p.waitForTimeout(250); const g = (await p.screenshot()).toString('base64'); await c.close();
  const q = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); await q.goto(A + 'dekor/LISANS.txt').catch(() => { });
  await q.setContent(`<style>${YAZI}*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:linear-gradient(160deg,#3b2470,#7a3f9a 55%,#e0814a);text-align:center}h1{font:800 64px/150px C,serif;color:#ffe9a6;-webkit-text-stroke:12px #2a1b3d;paint-order:stroke fill}img{width:1780px;height:890px;border-radius:28px;border:8px solid #2a1b3d;box-shadow:0 0 0 5px #f5c242;margin-top:4px}</style><h1>${s.t[dil === 'en' ? 1 : 0].toLocaleUpperCase(dil)}</h1><img src="data:image/png;base64,${g}">`);
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(250); fs.mkdirSync(path.join(out, dil), { recursive: true }); await q.screenshot({ path: path.join(out, dil, s.ad + '.jpg'), type: 'jpeg', quality: 90 }); await q.context().close();
}
const YAZI = (fs.readFileSync(html, 'utf8').match(/@font-face\{font-family:C[^}]*\}/g) || []).join('').replace(/url\(['"]?([^'")]+)['"]?\)/g, (_, u) => `url('${A}${u}')`);
// simge ve tanıtım görseli: oyunun kendi sayfalarından
async function kapak() {
  const p = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => er.push('kapak: ' + e.message));
  await p.addInitScript(() => { Date.prototype.getHours = () => 12; }); await p.goto(U); await p.waitForTimeout(1500);
  // figürler çizim kodundan yüksek çözünürlükte alınır (sayfayı büyütmek bulanık olur)
  const q = await (await b.newContext()).newPage(); await q.setContent('<canvas></canvas>'); for (const f of ['kukla', 'kahraman', 'dusman', 'boss']) await q.addScriptTag({ path: path.join(kok, '../cizim', f + '.js') });
  const F2 = await q.evaluate(() => { const r = (ad, an, i, k) => { const { o, fn } = SAYFA[ad], n = o.a[an][1], t = document.createElement('canvas'), m = o.c * k; t.width = t.height = m; const y = t.getContext('2d'); y.translate(o.x * m, o.y * m); y.scale(o.q * k, o.q * k); kukla(y, D => fn(D, an, i, n), { ow: o.ow }); return { u: t.toDataURL(), x: o.x, y: o.y, hh: o.h * o.q / o.c }; }; return { h: r('h_war_2', 'idle', 0, 4), sv: r('h_war_2', 'a1', 3, 3), m: r('h_mag_3', 'a1', 3, 3), e: r('b_ejder', 'atk', 2, 2), k: r('b_kok', 'mv', 0, 2) }; });
  const { sah, sim } = await p.evaluate(async F2 => {
    window.requestAnimationFrame = () => 0; const kare = async (x, f, X, Y, hh, yon, aci = 0) => { const i = new Image(); i.src = f.u; await i.decode(); const w = hh / f.hh; x.save(); x.imageSmoothingQuality = 'high'; x.translate(X, Y); x.scale(yon, 1); x.rotate(aci); x.drawImage(i, -f.x * w, -f.y * w, w, w); x.restore(); };
    loadChapter(0); render(); await new Promise(r => setTimeout(r, 700)); mkBG(); state = 'title'; cam.x = 150; render();
    const t = document.createElement('canvas'); t.width = 1024; t.height = 500; const x = t.getContext('2d');
    const o = [c.canvas.width, c.canvas.height]; c.setTransform(DPR, 0, 0, DPR, 0, 0); drawBG(); x.drawImage(c.canvas, 0, 0, o[0], o[1], 0, 0, 1024, 500);
    const zem = y => { x.fillStyle = '#2a1b3d'; x.fillRect(0, y - 5, 1024, 100); x.fillStyle = '#b9774a'; x.fillRect(0, y, 1024, 100); x.fillStyle = '#4fc963'; x.beginPath(); x.moveTo(0, y); x.lineTo(1024, y); for (let i = 32; i > 0; i--) x.quadraticCurveTo(i * 32 - 16, y + 42, i * 32 - 32, y + 18); x.fill(); x.fillStyle = '#b6f06a'; x.fillRect(0, y, 1024, 7); }; zem(438);
    await kare(x, F2.k, 905, 446, 250, -1); await kare(x, F2.e, 720, 444, 265, -1); await kare(x, F2.m, 130, 446, 165, 1); await kare(x, F2.sv, 285, 446, 195, 1);
    const s = document.createElement('canvas'); s.width = s.height = 512; const y = s.getContext('2d'), g = y.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3a2a8a'); g.addColorStop(.55, '#b04a9a'); g.addColorStop(1, '#ffb04a'); y.fillStyle = g; y.fillRect(0, 0, 512, 512);
    y.save(); y.translate(256, 270); y.fillStyle = '#ffe9a630'; for (let i = 0; i < 12; i++) { y.rotate(Math.PI / 6); y.beginPath(); y.moveTo(0, 0); y.lineTo(-46, -420); y.lineTo(46, -420); y.fill(); } y.restore();
    y.fillStyle = '#2a1b3d'; y.beginPath(); y.ellipse(256, 560, 400, 150, 0, 0, 7); y.fill(); y.fillStyle = '#4fc963'; y.beginPath(); y.ellipse(256, 570, 392, 146, 0, 0, 7); y.fill(); y.fillStyle = '#b6f06a'; y.beginPath(); y.ellipse(256, 570, 392, 146, 0, 3.3, 6.1); y.ellipse(256, 582, 392, 146, 0, 6.1, 3.3, true); y.fill();
    await kare(y, F2.h, 205, 478, 410, 1, -.06); return { sah: t.toDataURL(), sim: s.toDataURL() };
  }, F2);
  fs.writeFileSync(path.join(out, 'simge-512.png'), Buffer.from(sim.split(',')[1], 'base64'));
  for (const [ad, alt] of [['tanitim-1024x500.png', 'Koş · Zıpla · Efsane ol'], ['tanitim-1024x500-en.png', 'Run · Jump · Become a legend']]) {
    await p.goto(A + 'dekor/LISANS.txt').catch(() => { }); await p.setContent(`<style>${YAZI}*{margin:0}body{width:1024px;height:500px;overflow:hidden;background:url(${sah});text-align:center}h1{font:800 92px/1 C,serif;padding-top:34px;color:#ffd75e;-webkit-text-stroke:16px #2a1b3d;paint-order:stroke fill;letter-spacing:2px}p{font:800 28px/1.5 C,serif;color:#fff;-webkit-text-stroke:8px #2a1b3d;paint-order:stroke fill}</style><h1>EFSANE YOLU</h1><p>${alt.toLocaleUpperCase(ad.includes('-en') ? 'en' : 'tr')}</p>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, ad) });
  }
}
fs.mkdirSync(out, { recursive: true });
const is = [kapak, ...(YAL === 'kapak' ? [] : ['tr', 'en'].flatMap(d => S.map(s => () => cek(s, d))))];
await Promise.all([1, 2, 3, 4].map(async () => { while (is.length) { const f = is.shift(); try { await f(); } catch (e) { er.push(String(e.message).split('\n')[0]); } } })); await b.close(); console.log('errors', JSON.stringify([...new Set(er)]));
