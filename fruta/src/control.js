// Dos pulgares: a la izquierda se desliza para moverse, a la derecha se toca para saltar o soltarse.
export class Control {
  constructor(zona) {
    this.x = 0; this.salto = false; this.teclas = new Set(); this.pal = null; this.sal = new Set(); this.activo = true; this.usoTactil = false;
    const fin = (e) => { const q = this.toco; if (e.type === 'pointerup' && q && e.timeStamp - q.t < 350 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 14) this.alTocar?.(q.x, q.y); if (this.pal && e.pointerId === this.pal.id) { this.pal = null; this.x = 0; this.alMover?.(null); } this.sal.delete(e.pointerId); };
    zona.addEventListener('pointerdown', (e) => {
      if (!this.activo) return; e.preventDefault(); this.toco = { x: e.clientX, y: e.clientY, t: e.timeStamp }; if (e.pointerType !== 'mouse') this.usoTactil = true;
      if (e.clientX < innerWidth * 0.5 && !this.pal) { this.pal = { id: e.pointerId, x0: e.clientX, y0: e.clientY }; this.alMover?.(this.pal, 0); }
      else { this.sal.add(e.pointerId); this.pulso = true; }
    });
    zona.addEventListener('pointermove', (e) => {
      if (!this.pal || e.pointerId !== this.pal.id) return;
      const R = 42; let d = e.clientX - this.pal.x0;
      // El centro sigue al pulgar: cambiar de lado siempre es un movimiento corto
      if (d > R) { this.pal.x0 = e.clientX - R; d = R; } else if (d < -R) { this.pal.x0 = e.clientX + R; d = -R; }
      const u = d / R; this.x = Math.abs(u) < 0.16 ? 0 : Math.sign(u) * Math.min(1, (Math.abs(u) - 0.16) / 0.6); this.alMover?.(this.pal, u);
    });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) zona.addEventListener(t, fin);
    zona.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'a', 'd', 'w', 'e'].includes(e.key)) { this.teclas.add(e.key); if (e.key === ' ' && document.activeElement?.tagName === 'BUTTON') return; e.preventDefault(); } });
    addEventListener('keyup', (e) => this.teclas.delete(e.key));
    addEventListener('blur', () => { this.teclas.clear(); this.pal = null; this.sal.clear(); this.x = 0; });
  }
  leer() {
    if (!this.activo) return { x: 0, salto: false };
    const k = this.teclas, kx = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0);
    // Un toque muy corto entre dos cuadros también cuenta
    const abajo = this.sal.size > 0 || k.has(' ') || k.has('ArrowUp') || k.has('w') || !!this.pulso;
    this.va = abajo && !(this.pulso && this.antes); // soltar y volver a tocar entre dos cuadros son dos toques
    return { x: kx || this.x, salto: this.va };
  }
  // El juego avisa cuando de verdad usó la lectura: en una pausa de golpe el toque espera.
  gasta() { if (this.va) this.pulso = false; this.antes = this.va; }
  soltar() { this.sal.clear(); this.pal = null; this.x = 0; this.teclas.clear(); this.pulso = false; this.alMover?.(null); }
}
