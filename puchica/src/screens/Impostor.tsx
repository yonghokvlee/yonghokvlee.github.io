import { useEffect, useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { CATEGORIAS } from '../data/palabras';
import type { Cambiar, Datos } from '../guardado';
import { ganadores, MAX_JUGADORES, META, MIN_JUGADORES, maxImpostores, puntos, repartir, sortearEvento, type Evento, type Final } from '../logic/impostor';
import { sacar } from '../logic/mazo';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Boton, Categorias, e, Ficha, Letrero, Pantalla, T, Titulo } from '../ui';

type Ronda = { palabra: string; glosa?: string; cat: string; impostores: number[]; empieza: number; evento: Evento | null };
type Fase = { f: 'mesa' } | { f: 'ver'; i: number } | { f: 'hablar' } | { f: 'votar' } | { f: 'adivina'; j: number } | { f: 'fin'; final: Final };
const COLOR = RUTAS.impostor.color;
const DISCUSION = 180;

export function Impostor({ datos, cambiar, salir, terminada }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: () => void }) {
  const [fase, setFase] = useState<Fase>({ f: 'mesa' });
  const [ronda, setRonda] = useState<Ronda | null>(null);
  const [jugadas, setJugadas] = useState(0);
  const nombres = datos.jugadores.map((n, i) => n.trim() || `Jugador ${i + 1}`);
  const n = nombres.length;
  const nImp = Math.min(datos.impostores, maxImpostores(n));

  const arrancar = () => {
    const mazo = CATEGORIAS.filter((c) => datos.catsImpostor.includes(c.id)).flatMap((c) => c.palabras.map((p) => ({ ...p, cat: c.nombre })));
    const { cartas, vistos } = sacar(mazo.map((p) => p.t), datos.vistos, 1);
    const p = mazo.find((x) => x.t === cartas[0])!;
    setRonda({ palabra: p.t, glosa: p.g, cat: p.cat, evento: sortearEvento(jugadas), ...repartir(n, nImp) });
    setJugadas(jugadas + 1);
    // Si ya hubo ganador, la siguiente ronda es la revancha y empieza de cero.
    cambiar({ vistos, jugadores: nombres, ...(ganadores(datos.puntos).length ? { puntos: nombres.map(() => 0) } : {}) });
    sonar('bocina');
    setFase({ f: 'ver', i: 0 });
  };
  const terminar = (final: Final) => {
    const g = puntos(n, ronda!.impostores, final);
    const total = datos.puntos.map((p, i) => p + g[i] * (ronda!.evento?.factor ?? 1));
    cambiar({
      puntos: total, viajes: datos.viajes + (ganadores(total).length ? 1 : 0), locas: datos.locas + (ronda!.evento ? 1 : 0),
      escapes: datos.escapes + (final === 'escapo' ? 1 : 0), atrapados: datos.atrapados + (final === 'escapo' ? 0 : 1),
    });
    sonar(final === 'escapo' ? 'paso' : 'fin');
    terminada();
    setFase({ f: 'fin', final });
  };
  const aMesa = () => { setRonda(null); setFase({ f: 'mesa' }); };

  if (fase.f === 'mesa' || !ronda) return <Mesa datos={datos} cambiar={cambiar} salir={salir} arrancar={arrancar} nImp={nImp} />;
  if (fase.f === 'ver') return <Ver key={fase.i} nombre={nombres[fase.i]} ronda={ronda} soyImpostor={ronda.impostores.includes(fase.i)} pista={datos.pista} ultimo={fase.i === n - 1} salir={aMesa}
    seguir={() => setFase(fase.i === n - 1 ? { f: 'hablar' } : { f: 'ver', i: fase.i + 1 })} />;
  if (fase.f === 'hablar') return <Hablar evento={ronda.evento} empieza={nombres[ronda.empieza]} salir={aMesa} seguir={() => setFase({ f: 'votar' })} />;
  if (fase.f === 'votar') return <Pantalla color={COLOR} titulo="A votar" salir={aMesa}>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginVertical: 14 }}>A la cuenta de tres, todos señalan. ¿A quién acusó la mayoría?</T>
    <View style={{ gap: 10 }}>{nombres.map((x, i) => <Boton key={i} tono="crema" texto={x} testID={`voto-${i}`}
      onPress={() => (ronda.impostores.includes(i) ? (sonar('cabal'), setFase({ f: 'adivina', j: i })) : terminar('escapo'))} />)}</View>
  </Pantalla>;
  if (fase.f === 'adivina') return <Pantalla color={COLOR} titulo="¡Lo agarraron!" salir={aMesa} centrado
    pie={<><Boton texto="Sí, la adivinó" testID="adivino-si" onPress={() => terminar('adivino')} /><Boton tono="borde" texto="No le atinó" testID="adivino-no" onPress={() => terminar('atrapado')} /></>}>
    <Letrero>{nombres[fase.j]}</Letrero>
    <T style={{ color: C.blanco, fontSize: 22, lineHeight: 31, textAlign: 'center', marginTop: 20 }}>es impostor. Le queda una oportunidad: que diga cuál cree que es la palabra secreta.</T>
  </Pantalla>;

  const imps = ronda.impostores.map((i) => nombres[i]);
  const orden = nombres.map((x, i) => ({ x, i, p: datos.puntos[i] ?? 0 })).sort((a, b) => b.p - a.p || a.i - b.i);
  const gana = ganadores(datos.puntos).map((i) => nombres[i]);
  const msg = { escapo: imps.length > 1 ? 'Se escaparon' : 'Se escapó', adivino: 'Lo agarraron, pero adivinó', atrapado: '¡Lo agarraron!' }[fase.final];
  return <Pantalla color={COLOR} titulo={msg} salir={aMesa}
    pie={<><Boton texto={gana.length ? '¡Revancha!' : 'Otra ronda'} testID="otra" onPress={arrancar} /><Boton tono="borde" texto="Cambiar jugadores" testID="a-mesa" onPress={aMesa} /></>}>
    {gana.length ? <View testID="ganador" style={{ marginTop: 14 }}><T style={{ color: C.blanco, textAlign: 'center', fontSize: 20, lineHeight: 28 }}>Llegó a la terminal</T><Letrero>{gana.join(' y ')}</Letrero></View> : null}
    <View style={[e.tarjeta, { marginTop: 14, alignItems: 'center' }]}>
      <T style={{ color: C.cafe }}>La palabra era</T>
      <T testID="palabra-final" style={{ fontFamily: F.grande, fontSize: 28, lineHeight: 38, textAlign: 'center' }}>{ronda.palabra}</T>
      {ronda.glosa ? <T style={{ textAlign: 'center' }}>{ronda.glosa}</T> : null}
      <T style={{ color: C.cafe, marginTop: 10 }}>{imps.length > 1 ? 'Los impostores eran' : 'El impostor era'}</T>
      <T style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, color: C.rojo, textAlign: 'center' }}>{imps.join(' y ')}</T>
    </View>
    <Titulo>{`Puntos (gana quien llegue a ${META})`}</Titulo>
    {orden.map((o) => <View key={o.i} testID="fila-puntos" style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.35)' }}>
      <T style={{ color: C.blanco, fontFamily: F.medio, fontSize: 20, flex: 1 }}>{o.x}</T><T style={{ color: C.blanco, fontFamily: F.grande, fontSize: 20 }}>{o.p}</T>
    </View>)}
  </Pantalla>;
}

