"""Graba la voz del cantador (www/voz/*.mp3) y revisa cada audio con un reconocedor de voz.

Voz: Piper es_MX-claude-high (Apache-2.0). Revisión: Whisper small, que solo se usa aquí y no va en la app.
Uso: python3 voz.py MODELO.onnx CARPETA_WHISPER [parte partes]   (SOLO="n1 n33" TOMAS=40 repite solo esas)
Hace varias tomas de cada frase y se queda con la que mejor se entiende.
"""
import difflib, json, os, re, subprocess, sys, tempfile, unicodedata
import numpy as np, sherpa_onnx, soundfile as sf
from piper import PiperVoice, SynthesisConfig

AQUI = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(AQUI, "..", "www")
modelo, w = sys.argv[1], sys.argv[2].rstrip("/") + "/"
parte, partes = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
SOLO, TOMAS = os.environ.get("SOLO", "").split(), int(os.environ.get("TOMAS", 12))   # para repetir solo algunas
SE_DICE = {"El violoncello": "El violonchelo", "El gallo": "El gayo", "La sandía": "La sandía"}   # se escribe de una forma y se dice de otra
SUENA_IGUAL = str.maketrans({"v": "b", "z": "s"})
P = PiperVoice.load(modelo)
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w + "small-encoder.int8.onnx", decoder=w + "small-decoder.int8.onnx", tokens=w + "small-tokens.txt", language="es", num_threads=1)

def norm(x):
    x = unicodedata.normalize("NFD", x.lower()).encode("ascii", "ignore").decode()
    x = re.sub(r"[^a-z ]", "", x).replace("ll", "y").replace("h", "").replace("ce", "se").replace("ci", "si")
    return x.translate(SUENA_IGUAL).strip()
def oir(a, sr):
    s = asr.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, np.float32), a, np.zeros(sr // 2, np.float32)])); asr.decode_stream(s); return s.result.text.strip()
def decir(txt, lento):
    c = list(P.synthesize(txt, SynthesisConfig(length_scale=lento, noise_scale=.6, noise_w_scale=.7)))
    return np.concatenate([x.audio_float_array for x in c]).astype(np.float32), c[0].sample_rate

cartas = re.findall(r'\[(\d+), "\w+", "([^"]+)", "([^"]+)"', open(os.path.join(WWW, "cartas.js"), encoding="utf8").read())
frases = [(f"n{n}", f"¡{SE_DICE.get(a, a)}!", 1.15) for n, a, _ in cartas] + [(f"d{n}", d + ".", 1.0) for n, _, d in cartas]
frases += [("inicio", "¡Alisten sus maicitos!", 1.05), ("loteria", "¡Lotería!", 1.15), ("fin", "Ya salieron todas las cartas.", 1.0)]
U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split()
D = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split()
numero = lambda n: U[n] if n < 30 else D[n // 10 - 3] + (f" y {U[n % 10]}" if n % 10 else "")
frases += [(f"m{n}", f"¡{numero(n).capitalize()}!", 1.12) for n in range(1, 91)] + [(f"c{n}", f"¡{['Be', 'I', 'Ene', 'Ge', 'O'][(n - 1) // 15]}, {numero(n)}!", 1.14) for n in range(1, 76)] + [("bingo", "¡Bingo!", 1.15), ("inicioB", "Preparen sus cartones.", 1.05), ("finB", "Ya salieron todos los números.", 1.0)]
for i, (clave, txt, lento) in enumerate(frases):
    if i % partes != parte or SOLO and clave not in SOLO: continue
    mejor = None
    for k in range(TOMAS):
        a, sr = decir(txt, lento + .06 * (k % 5)); h = oir(a, sr); dig = re.sub(r'\D', '', h)
        if clave[0] in 'mc' and dig: h = (re.sub(r'\d.*', '', h) if clave[0] == 'c' else '') + (numero(int(dig)) if int(dig) <= 90 else '')   # el reconocedor escribe «32»
        r = difflib.SequenceMatcher(None, norm(h), norm(txt)).ratio()
        if not mejor or r > mejor[0]: mejor = (r, a, sr, h)
        if r > .985: break
    r, a, sr, h = mejor
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, a, sr)
        # Recorta silencios y deja todas las cartas al mismo volumen, bien fuerte para una sala con gente.
        corta = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-af", f"{corta},areverse,{corta},areverse,apad=pad_dur=0.6,loudnorm=I=-14:TP=-1.5:LRA=7,atrim=end={len(a)/sr + .02:.3f}", "-ar", "24000", "-ac", "1", "-b:a", "56k", os.path.join(WWW, "voz", clave + ".mp3")], check=True)
    print(json.dumps([clave, txt, h, round(r, 2), k + 1], ensure_ascii=False), flush=True)
