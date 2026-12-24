// Rastgele dokunan tarama robotu: node rpg-maymun.mjs <index.html> <saniye=45> <kaç sayfa=3> [tr-TR|en-US]
// Orta/ileri seviye kayıtla ekrandaki düğmelere rastgele basar; kod hatası, NaN/undefined yazı, bozuk kayıt ve ekran taşması arar.
import { createRequire } from 'module'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [html, sn = '45', kac = '3', dil = 'tr-TR'] = process.argv.slice(2);
const b = await chromium.launch(); const bulgu = new Map(); const ekle = (k, d) => { if (!bulgu.has(k)) bulgu.set(k, d) };
let top = 0; const denenen = new Set();
await Promise.all([...Array(+kac)].map(async (_, i) => {
  const ctx = await b.newContext({ viewport: { width: [390, 360, 412][i % 3], height: [844, 640, 915][i % 3] }, hasTouch: true, isMobile: true, locale: dil });
  const p = await ctx.newPage(); let son = '';
  p.on('pageerror', e => ekle('HATA ' + e.message, son + ' | ' + String(e.stack).split('\n').slice(1, 4).join(' ')));
  await p.addInitScript(() => { window.__noTitle = 1; window.__allTabs = 1; Object.defineProperty(window, 'S3D', { get() { return undefined }, set() { } }) });
  await p.goto('file://' + path.resolve(html)); await p.waitForTimeout(400);
  await p.evaluate(i => {
    ACT.pickCls(['war', 'mag', 'asn', 'arc'][i % 4]); closeSheet(); const z = [2, 5, 8][i % 3];
    S.lvl = [14, 45, 120][i % 3]; S.pts = 20; S.gold = 1e9; S.gems = 5000; S.ess = 5000; for (let k = 0; k <= z; k++) { S.maxF[k] = 30; S.floors[k] = 30 } S.zone = z; S.floors[z] = S.maxF[z] = 7;
    calc(); for (let k = 0; k < 30; k++) giveItem(makeItem(G(), k % 4)); nemNew(M.n, M.e, G(), 'g1'); const n = nemNew('Goblin', '👺', G(), 'boss'); n.rk = 5; S.hp = P.hp; save(); updAll()
  }, i);
  const bit = Date.now() + sn * 1000;
  while (Date.now() < bit) {
    const r = await p.evaluate(i => {
      const kac = /^(set3d|reset|resetGo|wipe|lang|setLang|bkFile|restore|impo|bkLoad|share)/i;
      const g = [...document.querySelectorAll('[data-a],#tabs [data-v]')].filter(e => { if (e.disabled || kac.test(e.dataset.a || '')) return false; const q = e.getBoundingClientRect(); if (!q.width || !q.height || q.bottom < 0 || q.top > innerHeight * 3) return false; const h = document.querySelector('#sheetBg.on'); return !h || h.contains(e) || Math.random() < .02 });
      let ad = ''; if (g.length) { const e = g[Math.floor(Math.random() * g.length)]; ad = (e.dataset.a || 'sekme') + ':' + (e.dataset.v || ''); window.__son = ad; e.click() } if (Math.random() < .08) window.__onBack(); if (Math.random() < .03 && !dead && M && !M.dead) die();
      if (Math.random() < .02) { S.gold = 1e9; S.gems = 5000; S.ess = 5000 }
      const k = []; const y = document.body.innerText.match(/.{0,30}(undefined|NaN|\[object|Infinity|null).{0,30}/); if (y) k.push('YAZI ' + y[0]);
      if (LANG === 'en') { const t = document.body.innerText.split('\n').find(x => /[ğşıİĞŞ]/.test(x) && !/Türkçe/.test(x)); if (t) k.push('TÜRKÇE KALMIŞ ' + t.slice(0, 80)) } const gez = (o, yol) => { for (const a in o) { const v = o[a]; if (typeof v === 'number' && !isFinite(v)) k.push('KAYIT ' + yol + a); else if (typeof v === 'number' && v < 0 && /gold|gems|ess|potions|pts/.test(a)) k.push('EKSİ ' + yol + a + '=' + v); else if (v && typeof v === 'object') gez(v, Array.isArray(o) ? yol + '#.' : yol + a + '.') } }; gez(S, 'S.');
      const s = document.querySelector('#sheetBg.on #sheet'); if (s && s.scrollWidth > s.clientWidth + 2) k.push('TAŞMA pencere ' + s.innerText.slice(0, 30)); if (document.documentElement.scrollWidth > innerWidth + 2) k.push('TAŞMA sayfa ' + tab);
      return { ad, k, tek: M ? '' : 'canavar yok' }
    }, i).catch(e => ({ ad: 'x', k: ['ÇAĞRI ' + e.message.split('\n')[0]] }));
    son = r.ad; denenen.add(r.ad.split(':')[0]); top++; r.k.forEach(k => ekle(k, r.ad)); await p.waitForTimeout(25);
  }
  // oyun hâlâ yürüyor mu? (pencereler kapanınca savaş sürmeli)
  await p.evaluate(() => { const kapat = () => { for (let k = 0; k < 25; k++) { if (document.querySelector('#leg.on')) ACT.legClose(); if (!document.querySelector('#sheetBg.on')) break; const d = sheetLock && [...document.querySelectorAll('#sheet [data-a]')].pop(); d ? d.click() : closeSheet() } }; window.__kapat = kapat; kapat(); if (busyMode()) { clearModes(); spawn() } if (dead) ACT.revive(); go('battle'); S.autoAtk = true; P.atk = 1e30; window.__k = S.tot.kills; if (!aaOpen()) window.__vur = setInterval(() => attack(1), 500) }); // kayıt sıfırlandıysa oto saldırı kilitli: elle vur
  await p.waitForTimeout(6000); const y = await p.evaluate(() => { __kapat(); return { k: S.tot.kills - __k, lvl: S.lvl, aa: aaOpen(), paused: paused(),  m: M && { n: M.n, hp: M.hp, dead: M.dead }, dead, busy: busyMode() } });
  console.log('son durum', JSON.stringify(y));
  if (!y.k && !y.busy) ekle('TAKILMA savaş yürümüyor', JSON.stringify(y));
}));
console.log(top + ' dokunuş, ' + denenen.size + ' farklı düğme'); for (const [k, d] of bulgu) console.log('- ' + k.slice(0, 200) + '  ← ' + d.slice(0, 300)); console.log(bulgu.size ? 'errors ' + bulgu.size : 'errors []'); await b.close();
