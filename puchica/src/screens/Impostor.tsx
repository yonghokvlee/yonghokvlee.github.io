import { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Camioneta } from '../Camioneta';
import { Chepe } from '../Chepe';
import { CATEGORIAS } from '../data/palabras';
import { INICIAL, type Cambiar, type Datos } from '../guardado';
import { ganadores, MAX_JUGADORES, META, MIN_JUGADORES, maxImpostores, puntos, repartir, sortearEvento, type Evento, type Final } from '../logic/impostor';
import { sacar, tocaPropia } from '../logic/mazo';
import { Avance } from '../Avance';
import { glosa, tr } from '../idioma';
import type { Juego } from '../logic/juego';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Boleto, Boton, Categorias, e, Ficha, letraPara, Letrero, Opciones, Pantalla, Reglas, T, Titulo, useAtras } from '../ui';

type Ronda = { palabra: string; cat: string; impostores: number[]; empieza: number; evento: Evento | null };
type Fase = { f: 'mesa' } | { f: 'ver'; i: number } | { f: 'hablar' } | { f: 'votar' } | { f: 'adivina'; j: number } | { f: 'fin'; final: Final };
const COLOR = C.vino;
const DISCUSION = 180;
/** Los nombres de fábrica se guardan en español y se enseñan en el idioma elegido. */
const mostrar = (n: string) => n.replace(/^Jugador (\d+)$/, (_, k) => tr('Jugador {n}', { n: k }));

