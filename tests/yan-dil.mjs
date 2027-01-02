// Efsane Yolu ilk açılış dil seçimi: node yan-dil.mjs <index.html> <klasör>  → son satır "errors []"
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path'; import fs from 'fs'; import url from 'url';
const U = url.pathToFileURL(path.resolve(process.argv[2] || '../yan/src/main/assets/index.html')).href, out = process.argv[3] || '/tmp/yan-dil';
fs.mkdirSync(out, { recursive: true });
const er = [], b = await chromium.launch(), ok = (x, m) => { if (!x) er.push(m); };
const ac = async (locale, w = 800, h = 360, kayit) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, locale, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => er.push(e.message));
  if (kayit) await p.addInitScript(k => { if (!localStorage.getItem('efsane-yolu-v1')) localStorage.setItem('efsane-yolu-v1', JSON.stringify(k)); }, kayit);
  await p.goto(U); await hazir(p); return p;
};
const hazir = async p => { await p.waitForSelector('#load', { state: 'detached', timeout: 20000 }); await p.waitForTimeout(700); };
const sigar = (p, sec, m) => p.$$eval(sec, E => E.map(e => { const r = e.getBoundingClientRect(); return [e.textContent.slice(0, 20), r.width, r.height, r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight]; })).then(L => L.forEach(l => ok(l[3] && l[1] >= 44 && l[2] >= 43.5, m + ' sığmıyor/küçük: ' + l)));
const S = JSON.stringify;
await Promise.all([
  // yabancı telefon: İngilizce önerilir, seçince İngilizce kalır; seçmeden kapatınca yine sorulur
  (async () => {
    const p = await ac('de-DE'); await p.screenshot({ path: out + '/ilk-en.png' });
    ok(/English/.test(await p.textContent('.btn.gold')), 'öneri İngilizce değil'); ok(!await p.$('#title'), 'başlık erken çıktı');
    await p.evaluate(() => save()); await p.reload(); await hazir(p); ok(await p.$('.dilp'), 'seçmeden kapatınca yeniden sorulmadı');
    await p.tap('[data-v=en]'); await p.waitForSelector('#title'); ok(/Legend Road/.test(await p.textContent('h1')), 'İngilizce açılmadı');
    await p.reload(); await hazir(p); ok(await p.$('#title') && !await p.$('.dilp'), 'ikinci açılışta yine sordu'); await p.screenshot({ path: out + '/baslik-en.png' });
    await p.tap('.tdil'); await hazir(p); ok(/Efsane Yolu/.test(await p.textContent('h1')), 'başlıktaki düğme Türkçeye çevirmedi');
  })(),
  // Türkçe telefon, öbür dili seçme
  (async () => {
    const p = await ac('tr-TR'); await p.screenshot({ path: out + '/ilk-tr.png' }); ok(/Türkçe/.test(await p.textContent('.btn.gold')), 'öneri Türkçe değil');
    await p.tap('[data-v=en]'); await p.waitForLoadState(); await hazir(p); ok(/Legend Road/.test(await p.textContent('h1')), 'TR telefonda İngilizce seçilemedi');
  })(),
  // eski kayıtlar: sorulmaz, dil ve ilerleme aynı
  ...[[{ v: 1, lang: 'tr', gold: 77 }, 'tr'], [{ v: 1, lang: 'en', gold: 77 }, 'en'], [{ v: 1, gold: 77 }, 'tr']].map(async ([k, d]) => {
    const p = await ac('en-US', 800, 360, k); const r = await p.evaluate(() => [SV.lang, SV.gold, !!document.querySelector('#title'), LANG]);
    ok(S(r) === S([d, 77, true, d]), 'eski kayıt ' + S(k) + ' → ' + S(r)); }),
  // ekran boyları
  ...[[640, 320], [800, 360], [915, 412], [1280, 800]].map(async ([w, h]) => {
    const p = await ac('tr-TR', w, h); await sigar(p, '.dilp, .dilp .btn', w + ' dil'); await p.screenshot({ path: `${out}/dil-${w}.png` });
    await p.tap('[data-v=tr]'); await p.waitForSelector('#title'); await p.waitForTimeout(900); await sigar(p, '.tdil', w + ' düğme');
    const u = await p.evaluate(() => { const q = s => document.querySelector(s), a = q('.tdil').getBoundingClientRect(); return [...document.querySelectorAll('#title>*:not(.tdil),.tcol>*,.walr')].filter(e => !e.classList.contains('tcol')).filter(e => { const r = e.getBoundingClientRect(); return r.width && a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; }).map(e => e.className); });
    ok(!u.length, w + ' dil düğmesi üst üste: ' + u); await p.screenshot({ path: `${out}/baslik-${w}.png` }); })
]);
await b.close(); console.log('errors', JSON.stringify(er)); process.exit(er.length ? 1 : 0);
