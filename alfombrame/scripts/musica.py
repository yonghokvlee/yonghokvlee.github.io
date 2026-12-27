"""Compone y sintetiza la pista (marimba, colador y escoba). Melodía original, sin muestras ajenas.
Uso: python musica.py ../datos/pista.aac  (necesita ffmpeg)"""
import subprocess, sys, wave
import numpy as np

SR, DUR = 48000, 16
N = SR * DUR
rng = np.random.default_rng(3)
mus, fx = np.zeros((N, 2)), np.zeros((N, 2))


def pon(dest, t, s, g=1.0, pan=0.0):
    i = int(t * SR) % N
    idx = (i + np.arange(len(s))) % N            # da la vuelta: el video se repite sin corte
    dest[idx, 0] += s * g * np.cos((pan + 1) * np.pi / 4)
    dest[idx, 1] += s * g * np.sin((pan + 1) * np.pi / 4)


def marimba(midi, d=0.9):
    f = 440 * 2 ** ((midi - 69) / 12)
    t = np.arange(int(d * SR)) / SR
    tau = 0.42 * (220 / f) ** 0.55
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    s += 0.32 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / (tau * 0.22))
    s += 0.10 * np.sin(2 * np.pi * f * 9.7 * t) * np.exp(-t / (tau * 0.09))
    # el zumbido suave de la marimba de tecomates
    s += 0.10 * np.tanh(3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / (tau * 0.5)) * np.minimum(1, t / 0.02)
    golpe = rng.normal(size=len(t)) * np.exp(-t / 0.004) * 0.12
    return (s + golpe) * np.minimum(1, t / 0.0015) * np.minimum(1, (d - t) / 0.05)


C8 = 1 / 6                                      # corchea; un compás de 6/8 dura 1 s
ac = dict(G=(43, [59, 62, 67]), C=(48, [60, 64, 67]), D=(50, [57, 62, 66]), Em=(40, [59, 64, 67]), Am=(45, [60, 64, 69]))
plan = 'G G C D G Em Am D G C G C G - - D'.split()
mel = [
    [(4, 74), (5, 76)],
    [(0, 79), (2, 76), (3, 74), (5, 71)],
    [(0, 72), (1, 74), (2, 76), (3, 79), (5, 76)],
    [(0, 78), (2, 76), (3, 74), (4, 72), (5, 69)],
    [(0, 71), (2, 74), (3, 79), (5, 83)],
    [(0, 83), (1, 81), (2, 79), (3, 76), (5, 79)],
    [(0, 81), (2, 84), (3, 81), (4, 79), (5, 76)],
    [(0, 78), (1, 79), (2, 81), (3, 84), (4, 83), (5, 81)],
    [(0, 83), (2, 79), (3, 83), (5, 86)],
    [(0, 88), (1, 86), (2, 84), (3, 83), (4, 81), (5, 79)],
    [(0, 91), (2, 86), (3, 83), (5, 86)],
    [(0, 88), (2, 84), (3, 81), (4, 83), (5, 84)],
    [(0, 79), (3, 67)],
    [], [], [(3, 69), (4, 71), (5, 72)],
]
for b, c in enumerate(plan):
    lleno = 0.55 if b == 0 else 1.0
    if c != '-':
        bajo, tri = ac[c]
        if b < 12:
            pon(mus, b, marimba(bajo, 1.1), 0.62 * lleno, -0.25)
            pon(mus, b + 3 * C8, marimba(bajo + 7 if c != 'D' else bajo - 5, 1.0), 0.45 * lleno, -0.25)
            for k in (1, 2, 4, 5):
                for n in tri:
                    pon(mus, b + k * C8 + rng.normal() * 0.004, marimba(n, 0.5), 0.13 * lleno, -0.05)
        elif b == 12:
            for n in (43, 55, 59, 62, 67):
                pon(mus, b, marimba(n, 1.4), 0.4, -0.1)
    for k, n in mel[b]:
        t = b + k * C8 + rng.normal() * 0.004
        pon(mus, t, marimba(n), 0.42, 0.22)
        if b not in (0, 15):
            tercera = n - (3 if (n % 12) in (2, 7, 9, 0, 11) else 4)
            pon(mus, t + 0.006, marimba(tercera), 0.22, 0.32)


