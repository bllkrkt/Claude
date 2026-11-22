// Gece Kaçağı uçtan uca test: açılış → hikâye → ilk yarış → menüler → farklı yarış türleri
// Kullanım: node yaris-e2e.mjs ../yaris/src/main/assets/index.html <çıktı klasörü>
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import path from 'path';
const html = path.resolve(process.argv[2] || '../yaris/src/main/assets/index.html');
const out = process.argv[3] || '/tmp/yaris-test';
const HIZLI = !!process.env.HIZLI;
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 860, height: 400 } });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
// gerçek dokular/modeller dosyadan (file://) yüklenemez: küçük bir yerel sunucu aç
const http = require('http'), fs = require('fs');
const root = path.dirname(html);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
await new Promise(r => srv.on('listening', r));
await page.goto('http://127.0.0.1:' + srv.address().port + '/' + path.basename(html));
await page.waitForFunction(() => document.getElementById('tapStart').textContent.indexOf('DOKUN') >= 0, null, { timeout: 90000 });
console.log('varlıklar', await page.evaluate(() => window.VARLIK && window.VARLIK.ready));
await page.waitForTimeout(1500);
const shot = async n => { if (!HIZLI) await page.screenshot({ path: `${out}/${n}.png` }); };
await shot('01-acilis');
await page.click('#title');
await page.waitForTimeout(400);
await shot('02-hikaye');
await page.click('#dlgSkip');
await page.waitForTimeout(2500);
// ilk yarış başladı mı
const dbg = () => page.evaluate(() => window.YARIS._dbg());
console.log('yarış', JSON.stringify(await dbg()));
await page.waitForTimeout(4200);
await page.keyboard.down('ArrowUp');
await page.waitForTimeout(3000);
await shot('03-yaris');
await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(1500); await page.keyboard.up('ShiftLeft');
await shot('04-nitro');
console.log('3 sn sonra', JSON.stringify(await dbg()));
await page.keyboard.up('ArrowUp');
// yarışı otomatik pilotla hızlıca bitir: oyuncuyu bitişe ışınla
await page.evaluate(() => { const R = window.YARIS.R; R.player.lap = R.laps - 1; R.player.s = R.T.L - 30; });
await page.keyboard.down('ArrowUp');
await page.waitForFunction(() => document.getElementById('res').classList.contains('on'), null, { timeout: 150000 }).catch(() => {}); // yavaş makinede oyun zamanı çok yavaş akar
await page.keyboard.up('ArrowUp');
console.log('bitiş', JSON.stringify(await dbg()), JSON.stringify(errors.slice(0,3)));
await shot('05-sonuc');
{ const k = await page.evaluate(() => window.IKON ? window.IKON.find() : ['IKON yok']); if (k.length) errors.push('emoji: ' + k.slice(0, 5).join(' | ')); }
console.log('sonuç ekranı', await page.evaluate(() => document.getElementById('res').classList.contains('on')), await page.evaluate(() => document.getElementById('resBig').textContent));
await page.click('#rCont');
await page.waitForTimeout(300);
await page.click('#dlgSkip').catch(() => {});
await page.waitForTimeout(600);
await page.evaluate(() => window.A.closeModal());
for (const t of ['kariyer', 'hizli', 'serbest', 'meydan', 'rekor', 'garaj', 'gunluk', 'basarim', 'ayar']) {
  await page.evaluate(t => window.A.tab(t), t);
  await page.waitForTimeout(250);
  await shot('06-menu-' + t);
  { const k = await page.evaluate(() => window.IKON ? window.IKON.find() : ['IKON yok']); if (k.length) errors.push('emoji: ' + k.slice(0, 5).join(' | ')); }
}
await page.evaluate(() => { window.A.tab('garaj'); window.A.gt('gorunum'); });
await page.evaluate(() => { window.A.dr('vinyl', 3); window.A.dr('neon', 2); window.A.dr('spoiler', 4); window.A.dr('kit', 2); });
await page.waitForTimeout(400);
await shot('07-garaj-gorunum');
await page.evaluate(() => window.A.drUndo());
// tüm yarış türlerini kısa kısa dene
const types = [['drag', 'l4'], ['eleme', 'l3'], ['hiz', 'l5'], ['gise', 'l2'], ['drift', 'l1'], ['kovala', 'l2'], ['kacis', 'm2'], ['sprint', 'd2'], ['devre', 'h1']];
for (const [tip, pist] of types) {
  await page.evaluate(([tip, pist]) => {
    const A = window.A; A.S.kar.rakip = 1; // tüm bölgeler açık
    A.tab('hizli'); A.qr('tip', tip); const tr = window.VERI.TRACKS.find(t => t.id === pist); A.qr('bolge', tr.bolge); A.qr('pist', pist);
    if (tip === 'devre' || tip === 'sprint') { A.qr('hava', 'yagmur'); A.qr('polis', 3); }
    if (tip === 'drift') A.qr('saat', 'gunduz');
    if (tip === 'hiz') A.qr('saat', 'aksam');
    A.qrStart();
  }, [tip, pist]);
  await page.waitForTimeout(5000);
  await page.keyboard.down('ArrowUp');
  if (tip === 'drag') { for (let i = 0; i < 4; i++) { await page.waitForTimeout(700); await page.keyboard.press('KeyQ'); } }
  else if (tip === 'drift') { await page.keyboard.down('ArrowLeft'); await page.keyboard.down('Space'); await page.waitForTimeout(1500); await page.keyboard.up('Space'); await page.keyboard.up('ArrowLeft'); }
  else await page.waitForTimeout(2500);
  if (tip === 'kovala' || tip === 'kacis') await page.evaluate(() => { const R = window.YARIS.R; R.purs.heat = 4; R.purs.blockT = 0; R.purs.heatT = 0; });
  await page.waitForTimeout(1500);
  await shot('08-' + tip);
  { const k = await page.evaluate(() => window.IKON ? window.IKON.find() : ['IKON yok']); if (k.length) errors.push('emoji: ' + k.slice(0, 5).join(' | ')); }
  const d = await dbg();
  console.log(tip, JSON.stringify(d));
  await page.keyboard.up('ArrowUp');
  await page.evaluate(() => { window.YARIS.stopRace(); window.A.goMenu(); });
}
// serbest sürüş
await page.evaluate(() => { window.A.tab('serbest'); window.A.frStart(); });
await page.waitForTimeout(2500);
await page.keyboard.down('ArrowUp'); await page.waitForTimeout(3000); await page.keyboard.up('ArrowUp');
await shot('09-serbest');
console.log('serbest', JSON.stringify(await dbg()));
// v7: gizli parça topla, engel kır, hasar
const v7 = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const R = window.YARIS.R, ex = R.ex, pl = R.player, o = { parca: ex.tokens.length, engel: ex.props.length };
  const t = ex.tokens.find(t => !t.sc && !t.hava);
  if (t) { pl.sc = null; pl.s = t.s - 1; pl.d = t.d; pl.v = 10; await wait(700); }
  o.bulunan = ex.kolHave; o.kayit = (window.A.S.kol[R.cfg.koleksiyon.bolge] || []).length;
  const p = ex.props.find(p => !p.sc && p.alive);
  if (p) { pl.s = p.s - 5; pl.d = p.d; pl.v = 30; pl.a = 0; await wait(900); }
  o.kirik = ex.kirik; o.hasar = +(pl.dmg || 0).toFixed(3);
  return o;
});
console.log('v7 serbest', JSON.stringify(v7));
await shot('10-kirik');
await page.evaluate(() => { window.YARIS.stopRace(); window.A.goMenu(); });
// v10: yarış içi ayarlar (duraklat → AYARLAR): trafik, elle vites
await page.evaluate(() => { const A = window.A; A.tab('hizli'); A.qr('tip', 'sprint'); A.qr('pist', 'l2'); A.qrStart(); });
await page.waitForTimeout(5000);
const v10 = await page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), A = window.A, R = window.YARIS.R, o = { t0: R.traffic.length };
  window.onPauseReq(); await wait(200); document.getElementById('pSet').click(); await wait(200);
  o.modal = document.getElementById('mbox').querySelectorAll('.o').length;
  A.set('trafik', 2.4); A.set('vites', 'manuel'); await wait(200);
  o.t1 = R.traffic.length; o.vitesTus = !!document.getElementById('c-gup'); o.modalHala = document.getElementById('modal').classList.contains('on');
  A.closeModal(); window.onPauseReq(); await wait(300);
  for (let i = 0; i < 3; i++) { window.YARIS.input.gUp = 1; await wait(150); }
  o.vites = R.player.gear;
  A.set('trafik', 1); A.set('vites', 'oto'); o.t2 = R.traffic.length;
  return o;
});
console.log('v10 ayar', JSON.stringify(v10));
await page.evaluate(() => { window.YARIS.stopRace(); window.A.goMenu(); });
// v7: hayalet yarış (döngü pistinde turları ışınlayarak bitir)
await page.evaluate(() => window.A.ttStart('l3'));
await page.waitForTimeout(5200);
await page.keyboard.down('ArrowUp');
for (let lap = 0; lap < 3; lap++) {
  await page.waitForTimeout(7000);
  await page.evaluate(() => { const R = window.YARIS.R; if (R && !R.finished) { R.player.sc = null; R.player.s = R.T.L - 25; R.player.d = 0; R.player.v = 45; } });
}
await page.waitForFunction(() => document.getElementById('res').classList.contains('on'), null, { timeout: 150000 }).catch(() => {}); // yavaş makinede oyun zamanı çok yavaş akar
await page.keyboard.up('ArrowUp');
console.log('hayalet 1', await page.evaluate(() => JSON.stringify({ rek: window.A.S.rek.l3, gh: !!window.EKSTRA.ghostOf('l3'), t: document.getElementById('resBig').textContent })));
await page.evaluate(() => { window.YARIS.stopRace(); window.A.ttStart('l3'); });
await page.waitForTimeout(5200);
await page.keyboard.down('ArrowUp'); await page.waitForTimeout(3000);
await shot('11-hayalet');
console.log('hayalet 2', await page.evaluate(() => JSON.stringify({ ghost: !!window.YARIS.R.ex.ghost, vis: window.YARIS.R.ex.ghost && window.YARIS.R.ex.ghost.m.visible, goal: document.getElementById('hud-goal').textContent })));
await page.keyboard.up('ArrowUp');
await page.evaluate(() => { window.YARIS.stopRace(); window.A.goMenu(); });
// v15: açık şehir — aç, sür, kovalamaca, takip kırıcı, duraklat → çık
{
  await page.evaluate(() => { window.A.goMenu(); window.A.tab('serbest'); window.A.cityStart(); });
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => {
    const SH = window.SEHIR, I = window.YARIS.input, C = SH.C, D = SH._dbg; if (!C) return 'şehir açılmadı';
    for (const k in I) I[k] = 0; I.gas = 1; I.steer = 0.3; SH._fast(4); I.steer = 0;
    D.startPursuit(2, 'test'); C.purs.spawnT = 0; SH._fast(6);
    const b = C.map.breakers[0], pl = C.player; pl.x = b.x - b.sx * 2; pl.z = b.z - b.sz * 2; pl.v = 25; SH._fast(0.5);
    const ok = isFinite(pl.x) && isFinite(pl.z);
    return { ok, trafik: C.traffic.length, polis: C.cops.length, takip: !!C.purs, kirici: !b.up, bina: C.map.boxes.length };
  });
  console.log('şehir', JSON.stringify(r));
  await shot('30-sehir');
  await page.evaluate(() => window.onPauseReq()); await page.waitForTimeout(200); await page.click('#pQuit'); await page.waitForTimeout(800);
  console.log('şehirden çıkış', await page.evaluate(() => !window.YARIS.active && !window.SEHIR.C));
}
// v17: kariyer şehri — etkinlik noktası → yarış → bitir → şehre dön (iki kez), çivili şerit, barikat
{
  const W = ms => page.waitForTimeout(ms);
  await page.evaluate(() => { window.A.goMenu('kariyer'); window.A.cityCareer(); });
  await W(2500);
  const bilgi = await page.evaluate(() => { const C = window.SEHIR.C; return C && { n: C.events.length, tipler: C.events.map(e => e.tip).join(','), gps: document.getElementById('hud-gps').style.display !== 'none' }; });
  console.log('kariyer şehri', JSON.stringify(bilgi));
  if (!bilgi || !bilgi.n) errors.push('kariyer şehrinde etkinlik yok');
  for (let tur = 0; tur < 2; tur++) {
    // bitmemiş bir yarış noktasının içine ışınla, dur → pencere açılmalı
    const id = await page.evaluate(t => {
      const C = window.SEHIR.C, evs = C.events.filter(e => e.tip === 'ev' && !['kovala', 'kacis', 'drift', 'gise'].includes((window.VERI.careerEvents().find(x => x.id === e.id) || {}).tip));
      const e = evs[t % evs.length], pl = C.player; pl.x = e.x; pl.z = e.z; pl.v = 0; return e.id;
    }, tur);
    await W(1500);
    const acik = await page.evaluate(() => document.getElementById('modal').classList.contains('on') && !!document.getElementById('evGo'));
    if (!acik) { errors.push('etkinlik penceresi açılmadı ' + id); break; }
    await page.evaluate(() => document.getElementById('evGo').click());
    await W(1500);
    for (let i = 0; i < 6; i++) { if (await page.evaluate(() => document.getElementById('dlg').classList.contains('on'))) { await page.evaluate(() => document.getElementById('dlgSkip').click()); await W(600); } }
    const yaris = await page.evaluate(() => !!window.YARIS.R && !window.SEHIR.C);
    if (!yaris) { errors.push('şehirden yarış başlamadı ' + id); break; }
    await page.waitForFunction(() => window.YARIS.R && window.YARIS.R.phase === 'yaris', null, { timeout: 120000 }).catch(() => {});
    await page.evaluate(() => { const R = window.YARIS.R; R.player.lap = R.laps - 1; R.player.s = R.T.loop ? R.T.L - 30 : R.finishS - 30; window.YARIS._fast && window.YARIS._fast(6, 1); });
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(() => document.getElementById('res').classList.contains('on'), null, { timeout: 150000 }).catch(() => {});
    await page.keyboard.up('ArrowUp');
    const son = await page.evaluate(() => document.getElementById('resBig').textContent);
    await page.evaluate(() => document.getElementById('rCont').click());
    await W(2500);
    for (let i = 0; i < 6; i++) { if (await page.evaluate(() => document.getElementById('dlg').classList.contains('on'))) { await page.evaluate(() => document.getElementById('dlgSkip').click()); await W(600); } }
    const geri = await page.evaluate(i => { const C = window.SEHIR.C, e = C && C.events.find(x => x.id === i); return { sehir: !!C, yakin: e ? Math.round(Math.hypot(C.player.x - e.x, C.player.z - e.z)) : -1, bitti: !!window.A.S.kar.bitti[i] }; }, id);
    console.log('şehir yarışı ' + (tur + 1), id, son, JSON.stringify(geri));
    if (!geri.sehir) { errors.push('yarıştan sonra şehre dönülmedi'); break; }
  }
  // v21: sokak yarışı — noktaya gir, başlat, rakipler sürsün, kontrol noktalarından geç, sonuç kayda geçsin
  {
    const sid = await page.evaluate(() => { const C = window.SEHIR.C, e = C.events.find(x => x.tip === 'sokak'); if (!e) return null; const pl = C.player; pl.x = e.x; pl.z = e.z; pl.v = 0; return e.id; });
    if (!sid) errors.push('sokak yarışı noktası yok');
    else {
      await W(1500);
      await page.evaluate(() => document.getElementById('evGo') && document.getElementById('evGo').click());
      await W(500);
      const sr = await page.evaluate(() => {
        const SH = window.SEHIR, C = SH.C; if (!C.sr) return { basladi: false };
        const I = window.YARIS.input; for (const k in I) I[k] = 0;
        SH._fast(4.2); const faz = C.sr.phase;
        SH._fast(8); const ilerleyen = C.sr.racers.filter(c => c.k > 0 || Math.hypot(c.x - C.sr.sx, c.z - C.sr.sz) > 40).length;
        const n = C.sr.nodes.length; let guv = 0;
        while (C.sr && guv++ < 40) { const nd = C.sr.nodes[C.sr.k]; C.player.x = nd.x; C.player.z = nd.z; C.player.v = 10; SH._fast(0.1); }
        return { basladi: true, faz, rakip: 3, ilerleyen, kontrol: n, bitti: !C.sr };
      });
      await W(500);
      const kayit = await page.evaluate(i => window.A.S.kar.sokak[i], sid);
      console.log('sokak yarışı', sid, JSON.stringify(sr), 'kayıt', kayit);
      if (!sr.basladi || !sr.bitti || kayit == null) errors.push('sokak yarışı akışı bozuk');
    }
  }
  // yüksek aranmada barikat + çivili şerit
  const civi = await page.evaluate(() => {
    const SH = window.SEHIR, C = SH.C, D = SH._dbg, I = window.YARIS.input; if (!C) return null;
    for (const k in I) I[k] = 0;
    D.startPursuit(4, 'test'); C.purs.blockT = 0; window.VERI.HEAT[4].civi = 1;
    const pl = C.player; pl.v = 20; let n = 0;
    for (let i = 0; i < 30 && !C.spikes.length; i++) { C.purs.blockT = 0; SH._fast(0.2); n++; }
    window.VERI.HEAT[4].civi = 0.6;
    const sp = C.spikes[0]; if (!sp) return { spikes: 0, tries: n, blocks: (C.blocks || []).length };
    pl.x = sp.x; pl.z = sp.z; pl.v = 15; SH._fast(0.1);
    return { spikes: C.spikes.length, patlak: pl.flat > 0, scan: document.getElementById('hud-scan').textContent.slice(0, 40) };
  });
  console.log('çivili şerit', JSON.stringify(civi));
  await page.evaluate(() => window.onPauseReq()); await W(200); await page.click('#pQuit'); await W(800);
}
// kayıt geri yükleme
await page.reload(); await page.waitForFunction(() => document.getElementById('tapStart').textContent.indexOf('DOKUN') >= 0, null, { timeout: 90000 });
console.log('kayıt', await page.evaluate(() => JSON.stringify({ para: window.A.S.para, bitti: Object.keys(window.A.S.kar.bitti).length, ilk: window.A.S.ilk })));
console.log('errors', JSON.stringify(errors.slice(0, 10)));
await browser.close(); srv.close();
