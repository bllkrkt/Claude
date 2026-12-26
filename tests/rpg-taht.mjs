// Taht düzeni (ezeli düşman) + sezon yolu testi: node rpg-taht.mjs <index.html> <çıktı klasörü> [3b]   (3b: ekran görüntüleri de alınır)
import { createRequire } from 'module'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [html, out = '.', uc] = process.argv.slice(2); const errors = []; const ok = (c, m) => { if (!c) errors.push(m) };
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'tr-TR' }); const p = await ctx.newPage();
p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) });
await p.addInitScript(uc => { window.__noTitle = 1; window.__allTabs = 1; window.__noAnim = 1; if (!uc) Object.defineProperty(window, 'S3D', { get() { return undefined }, set() { } }) }, uc);
const url = 'file://' + path.resolve(html); await p.goto(url); await p.waitForTimeout(500);
const E = (f, a) => p.evaluate(f, a); const temiz = () => E(() => { for (let k = 0; k < 12; k++) { Q.length = 0; if (document.querySelector('#leg.on')) ACT.legClose(); closeSheet() } });
await E(() => { ACT.pickCls('war'); S.lvl = 40; S.set.fx = 2; S.autoAtk = false; S.sez.p = 0; S.sez.st = 0; S.sez.b = 3000; for (let i = 0; i < 6; i++) giveItem(makeItem(20, 2)); ACT.eqBest && ACT.eqBest(); calc(); S.hp = P.hp }); await p.waitForTimeout(900); await temiz();
// taht: 4→5 yükselince tek Derebeyi, adam toplama
ok(await E(() => { const o = nemNew('Goblin', '👺', 20, 'boss'); o.rk = 4; nemRankUp(o); return nemLord() === o && o.rk === 5 }), 'tahta çıkmadı');
ok(await E(() => { S.nem.rt = 0; nemCourt(); return nemFol().length === 1 && S.nem.list.length === 2 }), 'adam toplamadı');
ok(await E(() => { nemCourt(); return S.nem.list.length === 2 }), '20 saat dolmadan yine adam topladı');
ok(await E(() => { for (let i = 0; i < 40; i++) { const r = S.nem.list.find(x => x.rk < 5); r.rk = 4; nemRankUp(r); if (S.nem.list.filter(x => x.rk > 4).length !== 1) return false } return true }), 'iki Derebeyi oldu');
// adamları güç verir, casus düşürür, yara izi düşürür
ok(await E(() => { const l = nemLord(); l.tr = []; l.sc = 0; S.nem.spy = 0; const a = nemMon(l).max; const sv = S.nem.list; S.nem.list = [l]; const c = nemMon(l).max; S.nem.list = sv; S.nem.spy = 2; const d = nemMon(l).max; S.nem.spy = 0; l.sc = 3; const e = nemMon(l).max; l.sc = 0; return Math.abs(a / c - 1.12) < .01 && Math.abs(d / a - .7) < .01 && Math.abs(e / a - .82) < .01 }), 'güç hesabı yanlış');
// kaçınca yara
await E(() => { const n = nemFol()[0]; n.sc = 0; nemGo(n.id); }); await p.waitForTimeout(uc ? 3500 : 300);
ok(await E(() => { const n = nemGet(M.nem); M.hp = M.max * .3; nemFlee(); return n.sc === 1 }), 'yara izi oluşmadı'); await p.waitForTimeout(1200);
// adamı yen → bağışla → casus
await E(() => { const n = nemFol()[0]; n.wk = 'tap'; nemGo(n.id) }); await p.waitForTimeout(uc ? 1500 : 200); await E(() => { nemWin() }); await p.waitForFunction(() => document.querySelector('#sheet [data-a=nemSpare]'), null, { timeout: 6000 }).catch(() => errors.push('bağışla düğmesi yok'));
await E(() => { if (document.querySelector('#leg.on')) ACT.legClose() }); if (uc) { await p.waitForTimeout(2500); await p.screenshot({ path: out + '/t1-bagisla.png' }) }
ok(await E(() => { const pw = S.nem.pw; nemLord().wr = 0; const e = document.querySelector('#sheet [data-a=nemSpare]'); e.click(); return S.nem.spy === 1 && nemLord().wr === 1 && S.nem.pw < pw }), 'casus olmadı'); await temiz(); await p.waitForTimeout(1500); await temiz();
// Derebeyi düşer
await E(() => { S.nem.list = [nemLord()]; const a = nemNew('Kurt', '🐺', 20, 'g1'); a.rk = 3; const c = nemNew('Yarasa', '🦇', 20, 'g2'); c.rk = 1; c.sc = 2; nemLord().sc = 2; go('adv') }); await p.waitForTimeout(400);
if (uc) { await p.screenshot({ path: out + '/t2-taht.png' }); await E(() => { document.querySelector('.szr').scrollIntoView({ block: 'start' }) }); await p.waitForTimeout(200); await p.screenshot({ path: out + '/t3-sezon.png' }) }
await E(() => nemGo(nemLord().id)); await p.waitForTimeout(uc ? 4500 : 300); if (uc) await p.screenshot({ path: out + '/t4-derebeyi.png' });
const g0 = await E(() => { S.nem.spy = 1; window.__g = S.gems; Math.random_ = Math.random; Math.random = () => .9; nemWin(); Math.random = Math.random_; return [S.nem.list.map(x => x.rk).join(), S.nem.cr, S.nem.spy] });
ok(g0[0] === '2,1' && g0[1] === 1 && g0[2] === 0, 'taht devrilmesi yanlış: ' + JSON.stringify(g0)); await p.waitForTimeout(1700); await E(() => { if (document.querySelector('#leg.on')) ACT.legClose() }); if (uc) await p.waitForTimeout(2000); if (uc) await p.screenshot({ path: out + '/t5-devrildi.png' }); await temiz(); await p.waitForTimeout(500);
// sezon yolu: 4 basamak, iki kez verilmez, kostüm/parıltı/unvan
ok(await E(() => { S.sez.p = 0; S.sez.st = 0; S.cos.g = {}; S.cos.gs = ''; const t = sezT(S.sez.n), g = S.gems; sezAdd(sezGoal(0) + 1); if (S.sez.st !== 1 || S.gems !== g + 40) return false; sezAdd(5000); const z = S.sez.st === 4 && S.skins[t.k] && S.cos.g[t.k] && S.cos.gs === t.k && S.titles['sz_' + t.k], g2 = S.gems; sezAdd(5000); return !!z && S.gems === g2 }), 'sezon yolu ödülleri yanlış'); await p.waitForTimeout(400);
ok(await E(() => { const e = document.querySelector('#sheet [data-a=sezWear]'); if (!e) return false; e.click(); return S.skin === sezT(S.sez.n).k }), 'kostüm giyilmedi'); await temiz();
// kazanılmamış sezon kostümü elmasla alınamaz
ok(await E(() => { const t = SEZT.find(x => !S.skins[x.k]); const g = S.gems; ACT.skin(t.k); return S.skin !== t.k && S.gems === g }), 'sezon kostümü satın alındı');
// sezon sonu: 1. olunca iki hale
ok(await E(() => { S.sez.n--; S.sez.p = 1e6; const k = sezT(S.sez.n).k; sezCheck(); return S.cos.a.tac && S.cos.a[k] && S.sez.st === 0 && S.sez.best === 1 }), 'sezon sonu halesi yok'); await temiz();
if (uc) { for (const [i, t] of ['kan', 'firt', 'zum', 'yil'].entries()) { await E(([t, c]) => { S.cls = c; S.skins[t] = 1; S.skin = t; S.cos.g[t] = 1; S.cos.gs = t; S.cos.a[t] = 1; S.cos.as = t; calc(); S.hp = P.hp; go('battle'); spawn(); updAll() }, [t, ['war', 'arc', 'mag', 'asn'][i]]); await p.waitForTimeout(2200); await temiz(); await p.screenshot({ path: out + '/k' + i + '.png' }) } }
// kayıt gidip gelir; bozuk alanlar ve eski kayıt açılır
await E(() => { S.cos.as = 'tac'; save(true) }); await p.reload(); await p.waitForTimeout(700); ok(await E(() => S.cos.as === 'tac' && S.nem.cr === 1 && S.sez.st === 0), 'kayıt geri gelmedi'); await temiz();
ok(await E(() => { const o = JSON.parse(JSON.stringify(S)); delete o.cos; delete o.sez.st; delete o.nem.rt; delete o.nem.spy; o.nem.list = [1, 2].map(i => ({ id: i, b: 'Goblin', e: '👺', nm: i, ep: 'g1', rk: 5, k: 1, w: 0, lv: 10 + i, tr: ['tough'], wk: 'tap', lt: Date.now() })); applySave(o); return S.nem.list.filter(x => x.rk > 4).length === 1 && S.cos.gs === '' && S.sez.st === 0 && S.nem.spy === 0 }), 'eski v32 kaydı düzgün geçmedi');
console.log('errors', JSON.stringify(errors)); await b.close(); process.exit(errors.length ? 1 : 0);