def banda(s, a, b):
    F = np.fft.rfft(s)
    f = np.fft.rfftfreq(len(s), 1 / SR)
    return np.fft.irfft(F * np.exp(-((np.log2(np.maximum(f, 1) / np.sqrt(a * b))) / (0.6 * np.log2(b / a))) ** 4), len(s))


def ruido(d, a, b):
    s = banda(rng.normal(size=int(d * SR)), a, b)
    return s / np.std(s)


# mismos tiempos que PASOS en js/calle.js
pasos = [(0.1, 1.0), (1.0, 1.0), (2.0, 1.0), (3.0, 1.0), (4.0, 0.8), (4.75, 0.8), (5.5, 0.8), (6.25, 0.8), (7.0, 0.8), (7.75, 1.0), (8.75, 0.6)]
for i, (a, d) in enumerate(pasos):
    q = d * (0.95 if i == 0 else 0.66)
    t = np.arange(int(q * SR)) / SR
    s = ruido(q, 2600, 9500)[:len(t)]
    env = np.sin(np.pi * t / q) ** 0.6
    env = env * (0.25 + np.abs(np.sin(2 * np.pi * 3.02 * (a + t)))) if i else env * 0.8
    pon(fx, a + (0 if i == 0 else 0.16 * d), s * env, 0.055, 0.3 * np.sin(i * 2))
    if i in (2, 4, 9):
        for tt, g in ((a + 0.12 * d, 0.5), (a + 0.86 * d, 0.22)):
            n = int(0.16 * SR); t2 = np.arange(n) / SR
            pon(fx, tt, (np.sin(2 * np.pi * 92 * t2) * np.exp(-t2 / 0.03) + 0.05 * ruido(0.16, 500, 2500)[:n] * np.exp(-t2 / 0.02)), g)
t = np.arange(int(1.1 * SR)) / SR
pon(fx, 9.05, ruido(1.1, 3500, 12000)[:len(t)] * np.sin(np.pi * t / 1.1) * (0.3 + 0.7 * (rng.random(len(t) // 1200 + 1).repeat(1200)[:len(t)] > 0.5)), 0.035)
n = int(0.12 * SR); t2 = np.arange(n) / SR
pon(fx, 10.68, 0.2 * ruido(0.12, 700, 4000)[:n] * np.exp(-t2 / 0.012), 0.8, -0.4)
for i in range(3):
    d = 0.85; t = np.arange(int(d * SR)) / SR
    s = 0.6 * ruido(d, 900, 4200)[:len(t)] + 0.5 * ruido(d, 3000, 11000)[:len(t)]
    env = np.minimum(1, t / 0.07) * (1 - t / d) ** 0.55 * (0.75 + 0.25 * np.sin(2 * np.pi * 27 * t))
    pon(fx, 12.75 + 0.85 * i, s * env, 0.15, -0.45 + 0.45 * i)

# patio: eco corto, también circular
ir = rng.normal(size=(int(0.9 * SR), 2)) * np.exp(-np.arange(int(0.9 * SR)) / SR / 0.2)[:, None]
ir /= np.sqrt((ir ** 2).sum(0))
seco = mus * 0.8 + fx * 0.35
eco = np.stack([np.fft.irfft(np.fft.rfft(seco[:, c]) * np.fft.rfft(ir[:, c], N), N) for c in (0, 1)], 1)
eco = np.stack([banda(eco[:, c], 200, 5000) for c in (0, 1)], 1)
x = mus + 1.7 * fx + 0.16 * eco
x = np.tanh(x / np.abs(x).max() * 1.7) * 0.82
x = np.roll(x, -12 * SR, 0)                      # el video empieza en el segundo 12 (EMPIEZA en js/calle.js)
w = wave.open('/tmp/pista.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/pista.wav', '-c:a', 'aac', '-b:a', '112k', '-f', 'adts', sys.argv[1]], check=True)
for a in range(16):
    print(a, round(float(20 * np.log10(np.sqrt((x[a * SR:(a + 1) * SR] ** 2).mean()))), 1), end='  ')
