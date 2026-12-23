// Herramientas comunes: madera pintada, luces y cámara.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

const azar = (s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296)(77);

// Veta suave: la pintura deja ver un poco la madera.
function veta() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = azar() * 512, w = 0.5 + azar() * 2.2, v = azar() > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.03 + azar() * 0.09})`; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, -10);
    g.bezierCurveTo(x + azar() * 14 - 7, 170, x + azar() * 14 - 7, 340, x + azar() * 10 - 5, 522); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let _veta; const vetaTex = () => (_veta ||= veta());

const cache = new Map();
export function pintura(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshPhysicalMaterial({
    color, roughness: o.r ?? 0.52, metalness: o.m ?? 0, clearcoat: o.c ?? 0.35, clearcoatRoughness: 0.42,
    bumpMap: o.liso ? null : vetaTex(), bumpScale: o.b ?? 0.6, side: o.doble ? THREE.DoubleSide : THREE.FrontSide,
    transparent: !!o.a, opacity: o.a ?? 1, transmission: 0,
  }));
  return cache.get(k);
}
export const G = {
  esfera: (r, a = 48) => new THREE.SphereGeometry(r, a, a * 0.75 | 0),
  casco: (r, th, ph0 = 0, ph = Math.PI * 2) => new THREE.SphereGeometry(r, 48, 32, ph0, ph, 0, th),
  caja: (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 5, r),
  cil: (a, b, h, n = 48) => new THREE.CylinderGeometry(a, b, h, n),
  toro: (R, r, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, 16, 48, arc),
  capsula: (r, l) => new THREE.CapsuleGeometry(r, l, 12, 32),
  torno: pts => {
    if (pts[0][1] > pts[pts.length - 1][1]) pts = [...pts].reverse(); // de abajo hacia arriba: normales hacia afuera
    const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p)));
    return new THREE.LatheGeometry(c.getPoints(70).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 56);
  },
  tornoRecto: pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 56),
  tubo: (pts, r, cerrado = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), cerrado), 60, r, 14, cerrado),
  extruir: (pts, d, bisel = 0.04) => {
    const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 4 });
    g.translate(0, 0, -d / 2); return g;
  },
};
export function malla(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? pintura(mat) : mat);
  m.position.set(...pos); m.rotation.set(...rot);
  Array.isArray(esc) ? m.scale.set(...esc) : m.scale.setScalar(esc);
  m.castShadow = m.receiveShadow = true; return m;
}
export const grupo = (...h) => { const g = new THREE.Group(); h.flat(3).filter(Boolean).forEach(x => g.add(x)); return g; };
// Etiqueta pintada a mano sobre una textura
export function textura(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const conTextura = (t, o = {}) => new THREE.MeshPhysicalMaterial({ map: t, roughness: o.r ?? 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, transparent: !!o.a });

let R, env;
export function motor() {
  if (R) return R;
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
  env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  return R;
}
// Dibuja un objeto con cámara ortográfica. vista = {x,y,alto}; devuelve PNG.
export function foto(obj, w, h, v = {}) {
  const r = motor(); r.setSize(w, h, false);
  const e = new THREE.Scene(); e.environment = env; e.environmentIntensity = v.amb ?? 0.55; e.add(obj);
  const alto = v.alto ?? 2, an = alto * w / h;
  const cam = v.persp
    ? new THREE.PerspectiveCamera(v.persp, w / h, 0.1, 200)
    : new THREE.OrthographicCamera(-an / 2, an / 2, alto / 2, -alto / 2, 0.1, 100);
  const cy = v.y ?? 0, cx = v.x ?? 0, pic = v.picado ?? 0.16, dist = v.dist ?? 20;
  cam.position.set(cx, cy + Math.sin(pic) * dist, Math.cos(pic) * dist); cam.lookAt(cx, cy, 0);
  const sol = new THREE.DirectionalLight(v.solColor ?? '#fff1da', v.sol ?? 2.5); sol.position.set(...(v.solPos ?? [-4, 7, 7]));
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02;
  const s = v.sombra ?? 3; Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, far: 60 }); e.add(sol, sol.target);
  const borde = new THREE.DirectionalLight(v.bordeColor ?? '#bfe6ff', v.borde ?? 0.8); borde.position.set(5, 3, -4); e.add(borde);
  if (v.fondo) e.background = new THREE.Color(v.fondo);
  r.render(e, cam); const u = r.domElement.toDataURL('image/png'); e.remove(obj); return u;
}
