# Genera la voz de cada juego: un mp3 por idioma y juego, con las frases seguidas y su índice. python voz.py modelo textos.json salida [juego...]
import json, subprocess, sys, os
import numpy as np, sherpa_onnx as so
from multiprocessing import Pool
M, SRC, OUT = sys.argv[1:4]
SID = {"es": 4, "en": 3, "ko": 3, "fa": 4}; SR = 24000
def tts():
    m = so.OfflineTtsSupertonicModelConfig(duration_predictor=f"{M}/duration_predictor.int8.onnx", text_encoder=f"{M}/text_encoder.int8.onnx", vector_estimator=f"{M}/vector_estimator.int8.onnx", vocoder=f"{M}/vocoder.int8.onnx", tts_json=f"{M}/tts.json", unicode_indexer=f"{M}/unicode_indexer.bin", voice_style=f"{M}/voice.bin")
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m, num_threads=1)))
def di(T, l, frase):
    g = so.GenerationConfig(); g.sid = SID[l]; g.num_steps = 12; g.speed = .95; g.extra = {"lang": "es" if l == "fa" else l}
    a = T.generate(frase, g); x = np.asarray(a.samples, np.float32); n = np.where(np.abs(x) > .01)[0]
    x = x[max(0, n[0] - 800): n[-1] + 2500]; x = x * min(4, .1 / np.sqrt((x ** 2).mean() + 1e-9)); return np.clip(x, -.97, .97), a.sample_rate
def uno(q):
    global T
    try: T
    except NameError: T = tts()
    l, k, fr = q; ps, ix, t = [], [], .06
    for f in fr:
        x, sr = di(T, l, f); ix.append([round(t, 3), round(len(x) / sr, 3)]); ps += [x, np.zeros(int(sr * .12), np.float32)]; t += len(x) / sr + int(sr * .12) / sr
    x = np.concatenate([np.zeros(int(sr * .06), np.float32)] + ps)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-ar", str(SR), "-b:a", "32k", f"{OUT}/{l}-{k}.mp3"], input=x.tobytes(), check=True)
    return l, k, ix
if __name__ == "__main__":
    J = json.load(open(SRC)); sel = sys.argv[4:]; q = [(l, k, f) for l in J for k, f in J[l].items() if not sel or k in sel or f"{l}-{k}" in sel]
    p = f"{OUT}/indice.json"; I = json.load(open(p)) if os.path.exists(p) else {"es": {}, "en": {}, "ko": {}}; I.setdefault("fa", {})
    with Pool(os.cpu_count()) as P:
        for l, k, ix in P.imap_unordered(uno, q): I[l][k] = ix
    for k in [k for k in I["fa"] if k not in J["fa"]]: del I["fa"][k]; os.remove(f"{OUT}/fa-{k}.mp3")  # ya no cambia para una hija
    json.dump(I, open(p, "w"), separators=(",", ":"))
