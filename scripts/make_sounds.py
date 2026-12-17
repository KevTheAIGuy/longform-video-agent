"""Make the kit's interface sounds and a quiet placeholder music bed, from scratch, with numpy. No download, no provider.

Every sound here is synthesized by this file, so there is nothing to license. They are plain and functional on purpose.
Swap in your own: drop a same-named .wav into an episode's sound/sfx/ folder, and your own music bed at sound/music.wav.

  python scripts/make_sounds.py [--force]        writes sound/sfx/*.wav and sound/music.wav at the repo root

Sounds: tap (a click in screen footage), pop (a chip or label appearing), move and whoosh (a box or scene moving in),
marker (a highlight landing), confirm (a completed step), exit (a card leaving), hit and impact (a big number or word landing),
sparkle (a small flourish)."""
import os, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)


def t(seconds):
    return np.arange(int(seconds * SR)) / SR


def env(n, attack=0.004, decay=6.0):
    x = np.arange(n) / SR
    return np.minimum(1.0, x / max(attack, 1e-4)) * np.exp(-decay * x)


def lowpass(x, alpha):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc); y[i] = acc
    return y


def noise(seconds, lo, hi):
    """band-limited noise by shaping a spectrum"""
    n = int(seconds * SR); spec = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.exp(-0.5 * ((np.log(np.maximum(f, 1.0)) - np.log((lo * hi) ** 0.5)) / (np.log(hi / lo) / 2.4)) ** 2)
    return np.fft.irfft(spec, n)


def norm(x, peak=0.63):
    return x / (np.abs(x).max() or 1.0) * peak


def tap():
    x = t(0.19); n = len(x)
    return norm(np.sin(2 * np.pi * 1900 * x) * env(n, 0.001, 55) + 0.5 * noise(0.19, 2500, 9000) * env(n, 0.0005, 120))


def pop():
    x = t(0.27); n = len(x); f = 380 + 560 * (1 - np.exp(-x * 38))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 21))


def swish(seconds, lo, hi, peak_at):
    x = t(seconds); n = len(x)
    shape = np.exp(-0.5 * ((x - seconds * peak_at) / (seconds * 0.22)) ** 2)
    return norm(noise(seconds, lo, hi) * shape)


def marker():
    x = t(0.28); n = len(x)
    a = np.sin(2 * np.pi * 2350 * x) * env(n, 0.001, 30)
    b = np.zeros(n); k = int(0.07 * SR); b[k:] = (np.sin(2 * np.pi * 3100 * x) * env(n, 0.001, 34))[:n - k]
    return norm(a + 0.8 * b)


def confirm():
    x = t(0.39); n = len(x)
    a = (np.sin(2 * np.pi * 659.25 * x) + 0.3 * np.sin(2 * np.pi * 1318.5 * x)) * env(n, 0.004, 9)
    b = np.zeros(n); k = int(0.11 * SR)
    b[k:] = ((np.sin(2 * np.pi * 880 * x) + 0.3 * np.sin(2 * np.pi * 1760 * x)) * env(n, 0.004, 8))[:n - k]
    return norm(a + b)


def exit_():
    x = t(0.31); n = len(x); f = 900 * np.exp(-x * 5.5) + 180
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 12) + 0.25 * noise(0.31, 600, 3000) * env(n, 0.01, 14))


def hit(seconds=0.42, base=92):
    x = t(seconds); n = len(x); f = base * (1 + 1.6 * np.exp(-x * 30))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 9) + 0.35 * noise(seconds, 900, 6000) * env(n, 0.0008, 60))


def sparkle():
    x = t(0.6); n = len(x); out = np.zeros(n)
    for k, f in enumerate((2093, 2637, 3136, 3951, 4186)):
        o = int(k * 0.055 * SR); out[o:] += (np.sin(2 * np.pi * f * x) * env(n, 0.002, 13))[:n - o] * (0.9 ** k)
    return norm(out, 0.5)


def bed(seconds=48.0):
    """a slow, quiet pad: four chords that loop cleanly (the engine cross-fades the loop point)"""
    x = t(seconds); n = len(x); out = np.zeros(n)
    chords = [(110.0, 164.81, 220.0, 261.63), (98.0, 146.83, 196.0, 246.94), (87.31, 130.81, 174.61, 220.0), (98.0, 146.83, 196.0, 293.66)]
    span = seconds / len(chords)
    for i, ch in enumerate(chords):
        a0 = i * span; w = np.clip(np.minimum((x - a0 + 1.5) / 3.0, (a0 + span + 1.5 - x) / 3.0), 0, 1)
        if i == 0:
            w = np.maximum(w, np.clip((x - (seconds - 1.5)) / 3.0, 0, 1))          # the first chord returns under the loop point
        w = np.sin(w * np.pi / 2) ** 2
        for j, f in enumerate(ch):
            vib = 1 + 0.0025 * np.sin(2 * np.pi * (0.13 + 0.03 * j) * x + i)
            out += w * (np.sin(2 * np.pi * f * vib * x) + 0.22 * np.sin(2 * np.pi * 2 * f * x + j)) * (0.55 if j else 0.8)
    out *= 0.82 + 0.18 * np.sin(2 * np.pi * x / 9.6)
    return norm(lowpass(out, 0.18), 0.5)


def save(path, samples):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        w.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())


def main():
    force = "--force" in sys.argv
    out = os.path.join(ROOT, "sound")
    made = []
    sounds = {"tap": tap, "pop": pop, "move": lambda: swish(0.38, 500, 5000, 0.45), "whoosh": lambda: swish(0.55, 300, 7000, 0.6),
              "marker": marker, "confirm": confirm, "exit": exit_, "hit": hit, "impact": lambda: hit(0.6, 62), "sparkle": sparkle}
    for name, fn in sounds.items():
        p = os.path.join(out, "sfx", name + ".wav")
        if force or not os.path.exists(p):
            save(p, fn()); made.append("sfx/" + name + ".wav")
    p = os.path.join(out, "music.wav")
    if force or not os.path.exists(p):
        save(p, bed()); made.append("music.wav")
    print("sound/:", (", ".join(made) + " written") if made else "already there (use --force to remake)")


if __name__ == "__main__":
    main()