function Mesa({ datos, cambiar, salir, arrancar, nImp }: { datos: Datos; cambiar: Cambiar; salir: () => void; arrancar: () => void; nImp: number }) {
  const js = datos.jugadores;
  const poner = (jugadores: string[], puntosN: number[]) => cambiar({ jugadores, puntos: puntosN });
  return <Pantalla color={COLOR} titulo={RUTAS.impostor.nombre} salir={salir} pie={<Boton texto="¡Dale, dale!" testID="arrancar" onPress={arrancar} />}>
    <Titulo>¿Quiénes juegan?</Titulo>
    <View style={{ gap: 8 }}>
      {js.map((nombre, i) => <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput testID={`jugador-${i}`} accessibilityLabel={`Nombre del jugador ${i + 1}`} value={nombre} maxLength={16} selectTextOnFocus autoCorrect={false} returnKeyType="done"
          onChangeText={(t) => poner(js.map((x, k) => (k === i ? t : x)), datos.puntos)} maxFontSizeMultiplier={1.3}
          style={{ flex: 1, minWidth: 0, minHeight: 48, borderRadius: 10, backgroundColor: C.crema, paddingHorizontal: 14, fontFamily: F.medio, fontSize: 19, color: C.tinta }} />
        {js.length > MIN_JUGADORES ? <Pressable accessibilityRole="button" accessibilityLabel={`Quitar a ${nombre}`} testID={`quitar-${i}`}
          onPress={() => poner(js.filter((_, k) => k !== i), datos.puntos.filter((_, k) => k !== i))}
          style={{ width: 48, minHeight: 48, borderRadius: 10, borderWidth: 2, borderColor: C.blanco, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 16, height: 3, backgroundColor: C.blanco }} />
        </Pressable> : null}
      </View>)}
      {js.length < MAX_JUGADORES ? <Boton tono="borde" texto="Agregar jugador" testID="agregar" onPress={() => {
        let k = js.length + 1; while (js.includes(`Jugador ${k}`)) k++;
        poner([...js, `Jugador ${k}`], [...datos.puntos, 0]);
      }} /> : null}
    </View>
    <Titulo>¿De qué hablamos?</Titulo>
    <Categorias elegidas={datos.catsImpostor} onCambio={(catsImpostor) => cambiar({ catsImpostor })} />
    {maxImpostores(js.length) > 1 ? <><Titulo>¿Cuántos impostores?</Titulo><View style={e.filas}>
      {[1, 2].map((k) => <Ficha key={k} testID={`imp-${k}`} texto={k === 1 ? 'Uno' : 'Dos'} activa={nImp === k} onPress={() => cambiar({ impostores: k })} />)}</View></> : null}
    <Titulo>¿El impostor sabe el tema?</Titulo>
    <View style={e.filas}><Ficha testID="pista-si" texto="Sí, dale pista" activa={datos.pista} onPress={() => cambiar({ pista: true })} /><Ficha testID="pista-no" texto="No, que sufra" activa={!datos.pista} onPress={() => cambiar({ pista: false })} /></View>
    {datos.puntos.some((p) => p > 0) ? <View style={{ marginTop: 20 }}><Boton tono="borde" texto="Borrar puntos" testID="borrar" onPress={() => cambiar({ puntos: js.map(() => 0) })} /></View> : null}
  </Pantalla>;
}

