# Efsane Yolu ses atölyesi: bütün çalgılar ve etki araçları (numpy/scipy ile sıfırdan sentez; hazır kayıt yok)
import numpy as np
from functools import lru_cache
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 44100
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda s: np.arange(int(SR * s)) / SR
rs = lambda k: np.random.default_rng(k)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR * .45), 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR * .45)], 'band', fs=SR, output='sos'), x, axis=0)
def zarf(n, a, d, s, r):  # n örnek, saniye cinsinden
    A, R = max(1, int(a * SR)), max(1, int(r * SR)); e = np.ones(n) * s; k = min(A, n); e[:k] = np.linspace(0, 1, A)[:k]
    if n > A: e[A:] = s + (1 - s) * np.exp(-np.arange(n - A) / (max(d, .001) * SR))
    q = min(R, n); e[-q:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, q)); return e
def tes(f, t, bas=0):  # bant sınırlı testere (f sabit ya da dizi)
    f = np.broadcast_to(f, t.shape); ph = (np.cumsum(f) / SR + bas) % 1; dt = f / SR; y = 2 * ph - 1
    a = ph < dt; y = y - np.where(a, 2 * ph / dt - (ph / dt) ** 2 - 1, 0); b = ph > 1 - dt; u = (ph - 1) / dt; return y - np.where(b, u * u + 2 * u + 1, 0)
def tel(m, d, par=.5, sonum=.996, vurus=.13, k=1):  # telli çalgı (Karplus-Strong)
    f = hz(m); n = int(SR * (d + .5)); P = SR / f - par; N = int(P); fr = P - N; r = rs(int(m * 7) + k)
    x = np.zeros(n); L = N + 1; g = r.uniform(-1, 1, L); g = lfilter([.5, .5], 1, g); q = max(1, int(L * vurus)); g = g - np.roll(g, q); x[:min(L, n)] = g[:n]
    a = np.zeros(N + 4); a[0] = 1; w = np.convolve([1 - par, par], [1 - fr, fr]) * sonum; a[N:N + 3] -= w
    y = lfilter([1], a, x); y = y / (np.abs(y).max() + 1e-9); y *= zarf(n, .001, 99, 1, .12); return y
NOTA = {}
def calgi(f): NOTA[f.__name__] = lru_cache(maxsize=None)(f); return f
@calgi
def arp(m, d): y = tel(m, max(d, .5), .5, .9965, .22); return lp(y, 5200) * .9
@calgi
def saz(m, d):  # bağlama: çift tel + parlak mızrap
    a = tel(m, max(d, .7), .22, .994, .09); b = tel(m + .07, max(d, .7), .22, .994, .11, 5); y = a + b * .8; n = len(y); y += .25 * hp(rs(3).normal(0, 1, n), 2500) * np.exp(-np.arange(n) / 160); return bp(y, 130, 7000, 1) * .62
@calgi
def ud(m, d): y = tel(m, max(d, .9), .5, .991, .16); return bp(y, 90, 3600, 1) * 1.1
@calgi
def pizz(m, d): y = tel(m, .5, .5, .975, .2) + .7 * tel(m + .05, .5, .5, .975, .27, 9); return lp(y, 3200) * .75
@calgi
def flut(m, d):
    n = int(SR * (d + .1)); t = np.arange(n) / SR; vib = 1 + .0055 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .18) * 4, 0, 1); f = hz(m) * vib * (1 - .02 * np.exp(-t * 40)); p = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(p) + .32 * np.sin(2 * p) + .12 * np.sin(3 * p) + .03 * np.sin(4 * p); ne = bp(rs(int(m)).normal(0, 1, n), max(300, hz(m) * .9), hz(m) * 2.4) ; y = y + ne * (.09 + .4 * np.exp(-t * 30)); return y * zarf(n, .045, .4, .82, .09) * .5
@calgi
def ney(m, d):
    n = int(SR * (d + .14)); t = np.arange(n) / SR; vib = 1 + .009 * np.sin(2 * np.pi * 4.7 * t) * np.clip((t - .25) * 3, 0, 1); f = hz(m) * vib * (1 - .035 * np.exp(-t * 18)); p = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(p) + .5 * np.sin(2 * p) + .33 * np.sin(3 * p) + .1 * np.sin(4 * p) + .05 * np.sin(5 * p); ne = bp(rs(int(m) + 1).normal(0, 1, n), hz(m), hz(m) * 4); return (y + ne * (.2 + .5 * np.exp(-t * 20))) * zarf(n, .07, .5, .85, .13) * .42
