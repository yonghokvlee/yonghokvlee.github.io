// Los 48 secretos: seis por región. Aquí se mira lo que hace el jugador, sin avisarle.
// 0 club (tres mordidas) · 1 siesta con la tortuga · 2 lluvia (tres iguales en el aire) · 3 y 4 hazañas · 5 oro del mapa
import { alturaEn } from './motor/mundo.js';

const CASA = { pepino: 1, brocoli: 2, cebolla: 3, remolacha: 4, berenjena: 5, chile: 6, zanahoria: 7, repollo: 8 };
export const FIRMA = { 1: 'limon', 2: 'pina', 3: 'sandia', 4: 'pitaya', 5: 'papaya', 6: 'guayaba', 7: 'carambola', 8: 'guanabana' };
export const SOMBRERO = { '1_3': 'cascara_banana', '1_4': 'concha', '2_3': 'gafas_vuelo', '2_4': 'molinillo', '3_3': 'gafas_agua', '3_4': 'barquito', '4_3': 'luna', '4_4': 'luciernagas', '5_3': 'nido', '5_4': 'nube', '6_3': 'foquitos', '6_4': 'toldo', '7_3': 'volcan', '7_4': 'corona_pina', '8_3': 'corona_flores', '8_4': 'canastita' };
export const ESTELA = { 1: 0xffe14d, 2: 0x9be3ff, 3: 0x5fd8c8, 4: 0xb58cff, 5: 0xffffff, 6: 0xff8ac0, 7: 0xff7a3d, 8: 0x9be36a };

const nuevo = () => ({ igual: 0, cual: null, plana: 0, viento: 0, agua: 0, quieto: 0, hongos: 0, zas: 0, cansadas: 0, extra: 0, caeDe: null, pies: true, primera: false });

export class Vigilante {
  constructor(m, avisa) { this.m = m; this.z = m.nivel.region; this.avisa = avisa; this.c = nuevo(); this.dados = new Set(); }
  dar(k, z = this.z) { const id = `${z}_${k}`; if (this.dados.has(id)) return; this.dados.add(id); this.avisa(z, k); }
  // Un suceso del motor
  suceso(v) {
    const { m, c, z } = this, n = m.nivel; if (['secreto', 'viaje'].includes(n.tipo)) return;
    switch (v.tipo) {
      case 'secreto': if (CASA[v.cual]) this.dar(0, CASA[v.cual]); break;
      case 'agarre': c.caeDe = null; c.hongos = 0; c.primera = true; break;
      case 'fruta':
        if (v.fruta === FIRMA[z]) { c.igual = c.cual === v.fruta ? c.igual + 1 : 1; if (c.igual === 3) this.dar(2); } else c.igual = 0;
        c.cual = v.fruta; c.zas = v.justo ? c.zas + 1 : 0; if (z === 6 && c.zas === 5) this.dar(3); if (z === 8 && v.combo >= 30) this.dar(3); break;
      case 'aterriza':
        if (v.s.tipo === 'suelo') { if (c.primera) c.pies = false; const alto = z === 5 ? 1500 : 1300; if ((z === 1 || z === 5) && c.caeDe !== null && m.j.y - c.caeDe > alto) this.dar(4); }
        c.caeDe = null; c.hongos = 0; break;
      case 'hongo': c.hongos++; c.caeDe = null; if (z === 3 && c.hongos === 3) this.dar(4); break;
      case 'cansada': c.cansadas++; if (z === 5 && c.cansadas === 3) this.dar(3); break;
      case 'casi': if (z === 7 && m.casi === 6) this.dar(3); break;
      case 'pedidoNo': c.extra++; break;
      case 'completo': if (n.tipo !== 'arbol') break;
        if (z === 1 && c.pies && n.id !== 'r1a1') this.dar(3); if (z === 4 && m.vigia && !m.vigia.pillado) this.dar(3); if (z === 6 && n.modo === 'pedido' && !c.extra) this.dar(4);
        if (z === 7 && m.marea?.tipo === 'lava' && m.marea.v && !m.quemadas) this.dar(4); if (z === 8 && !m.zas && m.vuelos > 5) this.dar(4); break;
    }
  }
  // Lo que se mide con reloj
  cuadro(dt) {
    const { m, c, z } = this, j = m.j; if (!dt || ['secreto', 'viaje'].includes(m.nivel.tipo)) return;
    if (j.estado === 'suelo' && j.tSuelo > 0.55) c.igual = 0;
    if (j.estado === 'aire') { if (j.vy > 0 && c.caeDe === null) c.caeDe = j.y; if (j.vy < 0 || j.plana) c.caeDe = null; } else if (j.estado === 'colgado') c.caeDe = null;
    if (z === 2) { c.plana = j.plana ? c.plana + dt : 0; if (c.plana > 6) this.dar(3); }
    const dentro = (t) => m.zonas.some((q) => q.tipo === t && j.x > q.x && j.x < q.x + q.w && j.y > q.y && j.y - 40 < q.y + q.h);
    if (z === 2) { c.viento = j.estado === 'aire' && dentro('viento') ? c.viento + dt : 0; if (c.viento > 7) this.dar(4); }
    if (z === 3) { const s = m.zonas.some((q) => (q.tipo === 'agua' || q.tipo === 'burbuja') && j.x > q.x && j.x < q.x + q.w && j.y - 70 > q.y && j.y < q.y + q.h + 6); c.agua = s ? c.agua + dt : 0; if (c.agua > 11) this.dar(3); }
    if (z === 4 && m.nivel.ambiente.oscuro) { if (j.quieto > 12) this.dar(4); }
  }
}
export const suelo = (m, x) => alturaEn(m.sup[0], x) ?? 0;