export function Impostor({ datos, cambiar, salir, terminada, festejar }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego) => void; festejar: (luego: () => void) => void }) {
  const [fase, setFase] = useState<Fase>({ f: 'mesa' });
  const [ronda, setRonda] = useState<Ronda | null>(null);
  const [jugadas, setJugadas] = useState(0);
  const crudos = datos.jugadores.map((n, i) => n.trim() || `Jugador ${i + 1}`), nombres = crudos.map(mostrar);
  // Rondas que lleva cada quien sin ser impostor, para que a nadie lo dejen fuera toda la noche.
  const espera = useRef<Record<string, number>>({});
  const reloj = useRef(0); // a qué hora se acaba la plática; sigue corriendo aunque vuelvan de votar
  const n = nombres.length;
  const nImp = Math.min(datos.impostores, maxImpostores(n));

  const arrancar = () => {
    const mazo = tocaPropia(datos.propias.length) ? datos.propias.map((t) => ({ t, cat: 'Palabras nuestras' })) : CATEGORIAS.filter((c) => datos.catsImpostor.includes(c.id)).flatMap((c) => c.palabras.map((p) => ({ ...p, cat: c.nombre })));
    const { cartas, vistos } = sacar(mazo.map((p) => p.t), datos.vistos, 1);
    const p = mazo.find((x) => x.t === cartas[0])!;
    const reparto = repartir(n, nImp, Math.random, crudos.map((x) => espera.current[x] ?? 0));
    crudos.forEach((x, i) => { espera.current[x] = reparto.impostores.includes(i) ? 0 : (espera.current[x] ?? 0) + 1; });
    setRonda({ palabra: p.t, cat: p.cat, evento: sortearEvento(jugadas), ...reparto });
    setJugadas(jugadas + 1);
    // Si ya hubo ganador, la siguiente ronda es la revancha y empieza de cero.
    cambiar({ vistos, jugadores: crudos, ...(ganadores(datos.puntos).length ? { puntos: crudos.map(() => 0) } : {}) });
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
    terminada('impostor');
    setFase({ f: 'fin', final });
  };
  const aMesa = () => { setRonda(null); setFase({ f: 'mesa' }); };
  const [saliendo, setSaliendo] = useState(false);
  const preguntar = () => setSaliendo(true);
  useAtras(!!ronda, () => (fase.f === 'fin' ? festejar(aMesa) : fase.f === 'votar' ? setFase({ f: 'hablar' }) : setSaliendo(!saliendo)));

  if (fase.f === 'mesa' || !ronda) return <Mesa datos={datos} cambiar={cambiar} salir={salir} arrancar={arrancar} nImp={nImp} />;
  if (saliendo) return <Pantalla color={COLOR} centrado pie={<><Boton texto={tr('Seguir jugando')} testID="seguir" onPress={() => setSaliendo(false)} /><Boton tono="borde" texto={tr('Dejar la ronda')} testID="dejar" onPress={() => { setSaliendo(false); aMesa(); }} /></>}>
    <T style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 28, lineHeight: 40, textAlign: 'center' }}>{tr('¿Dejan esta ronda?')}</T>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 12 }}>{tr('Los puntos se quedan, pero la palabra se pierde.')}</T>
  </Pantalla>;
  if (fase.f === 'ver') return <Ver key={fase.i} nombre={nombres[fase.i]} ronda={ronda} soyImpostor={ronda.impostores.includes(fase.i)} pista={datos.pista} ultimo={fase.i === n - 1} salir={preguntar}
    seguir={() => {
      if (fase.i < n - 1) return setFase({ f: 'ver', i: fase.i + 1 });
      reloj.current = Date.now() + (ronda.evento?.segundos ?? DISCUSION) * 1000;
      setFase({ f: 'hablar' });
    }} />;
  if (fase.f === 'hablar') return <Hablar fin={reloj.current} evento={ronda.evento} empieza={nombres[ronda.empieza]} salir={preguntar} seguir={() => setFase({ f: 'votar' })} />;
  if (fase.f === 'votar') return <Votar nombres={nombres} salir={() => setFase({ f: 'hablar' })} elegir={(i) => (ronda.impostores.includes(i) ? (sonar('cabal'), setFase({ f: 'adivina', j: i })) : terminar('escapo'))} />;
  if (fase.f === 'adivina') return <Pantalla color={COLOR} titulo={tr('¡Lo agarraron!')} salir={preguntar} centrado cielo={<Chepe cara="grita" lado={150} />}
    pie={<><Boton texto={tr('Sí, la adivinó')} testID="adivino-si" onPress={() => terminar('adivino')} /><Boton tono="borde" texto={tr('No le atinó')} testID="adivino-no" onPress={() => terminar('atrapado')} /></>}>
    <Letrero>{nombres[fase.j]}</Letrero>
    <T style={{ color: C.blanco, fontSize: 22, lineHeight: 31, textAlign: 'center', marginTop: 20 }}>{tr('es impostor. Le queda una oportunidad: que diga cuál cree que es la palabra secreta.')}</T>
  </Pantalla>;

  const imps = ronda.impostores.map((i) => nombres[i]);
  const orden = nombres.map((x, i) => ({ x, i, p: datos.puntos[i] ?? 0 })).sort((a, b) => b.p - a.p || a.i - b.i);
  const gana = ganadores(datos.puntos).map((i) => nombres[i]);
  const msg = { escapo: imps.length > 1 ? tr('Se escaparon') : tr('Se escapó'), adivino: tr('Lo agarraron, pero adivinó'), atrapado: tr('¡Lo agarraron!') }[fase.final];
  return <Pantalla color={COLOR} titulo={tr('Resultado')} salir={() => festejar(aMesa)}
    pie={<><Boton texto={gana.length ? tr('¡Revancha!') : tr('Otra ronda')} testID="otra" onPress={() => festejar(arrancar)} /><Boton tono="borde" texto={tr('Cambiar jugadores')} testID="a-mesa" onPress={() => festejar(aMesa)} /></>}>
    <T testID="desenlace" style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 28, lineHeight: 40, textAlign: 'center', marginTop: 10 }}>{msg}</T>
    {gana.length ? <View testID="ganador" style={{ marginTop: 14 }}><T style={{ color: C.blanco, textAlign: 'center', fontSize: 20, lineHeight: 28 }}>{tr('Llegó a la terminal')}</T><Letrero>{gana.join(tr(' y '))}</Letrero></View> : null}
    <View style={[e.tarjeta, { marginTop: 14, alignItems: 'center' }]}>
      <T style={{ color: C.cafe }}>{tr('La palabra era')}</T>
      <T testID="palabra-final" style={{ fontFamily: F.fuerte, fontSize: 28, lineHeight: 38, textAlign: 'center' }}>{ronda.palabra}</T>
      {glosa(ronda.palabra) ? <T style={{ textAlign: 'center' }}>{glosa(ronda.palabra)}</T> : null}
      <T style={{ color: C.cafe, marginTop: 10 }}>{imps.length > 1 ? tr('Los impostores eran') : tr('El impostor era')}</T>
      <T style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, color: C.rojo, textAlign: 'center' }}>{imps.join(tr(' y '))}</T>
    </View>
    <T testID="porque" style={{ color: C.blanco, fontSize: 19, lineHeight: 26, textAlign: 'center', marginTop: 14 }}>{tr({ escapo: 'Acusaron a quien no era. Impostor: +{n}.', adivino: 'Adivinó la palabra. Impostor: +{n}.', atrapado: 'Todos menos el impostor: +{n}.' }[fase.final], { n: Math.max(...puntos(n, ronda.impostores, fase.final)) * (ronda.evento?.factor ?? 1) })}</T>
    <Titulo>{tr('Puntos (gana quien llegue a {n})', { n: META })}</Titulo>
    {orden.map((o) => <View key={o.i} testID="fila-puntos" style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.35)' }}>
      <T style={{ color: C.blanco, fontFamily: F.medio, fontSize: 20, flex: 1 }}>{o.x}</T><T style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 20 }}>{o.p}</T>
    </View>)}
    <Avance datos={datos} />
  </Pantalla>;
}