@calgi
def yay(m, d):  # yaylı grup
    n = int(SR * (d + .3)); t = np.arange(n) / SR; r = rs(int(m) + 11); y = 0
    for i in range(5): y = y + tes(hz(m + (i - 2) * .055) * (1 + .0035 * np.sin(2 * np.pi * (4.6 + i * .35) * t + i * 2)), t, r.random())
    y = lp(y, min(6000, 900 + hz(m) * 2.4)); y = y + .35 * bp(y, 350, 900); return y * zarf(n, .11, .8, .85, .28) * .16
@calgi
def spic(m, d):  # kısa yay vuruşu
    n = int(SR * .26); t = np.arange(n) / SR; y = sum(tes(hz(m + q), t, .3 * i) for i, q in enumerate((-.07, 0, .06))); y = lp(y, 2600) + .2 * bp(rs(4).normal(0, 1, n), 1500, 4000) * np.exp(-t * 60); return y * np.exp(-t * 13) * np.clip(t * 200, 0, 1) * zarf(n, .001, 9, 1, .05) * .42
@calgi
def boru(m, d):  # bakır nefesliler
    n = int(SR * (d + .12)); t = np.arange(n) / SR; f = hz(m) * (1 - .02 * np.exp(-t * 28)) * (1 + .003 * np.sin(2 * np.pi * 5 * t) * np.clip(t * 2 - .5, 0, 1)); x = tes(f, t) + tes(f * 1.004, t, .4) + .6 * tes(f * .997, t, .7)
    e = zarf(n, .035, .22, .72, .1); a, b, c2 = lp(x, 700), lp(x, 1700), lp(x, 4200); return (a * (1 - e * .5) + b * e * .6 + c2 * e * e * .5) * e * .3
@calgi
def koro(m, d):  # insan sesi gibi 'aa' koro
    n = int(SR * (d + .4)); t = np.arange(n) / SR; r = rs(int(m) + 21); x = 0
    for i in range(6): x = x + tes(hz(m + (i - 2.5) * .07) * (1 + .005 * np.sin(2 * np.pi * (4.4 + i * .3) * t + i)), t, r.random())
    x = lp(x, 3400); y = bp(x, 560, 840) * 1.3 + bp(x, 1020, 1320) * .8 + bp(x, 2400, 2900) * .3 + lp(x, 320) * .4; return y * zarf(n, .2, 1, .9, .38) * .26
@calgi
def cam(m, d):  # cam ped
    n = int(SR * (d + .6)); t = np.arange(n) / SR; f = hz(m); y = sum(a * np.sin(2 * np.pi * f * k * t + i) * (1 + .2 * np.sin(2 * np.pi * (.7 + i * .23) * t)) for i, (k, a) in enumerate([(1, 1), (1.003, .7), (2.001, .35), (3.004, .16), (.5, .3)])); return y * zarf(n, .35, 2, .9, .55) * .24
def mad(m, d, par, son): t = T(max(d, son)); f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in par if f * k < 16000) * np.clip(t * 900, 0, 1) * zarf(len(t), .001, 99, 1, .1)
@calgi
def celes(m, d): return mad(m, d, [(1, 1, 2.4), (2, .22, 4), (4.02, .3, 7), (8.1, .06, 14)], 1.7) * .52
@calgi
def kutu(m, d):  # müzik kutusu
    y = mad(m, d, [(1, 1, 2.2), (2.01, .16, 4), (3.05, .34, 6), (6.27, .22, 11), (9.5, .08, 20)], 1.6); n = len(y); return (y + .12 * hp(rs(8).normal(0, 1, n), 5000) * np.exp(-np.arange(n) / 90)) * .5
@calgi
def mar(m, d): return mad(m, d, [(1, 1, 6.5), (3.93, .34, 16), (9.2, .1, 34)], .8) * .75
@calgi
def can(m, d): return mad(m, d, [(.5, .5, .8), (1, 1, 1.1), (1.19, .5, 1.5), (1.5, .3, 2), (2, .5, 2.4), (2.74, .25, 3.5), (3.76, .15, 5)], 3.4) * .3
@calgi
def fagot(m, d): n = int(SR * (d + .06)); t = np.arange(n) / SR; x = tes(hz(m), t); y = lp(x, 900) + .9 * bp(x, 430, 640); return y * zarf(n, .02, .18, .6, .05) * .42
@calgi
def bas(m, d):  # hoparlörde duyulsun diye üst seslileri olan bas
    n = int(SR * (d + .06)); t = np.arange(n) / SR; f = hz(m); y = np.sin(2 * np.pi * f * t) + .55 * np.sin(4 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t) + .25 * lp(tes(f, t), 900); return np.tanh(y * 1.1) * zarf(n, .006, .35, .55, .05) * .55
