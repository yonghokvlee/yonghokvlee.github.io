import { useEffect, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FIGURAS, LADO, type Dibujo } from './figuras';
import { C } from './tema';
const punto = (x: number, y: number) => `M${x + 0.07} ${y + 0.07}h.86v.86h-.86Z`;
const lleno = (x: number, y: number) => `M${x} ${y}h1.03v1.03h-1.03Z`;
const trazar = (p: typeof punto) => Object.fromEntries(Object.entries(FIGURAS).map(([k, f]) => [k, f.map((fila, y) => Array.from({ length: LADO }, (_, x) => ((fila >> x) & 1 ? p(x, y) : '')).join(''))])) as Record<Dibujo, string[]>;
const FILAS = trazar(punto), CHICAS = trazar(lleno); // en chico, el hueco entre puntadas solo destiñe el color
/** Dibujo en punto de cruz. Con `borda` aparece fila por fila, como si lo estuvieran bordando. Adorno: el texto ya dice lo mismo. */
export function Figura({ cual, lado, color, borda }: { cual: Dibujo; lado: number; color: string; borda?: boolean }) {
  const [filas, setFilas] = useState(borda ? 0 : LADO);
  useEffect(() => {
    if (!borda) return;
    let reloj: ReturnType<typeof setInterval> | undefined, vivo = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((quieto) => {
      if (!vivo) return;
      if (quieto) return setFilas(LADO);
      reloj = setInterval(() => setFilas((n) => { if (n >= LADO) clearInterval(reloj); return Math.min(LADO, n + 1); }), 38);
    });
    return () => { vivo = false; clearInterval(reloj); };
  }, [borda, cual]);
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Svg width={lado} height={lado} viewBox={`0 0 ${LADO} ${LADO}`}><Path d={(lado < 50 ? CHICAS : FILAS)[cual].slice(0, filas).join('') || 'M0 0'} fill={color} /></Svg></View>;
}
const GRECA = ['#.....#.....', '.#...#...#..', '..#.#...###.', '...#.....#..'], ANCHO = 12, VECES = 40;
const LINEA = Array.from({ length: VECES }, (_, k) => GRECA.flatMap((f, y) => [...f].map((c, x) => (c === '#' ? punto(x + k * ANCHO, y) : ''))).join('')).join('');
/** Greca bordada. Genérica, sin copiar el diseño de una comunidad. */
export function Tejido({ alto = 12, color = C.grana }: { alto?: number; color?: string }) {
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: alto, overflow: 'hidden' }}>
    <Svg width={(ANCHO * VECES * alto) / 4} height={alto} viewBox={`0 0 ${ANCHO * VECES} 4`}><Path d={LINEA} fill={color} /></Svg>
  </View>;
}
