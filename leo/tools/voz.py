"""Genera la voz de la app con Piper (es_MX-claude-high) y se queda con la toma que Whisper entiende mejor.
Uso: voz.py lista.json carpeta_voz carpeta_whisper salida parte/total [dudosos.json]
Con dudosos.json prueba tomas más lentas y nítidas, y solo cambia el mp3 si mejora.
Cualquier mp3 se puede cambiar por una grabación humana con el mismo nombre."""
import sherpa_onnx, numpy as np, json, sys, os, re, subprocess, unicodedata, glob
L, D, R, O, P = sys.argv[1:6]; DUDA = {(x['k'], x['t']): x['d'] for x in json.load(open(sys.argv[6]))} if len(sys.argv) > 6 else None
i0, n = map(int, P.split('/'))
def voz(ruido, ritmo):
    v = sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(D+'/*.onnx')[0], tokens=D+'/tokens.txt', data_dir=D+'/espeak-ng-data', noise_scale=ruido, noise_scale_w=ritmo)
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=v, num_threads=1)))
VOCES = [voz(.667, .8)] if DUDA is None else [voz(.2, .2), voz(.45, .4), voz(.8, .6)]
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
os.makedirs(O, exist_ok=True); inf = []
for x in [x for x in json.load(open(L)) if DUDA is None or (x['k'], x['t']) in DUDA][i0::n]:
    t = x['t']; corta = x['k'] == 's:'; best = None
    dicho = t if x['k'] == 'f:' else t[0].upper()+t[1:]+'.'
    for tts, vel in [(v, q) for q in (([.7, .8, .6, .75, .65, .85] if corta else [.82, .75, .9, .7]) if DUDA is None else [.62, .72, .52]) for v in VOCES]:
        a = tts.generate(dicho, speed=vel); s = np.array(a.samples, dtype=np.float32); sr = a.sample_rate
        e = np.convolve(np.abs(s), np.ones(220)/220, 'same'); k = np.where(e > .012)[0]; s = s[max(0, k[0]-600):k[-1]+1500]
        h = oir(s, sr); d = dist(norm(t), norm(h))
        if d and DUDA is not None: # repetida tres veces, Whisper la reconoce mejor
            z = np.zeros(int(sr*.25), dtype=np.float32); h3 = oir(np.concatenate([s, z, s, z, s]), sr); ps = [w for w in re.split('[^a-zñáéíóúü]+', h3.lower()) if w]
            if len(ps) >= 2: d3 = sorted(dist(norm(t), norm(w)) for w in ps)[len(ps)//2] + .01; h, d = (h3, d3) if d3 < d else (h, d)
        if best is None or d < best[0]: best = (d, h, s, sr, vel)
        if d <= .01: break
    d, h, s, sr, vel = best
    if DUDA is not None and d >= DUDA[(x['k'], t)]: continue
    s = s*(.89/np.abs(s).max()); f = int(sr*.02); s[:80] *= np.linspace(0,1,80); s[-f:] *= np.linspace(1,0,f)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','40k',f"{O}/{x['f']}.mp3"], input=s.astype(np.float32).tobytes(), check=True)
    inf.append({'t': t, 'k': x['k'], 'oido': h, 'd': round(d, 2), 'seg': round(len(s)/sr, 2)})
    json.dump(inf, open(f'/tmp/voz/inf{'' if DUDA is None else '2'}-{i0}.json', 'w'), ensure_ascii=False)