/** Se escoge y después se confirma: un toque de más no puede revelar la palabra. */
function Votar({ nombres, elegir, salir }: { nombres: string[]; elegir: (i: number) => void; salir: () => void }) {
  const [v, setV] = useState<number | null>(null);
  return <Pantalla color={COLOR} titulo={tr('A votar')} salir={salir}
    pie={<Boton texto={v === null ? tr('Toquen un nombre') : tr('Acusar a {n}', { n: nombres[v] })} testID="acusar" disabled={v === null} onPress={() => v !== null && elegir(v)} />}>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 14 }}>{tr('A la cuenta de tres, todos señalan. ¿A quién acusó la mayoría?')}</T>
    <T style={{ color: C.blanco, fontSize: 18, textAlign: 'center', marginTop: 4, marginBottom: 14 }}>{tr('Si hay empate, vuelvan a señalar.')}</T>
    <Boleto>{nombres.map((x, i) => <Pressable key={i} accessibilityRole="button" accessibilityLabel={x} accessibilityState={{ selected: v === i }} testID={`voto-${i}`} onPress={() => setV(i)}
      style={[e.boton, { borderRadius: 0, backgroundColor: v === i ? C.hondo : C.crema }]}><T style={[e.botonT, v === i && { color: C.sol }]}>{x}</T></Pressable>)}</Boleto>
  </Pantalla>;
}

