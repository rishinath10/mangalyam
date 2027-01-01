#!/usr/bin/env python3
"""Sound for the planner videos: our own music bed, and effects made here from
plain maths, so there is nothing to license. sound.py <name> <outDir>"""
import json, subprocess, sys, os, wave
import numpy as np
name, out = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
info = json.load(open(f"{out}/{name}.json")); N = int(info["dur"] * SR)
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{HERE}/../../media/music.mp3", "-f", "s16le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
bed = np.frombuffer(raw, np.int16).reshape(-1, 2).astype(float) / 32768
# A video can hold the music back until a moment of its own ("bed", in seconds).
bed = np.vstack([np.zeros((int(info.get("bed", 0) * SR), 2)), bed])[:N]
bed = np.vstack([bed, np.zeros((N - len(bed), 2))]) if len(bed) < N else bed
bed *= .5 * .7 / max(1e-6, np.abs(bed).max())
if info.get("bed"):  # a late entry starts on the track's quiet opening: lift it to a steady level
    live = bed[int(info["bed"] * SR):]; bed = np.tanh(bed * .13 / max(1e-6, np.sqrt((live ** 2).mean())))
fade = np.ones(N); f = int(1.2 * SR); fade[-f:] = np.linspace(1, 0, f); bed *= fade[:, None]
rng = np.random.default_rng(7)
def env(d, k): t = np.arange(int(d * SR)) / SR; return t, np.exp(-t * k)
def tone(fs, d, k, g):
    t, e = env(d, k); a = np.minimum(1, t * 400); return g * a * e * sum(np.sin(2 * np.pi * x * t) / (i + 1) for i, x in enumerate(fs))
def noise(d, k, g, lo):
    t, e = env(d, k); n = rng.standard_normal(len(t)); w = np.ones(lo) / lo; return g * e * np.convolve(n, w, "same")
def join(*xs):
    L = max(len(x) for x in xs); return sum(np.pad(x, (0, L - len(x))) for x in xs)
def at(x, s): return np.concatenate([np.zeros(int(s * SR)), x])
FX = {
    "tick": lambda: join(tone([1320, 2640], .22, 24, .30), noise(.03, 120, .25, 3)),
    "mark": lambda: join(noise(.22, 9, .28, 9), tone([880, 1760], .25, 16, .25)),
    "page": lambda: noise(.34, 9, .55, 14),
    "print": lambda: sum(np.pad(at(noise(.05, 30, .38, 4), .068 * i), (0, int(.5 * SR)))[:int(.45 * SR)] for i in range(5)),
    "thud": lambda: join(tone([62, 124], .6, 8, .55), noise(.08, 50, .3, 30)),
    "bell": lambda: tone([660, 1322, 1985, 2650], 1.6, 3.2, .26),
    "ping": lambda: join(tone([1046, 2092], .16, 26, .26), at(tone([1396, 2792], .2, 22, .24), .07)),
    "send": lambda: join(tone([520, 1040], .14, 26, .3), noise(.12, 24, .22, 12)),
    "buzz": lambda: sum(np.pad(at(tone([88, 176, 264], .1, 6, .34), .13 * i), (0, SR))[:int(.6 * SR)] for i in range(3)),
    "hush": lambda: join(tone([48, 96], 1.1, 4, .8), noise(.5, 9, .3, 40)),
    "doors": lambda: join(at(tone([392, 784, 1176], 2.2, 2.2, .18), .5), at(tone([587, 1174], 2.2, 2.2, .16), .62), at(tone([784, 1568], 2.4, 2, .16), .74), noise(.9, 4, .22, 60)),
    "cash": lambda: join(noise(.08, 40, .4, 5), at(tone([2093, 4186, 5274], 1.1, 5, .26), .07), at(tone([2637, 5274], 1.2, 5, .22), .17)),
}
mix = bed.copy()
for t, k in info["cues"]:
    x = FX[k](); i = max(0, int(t * SR)); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x[:, None]
mix = np.tanh(mix * 1.15) * .92
w = wave.open(f"{out}/{name}.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{out}/{name}-silent.mp4", "-i", f"{out}/{name}.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-15:TP=-2,alimiter=limit=0.8:level=false", "-ar", "44100", "-shortest", "-movflags", "+faststart", f"{out}/{name}.mp4"], check=True)
print(name, "done")
