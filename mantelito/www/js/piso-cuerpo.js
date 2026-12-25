// Una piedra que se cae de la mesa: cuerpo rígido con forma de elipsoide que rebota, baila y se asienta en el piso.
import { Quaternion, Vector3 as V } from 'three';
export const ALTO = .45;
const n = new V(0, 1, 0), c = new V(), l = new V(), v = new V(), J = new V(), t = new V(), q = new Quaternion(), qi = new Quaternion(), dq = new Quaternion();
export class Caida {
  constructor(r, pos, vel, rot, giro) { this.r = r; this.h = r * ALTO; this.p = pos.clone(); this.v = vel.clone(); this.q = rot.clone(); this.w = giro.clone(); this.quieta = false; this.t = 0; const a = r * r, b = this.h ** 2; this.I = [(a + b) / 5, 2 * a / 5, (a + b) / 5]; }
  invI(x) { qi.copy(this.q).invert(); x.applyQuaternion(qi); x.x /= this.I[0]; x.y /= this.I[1]; x.z /= this.I[2]; return x.applyQuaternion(this.q); }
  paso(dt, piso, golpe) {
    if (this.quieta) return; this.t += dt; this.v.y -= 34 * dt; this.p.addScaledVector(this.v, dt);
    const s = this.w.length(); if (s > 1e-4) { dq.setFromAxisAngle(t.copy(this.w).divideScalar(s), s * dt); this.q.premultiply(dq).normalize(); }
    qi.copy(this.q).invert(); l.copy(n).applyQuaternion(qi); const E = Math.sqrt((this.r * l.x) ** 2 + (this.h * l.y) ** 2 + (this.r * l.z) ** 2); // hasta dónde llega hacia abajo
    if (this.p.y - E > piso) return;
    this.p.y = piso + E; c.set(-(this.r ** 2) * l.x / E, -(this.h ** 2) * l.y / E, -(this.r ** 2) * l.z / E).applyQuaternion(this.q);
    v.crossVectors(this.w, c).add(this.v); const vn = v.y; if (vn < 0) {
      const k = d => { t.crossVectors(c, d); this.invI(t); J.crossVectors(t, c); return 1 / (1 + J.dot(d)); }, e = vn < -1.6 ? .42 : 0, jn = -(1 + e) * vn * k(n); if (vn < -1.2) golpe?.(-vn);
      const tg = new V(v.x, 0, v.z), vt = tg.length(); const imp = new V(0, jn, 0); if (vt > 1e-4) { tg.divideScalar(vt); imp.addScaledVector(tg, -Math.min(.32 * jn, vt * k(tg))); }
      this.v.add(imp); t.crossVectors(c, imp); this.w.add(this.invI(t));
    }
    const a = Math.exp(-dt * 1.5), b = Math.exp(-dt * (this.t > 1.6 ? 5 : 1.4)); this.v.x *= a; this.v.z *= a; this.w.multiplyScalar(b);
    if (this.v.lengthSq() < .02 && this.w.lengthSq() < .05 && Math.abs(l.y) > .995 || this.t > 9) this.quieta = true;
  }
}
