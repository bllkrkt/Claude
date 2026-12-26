# Efsane Yolu müzikleri. Kullanım: python3 muzik.py <çıktı klasörü> [t f c …]   → <ad>.ogg (dikişsiz döngü)
# Ezgiler gam derecesiyle yazılır: "5:4" = 5. derece, 4 onaltılık; 8+ üst oktav, "," alt oktav, "+" yarım ses tiz, r = es, | = ölçü
import sys, os, subprocess
from multiprocessing import Pool
from calgi import *
GAM = dict(maj=[0, 2, 4, 5, 7, 9, 11], min=[0, 2, 3, 5, 7, 8, 10], hij=[0, 1, 4, 5, 7, 8, 10], fri=[0, 1, 3, 5, 7, 8, 10], dor=[0, 2, 3, 5, 7, 9, 10])
# EFSANE YOLU EZGİSİ: bütün parçalarda başka kılıkta geri gelir
EZ = "1:6 2:2 3:4 5:4 | 4:6 3:2 2:8 | 3:6 4:2 5:4 8:4 | 7:6 6:2 5:8 | 6:6 5:2 4:4 8:4 | 5:6 4:2 3:8 | 4:4 3:4 2:4 7,:4 | 1:16"
EZm = EZ.replace("7,:4", "+7,:4"); EZA, EZa = "1 2 1 5 4 1 5 1", "1 7 3 5 4 1 5M 1"
class Parca:
    def __init__(s, bpm, kok, gam, olcu, vuru=4, k=1, hum=.006):
        s.a = 60 / bpm / 4; s.kok = kok; s.g = GAM[gam]; s.v = vuru * 4; s.n = round(olcu * s.v * s.a * SR); s.kuru = np.zeros((s.n, 2)); s.yas = np.zeros((s.n, 2)); s.r = rs(k); s.hum = hum; s.say = 0
    def der(s, w):
        y = w.count('+') - w.count('b'); o = -12 * w.count(','); d = int(w.strip('+b,')) - 1; return s.kok + s.g[d % 7] + 12 * (d // 7) + y + o
    def cal(s, c, on, m, d, vel=1, pan=0, yan=.25):  # on, d: onaltılık
        y = NOTA[c](m, round(d * s.a, 3)); vel *= 1 + s.r.uniform(-.09, .09); i = int((on * s.a + (s.r.uniform(-s.hum, s.hum) if on else 0)) * SR) % s.n; L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); z = np.stack([y * L, y * R], 1) * vel * 1.2; s.say += 1
        while len(z): k = min(len(z), s.n - i); s.kuru[i:i + k] += z[:k]; s.yas[i:i + k] += z[:k] * yan; z = z[k:]; i = 0  # sondan taşan kuyruk başa eklenir → dikişsiz
    def ezgi(s, b, c, yazi, okt=0, vel=1, pan=0, yan=.3, es=0, uz=1):
        for i, o in enumerate(yazi.split('|')):
            p = 0
            for w in o.split():
                n, d = w.split(':'); d = float(d)
                if n != 'r':
                    m = s.der(n) if not es else s.der(str(int(n.strip('+b,')) + es + (-7 * n.count(',')) + 7)) - 12
                    s.cal(c, (b + i) * s.v + p, m + 12 * okt, d * uz, vel * (1.08 if p == 0 else 1), pan, yan)
                p += d
            assert abs(p - s.v) < .01, (yazi, i, p)
    def akor(s, w):
        d = int(w.strip('Mm')) - 1; f = lambda k: s.kok + s.g[(d + k) % 7] + 12 * ((d + k) // 7); r, t, b = f(0), f(2), f(4)
        if 'M' in w: t, b = r + 4, r + 7
        return r, t, b
    def yuru(s, b, ak):
        for i, o in enumerate(ak.split()):
            q = o.split('/')
            for j, w in enumerate(q): yield (b + i) * s.v + j * s.v // len(q), s.v // len(q), s.akor(w)
    def ped(s, b, c, ak, alt=57, vel=1, yan=.45, ac=.5):
        for on, L, A in s.yuru(b, ak):
            for j, m in enumerate(sorted((x - alt) % 12 + alt for x in A)): s.cal(c, on, m, L * .98, vel, (j - 1) * ac, yan)
    def des(s, b, c, ak, kal, alt=48, vel=1, pan=0, yan=.25, uz=2):  # kalıp: 0-8 akor sesi, . es
        for on, L, A in s.yuru(b, ak):
            r = (A[0] - alt) % 12 + alt; t3 = [r, r + A[1] - A[0], r + A[2] - A[0]]
            for j in range(L):
                h = kal[(on % s.v + j) % len(kal)] if len(kal) <= s.v else kal[(on + j) % len(kal)]
                if h != '.': k = int(h); s.cal(c, on + j, t3[k % 3] + 12 * (k // 3), min(uz, L - j + 1), vel * (1.1 if j % 4 == 0 else .86), pan + (.18 if k % 2 else -.18), yan)
    def bs(s, b, c, ak, kal, alt=36, vel=1, uz=2, yan=.05):  # r kök, f beşli, o oktav
        for on, L, A in s.yuru(b, ak):
            r = (A[0] - alt) % 12 + alt
            for j in range(L):
                h = kal[(on % s.v + j) % len(kal)]
                if h != '.': s.cal(c, on + j, r + dict(r=0, f=A[2] - A[0], o=12)[h], uz, vel, 0, yan)
    def vur(s, b, n, c, kal, vel=1, pan=0, yan=.12, m=45):
        for i in range(n):
            for j in range(s.v):
                h = kal[(i * s.v + j) % len(kal)]
                if h != '.': s.cal(c, (b + i) * s.v + j, m, 1, vel * dict(x=1, o=.6, g=.35)[h], pan, yan)
    def bitir(s, yol, ad, sure=2.2, kes=5200, yanki=.5, lufs=-18):
        y = np.concatenate([s.yas, s.yas]); ir = oda(sure, kes); w = np.stack([fftconvolve(y[:, i], ir[:, i])[s.n:2 * s.n] for i in (0, 1)], 1); x = s.kuru + w * yanki
        x = hp(np.concatenate([x, x]), 38)[s.n:]; x = x / np.sqrt((x ** 2).mean()) * .12; x = np.tanh(x * 1.25) / 1.25; x = yaz(yol, ad, x, lufs); return x
def olc(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr[-700:]; I = float(o.split('I:')[1].split()[0]); P = float(o.split('Peak:')[1].split()[0]); return I, P
def yaz(yol, ad, x, lufs):
    f = os.path.join(yol, ad + '.wav')
    def w(z): (np.clip(z, -1, 1) * 32767).astype('<i2').tofile(f + '.raw'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', f + '.raw', f], check=True); os.remove(f + '.raw')
    for _ in range(3): w(x); I, _p = olc(f); x = sinirla(x * 10 ** ((lufs - I) / 20), .6, True)
    w(x); o = os.path.join(yol, ad + '.ogg'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-c:a', 'libvorbis', '-q:a', '1.6', '-map_metadata', '-1', o], check=True); os.remove(f); I, P = olc(o); print(f'{ad}: {len(x) / SR:.1f} sn  {I:.1f} LUFS  tepe {P:.1f} dB  {os.path.getsize(o) // 1024} KB', flush=True); return x

def t(Y):  # ana menü: arp, flüt, yaylılar
    s = Parca(84, 62, 'maj', 24); A = "3:6 4:2 5:8 | 6:4 5:4 3:8 | 4:6 5:2 6:4 8:4 | 5:12 r:4 | 3:6 4:2 5:4 8:4 | 9:4 8:4 6:8 | 5:4 3:4 2:6 3:2 | 1:12 r:4"; a = "1 6 4 5 1 4 5 1"
    for b, ak in ((0, a), (8, EZA), (16, a)): s.des(b, 'arp', ak, '0.1.2.3.4.3.2.1.', 50, .62, -.25, .4, 6); s.ped(b, 'yay', ak, 55, .34 if b else .22); s.bs(b, 'bas', ak, 'r...............', 38, .4, 13)
    s.ezgi(0, 'flut', A, 1, .8, .12, .45); s.ezgi(8, 'yay', EZ, 0, 1.15, -.1, .5); s.ezgi(8, 'celes', EZ, 1, .3, .3, .6); s.ezgi(16, 'flut', A, 1, .74, .15, .45); s.ezgi(16, 'yay', A, 0, .7, -.2, .5, es=-2); s.ped(16, 'koro', a, 57, .3); s.ezgi(16, 'celes', A, 1, .22, .4, .6)
    s.vur(8, 16, 'fircay', '....o.......o.g.', .3, .3); s.vur(8, 1, 'crash', 'x' + '.' * 15, .25); s.vur(16, 1, 'crash', 'x' + '.' * 15, .3); s.vur(16, 8, 'taiko', 'x.......o.......', .3); s.bitir(Y, 't', 2.8, 5000, .55)
def f(Y):  # orman: saz, flüt, marimba, bendir
    s = Parca(116, 55, 'maj', 32); A = "5:2 5:2 6:2 5:2 3:4 1:4 | 2:2 3:2 4:2 2:2 3:8 | 5:2 5:2 6:2 8:2 9:4 8:4 | 6:2 5:2 3:2 2:2 5:8 | 5:2 5:2 6:2 5:2 3:4 1:4 | 2:2 3:2 4:2 2:2 3:8 | 8:4 6:2 5:2 4:2 3:2 2:4 | 1:8 r:4 5,:4"; a = "1 5/1 6 5 1 5/1 4/5 1"
    B = "3:2 4:2 5:4 3:2 4:2 5:4 | 6:4 5:2 4:2 5:8 | 4:2 5:2 6:4 4:2 5:2 6:4 | 8:4 7:2 6:2 5:8 | 3:2 4:2 5:4 8:4 5:4 | 6:4 8:2 6:2 5:8 | 4:2 3:2 2:2 4:2 3:2 2:2 1:4 | 2:8 5:8"; b2 = "1 4/1 4 4/5 1 4/1 4/1 5"
    for b, ak in ((0, a), (8, b2), (16, EZA), (24, a)): s.des(b, 'mar', ak, '0..2..1.3..2..1.', 55, .5, .35, .25); s.bs(b, 'bas', ak, 'r.....f.r...f...', 36, .62, 3); s.vur(b, 8, 'dum', 'x.....o.x.......', .55, -.1); s.vur(b, 8, 'tek', '....x..g....x.g.', .4, .2); s.vur(b, 8, 'fircay', 'g.x.g.x.g.x.g.x.', .28, .4)
    s.ezgi(0, 'saz', A, 1, .95, -.15); s.ezgi(8, 'flut', B, 1, .8, .15, .4); s.des(8, 'saz', b2, '..1...1...1...1.', 55, .4, -.4); s.ezgi(16, 'yay', EZ, 1, .8, 0, .45); s.ezgi(16, 'saz', EZ, 1, .5, -.3); s.ped(16, 'yay', EZA, 55, .25); s.ezgi(24, 'saz', A, 1, .8, -.25); s.ezgi(24, 'flut', A, 2, .42, .25, .4); s.ped(24, 'yay', a, 55, .22)
    for b in (8, 16, 24): s.vur(b, 1, 'crash', 'x' + '.' * 15, .22, .3)
    s.bitir(Y, 'f', 1.6, 5500, .4)
def c(Y):  # mağara: çelesta, damlalar, uğultu
    s = Parca(74, 62, 'min', 20); A = "1:4 5:4 8:8 | 7:4 5:4 4:8 | 3:4 5:4 9:8 | 8:4 7:4 5:8 | 6:4 8:4 10:8 | 9:4 7:4 5:8 | 4:4 6:4 5:4 3:4 | 2:16"; a = "1 5 3 5 6 7 4 5"; q = "1 6 4 5"
    s.ezgi(0, 'celes', A, 1, .62, .2, .8); s.ezgi(8, 'koro', EZm, 0, .75, 0, .7); s.des(8, 'celes', EZa, '....2.......4...', 62, .3, .35, .8, 6)
    for b, ak in ((0, a), (8, EZa), (16, q)): s.ped(b, 'cam', ak, 55, .36, .6); s.bs(b, 'dron', ak, 'r...............', 38, .5, 15.5, .2); s.des(b, 'pizz', ak, '0.......2.....1.', 50, .32, -.35, .5)
    s.ezgi(16, 'flut', "5:12 4:4 | 3:16 | 4:8 6:8 | 5:16", 0, .5, -.2, .8)
    for i in range(34): s.cal('damla', s.r.integers(0, 320), int(s.r.choice([86, 89, 93, 98, 81])), 1, s.r.uniform(.08, .26), s.r.uniform(-.8, .8), 1.3)
    s.vur(0, 20, 'taiko', 'x...............' + '..........o.....', .26, 0, .5); s.bitir(Y, 'c', 4, 4200, .75)
def m(Y):  # gizemli/kıyı: marimba, koro, flüt
    s = Parca(96, 53, 'maj', 24); A = "5:3 3:3 2:2 3:8 | 6:3 5:3 3:2 5:8 | 8:3 7:3 5:2 6:4 5:4 | 3:6 2:2 2:8 | 5:3 3:3 2:2 3:8 | 6:3 8:3 9:2 8:8 | 7:3 5:3 3:2 4:4 2:4 | 1:16"; a = "1 6 4 5 1 4 5 1"
    for b, ak in ((0, a), (8, EZA), (16, a)): s.des(b, 'mar', ak, '0.2.3.2.4.3.2.3.', 53, .5, -.3, .3); s.des(b, 'arp', ak, '......5.......4.', 53, .4, .4, .5, 5); s.ped(b, 'cam', ak, 57, .3); s.bs(b, 'bas', ak, 'r.....r.f.......', 41, .55, 5); s.vur(b, 8, 'fircay', '..x...x...x...x.', .24, .3); s.vur(b, 8, 'dum', 'x.....o...x.....', .36)
    s.ezgi(0, 'celes', A, 2, .6, .1, .6); s.ezgi(8, 'koro', EZ, 1, .75, 0, .55); s.ezgi(8, 'flut', EZ, 1, .35, .3, .5); s.ezgi(16, 'flut', A, 2, .7, .1, .5); s.ezgi(16, 'mar', A, 2, .4, -.3, .4); s.ped(16, 'koro', a, 57, .28); s.bitir(Y, 'm', 2.8, 5200, .55)
def d(Y):  # çöl: ud, ney, darbuka (hicaz)
    s = Parca(100, 50, 'hij', 28); A = "1:3 2:1 3:4 4:2 3:2 2:4 | 3:3 4:1 5:4 4:2 3:2 4:4 | 5:3 6:1 5:4 4:2 3:2 2:4 | 3:2 2:2 1:12 | 5:4 8:4 7:2 6:2 5:4 | 6:2 5:2 4:4 5:8 | 4:2 5:2 6:2 5:2 4:2 3:2 2:4 | 1:16"; a = "1 1 2 1 1 4 2 1"
    B = "8:8 7:4 6:4 | 5:12 r:4 | 6:4 5:4 4:4 5:4 | 3:16 | 4:6 5:2 6:8 | 5:6 4:2 3:8 | 2:4 3:4 4:4 2:4 | 1:16"; b2 = "1 1 4 1 4 1 2 1"; e = "1 2 1 7 4 1 2 1"; z = "1 1 2 1"
    for b, ak in ((0, a), (8, b2), (16, e), (24, z)): s.bs(b, 'dron', ak, 'r...............', 38, .42, 15.5, .15); s.bs(b, 'bas', ak, 'r.....r...r.....', 38, .5, 3); n = len(ak.split()); s.vur(b, n, 'dum', 'x.....x.....x...x.......x.......', .62); s.vur(b, n, 'tek', '...g..x...x.g...' + '..g.x..gx.g.x.gg', .45, .2); s.vur(b, n, 'fircay', 'x.g.x.g.x.g.x.g.', .2, -.4)
    s.ezgi(0, 'ud', A, 1, 1, -.15); s.ezgi(8, 'ney', B, 1, .85, .1, .55); s.des(8, 'ud', b2, '0..0..2.0..0.2..', 50, .5, -.35); s.ezgi(16, 'yay', EZ, 1, 1, 0, .4); s.ezgi(16, 'ud', EZ, 1, .55, -.25); s.ezgi(24, 'ud', "1:2 1:1 2:1 3:2 2:2 1:2 1:1 2:1 3:4 | 5:2 4:1 3:1 4:2 3:2 2:2 3:2 1:4 | 2:2 2:1 3:1 4:2 3:2 2:2 4:2 6:4 | 5:2 4:2 3:2 2:2 1:8", 1, .85, -.1)
    s.bitir(Y, 'd', 2, 4600, .42)
def l(Y):  # kale/lav: yaylı ostinato, borular, davullar
    s = Parca(128, 60, 'min', 32); A = "1:6 1:2 3:4 2:4 | 1:8 5,:8 | 6,:6 6,:2 1:4 7,:4 | 5,:16 | 1:6 1:2 3:4 4:4 | 5:8 3:8 | 4:4 3:4 2:4 +7,:4 | 1:16"; a = "1 1 6 5 1 3 5M 1"; B = "8:6 7:2 6:4 5:4 | 4:4 5:4 6:8 | 7:6 6:2 5:4 4:4 | 3:4 4:4 5:8 | 6:6 5:2 4:4 3:4 | 2:4 3:4 4:8 | 5:4 4:4 3:4 2:4 | +7,:8 2:8"; b2 = "6 4 7 3 4 7 1 5M"
    for b, ak in ((0, a), (8, b2), (16, EZa), (24, a)): s.des(b, 'spic', ak, '0.0.2.0.3.0.2.1.', 48, .62, -.25, .2); s.bs(b, 'bas', ak, 'r..r..r.r..r..f.', 36, .62, 2.4); s.vur(b, 8, 'taiko', 'x.....x.x...o...x.....x.x.x.oooo', .6, 0, .25); s.vur(b, 8, 'tramp', '....x.......x..g', .36, .1, .2); s.vur(b, 8, 'zil', 'x.g.x.g.x.g.x.g.', .2, .35); s.vur(b, 1, 'crash', 'x' + '.' * 15, .36, -.2, .3)
    s.ezgi(0, 'boru', A, 0, 1, .1, .35); s.ezgi(8, 'yay', B, 0, 1.15, 0, .4); s.ezgi(8, 'yay', B, 1, .4, .2, .4); s.ezgi(16, 'boru', EZm, 0, 1, 0, .4); s.ezgi(16, 'yay', EZm, 1, .5, .2, .4); s.ped(16, 'koro', EZa, 55, .3); s.ezgi(24, 'boru', A, 0, .95, .1, .35); s.ped(24, 'koro', a, 55, .42); s.ped(24, 'yay', a, 60, .25); s.bitir(Y, 'l', 2, 5200, .4, -17)
BA = "5:4 8:4 7:2 8:2 5:4 | 6:4 5:2 4:2 5:8 | 3:4 5:4 4:2 5:2 3:4 | 2:8 +7,:8 | 5:4 8:4 9:2 10:2 9:4 | 8:4 7:2 6:2 7:8 | 6:4 5:4 4:4 3:4 | 2:8 5:8"; Ba = "1 4/1 3 5M 1/5 6/7 4 5M"; BB = "1:16 | 3:16 | 2:16 | +7,:16 | 1:8 3:8 | 5:8 4:8 | 3:8 2:8 | +7,:16"; Bb = "1 6 7 5M 1 3/7 6/7 5M"
def dovus(s, b, ak, g=1, h='0.00.00.0.00.20.'):
    n = len(ak.split()); s.des(b, 'spic', ak, h, 45, .6 * g, -.3, .15); s.bs(b, 'bas', ak, h.replace('0', 'r').replace('2', 'f').replace('1', 'r'), 33, .66 * g, 1.7); s.vur(b, n, 'davul', 'x.....x.x.......x.....x.x...x...', .62 * g); s.vur(b, n, 'tramp', '....x.......x.g.', .55 * g, .08, .2); s.vur(b, n, 'zil', 'x.x.x.x.x.x.x.x.', .24 * g, .3); s.vur(b, n, 'taiko', 'x.......x..x....', .4 * g, -.1, .3); s.vur(b, 1, 'crash', 'x' + '.' * 15, .4 * g, -.2, .3)
def b(Y):  # boss 1: dörtnala
    s = Parca(152, 57, 'min', 40, hum=.004); dovus(s, 0, Ba); dovus(s, 8, Bb, .8); dovus(s, 16, Ba); dovus(s, 24, EZa); dovus(s, 32, Ba)
    s.ezgi(0, 'boru', BA, 0, .85, .1, .3); s.ezgi(8, 'koro', BB, 1, 1, 0, .5); s.ped(8, 'yay', Bb, 57, .3); s.des(8, 'pizz', Bb, '3.4.5.4.3.4.5.4.', 57, .4, .3); s.ezgi(16, 'yay', BA, 1, .95, 0, .35); s.ezgi(16, 'boru', BA, 0, .5, .1, .3); s.ezgi(24, 'boru', EZm, 0, 1.05, 0, .35); s.ezgi(24, 'yay', EZm, 1, .5, .2, .35); s.ezgi(32, 'yay', BA, 1, .8, .1, .35); s.ezgi(32, 'boru', BA, 0, .8, -.1, .35); s.ped(32, 'koro', Ba, 57, .4); s.bitir(Y, 'b', 1.8, 5600, .36, -16.5)
def b2(Y):  # boss 2: 3+3+2, frigyen
    s = Parca(160, 62, 'fri', 40, hum=.004); A = "1:3 1:3 2:2 1:4 5:4 | 4:3 4:3 3:2 2:8 | 1:3 1:3 2:2 3:4 5:4 | 6:3 5:3 4:2 5:8 | 8:3 8:3 7:2 6:4 5:4 | 6:3 5:3 4:2 3:8 | 4:3 3:3 2:2 3:4 2:4 | 1:16"; a = "1 2 1 4/1 6 4/1 2 1"; B = "5:16 | 6:16 | 5:8 4:8 | 3:16 | 4:16 | 5:8 6:8 | 4:8 3:8 | 2:16"; q = "1 6 1/4 1 4 1/6 4/1 2"; e = "1 2 3 3 4 1 2 1"; h = '0..0..0.0..0..2.'
    for i, ak in enumerate((a, a, q, e, a)): dovus(s, i * 8, ak, .7 if i == 2 else 1, h); s.vur(i * 8, 8, 'tek', 'x..x..x.x..x..xg', .34, -.35); s.vur(i * 8, 8, 'timp', 'x..............o', .35, 0, .3, 38)
    s.ezgi(0, 'saz', A, 0, 1, -.1); s.ezgi(0, 'boru', A, -1, .6, .1); s.ezgi(8, 'yay', A, 0, 1, .1, .35); s.ezgi(8, 'saz', A, 1, .5, -.2); s.ezgi(16, 'koro', B, 0, 1, 0, .5); s.des(16, 'saz', q, '3..4..5.3..4..5.', 50, .42, .3); s.ezgi(24, 'boru', EZ, 0, 1, 0, .35); s.ezgi(24, 'yay', EZ, 1, .5, .2, .35); s.ezgi(32, 'yay', A, 1, .7, .2, .35); s.ezgi(32, 'boru', A, 0, .85, 0, .3); s.ped(32, 'koro', a, 57, .38); s.bitir(Y, 'b2', 1.8, 5600, .36, -16.5)
def bf(Y):  # son savaş: koro, borular, ezginin en görkemli hâli
    s = Parca(140, 62, 'min', 40, hum=.004); R = "1:2 2:2 3:2 4:2 5:4 8:4 | 7:2 6:2 5:2 4:2 3:4 5:4 | 6:2 5:2 4:2 3:2 4:4 8:4 | 5:4 4:2 2:2 +7,:8 | 1:2 2:2 3:2 4:2 5:4 8:4 | 7:2 8:2 9:2 7:2 10:8 | 9:4 8:4 7:2 6:2 5:4 | 5:8 +7:8"; ra = "1 3 4 5M 1 3 7/3 5M"
    for i, ak in enumerate((Bb, EZa, ra, EZa, ra)): dovus(s, i * 8, ak, .75 if i == 0 else 1); s.vur(i * 8, 8, 'timp', 'x.......x.o.....', .4, 0, .3, 38)
    s.ezgi(0, 'koro', BB, 0, 1.05, 0, .55); s.ezgi(0, 'koro', BB, 1, .5, .2, .55); s.vur(0, 8, 'can', 'x...............', .35, 0, .6, 62); s.ezgi(8, 'boru', EZm, 0, 1.05, 0, .4); s.ped(8, 'koro', EZa, 57, .42); s.ezgi(16, 'yay', R, 0, 1.1, 0, .35); s.ezgi(16, 'yay', R, 1, .45, .2, .35); s.ezgi(24, 'boru', EZm, 0, 1, .1, .4); s.ezgi(24, 'yay', EZm, 1, .7, -.1, .4); s.ped(24, 'koro', EZa, 60, .45); s.ezgi(24, 'celes', EZm, 2, .25, .4, .5); s.ezgi(32, 'yay', R, 1, .7, .1, .35); s.ezgi(32, 'boru', R, 0, .8, -.1, .35); s.ped(32, 'koro', ra, 57, .45); s.bitir(Y, 'bf', 2.4, 5600, .42, -16.5)
def o(Y):  # oyuncak diyarı: müzik kutusu marşı, fagot, trampet
    s = Parca(118, 60, 'maj', 32); A = "5:2 3:2 1:2 3:2 5:4 8:4 | 6:2 4:2 1:2 4:2 6:8 | 5:2 4:2 3:2 2:2 3:4 5:4 | 2:2 3:2 4:2 2:2 5:8 | 5:2 3:2 1:2 3:2 5:4 8:4 | 9:2 8:2 6:2 8:2 9:4 6:4 | 5:2 8:2 7:2 9:2 8:4 5:4 | 1:4 5:4 8:8"; a = "1 4 1 5 1 2 5/1 1"; B = "6:4 8:4 10:4 9:2 8:2 | 7:4 9:4 3:8 | 6:4 8:4 10:4 9:2 8:2 | 7:16 | 4:4 6:4 8:4 6:4 | 5:4 8:4 10:8 | 9:4 8:4 6:4 4:4 | 5:16"; b2 = "6 3M 6 3M 4 1 2 5"
    for b, ak in ((0, a), (8, b2), (16, EZA), (24, a)): s.bs(b, 'fagot', ak, 'r...f...r...f...', 41, .62, 2.2, .15); s.des(b, 'pizz', ak, '..12..12..12..12', 57, .4, .3, .25); s.vur(b, 8, 'tramp', 'x..gx.x.x..gx.gg', .2, -.2, .15); s.vur(b, 8, 'davul', 'x.......x.......', .36); s.vur(b, 8, 'rim', '....x.......x.x.', .3, .4)
    s.ezgi(0, 'kutu', A, 1, .75, 0, .4); s.ezgi(8, 'flut', B, 1, .7, .15, .35); s.ezgi(8, 'mar', B, 1, .4, -.3); s.ezgi(16, 'fagot', EZ, 0, .8, -.15, .3, uz=.7); s.ezgi(16, 'kutu', EZ, 2, .45, .2, .4); s.ezgi(24, 'kutu', A, 1, .65, .1, .4); s.ezgi(24, 'flut', A, 1, .5, -.2, .35, uz=.6); s.vur(24, 1, 'crash', 'x' + '.' * 15, .22); s.bitir(Y, 'o', 1.4, 6000, .36)
def r(Y):  # rüya: müzik kutusu valsi, cam ped, koro
    s = Parca(100, 64, 'min', 32, 3); A = "5:8 8:4 | 7:8 5:4 | 6:8 4:4 | 5:12 | 3:8 5:4 | 4:8 2:4 | 3:4 2:4 +7,:4 | 1:12"; a = "1 5 4 1 1 7 5M 1"; B = "8:4 9:4 10:4 | 9:8 7:4 | 8:4 7:4 6:4 | 5:12 | 6:4 7:4 8:4 | 7:8 5:4 | 4:4 5:4 2:4 | 5:12"; b2 = "6 7 4 3 4 5 7 5M"; E3 = "1:6 2:2 3:4 | 5:12 | 4:6 3:2 2:4 | 2:12 | 3:6 4:2 5:4 | 8:12 | 7:6 6:2 5:4 | +7:12"; e = "1 1 7 7 3 6 5 5M"
    for b, ak in ((0, a), (8, b2), (16, e), (24, a)): s.bs(b, 'pizz', ak, 'r...........', 40, .7, 4, .3); s.des(b, 'arp', ak, '....1...2...', 52, .5, .3, .5, 4); s.ped(b, 'cam', ak, 55, .34, .6)
    s.ezgi(0, 'kutu', A, 1, .8, 0, .6); s.ezgi(8, 'kutu', B, 1, .55, .1, .6); s.ezgi(8, 'yay', B, 0, .7, -.1, .5); s.ezgi(16, 'koro', E3, 0, .8, 0, .6); s.ezgi(16, 'celes', E3, 1, .4, .3, .7); s.ezgi(24, 'kutu', A, 1, .7, .1, .6); s.ezgi(24, 'flut', A, 1, .5, -.15, .55)
    for i in range(20): s.cal('celes', s.r.integers(0, 384), s.der(str(int(s.r.choice([15, 17, 19, 22])))), 4, s.r.uniform(.06, .15), s.r.uniform(-.8, .8), 1.2)
    s.vur(8, 24, 'fircay', '....o...o...', .2, .3, .3); s.bitir(Y, 'r', 3.4, 4800, .65)
HEP = dict(t=t, f=f, c=c, m=m, d=d, l=l, b=b, b2=b2, bf=bf, o=o, r=r)
def _is(a): HEP[a[0]](a[1])
if __name__ == '__main__':
    Y = sys.argv[1]; os.makedirs(Y, exist_ok=True); L = sys.argv[2:] or list(HEP)
    with Pool(min(3, os.cpu_count() or 1)) as p: p.map(_is, [(k, Y) for k in L], 1)