function Mesa({ datos, cambiar, salir, arrancar, nImp }: { datos: Datos; cambiar: Cambiar; salir: () => void; arrancar: () => void; nImp: number }) {
  const js = datos.jugadores;
  const [borrar, setBorrar] = useState(false);
  const poner = (jugadores: string[], puntosN: number[]) => cambiar({ jugadores, puntos: puntosN });
  return <Pantalla color={COLOR} titulo={tr(RUTAS.impostor.nombre)} salir={salir} pie={<Boton texto={tr('¡Dale, dale!')} testID="arrancar" onPress={arrancar} />}>
    <Reglas juego="impostor" sabe={datos.sabe} />
    <Titulo>{tr('¿Quiénes juegan?')}</Titulo>
    <View style={{ gap: 8 }}>
      {js.map((nombre, i) => <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput testID={`jugador-${i}`} accessibilityLabel={tr('Nombre del jugador {n}', { n: i + 1 })} value={mostrar(nombre)} maxLength={16} selectTextOnFocus autoCorrect={false} returnKeyType="done"
          onChangeText={(t) => poner(js.map((x, k) => (k === i ? t : x)), datos.puntos)} maxFontSizeMultiplier={1.3}
          style={{ flex: 1, minWidth: 0, minHeight: 48, borderRadius: 8, backgroundColor: C.crema, paddingHorizontal: 14, fontFamily: letraPara(mostrar(nombre), F.medio), fontSize: 19, color: C.tinta }} />
        {js.length > MIN_JUGADORES ? <Pressable accessibilityRole="button" accessibilityLabel={tr('Quitar a {n}', { n: mostrar(nombre) })} testID={`quitar-${i}`}
          onPress={() => poner(js.filter((_, k) => k !== i), datos.puntos.filter((_, k) => k !== i))}
          style={{ width: 48, minHeight: 48, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,246,224,0.45)', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 16, height: 3, backgroundColor: C.blanco }} />
        </Pressable> : null}
      </View>)}
      {js.length < MAX_JUGADORES ? <Boton tono="borde" texto={tr('Agregar jugador')} testID="agregar" onPress={() => {
        let k = js.length + 1; while (js.includes(`Jugador ${k}`)) k++;
        poner([...js, `Jugador ${k}`], [...datos.puntos, 0]);
      }} /> : null}
    </View>
    <Opciones elegidas={datos.catsImpostor} propias={datos.propias} onPropias={(propias) => cambiar({ propias })} normales={INICIAL.catsImpostor} onCambio={(catsImpostor) => cambiar({ catsImpostor })}>
    <Titulo>{tr('¿De qué hablamos?')}</Titulo>
    <Categorias elegidas={datos.catsImpostor} onCambio={(catsImpostor) => cambiar({ catsImpostor })} />
    {maxImpostores(js.length) > 1 ? <><Titulo>{tr('¿Cuántos impostores?')}</Titulo><View style={e.filas}>
      {[1, 2].map((k) => <Ficha key={k} testID={`imp-${k}`} texto={k === 1 ? tr('Uno') : tr('Dos')} activa={nImp === k} onPress={() => cambiar({ impostores: k })} />)}</View></> : null}
    <Titulo>{tr('¿El impostor sabe el tema?')}</Titulo>
    <View style={e.filas}><Ficha testID="pista-si" texto={tr('Sí, dale pista')} activa={datos.pista} onPress={() => cambiar({ pista: true })} /><Ficha testID="pista-no" texto={tr('No, que sufra')} activa={!datos.pista} onPress={() => cambiar({ pista: false })} /></View>
    </Opciones>
    {datos.puntos.some((p) => p > 0) ? <View style={{ marginTop: 20 }}><Boton tono="borde" texto={borrar ? tr('¿Seguro? Tocá otra vez') : tr('Borrar puntos')} testID="borrar" onPress={() => { if (borrar) cambiar({ puntos: js.map(() => 0) }); setBorrar(!borrar); }} /></View> : null}
  </Pantalla>;
}

function Ver({ nombre, ronda, soyImpostor, pista, ultimo, seguir, salir }: { nombre: string; ronda: Ronda; soyImpostor: boolean; pista: boolean; ultimo: boolean; seguir: () => void; salir: () => void }) {
  const [abierta, setAbierta] = useState(false);
  const [vista, setVista] = useState(false);
  const abrir = () => { setAbierta(true); setVista(true); };
  return <Pantalla color={COLOR} titulo={tr('Pasá el teléfono')} salir={salir} centrado
    pie={<Boton texto={ultimo ? tr('Listo, a hablar') : tr('Ya la vi, siguiente')} testID="siguiente" disabled={!vista || abierta} onPress={seguir} />}>
    <T style={{ color: C.blanco, fontSize: 20, textAlign: 'center' }}>{tr('Solo para los ojos de')}</T>
    <T testID="turno" style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 32, lineHeight: 44, textAlign: 'center', marginBottom: 16 }}>{nombre}</T>
    <Pressable testID="carta" accessibilityRole="button" accessibilityLabel={tr('Mantené presionado para ver tu palabra')} onPressIn={abrir} onPressOut={() => setAbierta(false)} onAccessibilityTap={() => (abierta ? setAbierta(false) : abrir())}
      style={{ minHeight: 260, borderRadius: 8, backgroundColor: abierta ? C.crema : C.hondo, alignItems: 'center', justifyContent: 'center', padding: 22 }}>
      {abierta ? <View testID="secreto" accessibilityLiveRegion="assertive" style={{ alignItems: 'center' }}>
        {soyImpostor
          ? <><T style={{ fontFamily: F.fuerte, fontSize: 32, lineHeight: 42, color: C.rojo, textAlign: 'center' }}>{tr('Sos el impostor')}</T>
            <T style={{ textAlign: 'center', marginTop: 10, fontSize: 20, lineHeight: 28 }}>{pista ? tr('Tema: {t}. Hacete el loco y disimulá.', { t: tr(ronda.cat) }) : tr('Hacete el loco y disimulá.')}</T></>
          : <><T style={{ color: C.cafe }}>{tr(ronda.cat)}</T><T style={{ fontFamily: F.fuerte, fontSize: 32, lineHeight: 42, textAlign: 'center' }}>{ronda.palabra}</T>
            {glosa(ronda.palabra) ? <T style={{ textAlign: 'center', marginTop: 6, fontSize: 20, lineHeight: 28 }}>{glosa(ronda.palabra)}</T> : null}
            <T style={{ textAlign: 'center', marginTop: 12, color: C.cafe }}>{tr('A alguien no le salió. No la digás en voz alta.')}</T></>}
      </View> : <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 23, lineHeight: 34, textAlign: 'center' }}>{tr('Mantené presionado\npara ver')}</T>}
    </Pressable>
    <T style={{ color: C.blanco, textAlign: 'center', marginTop: 14 }}>{tr('Al soltar, se esconde.')}</T>
  </Pantalla>;
}

