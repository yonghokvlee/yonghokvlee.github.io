// El cantador. No conoce la pantalla ni el teléfono: recibe la voz y el reloj, y por eso se puede probar entero sin celular.
// Regla principal: nunca pasa a la carta siguiente si la actual no se oyó completa.
import { CARTAS } from "./cartas.js";

export const azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
/** Baraja pareja (Fisher-Yates). */
export function barajar(a, rnd = azar) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const PAUSAS = { lento: 4200, normal: 2000, rapido: 600 };
const INTENTOS = 3;

export class Cantador {
  /** voz.decir(clips) => Promise<"ok"|"fallo"|"cortado">, voz.callar(), voz.revivir() => Promise; esperar(ms, señal) => Promise */
  constructor({ voz, esperar, guardar = () => {}, cambio = () => {}, rnd = azar }) { Object.assign(this, { voz, esperar, guardar, cambio, rnd }); this.turno = 0; this.nueva(); }
  nueva() { this.turno++; this.mazo = barajar(CARTAS.map(c => c.n), this.rnd); this.i = -1; this.estado = "lista"; this.oida = true; this.ritmo ??= "normal"; this.dichos ??= true; }
  get actual() { return this.i < 0 ? null : this.mazo[this.i]; }
  get cantadas() { return this.mazo.slice(0, this.i + 1); }
  foto() { return { mazo: this.mazo, i: this.i, ritmo: this.ritmo, dichos: this.dichos, estado: this.estado, oida: this.oida }; }
  restaurar(f) {
    if (!f || !Array.isArray(f.mazo) || f.mazo.length !== 54 || new Set(f.mazo).size !== 54 || !f.mazo.every(n => n >= 1 && n <= 54) || !(f.i >= 0 && f.i < 54)) return false;
    this.turno++; this.mazo = f.mazo; this.i = f.i; this.ritmo = PAUSAS[f.ritmo] ? f.ritmo : "normal"; this.dichos = f.dichos !== false; this.estado = "pausa"; this.oida = false; return true;
  }
  poner(estado) { this.estado = estado; this.guardar(this.foto()); this.cambio(this); }
  clips() { const n = this.actual; return this.dichos ? ["n" + n, "d" + n] : ["n" + n]; }
  /** Empieza o sigue. Si la última carta quedó a medias, la repite antes de avanzar. */
  async seguir() {
    if (this.estado === "cantando" || this.estado === "fin") return;
    const t = ++this.turno; this.estado = "cantando";
    if (this.i < 0) await this.voz.decir(["inicio"]);
    while (t === this.turno) {
      if (this.oida) { if (this.i >= 53) { this.poner("fin"); this.voz.decir(["fin"]); return; } this.i++; this.oida = false; }
      this.poner("cantando");
      if (!await this.decirActual(t)) return;
      this.oida = true; this.guardar(this.foto());
      await this.esperar(PAUSAS[this.ritmo], () => t !== this.turno);
    }
  }
  async decirActual(t) {
    for (let k = 0; k < INTENTOS; k++) {
      const x = await this.voz.decir(this.clips());
      if (t !== this.turno) return false;
      if (x === "ok") return true;
      await this.voz.revivir(); if (t !== this.turno) return false;
    }
    this.turno++; this.poner("sinsonido"); return false; // mejor parar y avisar que seguir en silencio
  }
  pausar() { if (this.estado !== "cantando") return; this.turno++; this.voz.callar(); this.poner("pausa"); }
  /** Repite la carta actual; si estaba cantando, sigue después. */
  repetir() { if (this.i < 0 || this.estado === "fin") return; this.turno++; this.voz.callar(); this.oida = false; this.estado = "pausa"; return this.seguir(); }
  ajustar(x) { Object.assign(this, x); this.guardar(this.foto()); this.cambio(this); }
}
