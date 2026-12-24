#!/usr/bin/env python3
"""Level-lock the music bed and SFX against the voice, then sum them.

    python3 mix.py voice.mp3 music.wav sfx.wav [--out mix_raw.wav] [--ratio 0.5] [--sfx-peak 0.7]

- The voice is never changed (gain 1.0, no ducking, no compression).
- Music is scaled with ONE linear gain so its gated RMS is `ratio` x the voice's gated RMS
  (0.5 = -6.02 dB).
- SFX get the same 50 % gain, but never louder than `sfx-peak` x the voice's peak, so no hit pokes
  out over the narration. Whichever limit is lower wins.
- The sum is written as mono 48 kHz 16-bit to mix_raw.wav (finish.sh then applies one linear loudness
  gain + a -1 dBFS peak limiter). If the raw sum would clip, the WHOLE mix is scaled down linearly,
  which keeps the voice/music/SFX ratios intact.

Gated RMS: 400 ms blocks, 100 ms hop, absolute gate -50 dBFS, then a relative gate 10 dB below the
mean power of the blocks that passed the absolute gate (the same idea as BS.1770 gating, on
unweighted RMS). Silence between phrases or SFX hits therefore does not drag a level down.
"""
import argparse
import subprocess
import sys
import wave

import numpy as np

SR = 48000


def load(path):
    """Decode any audio file to mono float32 at 48 kHz."""
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
    )
    if p.returncode != 0 or not p.stdout:
        sys.exit(f"mix.py: could not read {path}: {p.stderr.decode(errors='replace')[:300]}")
    return np.frombuffer(p.stdout, np.float32).copy()


def gated_rms(x, block=0.4, hop=0.1, abs_gate_db=-50.0, rel_gate_db=-10.0):
    """Gated RMS of x (linear amplitude). Returns 0.0 if nothing is above the gate."""
    b, h = int(block * SR), int(hop * SR)
    if len(x) < b:
        x = np.pad(x, (0, b - len(x)))
    sq = x.astype(np.float64) ** 2
    cs = np.concatenate([[0.0], np.cumsum(sq)])
    starts = np.arange(0, len(x) - b + 1, h)
    power = (cs[starts + b] - cs[starts]) / b
    keep = power > 10 ** (abs_gate_db / 10)
    if not keep.any():
        return 0.0
    rel = 10 * np.log10(power[keep].mean()) + rel_gate_db
    keep &= power > 10 ** (rel / 10)
    return float(np.sqrt(power[keep].mean())) if keep.any() else 0.0


def db(x):
    return 20 * np.log10(max(x, 1e-9))


def fit(x, n):
    out = np.zeros(n, np.float32)
    out[: min(n, len(x))] = x[:n]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("voice")
    ap.add_argument("music")
    ap.add_argument("sfx")
    ap.add_argument("--out", default="mix_raw.wav")
    ap.add_argument("--ratio", type=float, default=0.5, help="music/SFX level vs voice (linear, 0.5 = -6 dB)")
    ap.add_argument("--sfx-peak", type=float, default=0.7, help="SFX peak cap as a fraction of the voice peak")
    a = ap.parse_args()

    voice, music, sfx = load(a.voice), load(a.music), load(a.sfx)
    n = max(len(voice), len(music), len(sfx))  # picture length comes from the stems (frames / 30)
    voice, music, sfx = fit(voice, n), fit(music, n), fit(sfx, n)

    v_rms, v_peak = gated_rms(voice), float(np.abs(voice).max())
    if v_rms == 0:
        sys.exit("mix.py: the voice file is silent (or failed to decode)")
    m_rms, s_rms = gated_rms(music), gated_rms(sfx)

    g_music = a.ratio * v_rms / m_rms if m_rms > 0 else 0.0
    g_sfx_level = a.ratio * v_rms / s_rms if s_rms > 0 else 0.0
    s_peak = float(np.abs(sfx).max())
    g_sfx_peak = a.sfx_peak * v_peak / s_peak if s_peak > 0 else 0.0
    g_sfx = min(g_sfx_level, g_sfx_peak) if s_rms > 0 else 0.0

    mix = voice + music * g_music + sfx * g_sfx

    # 40 ms fade-out so the file never ends on a click
    fade = int(0.04 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)

    # only ever a whole-mix linear trim, never per-stem
    peak = float(np.abs(mix).max())
    trim = 0.98 / peak if peak > 0.98 else 1.0
    mix *= trim

    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    # report, measured on the stems as they sit in the mix
    print(f"voice  gated RMS {db(v_rms):6.1f} dBFS   peak {db(v_peak):6.1f} dBFS   (unchanged)")
    if g_music:
        mus_db = db(gated_rms(music * g_music)) - db(v_rms)
        print(f"music  {mus_db:+6.1f} dB vs voice   (target {db(a.ratio):+.1f})   gain x{g_music:.3f}")
    else:
        print("music  silent stem: nothing to mix (is music.wav empty?)")
    if g_sfx:
        sfx_db = db(gated_rms(sfx * g_sfx)) - db(v_rms)
        why = "peak cap" if g_sfx_peak < g_sfx_level else "level"
        print(f"sfx    {sfx_db:+6.1f} dB vs voice   (target <= {db(a.ratio):+.1f})   gain x{g_sfx:.3f}  [{why} limits]")
        print(f"sfx peak {db(s_peak * g_sfx) - db(v_peak):+.1f} dB vs voice peak (cap {db(a.sfx_peak):+.1f})")
    else:
        print("sfx    silent stem: nothing to mix (is sfx.wav empty?)")
    if trim != 1.0:
        print(f"whole-mix trim x{trim:.3f} to avoid clipping (ratios unchanged)")
    print(f"wrote {a.out}  ({n / SR:.2f} s, {n / SR * 30:.0f} frames @30fps)")


if __name__ == "__main__":
    main()
