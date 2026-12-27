"""Graba la voz del cantador (www/voz/*.mp3) y revisa cada audio con un reconocedor de voz.

Voz: inventada con Qwen3-TTS VoiceDesign (Apache-2.0) a partir de una descripción escrita; no es la de ninguna persona.
La muestra quedó en voz-modelo.flac y Qwen3-TTS Base (Apache-2.0) dice con ella todas las frases.
Revisión: Whisper small, que solo se usa aquí y no va en la app.
Uso: python3 voz.py CARPETA_QWEN_BASE CARPETA_WHISPER   (SOLO="n1 n33" repite solo esas, TOMAS=6)
Hace varias tomas de cada frase y se queda con la que mejor se entiende.
Descripción de la voz: "Voz de hombre latinoamericano de unos cincuenta años, cálida, alegre y potente, como quien canta la lotería en una feria de pueblo en Guatemala. Pronuncia muy claro, sin prisa, con buen humor. Español de América con seseo." (semilla 7)
"""
import difflib, json, os, re, shutil, subprocess, sys, tempfile, unicodedata
import numpy as np, sherpa_onnx, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

AQUI = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(AQUI, "..", "www"); SALIDA = os.environ.get("SALIDA", os.path.join(WWW, "voz"))
modelo, w = (sys.argv + ["", ""])[1], (sys.argv + ["", ""])[2].rstrip("/") + "/small-"; SOLO, TOMAS, LOTE = os.environ.get("SOLO", "").split(), int(os.environ.get("TOMAS", 6)), 8
SE_DICE = {"El violoncello": "El violonchelo"}   # se escribe de una forma y se dice de otra
SUENA_IGUAL = str.maketrans({"v": "b", "z": "s"})
LETRAS = {"b": "be", "v": "be", "ve": "be", "y": "i", "n": "ene", "en": "ene", "g": "ge", "je": "ge", "oh": "o"}
def norm(x):
    x = unicodedata.normalize("NFD", x.lower()).encode("ascii", "ignore").decode()
    x = re.sub(r"[^a-z ]", "", x).replace("ll", "y").replace("h", "").replace("ce", "se").replace("ci", "si")
    return x.translate(SUENA_IGUAL).strip()
