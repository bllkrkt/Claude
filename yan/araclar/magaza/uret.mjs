// Mağaza görselleri: node uret.mjs [klasör]  (NODE_PATH = Playwright bulunan node_modules)
// simge-512.png, tanitim-1024x500(-en).png ve tr/en klasörlerinde 1920×1080 ekran görüntüleri üretir. Sahneler oyunun kendisinden çekilir.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const kok = path.dirname(fileURLToPath(import.meta.url)), html = path.resolve(kok, '../../src/main/assets/index.html'), out = path.resolve(process.argv[2] || path.join(kok, '../../magaza'));
const U = 'file:///' + html.replace(/\\/g, '/'), A = U.replace(/index\.html$/, ''), er = [], b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), YAL = process.argv[3];
const S = [
  { ad: '1-orman', ch: 0, cls: 'war', r: 4, en: [['archer', 1.6], ['slime', 3.6], ['bat', 5]], vur: 9, t: ['Koş, zıpla, savaş!', 'Run, jump, fight!'] },
  { ad: '2-boss', ch: 0, cls: 'war', r: 4, boss: 'slam', uz: 62, vur: 9, t: ['25 dev boss seni bekliyor', '25 giant bosses await'] },
  { ad: '3-ruya', ch: 29, cls: 'mag', r: 5, boss: 'ring', uz: 190, vur: 20, t: ['Rüyaların içine gir', 'Step inside the dreams'] },
  { ad: '4-siniflar', ch: 7, cls: 'mag', r: 4, sinif: 1, en: [], t: ['4 sınıf, 4 farklı oyun tarzı', '4 classes, 4 ways to play'] },
  { ad: '5-lav', ch: 2, cls: 'arc', r: 4, en: [['imp', 4.6], ['knight', 6.2]], vur: 22, t: ['Altı kitap, 25 bölüm macera', 'Six books, 25 chapters'] },
  { ad: '6-ejder', ch: 4, cls: 'asn', r: 4, boss: 'volley', uz: 70, vur: 9, t: ['Saldırıyı oku, zamanında kaç', 'Read the attack, dodge in time'] },
  { ad: '7-canta', ui: 'bag', t: ['Eşya topla, birleştir, güçlendir', 'Collect, merge and upgrade gear'] },
  { ad: '8-koy', ui: 'town', t: ['Köyünü büyüt, heykelini diktir', 'Grow your village, raise statues'] }];
