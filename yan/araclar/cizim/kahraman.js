// İnsan biçimli eklemli kukla ve dört kahraman + köy halkı. Ayak ucu (0,0), sağa bakar, ~46 birim boy.
// z: b gövde sallanması, ln eğim, l1/l2 bacak, k1/k2 diz, a ön kol, s silah, ar arka kol, h kafa, rot/oy tüm gövde dönüşü, yz yüz
function insan(D, K, z) {
  const b = z.b || 0, P = K.p || 1;
  const govde = () => D.g(0, 0, z.ln || 0, () => {
    K.arka && (z.yz === 'x' ? () => { } : K.arka)(D, z, b);
    D.g(3, -20 + b, z.ar ?? .5, () => K.kolA(D, z));
    if (!K.cuppe) { const bacak = (X, a, k, c, c2) => D.g(X, -12.5 + b * .5, a, () => { D.p('M-3.2 -1.5 L3.2 -1.5 L3 5.4 L-3 5.4Z', c); D.g(0, 4.6, k || 0, () => { D.p('M-3 -1.4 L3 -1.4 L2.8 3 L-2.8 3Z', c); D.p('M-3.7 1 L3.4 1 L3.6 4 Q7.4 4.4 7.2 7.9 L-3.9 7.9Z', c2); D.l('M-3.3 2.6 L3.1 2.6', lt(c2, .3), 1.1); }); });
      bacak(3.2, z.l1 || 0, z.k1, dk(K.pant, .2), K.cizme); bacak(-3, z.l2 || 0, z.k2, K.pant, K.cizme); }
    K.govde(D, z, b);
    D.g(1.2, -33.5 + b, z.h || 0, () => K.kafa(D, z));
    K.boyun && K.boyun(D, z, b);
    D.g(-4.4, -21.4 + b, z.a ?? 1, () => K.kolO(D, z));
  });
  const pv = z.pv || 14, ol = z.ol || 1; if (z.rot || z.oy || z.ol) D.g(z.ox || 0, -pv + (z.oy || 0), z.rot || 0, () => D.g(0, pv, 0, govde), [ol, ol]); else govde();
}
// ortak duruşlar: anim, kare, kare sayısı, kahraman ayarı
function durus(an, i, n, S = {}) {
  const t = i / n * TAU, s = Math.sin(t), c = Math.cos(t), al = S.a0 ?? .95, sl = S.s0 ?? -.5, f = i;
  switch (an) {
    case 'idle': return { b: s * .7, l1: -.12, l2: .14, a: al + s * .05, s: sl, ar: .55 - s * .06, sc: t, yz: i === 6 ? 'kap' : 'normal' };
    case 'run': return { b: -Math.abs(c) * 2.4 + .4, ln: .15, l1: -s * .95 - .1, k1: Math.max(0, c) * 1.25 + .1, l2: s * .95 - .1, k2: Math.max(0, -c) * 1.25 + .1, a: (S.ra ?? .85) - s * (S.rs ?? .35), s: S.rw ?? -.8, ar: -.3 + s * .9, sc: t, uc: 1, h: -.06, yz: 'kiz' };
    case 'a1': return { b: ara([0, -1, .5, 1, .8, .4, 0], f), ln: ara([-.12, -.2, .12, .24, .22, .14, .05], f), l1: ara([-.2, -.1, -.55, -.7, -.7, -.5, -.3], f), k1: .1, l2: ara([.2, .3, .5, .6, .6, .45, .3], f), k2: .1, a: ara([-1.6, -2.2, -1.1, .1, .5, .7, .85], f), s: ara([.25, .7, .3, .05, -.05, -.25, -.4], f), ar: ara([.6, 0, 1.4, 2.2, 2.3, 1.6, .8], f), sc: t, uc: 1, yz: 'bag', vf: f };
    case 'a2': return { b: ara([0, -2, -3, .8, 1.2, .8, 0], f), oy: ara([0, -2, -3, 0, 0, 0, 0], f), ln: ara([-.2, -.28, -.05, .34, .36, .25, .1], f), l1: ara([-.3, -.6, -.9, -.8, -.8, -.6, -.3], f), k1: ara([.2, .8, .9, .2, .1, .1, .1], f), l2: ara([.3, .3, .4, .7, .75, .5, .3], f), k2: ara([.1, .6, .8, .1, .1, .1, .1], f), a: ara([-1.8, -2.3, -1.8, -.25, .05, .25, .75], f), s: ara([.4, 1, .45, .05, -.05, -.15, -.35], f), ar: ara([.4, -.4, .8, 2.4, 2.5, 1.8, .8], f), sc: t, uc: 1, yz: 'bag', vf: f, guc: f > 1 && f < 5 };
    case 'sp': return { b: ara([0, 1.5, 0, -1, -1, 1, 1, .3], f), ln: ara([0, -.05, -.1, -.12, -.12, .26, .24, .1], f), l1: ara([-.2, -.4, -.2, -.2, -.2, -.75, -.7, -.3], f), k1: .15, l2: ara([.2, .4, .2, .2, .2, .7, .6, .3], f), k2: .1, a: ara([.9, .2, -1.3, -1.55, -1.55, -.1, 0, .6], f), s: ara([-.3, -.2, 0, 0, 0, 0, 0, -.2], f), ar: ara([.5, 1, -.6, -1, -1, 2.2, 2.2, .9], f), sc: t * 2, uc: 1, yz: 'bag', guc: f > 1 && f < 7, vf: f };
    case 'roll': return { rot: i / n * TAU, oy: 0, pv: 21, ol: .84, b: 3, ln: .25, l1: -1.5, k1: 1.9, l2: -1.1, k2: 1.9, a: .5, s: 2.2, ar: .9, h: .35, sc: t, yz: 'kap', sakla: 1 };
    case 'cr': return { b: 7 + s * .4, ln: .3, l1: -1.05, k1: 1.7, l2: -.5, k2: 1.55, a: .8, s: -.75, ar: .7, h: -.2, sc: t, yz: 'kiz' };
    case 'wal': return { b: -1, ln: -.16, l1: -.7, k1: 1.2, l2: .1, k2: .5, a: -.5, s: 2.4, ar: -.9, h: .1, sc: t, yz: 'kiz', sakla: 1 };
    case 'hit': return { b: ara([0, 1, 1, .4], f), ln: ara([-.14, -.26, -.22, -.08], f), l1: ara([-.5, -.75, -.6, -.3], f), k1: .3, l2: ara([.1, .3, .3, .2], f), k2: .3, a: ara([.3, -.3, 0, .7], f), s: -.6, ar: ara([-.3, -.8, -.4, .3], f), h: -.18, sc: t, yz: 'aci' };
    case 'die': return { ox: ara([0, 2, 6, 11, 15, 15, 15, 15], f), oy: ara([0, -4, -4, -1, 3, 2.2, 3, 3], f), rot: ara([-.15, -.5, -.95, -1.35, -1.52, -1.45, -1.5, -1.5], f), l1: ara([-.5, -.9, -.8, -.4, -.2, -.2, -.15, -.15], f), k1: ara([.4, .7, .5, .3, .2, .1, .1, .1], f), l2: ara([0, -.2, -.1, .1, .1, .1, .1, .1], f), k2: .3, a: ara([0, -.9, -.8, .2, .9, 1.1, 1.1, 1.1], f), s: ara([-.4, .2, .5, .5, .5, .4, .4, .4], f), ar: ara([-.4, -1, -1.2, -1, -.5, -.3, -.2, -.2], f), sc: t, yz: f < 3 ? 'aci' : 'x' };
    case 'jump': return i ? { b: -.5, ln: .04, l1: -.35, k1: .5, l2: .3, k2: .4, a: -.2, s: -.4, ar: -.9, h: .06, sc: 2, uc: -1, yz: 'normal' } : { b: -1, ln: .1, l1: -1.1, k1: 1.5, l2: .35, k2: .9, a: .5, s: -.8, ar: -.2, h: -.1, sc: 1, uc: 1, yz: 'kiz' };
  }
  return { b: 0 };
}
const YZ = z => ({ kiz: 'kiz', bag: 'kiz', aci: 'kork', kap: 'kap', x: 'x' })[z.yz] || 'normal';
function yuz(D, z, o = {}) { // insan yüzü
  const T = o.ten || '#ffcf9f', kas = o.kas || '#6b3218';
  D.p('M-9.4 -2 Q-9.8 7.6 -1 9.4 Q8.4 10 10 2.2 Q10.6 -8 1 -9.6 Q-8.8 -9.6 -9.4 -2Z', T, { dx: 1.2, dy: -1.6 }); D.e(7, 5, 1.9, 1.1, mix(T, '#ff6a5a', .45), D0); D.e(-1.4, 5.2, 1.7, 1, mix(T, '#ff6a5a', .3), D0);
  goz(D, 3, 8, 1.4, { t: YZ(z), kas, r: o.goz });
  if (o.agizyok) return; if (z.yz === 'bag') D.p('M3.6 5.6 Q6.4 5 8.6 5.4 Q8.2 8.6 6 8.7 Q4 8.4 3.6 5.6Z', '#8a2b3a', D0); else if (z.yz === 'aci') D.e(6.2, 7, 1.5, 1.2, '#8a2b3a', D0); else D.l(z.yz === 'kiz' ? 'M4.6 6.7 Q6.2 6.2 7.8 6.4' : 'M4.4 6 Q6.2 7.5 7.8 6', '#8a3b2a', .95);
}
const el = (D, x, c, r = 3) => D.e(x, 0, r, r, c);
// --- SAVAŞÇI: dik kızıl kahve saç, turuncu atkı, koca kılıç, omuzluk ---
const kilic = (D, z, o = {}) => { D.p('M4 -3 L25 -2.9 L31.8 0 L25 3 L4 3Z', o.c || '#dfe9f7', { dx: 0, dy: -2.9 }); D.l('M6 -1.2 L25 -1', '#ffffff', 1); D.p('M1.6 -6 Q5.6 -5 5.4 0 Q5.6 5 1.6 6 L.6 3 Q2 0 .6 -3Z', o.k || '#ffc93c'); D.p('M-4 -1.4 h5 v2.8 h-5Z', '#7a4527'); D.e(-4.4, 0, 1.5, 1.5, o.k || '#ffc93c'); if (z.guc) D.isik(20, 0, 13, o.g || '#ffe27a', .6); };
const atki = (D, z, b, c, tag) => { const w = Math.sin(z.sc || 0) * 2, h = z.uc > 0 ? 5 : z.uc < 0 ? 12 : 0; D.p(`M-3 ${-24 + b} Q-10 ${-27 + b - h * .6} -15 ${-22 + b + w - h} Q-19 ${-19 + b - w - h} -23 ${-22 + b + w - h * 1.6} Q-21 ${-15 + b - h * 1.4} -15 ${-15.5 + b + w - h * .7} Q-8 ${-17 + b} -2 ${-20 + b}Z`, c, { m: tag }); };
const atkiBoyun = (D, b, c, tag) => { D.p(`M-7.6 ${-26.4 + b} Q0 ${-22 + b} 8.4 ${-26 + b} L8.8 ${-22.4 + b} Q1 ${-18.4 + b} -7.8 ${-22 + b}Z`, c, { m: tag }); };
const SAVASCI = {
  pant: '#4a446c', cizme: '#8a5533', arka: (D, z, b) => atki(D, z, b, '#ff6a3d', 'c'),
  kolA: D => { D.p('M-2.6 -2.6 L6.5 -2.4 L6.5 2.6 L-2.6 2.8Z', '#2f62b8', { m: 'b', gri: .66 }); el(D, 8.4, '#8a5533', 2.9); },
  govde: (D, z, b) => { D.p(`M-7 ${-25 + b} Q0 ${-27 + b} 7 ${-25 + b} L8.6 ${-10.5 + b} Q4 ${-8.8 + b} 1 ${-10.8 + b} Q-4 ${-8.4 + b} -8.6 ${-10.5 + b}Z`, '#3d8bfd', { m: 'b' }); D.p(`M1.5 ${-25 + b} L7 ${-25 + b} L7.8 ${-16 + b} L2.2 ${-15.6 + b}Z`, '#7fb8ff', { ic: 1, duz: 1, m: 'b', gri: 1 }); D.p(`M-7.9 ${-16.4 + b} L8 ${-16.4 + b} L8.3 ${-13.2 + b} L-8.2 ${-13.2 + b}Z`, '#7a4527', { ic: 1 }); D.p(`M.6 ${-17.2 + b} h4.4 v4.8 h-4.4Z`, '#ffd24a', { ic: 1 }); },
  kafa: (D, z) => { yuz(D, z); D.p('M-10.6 4.2 Q-14.2 -3 -10.6 -8 L-15 -10.6 Q-9.6 -13 -7 -13.6 L-7.6 -18.6 Q-1.6 -16.6 1.4 -14.8 L6.4 -18 Q8 -13.4 10.6 -10.6 Q13 -6 10.8 -1.6 Q8.4 -5.6 5.6 -6.2 Q4.4 -3 1.8 -2.2 Q.6 -4 -.8 -5.6 Q-3.6 -.8 -5.4 -.2 L-6.4 5.2 Q-8.6 6.2 -10.6 4.2Z', '#a5512a', { dx: 1.4, dy: -2.2 }); D.p('M-6 -11 Q0 -14.4 6.6 -11.6 Q0 -12.4 -5.4 -8.4Z', '#d98146', D0); },
  boyun: (D, z, b) => atkiBoyun(D, b, '#ff6a3d', 'c'),
  kolO: (D, z) => { if (!z.sakla) D.g(10.4, 0, z.s || 0, () => kilic(D, z)); D.p('M-3 -3 L8 -2.6 L8 2.8 L-3 3.2Z', '#3d8bfd', { m: 'b' }); el(D, 10, '#8a5533', 3.2); D.p('M-5.4 1.8 Q-5.6 -5.6 1 -5.4 Q5.8 -4.8 5.2 1.8 Q0 4 -5.4 1.8Z', '#c9d6ea'); D.e(0, -1, 1.1, 1.1, '#ffd24a', D0); }
};
// --- OKÇU: sivri yeşil kukuleta, tüy, sarı saç, büyük yay, sadak ---
const yay = (D, z, ger = 0) => { D.l(`M2.4 -18 L${2.4 - ger} 0 L2.4 18`, '#fff3d0', .9); D.p('M1.5 -19 Q12 -11 11 0 Q12 11 1.5 19 L.4 17.2 Q7 9.4 6.6 0 Q7 -9.4 .4 -17.2Z', '#c9813c'); D.p('M6.2 -4 L11.4 -4 L11.4 4 L6.2 4Z', '#6d3f22', { ic: 1 }); if (ger) { D.l(`M${2.4 - ger} 0 L17 0`, '#f4e0b8', 1.5, { dis: 1 }); D.p('M16 -2.6 L22.5 0 L16 2.6Z', '#e8f2ff'); if (z.guc) D.isik(18, 0, 12, '#a8ff7a', .8); } };
const OKCU = {
  pant: '#6a5236', cizme: '#5d3b26',
  arka: (D, z, b) => { D.p(`M-3 ${-25 + b} Q-13 ${-20 + b} ${-13 - (z.uc > 0 ? 5 : 0)} ${-7 + b} Q-8 ${-8 + b} -1 ${-12 + b}Z`, '#8a5a34', { m: 'c' }); D.g(-7, -17 + b, -.35, () => { D.l('M-2 -10 V-15 M1 -10 V-16.5 M3.4 -10 V-14.6', '#f4e0b8', 1.3, { dis: 1 }); D.p('M-3.6 -18 l1.6 -3 l1.6 3 v3 h-3.2Z M-.6 -19.6 l1.6 -3 l1.6 3 v3 h-3.2Z M2 -17.6 l1.6 -3 l1.6 3 v3 h-3.2Z', '#ff6a5a'); D.p('M-4 -11 H5 L4 5 H-3Z', '#7a4a2c'); }); },
  kolA: (D, z) => { D.p('M-2.6 -2.4 L7 -2.2 L7 2.4 L-2.6 2.6Z', '#e8d3a0'); el(D, 8.4, '#ffcf9f', 2.7); },
  govde: (D, z, b) => { D.p(`M-6.4 ${-25 + b} Q0 ${-27 + b} 6.4 ${-25 + b} L9 ${-9 + b} L5 ${-10.6 + b} L2 ${-7.6 + b} L-2 ${-10.4 + b} L-5 ${-7.6 + b} L-8.8 ${-9.6 + b}Z`, '#3fae5a', { m: 'b' }); D.p(`M-1 ${-25.6 + b} L4.4 ${-25.4 + b} L2.4 ${-19 + b}Z`, '#f6e6bc', D0); D.l(`M-5 ${-24 + b} L7 ${-13.4 + b}`, '#7a4a2c', 2); D.p(`M-7.8 ${-15 + b} L7.8 ${-15 + b} L8 ${-12.4 + b} L-8 ${-12.4 + b}Z`, '#6d3f22', { ic: 1 }); D.e(1.8, -13.7 + b, 1.9, 1.9, '#ffd24a', D0); },
  kafa: (D, z) => { D.p('M-9 0 Q-13 6 -10 10 Q-6 9 -5 4Z', '#f2c14a'); yuz(D, z, { kas: '#a8741e', goz: '#1f5a3a' }); D.p('M-2 -5 Q4 -7.6 9.8 -3.4 Q8.6 -.6 7.6 -.4 Q6.6 -3 4.6 -3.6 Q1 -1.6 -2.6 -1 Q-5 1.6 -5.4 5 L-8.4 5Z', '#f2c14a', { ic: 1 }); D.p('M-10.6 5.6 Q-13 -7 -6 -11.4 Q-11 -15.4 -18.6 -15.4 Q-8 -21.6 3 -13.4 Q12 -11 12.4 -3 Q8 -7 1 -6.6 Q-5.4 -5 -7 5.8Z', '#3fae5a', { m: 'b', dx: 1.3, dy: -2.2 }); D.p('M-1.6 -12.2 Q-3 -20 -10 -24 Q-1 -24 2.6 -12Z', '#ff6a5a'); D.l('M0 -13 Q-1.4 -19 -5.6 -22', '#ffd0c4', .8); },
  boyun: (D, z, b) => D.p(`M-7.4 ${-26 + b} Q0 ${-22.6 + b} 7.6 ${-25.8 + b} L6.4 ${-20.8 + b} Q0 ${-19 + b} -7.4 ${-21.6 + b}Z`, '#8a5a34', { m: 'c' }),
  kolO: (D, z) => { if (!z.sakla) D.g(10.6, 0, z.yv ?? 0, () => yay(D, z, z.ger || 0)); D.p('M-3 -3 L8 -2.5 L8 2.6 L-3 3.2Z', '#3fae5a', { m: 'b' }); D.p('M4.6 -2.9 h4.6 v5.8 h-4.6Z', '#7a4a2c'); el(D, 11, '#ffcf9f', 2.8); }
};
function okcuDurus(an, i, n) {
  const z = durus(an, i, n, { a0: .5, ra: .7, rs: .3 }), f = i; z.yv = -.35;
  if (an === 'a1') Object.assign(z, { b: 0, oy: 0, ln: ara([0, -.05, -.06, .05, .04, 0, 0], f), l1: -.35, l2: .35, k1: .1, k2: .1, a: ara([.3, 0, 0, 0, 0, .1, .3], f), yv: ara([-.2, 0, 0, 0, 0, -.1, -.2], f), ger: ara([0, 6, 10, 0, 0, 0, 0], f), ar: ara([.3, .05, .02, 2.7, 2.6, 1.6, .6], f), h: 0, s: 0 });
  if (an === 'a2') Object.assign(z, { ln: ara([-.05, -.12, -.14, .1, .08, 0, 0], f), l1: -.6, l2: .6, k1: .5, k2: .1, b: 2.4, oy: 0, a: ara([-.1, -.12, -.12, -.1, 0, .1, .3], f), yv: 0, ger: ara([4, 10, 12, 0, 0, 0, 0], f), ar: ara([.2, 0, 0, 2.8, 2.7, 1.6, .6], f), s: 0 });
  if (an === 'sp') Object.assign(z, { ln: ara([0, -.1, -.16, -.16, -.16, -.05, 0, 0], f), a: ara([.2, -.7, -.95, -1, -1, -.95, -.6, .2], f), yv: 0, ger: ara([0, 5, 10, 12, 12, 0, 0, 0], f), ar: ara([.3, -.6, -.95, -1, -1, 1.8, 1.4, .6], f), h: -.1, b: 0 }); if (an === 'cr') z.yv = -1; if (an === 'hit') z.yv = -.6;
  return z;
}
// --- BÜYÜCÜ: dev sivri şapka, uzun cüppe, gümüş saç, kristal asa ---
const asa = (D, z) => { D.p('M-15 -1.2 L17 -1.4 L17 1.4 L-15 1.3Z', '#8a5a34'); D.p('M15 0 Q15 -7 22 -8 Q17.6 -4 19 0 Q17.6 4 22 8 Q15 7 15 0Z', '#ffc93c'); D.p('M18.6 0 L23 -4.4 L28.4 0 L23 4.4Z', '#7af0ff', { dx: 1, dy: -1.6 }); D.p('M21 -.8 L23 -2.9 L25 -.8Z', '#ffffff', D0); D.isik(23.4, 0, z.guc ? 19 : 9, '#7af0ff', z.guc ? .95 : .5); };
const BUYUCU = {
  cuppe: 1, pant: '#4a2a80', cizme: '#5d3b26',
  arka: (D, z, b) => { const u = z.uc > 0 ? 7 : 0, w = Math.sin(z.sc || 0) * 1.4; D.p(`M-4 ${-26 + b} Q-14 ${-18 + b} ${-13 - u} ${-3 + w - u * .4} Q-6 ${-1 - w} 1 -4 L4 ${-20 + b}Z`, '#4a35a8', { m: 'c' }); },
  kolA: (D, z) => { D.p('M-2.6 -2.6 L5 -3 L8.6 -5 L9.6 5.4 L5 3 L-2.6 2.8Z', '#6a3fc0', { m: 'b', gri: .66 }); el(D, 9.8, '#ffdcb8', 2.6); },
  govde: (D, z, b) => {
    const a1 = z.l1 || 0, a2 = z.l2 || 0; for (const [X, a, k] of [[3, a1, z.k1 || 0], [-3, a2, z.k2 || 0]]) D.g(X, -10 + b * .5, a * .7, () => D.p(`M-2.6 4 L2.6 4 L2.8 ${7 - k * 1.6} Q6.6 ${7.4 - k * 1.6} 6.4 ${10 - k * 1.6} L-3 ${10 - k * 1.6}Z`, '#5d3b26'));
    const e1 = Math.max(-9, Math.min(9, -a1 * 6)), w = Math.sin(z.sc || 0) * .8, y0 = z.b > 4 ? -1.5 : -2.6;
    D.p(`M-6 ${-25 + b} Q0 ${-27 + b} 6 ${-25 + b} Q8 ${-14 + b} ${11 + Math.abs(e1) * .5} ${y0 - w} Q6 ${y0 + 1.8 + w} 1 ${y0} Q-5 ${y0 + 2} ${-11 - Math.abs(e1) * .5} ${y0 + w} Q-8 ${-14 + b} -6 ${-25 + b}Z`, '#8a55e8', { m: 'b' });
    D.p(`M1.4 ${-25.4 + b} L6 ${-25 + b} L7.6 ${-13 + b} L2.6 ${-13 + b}Z`, '#b48cff', { ic: 1, duz: 1, m: 'b', gri: 1 }); D.p(`M-7.2 ${-15.4 + b} L7.6 ${-15.4 + b} L8 ${-12.8 + b} L-7.8 ${-12.8 + b}Z`, '#ffc93c', { ic: 1 }); D.p(`M1 ${-12.8 + b} L5 ${-12.8 + b} L6 ${-4.6 + b * .4} L3 ${-6.4 + b * .4} L.6 ${-4.6 + b * .4}Z`, '#ffc93c', { ic: 1 });
  },
  kafa: (D, z) => {
    D.p('M-8 -4 Q-14.6 4 -11.6 14 Q-7 13 -5.4 8 L-4 -2Z', '#dfe6ff'); yuz(D, z, { ten: '#ffdcb8', kas: '#a9b4e0', goz: '#4a2a9a' }); D.p('M-3 -7 Q3 -8 10 -4 Q9 0 7.4 .4 Q6.6 -2.6 4.4 -3.4 Q.6 -2 -2.6 -1.6 Q-5 3 -5.2 7.4 Q-9 7 -9 -2Z', '#dfe6ff', { ic: 1 });
    D.g(0, 0, -.06, () => { const w = Math.sin(z.sc || 0) * 1.4; D.p(`M-10.4 -5.4 Q-9 -16 -4 -21 Q-10 -26 ${-19 + w} -23 Q-10 -33.6 3 -25 Q9.4 -15 11 -5.6 Q0 -9.6 -10.4 -5.4Z`, '#7a45d8', { m: 'b' }); D.p('M-10.4 -5.4 Q0 -10 11 -5.8 L10.4 -9.4 Q0 -13.4 -9.8 -9Z', '#ffc93c', { ic: 1 }); D.p('M-17.6 -3.4 Q0 -11.6 18.4 -4.4 Q19.4 -2 16 -1.6 Q0 -7.6 -15.4 -.6 Q-18.8 -1 -17.6 -3.4Z', '#7a45d8', { m: 'b' }); D.p('M1.4 -19.6 l1.2 2.5 l2.7 .3 l-2 1.9 l.5 2.7 l-2.4 -1.3 l-2.4 1.3 l.5 -2.7 l-2 -1.9 l2.7 -.3Z', '#ffe27a', D0); });
  },
  boyun: (D, z, b) => D.p(`M-7 ${-26 + b} Q0 ${-21.4 + b} 7.6 ${-25.8 + b} L7 ${-22 + b} Q0 ${-18 + b} -7 ${-22 + b}Z`, '#4a35a8', { m: 'c' }),
  kolO: (D, z) => { if (!z.sakla) D.g(10.8, 0, z.s ?? 0, () => asa(D, z)); D.p('M-3 -3 L5 -3.2 L10 -5.6 L11 6 L5 3.4 L-3 3.4Z', '#8a55e8', { m: 'b' }); D.l('M10.2 -4.6 L10.8 5', '#ffc93c', 1.5); el(D, 11.8, '#ffdcb8', 2.8); }
};
function buyucuDurus(an, i, n) {
  const z = durus(an, i, n), f = i;
  if (an === 'idle') { z.a = .35; z.s = -1.75; } if (an === 'run') { z.a = .5; z.s = -1.2; } if (an === 'jump') z.s = -1.4; if (an === 'cr') z.s = -1.1; if (an === 'roll') { z.ol = .68; z.pv = 25; } if (an === 'hit') z.s = -1.2; if (an === 'die') { z.s = -1; z.ox *= 1.25; z.oy -= i > 2 ? 6 : 2; }
  if (an === 'a1') Object.assign(z, { a: ara([-.8, -1.1, -.6, -.1, 0, .15, .3], f), s: ara([-.6, -.8, -.3, .1, .05, -.6, -1.4], f), guc: f > 1 && f < 5 });
  if (an === 'a2') Object.assign(z, { a: ara([-1, -1.4, -1.2, -.15, -.05, 0, .3], f), s: ara([-.4, -.3, -.2, .15, .05, -.5, -1.4], f), guc: f > 0 && f < 6 });
  if (an === 'sp') Object.assign(z, { a: ara([.2, -.6, -1.2, -1.4, -1.4, -1.3, -.8, 0], f), s: ara([-1.6, -.9, -.3, -.15, -.15, -.2, -.7, -1.5], f), ar: ara([.5, -.5, -1.4, -2, -2, -1.8, -1, 0], f), ln: -.06, b: ara([0, 0, -1.5, -3, -3, -2.6, -1, 0], f), oy: ara([0, 0, -2, -5, -6, -5, -2, 0], f), guc: f > 0 && f < 7 });
  return z;
}
// --- SUİKASTÇI: gece mavisi kukuleta, yüz maskesi, parlayan gözler, çift uzun mor şal, iki hançer ---
const hancer = (D, z, c = '#d6f0ff') => { D.p('M2.6 -2.2 Q12 -3.4 17.4 1 Q10 2.4 2.6 2Z', c, { dx: 0, dy: -2 }); D.p('M.8 -4 h2.4 v8 h-2.4Z', '#b48cff'); D.p('M-3.6 -1.2 h5 v2.4 h-5Z', '#2f2748'); if (z.guc) D.isik(12, 0, 11, '#c07aff', .85); };
const SUIKASTCI = {
  pant: '#39345e', cizme: '#252040',
  arka: (D, z, b) => { const w = Math.sin(z.sc || 0) * 2, h = z.uc > 0 ? 7 : z.uc < 0 ? 13 : 0; for (const [o, d] of [[0, 0], [5, 1.4]]) D.p(`M-2 ${-25 + b + o * .5} Q-11 ${-24 + b + o - h * .5} -17 ${-17 + b + o + w - h} Q-22 ${-13 + b + o - w - h} ${-25 + o * .8} ${-13 + b + o + w * d - h * 1.5} Q-22 ${-8 + b + o - h * 1.3} -15 ${-12 + b + o + w - h * .7} Q-8 ${-17 + b + o} -1 ${-20 + b + o * .4}Z`, o ? '#a04af0' : '#7a30c8', { m: 'c', gri: o ? .86 : .62 }); },
  kolA: (D, z) => { if (!z.sakla) D.g(9, 0, z.s2 ?? -.5, () => hancer(D, z)); D.p('M-2.4 -2.4 L7 -2.2 L7 2.2 L-2.4 2.4Z', '#2b2f5e', { m: 'b', gri: .66 }); el(D, 8.6, '#1f1c36', 2.5); },
  govde: (D, z, b) => { D.p(`M-6.4 ${-25 + b} Q0 ${-27 + b} 6.4 ${-25 + b} L7.4 ${-11 + b} L3 ${-8 + b} L0 ${-11 + b} L-4 ${-8 + b} L-7.6 ${-11 + b}Z`, '#4452a8', { m: 'b' }); D.p(`M1.6 ${-25 + b} L6.4 ${-25 + b} L6.8 ${-17 + b} L2 ${-16.6 + b}Z`, '#6f80e0', { ic: 1, duz: 1, m: 'b', gri: 1 }); D.l(`M-6 ${-24 + b} L6.6 ${-15.6 + b}`, '#1f1c36', 2.2); D.p(`M-7 ${-15.4 + b} L7 ${-15.4 + b} L7.2 ${-12.6 + b} L-7.2 ${-12.6 + b}Z`, '#1f1c36', { ic: 1 }); D.e(1.6, -14 + b, 1.7, 1.7, '#c07aff', D0); },
  kafa: (D, z) => {
    D.p('M-9 -2 Q-9.4 7.4 -1 9 Q8 9.4 9.6 2 Q10 -8 1 -9 Q-8.4 -9 -9 -2Z', '#1c1830'); const t = YZ(z), G = '#ffe98a';
    if (t === 'kap') D.l('M1.4 1.2 q1.8 1.2 3.6 0 M6.8 1 q1.3 1.1 2.6 0', G, 1.1); else if (t === 'x') D.l('M1.6 -.6 l3 3 m0 -3 l-3 3 M6.8 -.6 l2.4 3 m0 -3 l-2.4 3', G, 1.1); else { D.p('M1 -.6 Q4 .4 5.4 2 Q3.4 4.4 1.4 2.8Z M6.8 2 Q8 .2 10 -.8 Q10.2 2.6 8.4 3.4Z', G, D0); D.isik(5, 1.4, 9, '#ffd24a', .35); }
    D.p('M-7 5 Q2 3.4 10 4.2 Q9 9.6 1 9.8 Q-6 9.4 -7 5Z', '#a04af0', { m: 'c', ic: 1 });
    D.p('M-10.8 6.6 Q-13.6 -5 -8.6 -11 Q-4 -16.4 3 -15 Q8 -14 14.6 -8.6 Q12 -7.6 11 -2.6 Q6 -7.4 0 -6.4 Q-5.6 -4.4 -7 6.8Z', '#4452a8', { m: 'b', dx: 1.3, dy: -2.2 }); D.p('M-6 -10.6 Q0 -14 7 -11.6 Q0 -11.4 -5 -7.6Z', '#7d8df0', { ic: 1, duz: 1, m: 'b', gri: 1 });
  },
  boyun: (D, z, b) => atkiBoyun(D, b, '#a04af0', 'c'),
  kolO: (D, z) => { if (!z.sakla) D.g(9.6, 0, z.s ?? -.3, () => hancer(D, z)); D.p('M-3 -2.8 L7.4 -2.4 L7.4 2.6 L-3 3Z', '#4452a8', { m: 'b' }); D.p('M4.2 -2.8 h4 v5.6 h-4Z', '#1f1c36', { ic: 1 }); el(D, 9.4, '#1f1c36', 2.8); }
};
function suikastDurus(an, i, n) {
  const z = durus(an, i, n, { a0: .75, s0: -.6 }), f = i; z.s2 = -.6;
  if (an === 'idle') Object.assign(z, { b: z.b + 1.6, ln: .1, l1: -.4, k1: .5, l2: .3, k2: .25, ar: .35 }); if (an === 'run') Object.assign(z, { ln: .32, a: 2.3 + Math.sin(z.sc) * .2, s: .1, ar: 2.5 - Math.sin(z.sc) * .2, s2: .1 });
  if (an === 'a1') Object.assign(z, { ln: ara([-.1, -.15, .25, .35, .34, .2, .1], f), a: ara([-1.5, -2, -.9, .1, .5, .7, .75], f), s: ara([0, .3, .2, .1, .1, -.3, -.6], f), ar: ara([.4, .7, .9, 1.6, .6, .1, .35], f), s2: ara([-.6, -.4, 0, .2, 0, 0, -.5], f) });
  if (an === 'a2') Object.assign(z, { a: ara([-1.9, -2.3, -1.6, .1, .35, .5, .75], f), ar: ara([-1.7, -2.1, -1.4, -.2, .05, .2, .35], f), s: 0, s2: 0, ln: ara([-.2, -.2, 0, .45, .45, .3, .1], f) });
  if (an === 'sp') Object.assign(z, { a: ara([.7, 1.4, 0, -1, -2, .2, .1, .7], f), ar: ara([.4, 1.2, 2.4, 1.6, .4, -.2, -.1, .4], f), s: 0, s2: 0, ln: ara([.1, .3, .2, .1, 0, .4, .4, .1], f) });
  if (an === 'cr') { z.a = 1.1; } if (an === 'jump') z.a = i ? -.5 : 1.8; if (an === 'die' && i > 2) z.oy -= 3;
  return z;
}
const HA0 = (a1 = 8.4, a2 = 8.4, sp = 9.6) => ({ idle: [0, 8, 2.05 * 4, 1], run: [1, 8, 9.14, 1], a1: [2, 7, a1, 0], a2: [3, 7, a2, 0], sp: [4, 8, sp, 0], roll: [5, 8, 8, 1], hit: [6, 4, 6.4, 0], die: [7, 8, 7.07, 0], jump: [8, 2, 4.57, 0], cr: [8, 2, 2, 1, 2], wal: [8, 1, 1, 1, 4] });
const HK = { c: 268, x: .4, y: .9, q: 2.8, h: 47, m: 1 };
const kah = (ad, K, d) => cz(ad, { ...HK, a: HA0() }, (D, an, i, n) => insan(D, K, d(an, i, n)));
kah('h_war', SAVASCI, durus); kah('h_arc', OKCU, okcuDurus); kah('h_mag', BUYUCU, buyucuDurus); kah('h_asn', SUIKASTCI, suikastDurus);