@calgi
def dron(m, d): n = int(SR * (d + .5)); t = np.arange(n) / SR; x = tes(hz(m) * (1 + .002 * np.sin(t * 1.3)), t) + tes(hz(m + .08), t, .5) + .6 * tes(hz(m + 7.02), t, .2); return lp(x, 420) * zarf(n, .5, 9, 1, .5) * (.85 + .15 * np.sin(2 * np.pi * .21 * t)) * .3
# --- vurmalılar (m yok sayılır; timp hariç) ---
def kayan(f0, f1, k, t): return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
@calgi
def taiko(m, d): t = T(.75); r = rs(31).normal(0, 1, len(t)); return np.tanh((kayan(170, 66, 26, t) * np.exp(-t * 6.5) + .5 * kayan(300, 140, 30, t) * np.exp(-t * 13) + .35 * lp(r, 1400) * np.exp(-t * 45)) * 1.5) * .8
@calgi
def davul(m, d): t = T(.32); return np.tanh((kayan(190, 58, 42, t) * np.exp(-t * 13) + .2 * hp(rs(32).normal(0, 1, len(t)), 2500) * np.exp(-t * 170)) * 1.6) * .75
@calgi
def tramp(m, d): t = T(.3); r = rs(33).normal(0, 1, len(t)); return (hp(r, 1300) * np.exp(-t * 19) * .42 + kayan(260, 185, 40, t) * np.exp(-t * 26) * .7) * .7
@calgi
def fircay(m, d): t = T(.14); return bp(rs(34).normal(0, 1, len(t)), 2500, 9000) * np.exp(-t * 32) * np.clip(t * 90, 0, 1) * .4
@calgi
def zil(m, d): t = T(.09); return hp(rs(35).normal(0, 1, len(t)), 7500) * np.exp(-t * 60) * .42
@calgi
def crash(m, d): t = T(2.4); r = rs(36).normal(0, 1, len(t)); return (hp(r, 4200) * np.exp(-t * 2.4) * .5 + bp(r, 1500, 5000) * np.exp(-t * 4.5) * .3) * .55
@calgi
def dum(m, d): t = T(.4); return (kayan(190, 98, 40, t) * np.exp(-t * 10) + .3 * lp(rs(37).normal(0, 1, len(t)), 1200) * np.exp(-t * 70)) * .8
@calgi
def tek(m, d): t = T(.13); r = rs(38).normal(0, 1, len(t)); return (bp(r, 1800, 5200) * np.exp(-t * 55) + .5 * np.sin(2 * np.pi * 640 * t) * np.exp(-t * 45)) * .55
@calgi
def rim(m, d): t = T(.08); return (np.sin(2 * np.pi * 1750 * t) + .6 * np.sin(2 * np.pi * 2480 * t)) * np.exp(-t * 85) * .4
@calgi
def timp(m, d): t = T(1.1); f = hz(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 3) + .3 * np.sin(2 * np.pi * f * 1.99 * t) + .3 * lp(rs(39).normal(0, 1, len(t)), 900) * np.exp(-t * 60)) * np.exp(-t * 3.6) * .7
@calgi
def damla(m, d): t = T(.3); f = hz(m); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * (1 - np.exp(-t * 45)))) / SR) * np.exp(-t * 17) * np.clip(t * 700, 0, 1) * .5
def oda(sure, kes, k=1):  # yankı odası (stereo dürtü yanıtı)
    t = T(sure); r = rs(k); y = np.stack([r.normal(0, 1, len(t)), r.normal(0, 1, len(t))], 1) * np.exp(-t * 6.9 / sure)[:, None]; y[:int(.012 * SR)] = 0; y = hp(lp(y, kes), 180); return y / np.sqrt((y ** 2).sum(0))
def sinirla(x, tepe, halka=False):  # yumuşak tepe sınırlayıcı
    W = int(.004 * SR); z = np.concatenate([x[-SR:], x, x[:SR]]) if halka else np.concatenate([np.zeros((SR,) + x.shape[1:]), x, np.zeros((SR,) + x.shape[1:])]); p = np.abs(z); p = p.max(1) if p.ndim > 1 else p
    g = np.minimum(1, tepe / np.maximum(maximum_filter1d(p, 2 * W + 1), 1e-9)); g = -maximum_filter1d(-g, 1); y = uniform_filter1d(g, W); y = np.minimum(y, uniform_filter1d(g, int(.06 * SR))) ; y = np.minimum(y, g); z = z * (y[:, None] if x.ndim > 1 else y); return z[SR:SR + len(x)]
