"""Synthesized music bed + SFX stems for "The Alder Hotel" (music.wav, sfx.wav). mix.py sets their levels vs the voice."""
import numpy as np, wave

SR = 48000
TOTAL_FRAMES = 9036
DUR = TOTAL_FRAMES / 30
N = int(DUR * SR)
rng = np.random.default_rng(11)
F = lambda f: f / 30  # frames -> seconds
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def bp(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i and i >= 0: buf[i:j] += sig[: j - i] * gain
def ease(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

# ================================================================= MUSIC
music = np.zeros(N, np.float32)

def pad(freqs, t0, t1, gain, fade=3.0, cutoff=900):
    i, j = int(max(0, t0) * SR), min(N, int(t1 * SR)); n = j - i
    if n <= 0: return
    t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for f in freqs:
        for det in (-0.4, 0.0, 0.5):
            s += np.sin(2 * np.pi * (f + det) * t + rng.uniform(0, 6.28)).astype(np.float32)
        s += 0.3 * np.sin(2 * np.pi * f * 2 * t).astype(np.float32)
    a = np.minimum(1, t / fade) * np.minimum(1, np.clip(t1 - max(0, t0) - t, 0, None) / fade)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t + rng.uniform(0, 6))
    music[i:j] += lp_fast(s / (len(freqs) * 3), cutoff) * a * lfo * gain

def box(f, gain=0.25):  # music-box pluck
    d = 1.6; n = int(d * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 5.02 * t) * np.exp(-t * 10)) * np.exp(-t * 3.2)
    return (s * np.minimum(1, t / 0.002) * gain).astype(np.float32)

def thump(f0=48, d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 + 40 * np.exp(-t * 22)) / SR) * np.exp(-t * 8)).astype(np.float32)

# harmonic sections: (start s, end s, root midi, mood gain)
sections = [
    (0.0, 25.5, 45, 0.9), (25.5, 30.4, 45, 0.9), (30.4, 35.9, 40, 1.0),        # hook+morning, rewind, the hotel watches
    (35.9, 64.0, 38, 1.0), (64.0, 125.0, 43, 0.85), (125.0, 136.0, 41, 0.9),     # storm and car, lobby, hall
    (136.0, 186.0, 45, 0.85), (186.0, 262.0, 40, 1.05), (262.0, DUR, 38, 1.2),    # room, waiting, the choice
]
for a, b, root, g in sections:
    pad([midi(root - 12), midi(root - 5), midi(root)], a - 0.5, b + 0.5, 0.16 * g, fade=2.5, cutoff=700)
    pad([midi(root + 3), midi(root + 7)], a + 1, b, 0.05 * g, fade=3.5, cutoff=1200)

# sparse music-box melody (minor), denser as the night goes on
scale = [57, 60, 62, 64, 65, 69, 72, 71]
t = 4.0; k = 0
while t < DUR - 4:
    prog = t / DUR
    gap = 2.6 - 1.7 * prog * prog + rng.uniform(-0.2, 0.2)
    if not (68.5 < t < 74.5):  # stay silent in "too quiet" and under the stopped clocks
        m = scale[[0, 2, 3, 2, 4, 3, 1, 5][k % 8]] + (12 if rng.random() < 0.15 else 0)
        place(music, box(midi(m), 0.2 + 0.1 * prog), t, 1.0)
    k += 1; t += max(0.55, gap)

# rewind swell: reverse riser across the clocks spinning back
n = int(4.4 * SR); tt = np.arange(n) / SR
riser = lp_fast(noise(4.4), 3000) * (tt / 4.4) ** 2 * 0.8 + np.sin(2 * np.pi * (100 + 500 * (tt / 4.4) ** 2) * tt) * (tt / 4.4) ** 2 * 0.3
place(music, riser.astype(np.float32), F(764), 0.35)

# heartbeat from 2:47 (frame 5839) to the doorknob, accelerating
tb = F(5839); end_hb = F(7930)
while tb < end_hb:
    place(music, thump(50, 0.45), tb, 0.55); place(music, thump(44, 0.4), tb + 0.22, 0.35)
    bpm = 60 + 62 * float(ease((tb - F(5839)) / (end_hb - F(5839)))); tb += 60.0 / bpm
# the choice: rising shepard-like tension to the end
tail = DUR - F(8133); n = int(tail * SR); tt = np.arange(n) / SR; x = np.zeros(n, np.float32)
for o in range(4):
    fr = 110 * 2 ** (o + tt / tail)
    amp = np.sin(np.pi * (o + tt / tail) / 4.0) ** 2
    x += (np.sin(2 * np.pi * np.cumsum(fr) / SR) * amp).astype(np.float32)
