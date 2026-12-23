import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { avanzar, cambiarLuz, empezar, limite, lugar, type Juego } from '../agente.ts';
import type { Estado } from '../guardado.ts';
import { azar } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { Vehiculo } from '../ui/Autos.tsx';
import { Boton, BotonCasa, Icono, Tx } from '../ui/Base.tsx';
import { Fondo } from '../ui/Cruce.tsx';
import { Semaforo } from '../ui/Senal.tsx';
import { FranjaViaje } from '../ui/Viaje.tsx';
import { kmTurno } from '../viaje.ts';
const LADO = 360;
export const Estrellas = ({ n, s = 26, c = '#FFC83D' }: { n: number; s?: number; c?: string }) => <View accessibilityLabel={`${n}/3`} style={{ flexDirection: 'row', gap: s * 0.12 }}>{[1, 2, 3].map((k) => <View key={k} style={{ opacity: k <= n ? 1 : 0.28 }}><Icono n="star" s={s} c={k <= n ? c : '#9AA5A0'} g={k <= n ? 3 : 2} /></View>)}</View>;
/** Dirigir el tránsito. Un toque en cualquier parte del cruce cambia quién pasa. */
export function Agente({ e, w, h, cambiar, alSalir, practicar }: { e: Estado; w: number; h: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; practicar: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), alcanza = Math.max(0, ...Object.entries(e.turnos).filter(([, s]) => s > 0).map(([n]) => +n)) + 1;
  const [n, setN] = useState(alcanza), [corre, setCorre] = useState(false), [, pinta] = useState(0), j = useRef<Juego>(empezar(n)), r = useRef(azar(Date.now())), antes = useRef(e.km), listo = useRef(0) /* quien venía tocando el cruce no debe pulsar sin querer lo que aparece encima */, [gano, setGano] = useState(0);
  useEffect(() => {
    if (!corre) return; let id = 0, ultimo = 0, falla = 0;
    const paso = (ahora: number) => {
      const dt = ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 0; ultimo = ahora; j.current = avanzar(j.current, dt, r.current); pinta((x) => (x + 1) % 1e6);
      const x = j.current; if (x.fallo && x.fallo.t !== falla) { falla = x.fallo.t; sonar('mal'); }
      if (x.fin) { const s = x.fin === 'gano' ? x.vidas : 0, km = kmTurno(e.turnos[n] ?? 0, s); antes.current = e.km; setGano(km); listo.current = Date.now() + 700; sonar('fin'); setCorre(false); cambiar((y) => ({ ...y, km: y.km + km, turnos: { ...y.turnos, [n]: Math.max(y.turnos[n] ?? 0, s) } })); return; }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso); return () => cancelAnimationFrame(id);
  }, [corre]);
  const lanza = (m: number) => { if (Date.now() < listo.current) return; setN(m); j.current = empezar(m); setCorre(true); }, toca = () => { if (corre) { j.current = cambiarLuz(j.current); } };
  const x = j.current, lado = Math.min(w, h - 200), k = lado / LADO, luz = (eje: 'NS' | 'EO') => (x.verde === eje ? (x.ambar > 0 ? 0 : 2) : x.ambar > 0 ? 1 : 0) as 0 | 1 | 2, noche = x.turno.clima === 'noche', lluvia = x.turno.clima === 'lluvia';
  const abre = !corre && !x.fin;
  return (
    <View style={{ flex: 1, backgroundColor: C.asfalto }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><BotonCasa alTocar={alSalir} c="#fff" /><Tx t={18} p="g" c="#fff" style={{ flex: 1, paddingTop: 2 }} numberOfLines={1}>{t('turnoN', { n })}</Tx>
        <View accessibilityLabel={`${x.vidas}`} style={{ paddingRight: 16 }}><Estrellas n={x.vidas} s={24} /></View></View>
      <View style={{ height: 78, paddingHorizontal: 20, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}><Tx testID="pasaron" t={36} p="g" c={C.pintura} style={{ lineHeight: 44 }}>{Math.min(x.pasaron, x.turno.meta)}</Tx><Tx t={17} p="m" c="#C5CEC9">{t('deVehiculos', { n: x.turno.meta })}</Tx></View>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: '#2A2F31', overflow: 'hidden' }}><View style={{ height: 7, borderRadius: 4, width: `${Math.min(100, (100 * x.pasaron) / x.turno.meta)}%`, backgroundColor: '#35C27F' }} /></View>
      </View>
      <Pressable testID="cruce" accessibilityRole="button" accessibilityLabel={t('cambiarLuz')} onPressIn={toca} style={{ width: w, height: lado, overflow: 'hidden' }}>
        <Fondo lado={lado} ancho={w} />
        <View pointerEvents="none" style={{ position: 'absolute', left: (w - lado) / 2, top: 0, width: lado, height: lado }}>
          {x.autos.map((v) => { const p = lugar(v), q = v.espera / limite(x.turno, v), an = Math.max(p.w, p.h) * k; return (
            <View key={v.id} style={{ position: 'absolute', left: p.x * k - an / 2, top: p.y * k - an / 2, width: an, height: an, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ transform: [{ rotate: `${p.g}deg` }] }}><Vehiculo k={v.k} color={v.color} escala={k} sirena={v.k === 'ambulancia'} prende={Math.floor(x.t * 4) % 2 === 0} /></View>
              {q > 0.45 && <View style={{ position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: q > 0.75 ? C.rojo : C.ambar, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', transform: [{ scale: q > 0.75 ? 1.15 + 0.15 * Math.sin(x.t * 14) : 1 }] }}><Tx t={14} p="g" c={q > 0.75 ? '#fff' : '#3A2600'} maxFontSizeMultiplier={1} style={{ lineHeight: 18, paddingTop: 1 }}>!</Tx></View>}
            </View>); })}
          {noche && <View style={{ ...StyleSheet.absoluteFill, left: (lado - w) / 2, right: (lado - w) / 2, backgroundColor: 'rgba(10,22,40,.46)' }} />}
          {lluvia && <View style={{ ...StyleSheet.absoluteFill, left: (lado - w) / 2, right: (lado - w) / 2, backgroundColor: 'rgba(70,95,115,.26)' }}>{GOTAS.map(([a, b], m) => <View key={m} style={{ position: 'absolute', left: `${a}%`, top: `${(b + x.t * 130) % 100}%`, width: 1.5, height: 15, backgroundColor: 'rgba(255,255,255,.55)', transform: [{ rotate: '12deg' }] }} />)}</View>}
          {([['NS', 236, 262], ['NS', 88, 62], ['EO', 62, 236], ['EO', 262, 88]] as const).map(([eje, a, b]) => <View key={`${eje}${a}`} style={{ position: 'absolute', left: a * k, top: b * k }}><Semaforo s={42 * k} cual={luz(eje)} /></View>)}
          {x.fallo && <View style={{ position: 'absolute', left: Math.max(4, Math.min(lado - 150, x.fallo.x * k - 75)), top: Math.max(4, Math.min(lado - 44, x.fallo.y * k - 20)), width: 146, backgroundColor: C.rojo, borderRadius: 8, paddingVertical: 6 }}><Tx t={16} p="g" c="#fff" centro>{t(x.fallo.por === 'choque' ? 'chocaron' : 'seCanso')}</Tx></View>}
        </View>
      </Pressable>
      {corre ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}><Tx t={16} p="m" c="#D7DDD9" centro>{t('tocaCruce')}</Tx></View>
        : <View style={s.tapa}><View style={s.hoja}>
          {abre ? <>
            <Tx t={26} p="g">{t('agenteT')}</Tx><Tx t={16.5} c={C.gris} style={{ marginTop: 4 }}>{t('agenteQue')}</Tx>
            {n === 1 ? <View style={{ marginTop: 12, gap: 9 }}>{(['agente1', 'agente2', 'agente3'] as const).map((q, m) => <View key={q} style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}><Icono n={(['hand-stop', 'clock', 'car-crash'] as const)[m]} s={24} c={C.verde} /><Tx t={16} style={{ flex: 1 }}>{t(q)}</Tx></View>)}</View>
              : <Tx t={16} p="m" style={{ marginTop: 10 }}>{t(lluvia ? 'climaLluvia' : noche ? 'climaNoche' : 'climaDia', { n: x.turno.meta })}</Tx>}
            <View style={{ height: 18 }} /><Boton grande id="dirigir" t={t('dirigir')} icono="arrow-right" alTocar={() => lanza(n)} />
          </> : <>
            <View style={{ alignItems: 'center', gap: 6 }}><Tx testID="turno-fin" t={27} p="g" centro>{t(x.fin === 'gano' ? 'turnoBien' : 'turnoMal')}</Tx>{x.fin === 'gano' ? <Estrellas n={x.vidas} s={46} /> : <Tx t={16.5} c={C.gris} centro>{t('faltaron', { n: x.turno.meta - x.pasaron })}</Tx>}</View>
            <View style={{ marginTop: 16, marginBottom: 14 }}><FranjaViaje e={e} antes={antes.current} gano={gano} w={w - 40} /></View>
            <Tx t={14} c={C.gris} centro style={{ marginBottom: 12 }}>{`${t('datoAgente')} (${fuente(i, 'R82')})`}</Tx>
            <Boton id="turno-otro" t={x.fin === 'gano' ? t('turnoN', { n: n + 1 }) : t('jugarOtra')} alTocar={() => lanza(x.fin === 'gano' ? n + 1 : n)} />
            <Pressable testID="a-practicar" accessibilityRole="button" onPress={() => Date.now() >= listo.current && practicar()} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.verde} centro>{t('aPracticar')}</Tx></Pressable>
          </>}
        </View></View>}
    </View>
  );
}
const GOTAS = Array.from({ length: 26 }, (_, i) => [(i * 37) % 100, (i * 61) % 100] as const);
const s = StyleSheet.create({ tapa: { ...StyleSheet.absoluteFill, top: 54, justifyContent: 'flex-end', backgroundColor: 'rgba(20,32,27,.35)' }, hoja: { backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, borderTopLeftRadius: 16, borderTopRightRadius: 16 } });
