// El cantador. No conoce la pantalla ni el teléfono: recibe la voz y el reloj, y por eso se puede probar entero sin celular.
// Regla principal: nunca pasa a la carta siguiente si la actual no se oyó completa.
export const azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
/** Baraja pareja (Fisher-Yates). */
export function barajar(a, rnd = azar) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const PAUSAS = { lento: 4200, normal: 2000, rapido: 600, mano: Infinity }; // a mano: espera el toque
export const letra = n => "BINGO"[Math.floor((n - 1) / 15)];
/** Lo que se dice en cada juego. «extra»: el dicho de la carta, o el número por segunda vez. */
export const JUEGOS = {
  loteria: { total: 54, inicio: "inicio", fin: "fin", clips: (n, extra) => extra ? ["n" + n, "d" + n] : ["n" + n] },
  b75: { total: 75, inicio: "inicioB", fin: "finB", clips: (n, extra) => extra ? ["c" + n, "m" + n] : ["c" + n] },
  b90: { total: 90, inicio: "inicioB", fin: "finB", clips: (n, extra) => extra ? ["m" + n, "m" + n] : ["m" + n] },
};
const INTENTOS = 3, hasta = t => Array.from({ length: t }, (_, i) => i + 1);

export class Cantador {
  /** voz.decir(clips) => Promise<"ok"|"fallo"|"cortado">, voz.callar(), voz.revivir() => Promise; esperar(ms) => Promise */
  constructor({ voz, esperar, guardar = () => {}, cambio = () => {}, rnd = azar }) { Object.assign(this, { voz, esperar, guardar, cambio, rnd }); this.turno = 0; this.nueva("loteria"); }
  nueva(juego = this.juego) { this.turno++; this.juego = juego; this.mazo = barajar(hasta(JUEGOS[juego].total), this.rnd); this.i = -1; this.estado = "lista"; this.oida = true; this.ritmo ??= "normal"; this.dichos ??= true; }
  get total() { return JUEGOS[this.juego].total; }
  get actual() { return this.i < 0 ? null : this.mazo[this.i]; }
  get cantadas() { return this.mazo.slice(0, this.i + 1); }
  foto() { return { juego: this.juego, mazo: this.mazo, i: this.i, ritmo: this.ritmo, dichos: this.dichos, estado: this.estado }; }
  restaurar(f) {
    const t = JUEGOS[f?.juego]?.total; if (!t || !Array.isArray(f.mazo) || f.mazo.length !== t || new Set(f.mazo).size !== t || !f.mazo.every(n => Number.isInteger(n) && n >= 1 && n <= t) || !(f.i >= 0 && f.i < t)) return false;
    this.turno++; this.juego = f.juego; this.mazo = f.mazo; this.i = f.i; this.ritmo = PAUSAS[f.ritmo] ? f.ritmo : "normal"; this.dichos = f.dichos !== false; this.estado = "pausa"; this.oida = false; return true;
  }
  poner(estado) { this.estado = estado; this.guardar(this.foto()); this.cambio(this); }
  clips(n = this.actual) { return JUEGOS[this.juego].clips(n, this.dichos); }
  /** Empieza o sigue. Si la última carta quedó a medias, la repite antes de avanzar; antes de la primera no hay nada que repetir. */
  async seguir() {
    if (this.estado === "cantando" || this.estado === "fin") return;
    const t = ++this.turno; this.estado = "cantando";
    if (this.ritmo === "mano" && this.i >= 0 && this.oida) { this.poner("cantando"); await this.aguardar(t); } // a mano, volver no saca carta: espera el toque
    if (this.i < 0) await this.voz.decir([JUEGOS[this.juego].inicio]);
    while (t === this.turno) {
      if (this.oida || this.i < 0) { if (this.i >= this.total - 1) { this.poner("fin"); this.voz.decir([JUEGOS[this.juego].fin]); return; } this.i++; this.oida = false; }
      this.poner("cantando");
      if (!await this.decirActual(t)) return;
      this.oida = true; this.guardar(this.foto());
      await this.aguardar(t);
    }
  }
  async aguardar(t) {
    this.salta = false; if (this.ritmo === "mano") this.cambio(this);
    for (let w = 0; t === this.turno && !this.salta && w < PAUSAS[this.ritmo]; w += 100) await this.esperar(100); // si cambian la velocidad, vale de una vez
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
  /** En modo a mano: saca la que sigue, si la actual ya se oyó. */
  siguiente() { if (this.oida) this.salta = true; }
  pausar() { if (this.estado !== "cantando") return; this.turno++; this.voz.callar(); this.poner("pausa"); }
  /** Repite la carta actual; si estaba cantando, sigue después. */
  repetir() { if (this.i < 0 || this.estado === "fin") return; this.turno++; this.voz.callar(); this.oida = false; this.estado = "pausa"; return this.seguir(); }
  ajustar(x) { Object.assign(this, x); this.guardar(this.foto()); this.cambio(this); }
}
