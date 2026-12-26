# Efsane Yolu ses efektleri. Kullanım: python3 efekt.py <çıktı klasörü>   → <ad><no>.ogg (tek kanal, tepe ≈ -4 dB, vurucu olanlar başta güçlü)
import sys, os, subprocess
from calgi import *
R = lambda n, k: rs(k).normal(0, 1, n)
E = lambda t, k: np.exp(-t * k)
sin = lambda f, t: np.sin(2 * np.pi * (np.cumsum(np.broadcast_to(f, t.shape)) / SR))
def ust(*L):  # (gecikme, ses) parçalarını üst üste koy
    n = max(int(g * SR) + len(y) for g, y in L); o = np.zeros(n)
    for g, y in L: i = int(g * SR); o[i:i + len(y)] += y
    return o
def oda1(x, sure=.6, k=.25, kes=4500): h = oda(sure, kes)[:, 0]; y = fftconvolve(x, h); o = np.zeros(len(y)); o[:len(x)] = x; return o + y * k
def sup(t, a, b, k, q=.55, tepe=.35):  # savurma: gürültünün bandı kayar
    d = t[-1]; f = a + (b - a) * np.sin(np.pi * np.clip(t / d, 0, 1) ** .7); r = R(len(t), k); lo = bd = 0; o = np.empty(len(t)); g = 2 * np.sin(np.pi * np.minimum(f, SR / 7) / SR)
    for i in range(len(t)): lo += g[i] * bd; hh = r[i] - lo - q * bd; bd += g[i] * hh; o[i] = bd
    o = lp(o, 3600); u = t / d; return o * np.where(u < tepe, (u / tepe) ** 1.6, ((1 - u) / (1 - tepe)) ** 1.8)
