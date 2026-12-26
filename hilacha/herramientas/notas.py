"""Saca las pocas notas que usa la música y las guarda recortadas. Uso: python3 notas.py <carpeta con *-mp3.js de FluidR3_GM> <www/son>"""
import sys, re, base64, subprocess, os
D, S = sys.argv[1:]; os.makedirs(S, exist_ok=True)
Q = {'marimba': ('C4 Eb4 Gb4 A4 C5 Eb5 Gb5 A5 C6', 1.1), 'acoustic_bass': ('C2 E2 Ab2 C3', 1.2), 'acoustic_guitar_nylon': ('C3 E3 Ab3 C4 E4 Ab4 C5', 1.3), 'accordion': ('C4 E4 Ab4 C5 E5 Ab5 C6', 1.3), 'kalimba': ('C4 E4 Ab4 C5 E5 Ab5', 1.6), 'melodic_tom': ('C3 A3', .5), 'woodblock': ('C5', .3), 'agogo': ('C5', .5)}
SEMI = {'C': 0, 'Eb': 3, 'E': 4, 'Gb': 6, 'Ab': 8, 'A': 9}; tot = 0
for ins, (notas, dur) in Q.items():
    t = open(f'{D}/{ins}.js').read()
    for n in notas.split():
        b = base64.b64decode(re.search(rf'"{n}": "data:audio/mp3;base64,([^"]+)"', t)[1]); m = 12 * (int(n[-1]) + 1) + SEMI[n[:-1]]; f = f'{S}/{ins.replace("acoustic_", "").replace("_nylon", "").replace("melodic_", "")}-{m}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-af', f'silenceremove=start_periods=1:start_threshold=-50dB,atrim=0:{dur},afade=t=out:st={dur - .15:.2f}:d=0.15', '-ac', '1', '-ar', '32000', '-b:a', '56k', '-map_metadata', '-1', f], input=b, check=True); tot += os.path.getsize(f)
print(tot // 1024, 'KB')
