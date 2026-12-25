const dedos = new Set(), pausa = () => { suelta(); if (z.est === 'juega') { z.pausa = 1; dedo = false; dedos.clear(); } };
const baja = (e) => { e.preventDefault(); audio(); const qx = ((e.clientX ?? innerWidth / 2) - (innerWidth - W) / 2) / S, qy = (e.clientY ?? innerHeight / 2) / S, alto = H / S, casa = qx < 66 && qy < 66;
  if (z.est === 'portada') { if (verAlbum) { verAlbum = false; return; } if (best && qx < 82 && qy < 80) { verAlbum = true; suena('cabal', 1.2, 0.5); return; } if (qx > 325 && qy < 66) { G.mudo = G.mudo ? 0 : 1; guarda(); if (ac) G.mudo ? ac.suspend() : ac.resume(); return; } if (abiertos() > 1 && Math.abs(qy - alto + 142) < 26) { const n = abiertos(); z.bus = G.bus = (z.bus + (qx < 196 ? n - 1 : 1)) % n; guarda(); z.golpe = 1; suena('cabal', 1.2, 0.5); return; } nueva('juega'); suena('bocina', 1.1, 0.6); return; }
  if (z.est === 'fin') { if (casa) nueva('portada'); else if (z.fin > (z.gano > 0 ? 1.7 : 1.1)) { nueva('juega'); suena('bocina', 1.1, 0.6); } return; }
  if (z.pausa) { if (casa) { suelta(); nueva('portada'); } else if (Math.abs(qy - alto * 0.45 - 34) < 60) z.pausa = 0; return; }
  if (qx < 60 && qy > 60 && qy < 112) { pausa(); return; }
  dedos.add(e.pointerId ?? 'tecla'); if (!dedo) zum(320, 760, 0.14, 0.1); dedo = true; };
const sube = (e) => { audio(); dedos.delete(e.pointerId ?? 'tecla'); if (z.est !== 'portada' && !dedos.size) { if (dedo && z.r > 0.2) zum(700, 260, 0.1, 0.08); dedo = false; } };
addEventListener('pointerdown', baja, { passive: false }); addEventListener('pointerup', sube); addEventListener('pointercancel', sube); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat) baja(e); }); addEventListener('keyup', (e) => { if (e.code === 'Space') sube(e); });
addEventListener('blur', pausa); addEventListener('pagehide', pausa); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); if (ac) ac.suspend(); } else if (ac && !G.mudo) ac.resume(); });
// Si el teléfono no alcanza, se baja la nitidez y después las sombras.
let lentos = 0, vistos = 0; const cuida = (ms) => { if (ms > 200) return; vistos++; if (ms > 24) lentos++; if (vistos < 90) return; if (lentos > 40 && nivel < 3) { nivel++; if (nivel < 3) R3.setPixelRatio(Math.min(D, [2, 1.5, 1][nivel])); else { sol3.castShadow = false; } } vistos = lentos = 0; };
let antes = performance.now(); const cuadro = (n) => { cuida(n - antes); let dt = Math.min(0.05, (n - antes) / 1000); antes = n; while (dt > 0) { paso(Math.min(dt, 0.0167)); dt -= 0.0167; } pinta(); musica(); requestAnimationFrame(cuadro); }; requestAnimationFrame(cuadro);
window.__nueva = () => nueva("juega"); window.__G = () => G; window.__z = () => z; window.__paso1 = (dt) => paso(dt); window.__pinta = pinta; window.__paso = (dt) => { for (let q = dt; q > 0; q -= 0.0167) paso(Math.min(q, 0.0167)); pinta(); }; window.__dedo = (v) => { dedo = v; };
window.__R = R3;