function Hablar({ fin, empieza, evento, seguir, salir }: { fin: number; empieza: string; evento: Evento | null; seguir: () => void; salir: () => void }) {
  const falta = () => Math.max(0, Math.ceil((fin - Date.now()) / 1000));
  const [s, setS] = useState(falta);
  useEffect(() => {
    const id = setInterval(() => setS(falta()), 250);
    return () => clearInterval(id);
  }, [fin]);
  useEffect(() => { if (s === 0) sonar('fin'); }, [s]);
  return <Pantalla color={COLOR} titulo={evento?.muda ? tr('Sin hablar') : tr('A hablar')} salir={salir} centrado cielo={<Camioneta color={RUTAS.impostor.color} ancho={250} />} pie={<Boton texto={tr('Ya, a votar')} testID="a-votar" onPress={seguir} />}>
    {evento ? <View testID="evento" style={{ backgroundColor: C.sol, borderRadius: 8, padding: 14, marginBottom: 16 }}>
      <T style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 34, textAlign: 'center' }}>{tr(evento.t)}</T><T style={{ fontSize: 19, textAlign: 'center' }}>{tr(evento.d)}</T></View> : null}
    <T style={{ color: C.blanco, fontSize: 22, textAlign: 'center' }}>{tr('Empieza')}</T>
    <T style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 32, lineHeight: 44, textAlign: 'center' }}>{empieza}</T>
    <T style={{ color: C.sol, fontFamily: F.grande, fontSize: 76, lineHeight: 104, textAlign: 'center', marginVertical: 12 }}>{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}</T>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center' }}>{s === 0 ? tr('Se acabó el tiempo. ¡A votar!') : evento?.muda ? tr('Cada quien hace un solo gesto que tenga que ver. Ni muy obvio, ni muy raro.') : tr('Cada quien dice una sola palabra que tenga que ver. Ni muy obvia, ni muy rara.')}</T>
  </Pantalla>;
}
