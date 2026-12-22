// Efsane Yolu görünüm çekimi: node yan-cekim.mjs <index.html> <klasör> [SV.spr değeri] [sahne,sahne…] [ek js dosyası]
// Oyunu sabit sahnelerde dondurup aynı kadrajdan resim alır (önce/sonra karşılaştırması için).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path'; import fs from 'fs';
const html = path.resolve(process.argv[2]), out = process.argv[3], spr = process.argv[4] ?? '1';
fs.mkdirSync(out, { recursive: true });
const ek = process.argv[6] ? fs.readFileSync(process.argv[6], 'utf8') : '';
const S = {
  orman: { ch: 0, cls: 'war', en: ['slime', 'archer'] },
  siniflar: { ch: 0, sinif: 1, en: [] },
  dusman1: { ch: 0, en: ['slime', 'bat', 'spider', 'beetle', 'archer', 'imp', 'knight', 'mimic', 'wolf'] },
  dusman2: { ch: 0, en: ['frog', 'mummy', 'harpy', 'spore', 'shade', 'star', 'crab', 'jelly', 'cog'] },
  dusman3: { ch: 0, en: ['clock', 'scorp', 'wisp', 'gob', 'storm', 'skel'] },
  magara: { ch: 1, cls: 'arc', en: ['spider', 'beetle'] }, lav: { ch: 2, cls: 'war', en: ['imp', 'knight'] },
  buz: { ch: 4, cls: 'mag', en: ['wolf', 'slime'] }, col: { ch: 6, cls: 'asn', en: ['mummy', 'scorp'] },
  gok: { ch: 7, cls: 'war', en: ['harpy'] }, mercan: { ch: 13, cls: 'arc', en: ['crab', 'jelly'] },
  boss0: { ch: 0, boss: 1 }, boss1: { ch: 1, boss: 1 }, boss4: { ch: 4, boss: 1 }, boss13: { ch: 13, boss: 1 }, boss20: { ch: 20, boss: 1 },
  baslik: { ui: 'title' }, koy: { ui: 'town' }, harita: { ui: 'chap' }, canta: { ui: 'bag' }, hikaye: { story: 'i0' }
};
const sec = process.argv[5] ? process.argv[5].split(',') : Object.keys(S);
const errors = [], b = await chromium.launch();
async function cek(ad) {
  const s = S[ad]; const pg = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, locale: 'tr-TR' })).newPage();
  pg.on('pageerror', e => errors.push(ad + ': ' + e.message));
  await pg.goto('file:///' + html.replace(/\\/g, '/')); await pg.waitForTimeout(1900);
  await pg.evaluate(v => { SV.spr = +v; SV.talk = 0; document.getElementById('load')?.remove(); }, spr);
  if (ek) await pg.addScriptTag({ content: ek });
  if (s.ui) { await pg.evaluate(u => { SV.gold = 5000; for (const i of [0, 1, 2]) { SV.lvs[i].done = 1; SV.lvs[i].star = 7; } SV.town = { d: 3, a: 2, t: 1, h: 5, m: 4 }; const r = mulbe(7); for (let i = 0; i < 9; i++) { const it = mkItem(3); it.r = i % 5; SV.bag && SV.bag.push(it); } function mulbe() { } if (u !== 'title') showScr(u); else showScr('title'); }, s.ui).catch(e => errors.push(ad + ': ' + e.message)); }
  else if (s.story) { await pg.evaluate(k => { showScr && 0; playStory(k, () => { }); }, s.story); }
  else {
    await pg.evaluate(async s => {
      const $a = a => document.querySelector(a); SV.seen = SV.seen || {}; if (Array.isArray(SV.seen)) for (const k in STORY) SV.seen.push(k); else for (const k in STORY) SV.seen[k] = 1;
      for (let i = 0; i < SV.lvs.length; i++) SV.lvs[i].done = 1; if (s.cls) SV.cls = s.cls; MCH = s.ch;
    }, s);
    await pg.evaluate(n => ACT.go(n), s.ch); await pg.waitForTimeout(500);
    if (await pg.evaluate(() => state) === 'story') { await pg.evaluate(() => storyEnd()); await pg.waitForTimeout(300); }
    if (s.boss) { await pg.evaluate(() => { P.inv = 99; P.x = (L.arena.x0 - 2) * TS; P.y = (GT) * TS - P.h - 2; P.vx = P.vy = 0; cam.x = P.x - cam.w / 2; I.r = 1; }); await pg.waitForTimeout(1500); await pg.evaluate(() => { I.r = 0; P.inv = 99; }); await pg.waitForTimeout(2600);
      await pg.evaluate(() => { const B = G.boss; if (B) { PRJ.length = 0; B.st = 'walk'; P.x = B.x - 150; P.y = GT * TS - P.h; P.face = 1; P.inv = 0; P.dashT = 0; P.on = true; B.face = -1; cam.x = P.x - cam.w * .3; } }); }
    else await pg.evaluate(s => { // düz zemin bul, düşmanları sıraya diz
      let x0 = 4; const ok = x => { for (let i = 0; i < 13; i++) if (tile(x + i, GT) !== 1 || tile(x + i, GT - 1) !== 0 || tile(x + i, GT - 2) !== 0) return false; return true; };
      while (!ok(x0) && x0 < 160) x0++; window.__x0 = x0; ENS.length = 0; P.x = (x0 + 1) * TS; P.y = GT * TS - P.h; P.vx = P.vy = 0; P.on = true; P.face = 1; P.inv = 0;
      const n = s.en.length, st = s.en.length > 3 ? 1.5 : 3; s.en.forEach((t, i) => { const e = mkEnemy({ t, x: (x0 + (n > 3 ? 2.6 : 4.5) + i * st * (n > 6 ? .78 : 1)) * TS, y: (GT - 1) * TS }); e.y = FLY && FLY[t] || e.fly ? (GT - 3) * TS : GT * TS - e.h; if (t === 'spider') e.y = GT * TS - e.h; if (t === 'mimic') { e.st = 'chase'; } e.on = true; e.face = -1; ENS.push(e); });
      cam.x = Math.max(0, (x0 - 1.2) * TS); cam.y = LH * TS - cam.h;
    }, s);
    await pg.evaluate(() => { paused = true; for (const q of ['touch', 'hint', 'msg', 'talk', 'toast']) { const e = document.getElementById(q); if (e) e.style.visibility = 'hidden'; } }).catch(e => errors.push(ad + ' ' + e.message));
    if (s.sinif) for (const k of ['war', 'arc', 'mag', 'asn']) await pg.evaluate(k => { SV.cls = k; sprImg(SPH[k]); }, k);
  }
  await pg.evaluate(async () => { for (let i = 0; i < 40; i++) { const o = Object.values(SPI); if (o.every(q => q.ok || q.bad)) break; await new Promise(r => setTimeout(r, 100)); } }); await pg.waitForTimeout(400);
  if (s.sinif) await pg.evaluate(() => { const _d = drawHero; let i = 0; window.__sn = 1; drawHero = function (p, g) { if (p !== P) return _d(p, g); const c0 = SV.cls; ['war', 'arc', 'mag', 'asn'].forEach((k, j) => { SV.cls = k; const q = Object.assign({}, p, { x: p.x + j * 88, y: p.y }); _d(q); _d(Object.assign({}, q, { x: q.x + 36, vx: 190, rp: 1.1 })); }); SV.cls = c0; }; });
  await pg.waitForTimeout(200); await pg.screenshot({ path: path.join(out, ad + '.png') }); await pg.context().close();
}
const kuyruk = sec.slice(); await Promise.all(Array.from({ length: 5 }, async () => { while (kuyruk.length) { const a = kuyruk.shift(); try { await cek(a); } catch (e) { errors.push(a + ': ' + e.message.split('\n')[0]); } } }));
await b.close(); console.log('errors', JSON.stringify(errors));