place(music, lp_fast(x / 4, 1400) * ease(tt / 6.0).astype(np.float32), F(8133), 0.14)

# ================================================================= SFX
sfx = np.zeros(N, np.float32)
def rumble(d, lo=140):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), lo) * 5 * np.minimum(1, t / 0.2) * np.exp(-t / (d * 0.4))).astype(np.float32)
def thunder():
    d = 3.2; r = rumble(d, 180); cn = int(0.5 * SR)
    r[:cn] += hp_fast(noise(0.5), 600) * np.exp(-np.arange(cn) / SR * 14) * 1.2
    return r
def knock(f0=170):
    n = int(0.28 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.3 * np.exp(-t * 60))) * np.exp(-t * 22) + lp_fast(noise(0.28), 1800) * np.exp(-t * 55) * 0.8).astype(np.float32)
def bell(f=1900, d=2.0):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, k in [(1, 2.2), (2.76, 3.5), (5.4, 6.0)]) * 0.35).astype(np.float32)
def tick(hi=True):
    n = int(0.05 * SR); t = np.arange(n) / SR
    return (hp_fast(noise(0.05), 1500) * np.exp(-t * 120) * (1.0 if hi else 0.7)).astype(np.float32)
def phone_ring(d=0.66):
    n = int(d * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1380 * t) + np.sin(2 * np.pi * 1500 * t)) * (np.sin(2 * np.pi * 20 * t) > 0)
    return (s * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.02) * 0.4).astype(np.float32)
def metal_scrape(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 6000), 1800) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * t))).astype(np.float32) * 0.6
def clack(d=0.18):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 60) * 0.5 + hp_fast(noise(d), 1500) * np.exp(-t * 70)).astype(np.float32)
def chain_rattle(d=1.0):
    out = np.zeros(int(d * SR), np.float32)
    for _ in range(int(d * 22)):
        i = int(rng.uniform(0, max(0.01, d - 0.06)) * SR); g = clack(0.06) * rng.uniform(0.3, 1.0); out[i:i + len(g)] += g[: len(out) - i]
    return out
def creak(d=0.8, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    ph = np.cumsum(f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 200) * 2.5
def whoosh(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1800) * np.sin(np.pi * t / d) ** 2 * 0.7).astype(np.float32)
def sting():
    n = int(2.6 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.6) * 1.2
    hit = lp_fast(noise(2.6), 900) * np.exp(-t * 6) * 0.8
    scr = np.sin(2 * np.pi * (900 + 300 * np.sin(2 * np.pi * 7 * t)) * t) * np.exp(-t * 2.5) * 0.25
    return (low + hit + scr).astype(np.float32)
def breath(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp(noise(d), 1200, 4500) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.45 * t) ** 2) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)).astype(np.float32)
def rain(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp(noise(d), 900, 7000) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t)) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)).astype(np.float32)
def buzz(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(np.sign(np.sin(2 * np.pi * 100 * t)).astype(np.float32) * 0.3 + noise(d) * 0.05, 1500) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.2)).astype(np.float32)
def step():
    n = int(0.16 * SR); t = np.arange(n) / SR
    return (lp_fast(noise(0.16), 400) * np.exp(-t * 30) * 2.5).astype(np.float32)
def cough():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (lp_fast(noise(0.25), 400) * np.exp(-t * 9) * 3).astype(np.float32)