const hazir = p => p.evaluate(async () => { for (let i = 0; i < 40; i++) { if (Object.values(SPI).every(q => q.ok || q.bad)) break; await new Promise(r => setTimeout(r, 100)); } });
const SEC = process.argv[4] ? new RegExp(process.argv[4]) : null; // yalnız bazı sahneler: node uret.mjs <klasör> hepsi '3-|6-'
async function cek(s, dil) {
  const c = await b.newContext({ viewport: { width: 826, height: 400 }, deviceScaleFactor: 1920 / 826 }), p = await c.newPage(); p.on('pageerror', e => er.push(s.ad + ': ' + e.message));
  await p.addInitScript(d => { Date.prototype.getHours = () => 12; if (!localStorage.getItem('efsane-yolu-v1')) localStorage.setItem('efsane-yolu-v1', JSON.stringify({ lang: d })); }, dil);
  await p.goto(U); await p.waitForTimeout(1500);
  await p.evaluate(s => { document.getElementById('load')?.remove(); SV.talk = 0; SV.gold = 2480; SV.oz = 64; SV.plv = 18; SV.cls = s.cls || 'war'; SV.town = { d: 5, a: 4, t: 3, h: 5, m: 5 };
    ORD.forEach((n, i) => { if (i < 17) { SV.lvs[n].done = 1; SV.lvs[n].star = i % 4 === 3 ? 3 : 7; } });
    SL.forEach((k, i) => { for (let j = 0; j < 3; j++) { const it = mkItem(3, { s: k }); it.s = k; it.r = j ? (i + j * 2) % 5 : k === 'w' ? s.r || 3 : [3, 4, 2, 3, 4, 2][i]; SV.inv.push(it); if (!j) SV.eq[k] = it.id; } }); applyStats(true);
    for (const k in STORY) Array.isArray(SV.seen) ? SV.seen.push(k) : (SV.seen = SV.seen || {})[k] = 1; MCH = s.ch ?? 13;
    // mağaza görseli için tam çözünürlük ve biraz daha yakın kamera
    if (!s.ui) { resize = () => { DPR = devicePixelRatio; W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cam.k = H / (7.4 * TS); cam.w = W / cam.k; cam.h = H / cam.k; mkBG(); }; resize(); } }, s);
  if (s.ui) { await p.evaluate(u => showScr(u), s.ui); await p.waitForTimeout(1200); }
  else {
    await p.evaluate(n => ACT.go(n), s.ch); await p.waitForTimeout(500); if (await p.evaluate(() => state) === 'story') await p.evaluate(() => storyEnd()); await p.waitForTimeout(400);
    await p.evaluate(async s => {
      window.requestAnimationFrame = () => 0; paused = false; L.wx = null; ENS.length = 0; PRJ.length = 0; PICK.length = 0; L.npcs = []; P.en = 100; P.hp = P.mhp; P.dashT = 0; P.vx = 0; P.face = 1;
      const bek = ms => new Promise(r => setTimeout(r, ms)), kam = x => { cam.x = Math.max(0, x); cam.y = GT * TS - cam.h * .83; };
      const yuk = async () => { for (let i = 0; i < 8; i++) { render(); await bek(120); } };
      if (s.boss) {
        P.x = (L.arena.x0 + 6) * TS; P.y = GT * TS - P.h; P.on = true; bossStart(); const B = G.boss; B.x = P.x + P.w + s.uz; B.y = AG - B.h - (B.fly ? 34 : 0); B.face = -1; B.hp = B.mhp * .62; bossbar(); G.shake = 0;
        const kx = P.x - cam.w * (s.uz > 100 ? .2 : .3); kam(kx); B.st = 'idle'; B.stT = 9; await yuk();
        P.ab = .15; const bx = B.x, by = B.y; for (let i = 0; i < s.vur; i++) { P.inv = 0; P.hp = P.mhp; B.st = 'idle'; B.stT = 9; G.hitStop = 0; step(); B.x = bx; B.y = by; }
        B.hit = 0; B.st = s.boss; B.n = 0; for (let i = 0; i < 20; i++) { B.stT = 1 - .9 * i / 19; kam(kx); render(); }
      } else {
        let x0 = 4; const ok = x => { for (let i = 0; i < 13; i++) { if (tile(x + i, GT) !== 1) return false; for (let j = 1; j < 5; j++) if (tile(x + i, GT - j) !== 0) return false; } return true; }; while (!ok(x0) && x0 < 170) x0++; if (x0 >= 170) { x0 = 4; }
        P.x = (x0 + 3.2) * TS; P.y = GT * TS - P.h; P.on = true; const kx = (x0 - .6) * TS;
        for (const [t, u] of s.en) { const e = mkEnemy({ t, x: P.x + u * TS, y: (GT - 1) * TS }); e.x = P.x + u * TS; e.y = FLY[t] ? (GT - 3) * TS : GT * TS - e.h; e.face = -1; e.mhp = e.hp *= 3; ENS.push(e); }
        kam(kx); await yuk();
        if (s.vur) { const yer = ENS.map(e => [e.x, e.y]); P.ab = .15; for (let i = 0; i < s.vur; i++) { P.inv = 0; P.hp = P.mhp; G.hitStop = 0; step(); ENS.forEach((e, j) => { if (yer[j]) [e.x, e.y] = yer[j]; e.face = -1; }); } }
        ENS.forEach(e => { e.hit = 0; }); if (s.sinif) RINGS = []; kam(kx); render();
      }
      G.cmb = 0; for (const q of ['banner', 'toast', 'talk', 'hint', 'cmb']) { const e = $(q); if (e) e.style.display = 'none'; }
    }, s);
    if (s.sinif) await p.evaluate(async () => {
      RINGS = []; P.inv = 0; G.ring = null; G.lvA = 0; L.coins = []; P.pw = {}; const c0 = SV.cls, im = {}; for (const k of ['war', 'arc', 'mag', 'asn']) { SV.cls = k; for (let i = 0; i < 6; i++) { render(); await new Promise(r => setTimeout(r, 100)); } im[k] = SPI[SPH[k]]; }
      const _d = drawHero; drawHero = (q, g) => { if (q !== P) return _d(q, g); ['war', 'arc', 'mag', 'asn'].forEach((k, j) => { SV.cls = k; const n = SPH[k]; SPI[n] = im[k]; _d(Object.assign({}, P, { x: P.x - 42 + j * 82, atkT: .12, combo: j % 2 ? 1 : 0 })); }); SV.cls = c0; };
    });
    await hazir(p); await p.evaluate(() => { const y = cam.y, x = cam.x; for (let i = 0; i < 2; i++) { cam.x = x; cam.y = y; render(); } });
  }
  await p.waitForTimeout(250); const g = (await p.screenshot()).toString('base64'); await c.close();
  const q = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); await q.goto(A + 'dekor/LISANS.txt').catch(() => { });
  await q.setContent(`<style>${YAZI}*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:linear-gradient(90deg,#04101f,#12304a 50%,#04101f);text-align:center}h1{height:146px;font:800 76px/146px C,serif;color:#ffd75e;-webkit-text-stroke:12px #0a0a1c;paint-order:stroke fill;border-bottom:4px solid #d9a441;box-sizing:border-box;white-space:nowrap}img{display:block;width:1920px;height:934px;object-fit:cover}</style><h1>${s.t[dil === 'en' ? 1 : 0].toLocaleUpperCase(dil)}</h1><img src="data:image/png;base64,${g}">`);
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(250); fs.mkdirSync(path.join(out, dil), { recursive: true }); await q.screenshot({ path: path.join(out, dil, s.ad + '.jpg'), type: 'jpeg', quality: 92 }); await q.context().close();
}
const YAZI = (fs.readFileSync(html, 'utf8').match(/@font-face\{font-family:C[^}]*\}/g) || []).join('').replace(/url\(['"]?([^'")]+)['"]?\)/g, (_, u) => `url('${A}${u}')`);
// simge: simge-kaynak.png (telefon simgesiyle aynı çizim); tanıtım görseli: oyunun açılış resmi (art/title.webp) + yazı
async function kapak() {
  const p = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => er.push('kapak: ' + e.message));
  const k = 'data:image/png;base64,' + fs.readFileSync(path.join(kok, 'simge-kaynak.png')).toString('base64');
  const sim = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const s = document.createElement('canvas'); s.width = s.height = 512; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 512, 512); return s.toDataURL(); }, k);
  fs.writeFileSync(path.join(out, 'simge-512.png'), Buffer.from(sim.split(',')[1], 'base64'));
  for (const [ad, alt] of [['tanitim-1024x500.png', 'Koş · Zıpla · Efsane ol'], ['tanitim-1024x500-en.png', 'Run · Jump · Be a legend']]) {
    await p.goto(A + 'dekor/LISANS.txt').catch(() => { });
    await p.setContent(`<style>${YAZI}*{margin:0}body{width:1024px;height:500px;overflow:hidden;background:linear-gradient(90deg,#04101fb0,#04101f00 55%),url('${A}art/title.webp') 78% 50%/cover}div{position:absolute;left:44px;top:96px}h1{font:800 104px/.98 C,serif;color:#ffd75e;-webkit-text-stroke:16px #1a1230;paint-order:stroke fill;letter-spacing:2px}p{font:800 27px/1.4 C,serif;color:#fff;-webkit-text-stroke:8px #1a1230;paint-order:stroke fill;margin-top:18px;white-space:nowrap}</style><div><h1>EFSANE<br>YOLU</h1><p>${alt.toLocaleUpperCase(ad.includes('-en') ? 'en' : 'tr')}</p></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: path.join(out, ad) });
  }
}
fs.mkdirSync(out, { recursive: true });
const is = [...(SEC ? [] : [kapak]), ...(YAL === 'kapak' ? [] : ['tr', 'en'].flatMap(d => S.filter(s => !SEC || SEC.test(s.ad)).map(s => () => cek(s, d))))];
await Promise.all([1, 2, 3, 4].map(async () => { while (is.length) { const f = is.shift(); try { await f(); } catch (e) { er.push(String(e.message).split('\n')[0]); } } })); await b.close(); console.log('errors', JSON.stringify([...new Set(er)]));