metal = lambda t, fs, k: sum(a * np.sin(2 * np.pi * f * t + i) * E(t, k * (1 + i * .35)) for i, (f, a) in enumerate(fs))
CEL = [(1870, 1), (2790, .8), (4130, .6), (5480, .5), (7350, .35), (9120, .2)]
def swing(i): t = T([.2, .22, .19][i]); return sup(t, [420, 360, 520][i], [2300, 1900, 2700][i], 50 + i) + .1 * metal(t, [(f * (1 + .04 * i), a) for f, a in CEL], 22) * np.clip(t * 14, 0, 1)
def swing3(i): t = T(.38); return sup(t, 220, 1900, 60, .45, .45) + .5 * sup(t, 700, 3800, 61, .4, .5) + .16 * metal(t, CEL, 12) * np.clip(t * 8, 0, 1)
def vurus(k, f): t = T(.2); return np.tanh(2.2 * (sin(f * .45 + f * E(t, 48), t) * E(t, 22) + .75 * bp(R(len(t), k), 700, 5200) * E(t, 48)))
def hit(i): return vurus(70 + i, [230, 280][i])
def crit(i): t = T(.42); return ust((0, vurus(74 + i, 200) * 1.1), (0, .4 * metal(t, [(f * [1, 1.12][i], a) for f, a in CEL], 9)), (.03, .4 * sup(T(.2), 900, 5200, 76, .4, .2)))
def kill(i): t = T(.34); return ust((0, vurus(80, 170)), (.02, .8 * sin(620 * E(t, 6) + 60, t) * E(t, 9)), (.05, .5 * bp(R(len(t), 81), 500, 3000) * E(t, 12) * np.clip(t * 60, 0, 1)))
def coin(i): t = T(.5); a = [83, 85, 88][i]; g = lambda m, k: (np.sin(2 * np.pi * hz(m) * t) + .3 * np.sin(4 * np.pi * hz(m) * t) + .22 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * E(t, 18)) * E(t, k); return ust((0, g(a, 30) * .7), (.06, g(a + 5, 9)))
def chest(i): t = T(.5); g = bp(R(len(t), 84), 180, 900) * (.5 + .5 * np.sign(np.sin(2 * np.pi * (24 + 30 * t) * t))) * np.sin(np.pi * t / .5) ** .7; return oda1(ust((0, .7 * g), (.3, vurus(85, 120) * .7), *[(.38 + j * .075, celes(m, .5) * .8) for j, m in enumerate((74, 78, 81, 86, 90))], (.72, .5 * can(86, 1)[:SR])), 1, .3)
def heal(i): t = T(.8); return oda1(ust((0, .25 * sup(t, 500, 2600, 86, .3, .5)), *[(j * .07, flut(m, .3) * .8 + 0) for j, m in enumerate((72, 76, 79, 84))], (.28, celes(91, .5) * .7)), 1, .35)
def hirla(t, f, k, d): v = 1 + .06 * sin(np.full(len(t), 27.), t) + .05 * lp(R(len(t), k), 40) * 6; x = np.tanh(3 * (tes(f * np.clip(v, .5, 1.6), t) + .5 * tes(f * .503 * np.clip(v, .5, 1.6), t))) + .35 * bp(R(len(t), k + 1), 300, 2500); return bp(x, 220, 700) * 1.2 + bp(x, 850, 1500) * .7 + lp(x, 260) * .6 + .15 * bp(x, 2200, 3800)
def roar(i): d = [1.15, 1.3][i]; t = T(d); f = [105, 82][i] * (1 + .5 * np.sin(np.pi * np.clip(t / d * 1.25, 0, 1)) - .35 * t / d); return oda1(hirla(t, f, 90 + i * 3, d) * np.clip(t * 14, 0, 1) * (1 - (t / d) ** 2.5), .9, .3, 3000)
def growl(i): d = .55; t = T(d); return hirla(t, 128 - 40 * t / d, 96, d) * np.clip(t * 25, 0, 1) * (1 - t / d) ** 1.1
def slam(i): t = T(.7); return np.tanh(2 * (sin(48 + 150 * E(t, 24), t) * E(t, 6.5) + .5 * sin(110 + 220 * E(t, 30), t) * E(t, 13) + .6 * lp(R(len(t), 100), 1900) * E(t, 20) + .18 * hp(R(len(t), 101), 2500) * E(t, 9) * (rs(102).random(len(t)) > .985) * 5))
def boom(i): t = T(.95); return np.tanh(2.4 * (sin(52 + 95 * E(t, 14), t) * E(t, 5) + .9 * lp(R(len(t), 103), 1500) * E(t, 7) + .5 * bp(R(len(t), 104), 1200, 5000) * E(t, 22)))
def fire(i): t = T(.45); n = R(len(t), 105); return (bp(n, 300, 1700) * 1.1 + .35 * bp(n, 2500, 6000)) * np.clip(t * 35, 0, 1) * E(t, 7) * (1 + .5 * lp(R(len(t), 106), 35) * 9) + .4 * sin(330 * E(t, 5) + 70, t) * E(t, 10)
def crack(i): n = int(.32 * SR); r = rs(107); return ust(*[(g, bp(R(int(.05 * SR), 108 + j), 900, 7000) * E(T(.05)[:int(.05 * SR)], 90) * a) for j, (g, a) in enumerate(zip(np.sort(r.random(11)) ** 1.6 * .24, np.linspace(1, .35, 11)))], (0, vurus(119, 160) * .5))
def page(i): t = T(.3); return bp(R(len(t), 120), 1600, 8500) * (np.sin(np.pi * t / .3) ** 2 * (.5 + .5 * np.abs(np.sin(2 * np.pi * 21 * t)))) + .25 * sup(t, 700, 2600, 121, .5, .6)
def crate(i): t = T(.13); L = [(0, vurus(122 + i, [150, 185][i]))]; r = rs(124 + i); L += [(r.uniform(.01, .22), (np.sin(2 * np.pi * f * t) + .5 * bp(R(len(t), 126 + j), 600, 3000)) * E(t, 42) * r.uniform(.3, .7)) for j, f in enumerate(r.uniform(330, 980, 9))]; return ust(*L)
def ui(i): t = T(.07); return (np.sin(2 * np.pi * 980 * t) + .5 * np.sin(2 * np.pi * 1960 * t)) * E(t, 75) + .25 * bp(R(len(t), 127), 2000, 6000) * E(t, 220)
def item(i): return oda1(ust(*[(j * .075, celes(m, .5)) for j, m in enumerate((79, 83, 86, 91))], (.225, .5 * kutu(98, .4))), .9, .3)
def special(i): t = T(.6); return ust((0, .9 * sup(t, 200, 3200, 128, .35, .3)), (0, .5 * lp(tes(110 + 420 * np.clip(t / .25, 0, 1), t), 2600) * np.sin(np.pi * np.clip(t / .5, 0, 1))), (.16, vurus(129, 190) * .9), (.16, .3 * metal(T(.4), CEL, 9)))
def blink(i): t = T(.36); return (sin(420 + 1700 * (t / .36) ** 2, t) * .6 + .5 * np.sin(2 * np.pi * np.cumsum(840 + 3400 * (t / .36) ** 2) / SR + 3 * np.sin(2 * np.pi * 60 * t))) * np.sin(np.pi * t / .36) ** .8 + .4 * hp(R(len(t), 130), 5000) * E(np.abs(t - .27), 40)
def clink(i): t = T(.4); return metal(t, [(2350, 1), (3570, .8), (5210, .6), (6830, .45), (8900, .25)], 11) * .6 + .5 * hp(R(len(t), 131), 3500) * E(t, 150)
def land(i): t = T(.12); return sin([95, 110][i] + 90 * E(t, 60), t) * E(t, 36) + .5 * lp(R(len(t), 132 + i), 1600) * E(t, 55)
def dash(i): t = T(.27); return sup(t, 300, 2500, 134, .5, .22) + .4 * sup(t, 1500, 6000, 135, .6, .2)
def cp(i): return oda1(ust(*[(j * .1, celes(m, .9)) for j, m in enumerate((74, 78, 81, 86))], (.3, .7 * can(74, 2)[:int(1.6 * SR)] * zarf(int(1.6 * SR), .001, 99, 1, .5))), 1.1, .3)
def jump(i): t = T(.17); return (sin(300 + 420 * (t / .17) ** .7, t) + .25 * sin(600 + 840 * (t / .17) ** .7, t)) * np.clip(t * 200, 0, 1) * (1 - t / .17) ** 1.2 + .22 * sup(t, 400, 1800, 136, .5, .2)
def jump2(i): t = T(.24); return (sin(430 + 640 * (t / .24) ** .7, t) + .3 * sin(860 + 1280 * (t / .24) ** .7, t)) * np.clip(t * 200, 0, 1) * (1 - t / .24) ** 1.3 + .4 * celes(91, .1)[:len(t)] * E(t, 9) + .25 * sup(t, 600, 3000, 137, .5, .2)
def hurt(i): t = T(.26); return np.tanh(1.8 * (sin(150 + 330 * E(t, 15), t) * E(t, 11) + .5 * lp(tes(140 + 200 * E(t, 14), t), 1500) * E(t, 14) + .7 * bp(R(len(t), 138), 500, 3500) * E(t, 42)))
def die(i): return oda1(ust((0, vurus(139, 130)), *[(.08 + j * .17, yay(m, .2) * .9) for j, m in enumerate((69, 65, 62, 57))], *[(.08 + j * .17, fagot(m - 12, .3) * .5) for j, m in enumerate((69, 65, 62, 57))], (.6, taiko(0, 1) * .7)), 1.1, .35)
def arrow(i): t = T(.24); return ust((0, tel(52, .1, .5, .93, .2)[:int(.16 * SR)] * .9), (.012, .9 * sup(t, 900, 4200, 140, .4, .15)))
def root(i): t = T(.5); return lp(R(len(t), 141), 900) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 17 * t))) * np.sin(np.pi * t / .5) * 1.2 + .7 * sin(70 + 60 * t, t) * np.sin(np.pi * t / .5) + ust((0, .5 * crack(0)), (0, np.zeros(len(t))))[:len(t)]
def win(i): return oda1(ust(*[(g, boru(m, d) * 1.1 + boru(m + 7 if m < 69 else m - 5, d) * .5) for g, m, d in ((0, 62, .13), (.15, 66, .13), (.3, 69, .13), (.45, 74, .3), (.8, 71, .16), (.98, 74, 1))], *[(.98, boru(m, 1) * .6) for m in (62, 66, 69)], *[(.98 + j * .06, celes(m, 1) * .5) for j, m in enumerate((86, 90, 93, 98))], (.45, taiko(0, 1)), (.98, taiko(0, 1)), (.98, crash(0, 1) * .7)), 1.4, .32)
def ready(i): return oda1(ust((0, celes(81, .3)), (.09, celes(88, .5))), .7, .25)
def talk(i): t = T(.075); f = [310, 360, 280][i]; x = tes(np.full(len(t), f * 1.), t); return (bp(x, 500, 900) + .6 * bp(x, 1300, 1900)) * np.sin(np.pi * t / .075) ** .6
def boing(i): t = T(.42); return sin(170 + 260 * t / .42 + 70 * np.sin(2 * np.pi * 17 * t) * E(t, 6), t) * E(t, 6) + .3 * sin(2 * (170 + 260 * t / .42 + 70 * np.sin(2 * np.pi * 17 * t) * E(t, 6)), t) * E(t, 8)
def zap(i): t = T(.36); g = (rs(142).random(int(.36 * 90) + 2) > .35)[(t * 90).astype(int)]; return lp(hp(np.tanh(3 * tes(95 + 60 * lp(R(len(t), 143), 60) * 9, t) + 1.4 * R(len(t), 144)), 700), 5500) * lp(g * 1., 700) * E(t, 7)
def cmb(i): return ust(*[(j * .05, mar(m, .1)[:int(.4 * SR)] + .4 * celes(m + 12, .1)[:int(.4 * SR)]) for j, m in enumerate((79, 84, 88))])
def kork(i): t = T(.12); return sin(380 * E(t, 22) + 170, t) * E(t, 40) + .5 * bp(R(len(t), 150), 900, 4500) * E(t, 90)
def lvl(i): return oda1(ust(*[(j * .085, celes(m, .5) * .9) for j, m in enumerate((74, 78, 81, 86, 81, 86, 90, 93))], *[(.6, boru(m, .8) * .55) for m in (62, 66, 69, 74)], (.6, crash(0, 1) * .5), (.6, timp(50, 1) * .7)), 1.2, .32)
AD = dict(swing=3, swing3=1, hit=2, crit=2, kill=1, coin=3, chest=1, heal=1, roar=2, slam=1, boom=1, fire=1, crack=1, page=1, crate=2, ui=1, item=1, special=1, blink=1, clink=1, growl=1, land=2, dash=1, cp=1, jump=1, jump2=1, hurt=1, die=1, arrow=1, root=1, win=1, ready=1, talk=3, boing=1, zap=1, cmb=1, lvl=1, kork=1)
def bitir(x, tepe=.6):  # başını sıkı tut, sonunu yumuşat, tepeyi -4,4 dB'ye getir
    x = hp(np.concatenate([np.zeros(64), x]), 45); s = np.where(np.abs(x) > np.abs(x).max() * .002)[0][-1] + 1; x = x[:s]; q = min(len(x) // 5, int(.06 * SR)); x[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 2; x = x / np.abs(x).max(); return np.tanh(x * 1.3) / np.tanh(1.3) * tepe
if __name__ == '__main__':
    Y = sys.argv[1]; os.makedirs(Y, exist_ok=True)
    for k, n in AD.items():
        for i in range(n):
            x = bitir(globals()[k](i)); f = os.path.join(Y, f'{k}{i}.ogg'); p = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '3', '-map_metadata', '-1', f], input=(x * 32767).astype('<i2').tobytes(), check=True)
    print(len(os.listdir(Y)), 'efekt')