# --- hook + morning
place(sfx, bell(1500, 2.4), 0.2, 0.5)                                    # desk bell at "midnight"
place(sfx, bell(1500, 1.6), F(79), 0.12)
# --- memories
for fr in (612, 626): place(sfx, thunder(), F(fr), 0.8)
place(sfx, rain(2.2), F(597), 0.25)
place(sfx, metal_scrape(0.5), F(655), 0.5)                                # the key
for fr in (706, 727, 748): place(sfx, knock(160), F(fr), 1.0)             # the knock
place(sfx, whoosh(2.2), F(764), 0.5); place(sfx, whoosh(1.8), F(850), 0.5)
for k2 in range(12): place(sfx, tick(), F(764) + k2 * 0.18, 0.5)          # the clocks spin back
place(sfx, thunder(), F(830), 0.7)
# --- exterior storm with thunder on each flash
place(sfx, rain(F(1922) - F(913)), F(913), 0.5)
for fr in (995, 1085, 1092, 1131, 1331, 1562): place(sfx, thunder(), F(fr) + 0.05, 1.0)
place(sfx, rumble(5, 110), F(1078), 0.7)
for fr in (1190, 1215): place(sfx, cough(), F(fr), 0.8)                   # the car coughs twice
place(sfx, thump(60, 0.6), F(1237), 1.2); place(sfx, creak(1.2, 70), F(1240), 0.3)
place(sfx, buzz(0.5), F(1264), 0.1)
place(sfx, breath(F(1537) - F(1444)), F(1444), 0.35)                      # shivering breath
place(sfx, bell(2200, 2.0), F(1760), 0.12); place(sfx, buzz(F(1805) - F(1757)), F(1757), 0.3)   # neon
for fr in range(1806, 1882, 14): place(sfx, step(), F(fr), 0.6)           # footsteps
# --- lobby
place(sfx, bell(1900, 2.6), F(1930), 0.7); place(sfx, creak(1.0, 150), F(1936), 0.5)
place(sfx, rain(F(1990) - F(1923)), F(1923), 0.3)
place(sfx, metal_scrape(0.8), F(2650), 0.9); place(sfx, clack(), F(2700), 0.6)   # the key slides
for fr in (3010, 3030, 3050): place(sfx, tick(False) * 3, F(fr), 0.9)     # card taps
for fr in range(3446, 3566, 9): place(sfx, hp_fast(noise(0.12), 1500) * np.hanning(int(0.12 * SR)) * 0.6, F(fr), 0.8)   # pen strikes
for fr in range(3836, 3885, 7): place(sfx, step(), F(fr), 0.6)
# --- hall
place(sfx, buzz(F(4089) - F(3886)), F(3886), 0.25)
for fr in range(3900, 4089, 23): place(sfx, clack(0.1), F(fr), 0.5)       # lamp switches
# --- room
place(sfx, creak(1.2, 110), F(4092), 0.7); place(sfx, rain(F(9036) - F(4090)), F(4090), 0.08)
place(sfx, thunder(), F(4395), 0.6)
place(sfx, clack(), F(4545), 0.9); place(sfx, metal_scrape(0.2), F(4540), 0.5)   # bolt
place(sfx, chain_rattle(0.5), F(4578), 0.7)                               # chain
place(sfx, whoosh(0.5), F(5112), 0.35)                                    # pick up the photo
place(sfx, sting(), F(5335), 0.8)                                         # the stamp
t0 = F(5700)
while t0 < F(5909): place(sfx, tick(), t0, 0.6); t0 += 0.5 if t0 > F(5774) else 0.17   # the clock crawls
for fr in range(5839, 5909, 9): place(sfx, clack(0.1), F(fr), 0.4)        # lights flicker at 2:47
for fr in (5930, 5962, 5994, 6026, 6058): place(sfx, phone_ring(0.66), F(fr), 0.8)   # five rings
place(sfx, clack(0.1), F(6086), 0.7)                                      # handset lift
place(sfx, breath(F(6215) - F(6128)), F(6128), 0.35)                      # the whisper
tone = ((np.sin(2 * np.pi * 350 * np.arange(int(1.8 * SR)) / SR) + np.sin(2 * np.pi * 440 * np.arange(int(1.8 * SR)) / SR)) * 0.15).astype(np.float32)
place(sfx, tone, F(6269), 0.5)                                            # the line goes dead
for fr in (6525, 6548, 6571): place(sfx, knock(150), F(fr), 1.2)          # three slow knocks
place(sfx, chain_rattle(2.5), F(6590), 0.5)
place(sfx, rumble(F(7152) - F(6872), 90), F(6872), 0.6)                   # the shadow spreads
for fr in (7289, 7305, 7321, 7337): place(sfx, phone_ring(0.3), F(fr), 0.8)
place(sfx, breath(F(7534) - F(7400)), F(7400), 0.3)
place(sfx, sting(), F(7535), 1.0)                                         # "He's lying."
place(sfx, chain_rattle(1.4), F(7666), 0.6)
place(sfx, creak(F(7883) - F(7789), 90), F(7789), 0.8)                    # the knob turns
for k2 in range(9): place(sfx, clack(0.1), F(7884) + k2 * 0.16, 1.2)      # rattling hard
for fr in range(8036, 8118, 4): place(sfx, tick(), F(fr), 0.5)            # time-lapse
place(sfx, whoosh(3.0), F(8040), 0.4)
for fr, f0 in ((8179, 1760), (8257, 1320), (8364, 1568)): place(sfx, bell(f0, 2.6), F(fr), 0.35)   # the three choices
place(sfx, bell(1500, 3.0), F(8643), 0.2)                                 # dawn
place(sfx, sting(), F(8781), 0.7)
place(sfx, thunder(), F(8846), 0.7)
t0 = F(8935)
while t0 < F(8983): place(sfx, tick(), t0, 0.7); t0 += 0.5

def write_stem(name, x):
    pk = float(np.abs(x).max())
    if pk > 0: x = x / pk * 0.9
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

write_stem("music.wav", music)
write_stem("sfx.wav", sfx)
print("ok: music.wav + sfx.wav", N / SR, "s")
