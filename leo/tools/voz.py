"""Genera la voz de la app con Kokoro-82M (Apache-2.0, voz ef_dora) y se queda con la toma que Whisper entiende mejor.
Uso: voz.py lista.json carpeta_kokoro carpeta_whisper salida parte/total
Cualquier mp3 se puede cambiar por una grabación humana con el mismo nombre."""
import sherpa_onnx, numpy as np, json, sys, os, re, subprocess, unicodedata
L, K, R, O, P = sys.argv[1:6]; i0, n = map(int, P.split('/')); SID = 28 # ef_dora
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=1, kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
    model=K+'/model.onnx', voices=K+'/voices.bin', tokens=K+'/tokens.txt', data_dir=K+'/espeak-ng-data', lexicon='', lang='es-419')))) # es-419: seseo, como en América
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=R+'/small-encoder.int8.onnx', decoder=R+'/small-decoder.int8.onnx', tokens=R+'/small-tokens.txt', language='es', num_threads=1)
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = re.sub('[\u0301\u0308]', '', s); s = re.sub('[^a-z\u0303]', '', s)
    # misma pronunciación en América
    for a, b in [('ce','se'),('ci','si'),('z','s'),('v','b'),('h',''),('qu','k'),('c','k'),('ll','y'),('w','u'),('x','ks')]: s = s.replace(a, b)
    return s
def dist(a, b):
    d = list(range(len(b)+1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j]+1, d[j-1]+1, p+(x != y))
    return d[-1]/max(len(a), len(b), 1)
def oir(s, sr):
    st = asr.create_stream(); z = np.zeros(int(sr*.4), dtype=np.float32); st.accept_waveform(sr, np.concatenate([z, s, z])); asr.decode_stream(st); return st.result.text.strip()
def recorta(s):
    e = np.convolve(np.abs(s), np.ones(240)/240, 'same'); k = np.where(e > .012)[0]
    return s[max(0, k[0]-600):k[-1]+1500] if len(k) else s
def trozos(s, sr): # separa "ma, ma, ma" por los silencios
    e = np.convolve(np.abs(s), np.ones(480)/480, 'same') > .012; k = np.flatnonzero(np.diff(np.r_[0, e.astype(int), 0])).reshape(-1, 2); q = []
    for a, b in k:
        if q and a-q[-1][1] < sr*.06: q[-1][1] = b
        else: q.append([a, b])
    return [s[max(0, a-500):b+900] for a, b in q if b-a > sr*.12]
def nota(t, s, sr):
    h = oir(s, sr); d = dist(norm(t), norm(h))
    if d: # repetida tres veces, Whisper reconoce mejor lo corto
        z = np.zeros(int(sr*.25), dtype=np.float32); h3 = oir(np.concatenate([s, z, s, z, s]), sr); ps = [w for w in re.split('[^a-zñáéíóúü]+', h3.lower()) if w]
        if len(ps) >= 2: d3 = sorted(dist(norm(t), norm(w)) for w in ps)[len(ps)//2] + .01; h, d = (h3, d3) if d3 < d else (h, d)
    return d, h
os.makedirs(O, exist_ok=True); inf = []
for x in json.load(open(L))[i0::n]:
    t = x['t']; k = x['k']; M = t[0].upper()+t[1:]; best = None; basta = .34 if k == 's:' else .01 # las sílabas sueltas son muy cortas para el reconocedor
    if os.path.exists(f"{O}/{x['f']}.mp3"): continue
    formas = [(t, .88), (t, .8), (t, .95)] if k == 'f:' else [(M+'.', .85), (f'¡{M}!', .8), (M+'.', .75), (f'{M}, {t}, {t}.', .85)] + ([(f'{M}, {t}, {t}.', .7), (f'La sílaba: {t}.', .8)] if k == 's:' else []) + [(f'¿{M}?', .8), (M+'.', .65), (f'¡{M}!', .7)]
    for texto, vel in formas:
        a = tts.generate(texto, sid=SID, speed=vel); s = np.array(a.samples, dtype=np.float32); sr = a.sample_rate
        if ',' in texto and k != 'f:': c = trozos(s, sr); c = c[:3] if len(c) >= 3 else []
        elif 'sílaba' in texto: c = trozos(s, sr)[-1:] if len(trozos(s, sr)) == 2 else []
        else: c = [recorta(s)]
        for s in c:
            d, h = nota(t, s, sr)
            if best is None or d < best[0]: best = (d, h, s, sr, texto, vel)
            if d <= basta: break
        if best and best[0] <= basta: break
    d, h, s, sr, texto, vel = best
    s = s*(.89/np.abs(s).max()); f = int(sr*.02); s[:80] *= np.linspace(0, 1, 80); s[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '40k', f"{O}/{x['f']}.mp3"], input=s.astype(np.float32).tobytes(), check=True)
    inf.append({'t': t, 'k': k, 'oido': h, 'd': round(float(d), 2), 'seg': round(len(s)/sr, 2)})
    json.dump(inf, open(f'{O}/../informe-{i0}.json', 'w'), ensure_ascii=False)