function Ver({ nombre, ronda, soyImpostor, pista, ultimo, seguir, salir }: { nombre: string; ronda: Ronda; soyImpostor: boolean; pista: boolean; ultimo: boolean; seguir: () => void; salir: () => void }) {
  const [abierta, setAbierta] = useState(false);
  const [vista, setVista] = useState(false);
  const abrir = () => { setAbierta(true); setVista(true); };
  return <Pantalla color={COLOR} titulo="Pasá el teléfono" salir={salir} centrado
    pie={<Boton texto={ultimo ? 'Listo, a hablar' : 'Ya la vi, siguiente'} testID="siguiente" disabled={!vista || abierta} onPress={seguir} />}>
    <T style={{ color: C.blanco, fontSize: 20, textAlign: 'center' }}>Solo para los ojos de</T>
    <T testID="turno" style={{ color: C.blanco, fontFamily: F.grande, fontSize: 32, lineHeight: 44, textAlign: 'center', marginBottom: 16 }}>{nombre}</T>
    <Pressable testID="carta" accessibilityRole="button" accessibilityLabel="Mantené presionado para ver tu palabra" onPressIn={abrir} onPressOut={() => setAbierta(false)} onAccessibilityTap={() => (abierta ? setAbierta(false) : abrir())}
      style={{ minHeight: 260, borderRadius: 22, backgroundColor: abierta ? C.crema : C.letrero, alignItems: 'center', justifyContent: 'center', padding: 22 }}>
      {abierta ? <View testID="secreto" accessibilityLiveRegion="assertive" style={{ alignItems: 'center' }}>
        {soyImpostor
          ? <><T style={{ fontFamily: F.grande, fontSize: 32, lineHeight: 42, color: C.rojo, textAlign: 'center' }}>Sos el impostor</T>
            <T style={{ textAlign: 'center', marginTop: 10, fontSize: 20, lineHeight: 28 }}>{pista ? `Tema: ${ronda.cat}. Hacete el loco y disimulá.` : 'Hacete el loco y disimulá.'}</T></>
          : <><T style={{ color: C.cafe }}>{ronda.cat}</T><T style={{ fontFamily: F.grande, fontSize: 32, lineHeight: 42, textAlign: 'center' }}>{ronda.palabra}</T>
            {ronda.glosa ? <T style={{ textAlign: 'center', marginTop: 6, fontSize: 20, lineHeight: 28 }}>{ronda.glosa}</T> : null}</>}
      </View> : <T style={{ color: C.sol, fontFamily: F.grande, fontSize: 23, lineHeight: 34, textAlign: 'center' }}>{'Mantené presionado\npara ver'}</T>}
    </Pressable>
    <T style={{ color: C.blanco, textAlign: 'center', marginTop: 14 }}>Al soltar, se esconde.</T>
  </Pantalla>;
}

function Hablar({ empieza, evento, seguir, salir }: { empieza: string; evento: Evento | null; seguir: () => void; salir: () => void }) {
  const dura = evento?.segundos ?? DISCUSION;
  const fin = useMemo(() => Date.now() + dura * 1000, [dura]);
  const [s, setS] = useState(dura);
  useEffect(() => {
    const id = setInterval(() => setS(Math.max(0, Math.ceil((fin - Date.now()) / 1000))), 250);
    return () => clearInterval(id);
  }, [fin]);
  useEffect(() => { if (s === 0) sonar('fin'); }, [s]);
  return <Pantalla color={COLOR} titulo="A hablar" salir={salir} centrado pie={<Boton texto="Ya, a votar" testID="a-votar" onPress={seguir} />}>
    {evento ? <View testID="evento" style={{ backgroundColor: C.sol, borderRadius: 16, padding: 14, marginBottom: 16 }}>
      <T style={{ fontFamily: F.grande, fontSize: 24, lineHeight: 34, textAlign: 'center' }}>{evento.t}</T><T style={{ fontSize: 19, textAlign: 'center' }}>{evento.d}</T></View> : null}
    <T style={{ color: C.blanco, fontSize: 22, textAlign: 'center' }}>Empieza</T>
    <T style={{ color: C.blanco, fontFamily: F.grande, fontSize: 32, lineHeight: 44, textAlign: 'center' }}>{empieza}</T>
    <T style={{ color: C.sol, fontFamily: F.grande, fontSize: 76, lineHeight: 104, textAlign: 'center', marginVertical: 12 }}>{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}</T>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center' }}>Cada quien dice una sola palabra que tenga que ver. Ni muy obvia, ni muy rara.</T>
  </Pantalla>;
}