def oir(a, sr):
    s = asr.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, np.float32), a, np.zeros(sr // 2, np.float32)])); asr.decode_stream(s); return s.result.text.strip()
def recorta(a, sr):   # sin silencios al principio ni al final
    e = np.convolve(np.abs(a), np.ones(sr // 100) / (sr // 100), "same"); k = np.where(e > max(.008, e.max() * .03))[0]; return a[max(0, k[0] - sr // 50):k[-1] + sr // 12] if len(k) else a
def tono(a, sr):   # altura de la voz (mediana), por autocorrelación
    o = []; n = sr // 20; lo, hi = sr // 330, sr // 70
    for i in range(0, len(a) - n, sr // 50):
        x = a[i:i + n] * np.hanning(n); c = np.fft.irfft(np.abs(np.fft.rfft(x, 4 * n)) ** 2)[:hi + 1]; k = lo + int(c[lo:hi].argmax())
        if np.sqrt((x ** 2).mean()) > .1 * np.abs(a).max() * .3 and c[k] > .45 * c[0]: o.append(sr / k)
    return float(np.median(o)) if o else 0.
TONO, RITMO = {"n": 225, "m": 232, "c": 230}, 15.2   # lo que ya es normal en las demás grabaciones: que ninguna parezca de otra persona ni de otro ánimo
def estilo(clave, txt, a, sr):   # cuánto se aparta de las demás: altura, prisa y final cortado de golpe
    f = tono(a, sr); t = TONO.get(clave[0], 200) if clave[1:].isdigit() else 215; e = 20 * np.log10(np.sqrt((a[-sr // 100:] ** 2).mean()) / (np.abs(a).max() + 1e-9) + 1e-6)
    m = .5 * max(0, abs(np.log2(f / t)) - .12) if f else .2
    if clave[0] == "d": m += .5 * max(0, abs(np.log2(len(txt) / (len(a) / sr) / RITMO)) - .15)
    return m + (.3 if e > -34 else 0)
def nivela(a, sr):   # todas igual de fuertes. loudnorm no sirve con frases de menos de 3 s: dejaba hasta 4 dB de diferencia entre una carta y otra
    e = np.sqrt(np.convolve(a ** 2, np.ones(sr // 20) / (sr // 20), "same")); v = e[e > e.max() * .1]; a = a * (10 ** (NIVEL / 20) / np.sqrt((v ** 2).mean()))
    k = sr // 50; a = a.copy(); a[-k:] *= np.linspace(1, 0, k) ** 2; a[:sr // 100] *= np.linspace(0, 1, sr // 100); return a
def graba(a, sr, destino):
    with tempfile.TemporaryDirectory() as tmp:
        w = os.path.join(tmp, "a.wav"); sf.write(w, nivela(a, sr), sr, subtype="FLOAT"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-af", "alimiter=limit=0.8:attack=2:release=40:level=disabled", "-ar", "24000", "-ac", "1", "-b:a", "64k", destino], check=True)
NIVEL = -13.5
if __name__ == "__main__" and os.environ.get("NIVELAR"):   # solo empareja el volumen de lo ya grabado
    for f in sorted(os.listdir(os.path.join(WWW, "voz"))):
        a, sr = sf.read(os.path.join(WWW, "voz", f), dtype="float32"); graba(a, sr, os.path.join(SALIDA, f))
    sys.exit()
torch.set_num_threads(4); M = Qwen3TTSModel.from_pretrained(modelo, device_map="cpu", dtype=torch.bfloat16)
MUESTRA = M.create_voice_clone_prompt(ref_audio=os.path.join(AQUI, "voz-modelo.flac"), ref_text="¡La sirena! ¡Alisten sus maicitos! No le crea, que solo canta de noche. ¡El gallo! ¡Lotería!", x_vector_only_mode=False)
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w + "encoder.int8.onnx", decoder=w + "decoder.int8.onnx", tokens=w + "tokens.txt", language="es", num_threads=4)
def nota(clave, txt, a, sr):
    h = oir(a, sr); dig = re.sub(r"\D", "", h)
    if clave[0] in "mc" and dig: h = (re.sub(r"\d.*", "", h) if clave[0] == "c" else "") + (numero(int(dig)) if int(dig) <= 90 else "")   # el reconocedor escribe «32»
    if clave[0] == "c": h = re.sub(r"^\W*([bn])(?=[cdnqst])", r"\1 ", h.lower()); h = re.sub(r"^\W*(\w+)\b\W*", lambda m: LETRAS.get(m[1].lower(), m[1]) + " ", h)   # y las letras a su modo: «V», «Y», «N»
    r = difflib.SequenceMatcher(None, norm(h), norm(txt)).ratio(); largo = len(a) / sr; justo = .35 + .085 * len(txt)
    return r - .25 * max(0, largo / justo - 1.5), h   # una toma demasiado larga trae ruidos o risas

cartas = re.findall(r'\[(\d+), "\w+", "([^"]+)", "([^"]+)"', open(os.path.join(WWW, "cartas.js"), encoding="utf8").read())
frases = [(f"n{n}", f"¡{SE_DICE.get(a, a)}!", 1.15) for n, a, _ in cartas] + [(f"d{n}", d + ".", 1.0) for n, _, d in cartas]
frases += [("inicio", "¡Alisten sus maicitos!", 1.05), ("loteria", "¡Lotería!", 1.15), ("fin", "Ya salieron todas las cartas.", 1.0)]
U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split()
D = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split()
numero = lambda n: U[n] if n < 30 else D[n // 10 - 3] + (f" y {U[n % 10]}" if n % 10 else "")
frases += [(f"m{n}", f"¡{numero(n).capitalize()}!", 1.12) for n in range(1, 91)] + [(f"c{n}", f"¡{['Be', 'I', 'Ene', 'Ge', 'O'][(n - 1) // 15]}, {numero(n)}!", 1.14) for n in range(1, 76)] + [("bingo", "¡Bingo!", 1.15), ("inicioB", "Preparen sus cartones.", 1.05), ("finB", "Ya salieron todos los números.", 1.0)]
frases = [(c, t) for c, t, _ in frases if not SOLO or c in SOLO]; mejor = {}
for v in range(TOMAS):
    faltan = sorted([(c, t) for c, t in frases if c not in mejor or mejor[c][0] < .97], key=lambda x: len(x[1]))
    for i in range(0, len(faltan), LOTE):
        torch.manual_seed(100 * v + i); g = faltan[i:i + LOTE]; W, sr = M.generate_voice_clone(text=[t for _, t in g], language=["Spanish"] * len(g), voice_clone_prompt=MUESTRA, max_new_tokens=160)
        for (c, t), a in zip(g, W):
            a = recorta(np.asarray(a, np.float32), sr); r, h = nota(c, t, a, sr)
            if c in mejor and mejor[c][0] >= r: continue
            with tempfile.TemporaryDirectory() as tmp:
                listo = os.path.join(tmp, "a.mp3"); graba(a, sr, listo); r2, h2 = nota(c, t, *sf.read(listo, dtype="float32"))   # cuenta también cómo se oye ya comprimida
                if r2 < r: r, h = r2, h2
                r -= estilo(c, t, a, sr)
                if c in mejor and mejor[c][0] >= r: continue
                mejor[c] = (r, h, v); shutil.copyfile(listo, os.path.join(SALIDA, c + ".mp3"))
            print(json.dumps([c, t, h, round(r, 2), v, round(len(a) / sr, 2)], ensure_ascii=False), flush=True)
    print("vuelta", v, "faltan", sum(m[0] < .97 for m in mejor.values()), flush=True)
