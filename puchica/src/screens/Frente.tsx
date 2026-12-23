import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { Camioneta } from '../Camioneta';
import { Chepe } from '../Chepe';
import { CATEGORIAS } from '../data/palabras';
import { INICIAL, type Cambiar, type Datos } from '../guardado';
import { inclinar } from '../logic/frente';
import { intercalar, marcar, sacar } from '../logic/mazo';
import { Avance } from '../Avance';
import { glosa, idiomaPuesto, tr } from '../idioma';
import type { Juego } from '../logic/juego';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Atras, Boton, Categorias, e, Ficha, Opciones, Pantalla, Reglas, T, Titulo, useAtras } from '../ui';

const COLOR = C.vino;
type Res = { t: string; ok: boolean };
// En coreano la explicación es lo que se lee de lejos, por eso va más grande.
const chica = { fontSize: 20, lineHeight: 26 }, GLOSA = { es: chica, en: chica, ko: { fontSize: 30, lineHeight: 40, fontFamily: F.fuerte } };

export function Frente({ datos, cambiar, salir, terminada, festejar }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego) => void; festejar: (luego: () => void) => void }) {
  const [mazo, setMazo] = useState<string[] | null>(null);
  const [res, setRes] = useState<Res[] | null>(null);
  const [antes, setAntes] = useState(0); // récord de antes de este turno
  const [pasar, setPasar] = useState(false);
  const [noche, setNoche] = useState<number[]>([]);
  useAtras(!!mazo, () => { setMazo(null); setRes(null); });
  const arrancar = () => {
    const ids = CATEGORIAS.filter((c) => datos.catsFrente.includes(c.id)).flatMap((c) => c.palabras.map((p) => p.t));
    // Solo se marcan como vistas las que salieron, al terminar.
    setMazo(intercalar(sacar(datos.propias, datos.vistos, Math.min(8, Math.ceil(datos.propias.length / 2))).cartas, sacar(ids, datos.vistos, Math.min(ids.length, 40)).cartas));
    setRes(null);
  };
  // Entre un turno y otro hay que darle tiempo al teléfono de cambiar de manos.
  if (pasar) return <Pantalla color={COLOR} salir={() => { setPasar(false); setMazo(null); setRes(null); }} centrado pie={<Boton texto={tr('Listo')} testID="listo" onPress={() => { setPasar(false); arrancar(); }} />}>
    <T style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 30, lineHeight: 42, textAlign: 'center' }}>{tr('Pasá el teléfono')}</T>
    <T style={{ color: C.blanco, fontSize: 21, lineHeight: 29, textAlign: 'center', marginTop: 12 }}>{tr('Tocá Listo y ponételo en la frente.')}</T>
    {Math.max(0, ...noche) ? <T testID="superar" style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 26, lineHeight: 36, textAlign: 'center', marginTop: 22 }}>{tr('Hay que ganarle a {n}', { n: Math.max(...noche) })}</T> : null}
  </Pantalla>;
  if (mazo && !res) return <Jugar practica={!datos.sabe.includes('frente')} mazo={mazo} segundos={datos.segundos} salir={() => setMazo(null)} fin={(r) => {
    const ok = r.filter((x) => x.ok).length;
    setAntes(datos.mejorFrente);
    setRes(r); setNoche([...noche, ok]); terminada('frente'); sonar(datos.mejorFrente && ok > datos.mejorFrente ? 'marimba' : 'fin');
    cambiar({ cabales: datos.cabales + ok, mejorFrente: Math.max(ok, datos.mejorFrente), vistos: marcar(datos.vistos, r.map((x) => x.t)) });
  }} />;
  if (res) {
    const ok = res.filter((r) => r.ok).length, record = ok > antes && antes > 0;
    const corregir = (k: number) => {
      const r = res.map((x, i) => (i === k ? { ...x, ok: !x.ok } : x)), nuevo = r.filter((x) => x.ok).length;
      setRes(r); setNoche([...noche.slice(0, -1), nuevo]);
      cambiar({ cabales: datos.cabales + nuevo - ok, mejorFrente: Math.max(antes, nuevo) });
    };
    return <Pantalla color={COLOR} titulo={tr('Se acabó el tiempo')} cielo={<Chepe cara={ok ? 'grita' : 'ay'} lado={150} />} salir={() => festejar(() => { setMazo(null); setRes(null); })}
      pie={<Boton texto={tr('Le toca a otro')} testID="otra" onPress={() => festejar(() => setPasar(true))} />}>
      <T testID="total" style={{ fontFamily: F.grande, color: C.sol, fontSize: 80, lineHeight: 108, textAlign: 'center' }}>{ok}</T>
      <T style={{ color: C.blanco, fontSize: 22, lineHeight: 30, textAlign: 'center', marginBottom: 14 }}>{ok === 1 ? tr('palabra adivinada') : tr('palabras adivinadas')}</T>
      <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 21, lineHeight: 29, textAlign: 'center', marginBottom: 14 }}>{record ? tr('¡Nuevo récord de este teléfono!') : tr('Récord de este teléfono: {n}', { n: datos.mejorFrente })}</T>
      {noche.length > 1 ? <T testID="noche" style={{ color: C.blanco, fontFamily: F.medio, fontSize: 19, textAlign: 'center', marginBottom: 14 }}>{tr('Turnos de hoy: {n}', { n: noche.slice(-8).join(', ') })}</T> : null}
      {res.length ? <View style={e.tarjeta}>{res.map((r, i) => <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${r.t}. ${r.ok ? tr('Cabal') : tr('Paso')}`} onPress={() => corregir(i)} testID={r.ok ? 'res-ok' : 'res-paso'} style={{ minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <T style={{ flex: 1, fontFamily: r.ok ? F.fuerte : F.texto, fontSize: 19 }}>{r.t}</T><T style={{ color: r.ok ? C.verde : C.cafe, fontFamily: F.medio }}>{r.ok ? tr('Cabal') : tr('Paso')}</T>
      </Pressable>)}
        <T style={{ color: C.cafe, marginTop: 8 }}>{tr('¿Un error? Tocá la palabra para cambiarla.')}</T></View> : null}
      <Avance datos={datos} />
    </Pantalla>;
  }
  return <Pantalla color={COLOR} titulo={tr(RUTAS.frente.nombre)} salir={salir} cielo={<Camioneta color={RUTAS.frente.color} ancho={250} />} pie={<Boton texto={tr('¡Dale, dale!')} testID="arrancar" onPress={arrancar} />}>
    <Reglas juego="frente" sabe={datos.sabe} />
    <Opciones elegidas={datos.catsFrente} propias={datos.propias} onPropias={(propias) => cambiar({ propias })} normales={INICIAL.catsFrente} onCambio={(catsFrente) => cambiar({ catsFrente })}>
    <Titulo>{tr('¿De qué jugamos?')}</Titulo>
    <Categorias elegidas={datos.catsFrente} onCambio={(catsFrente) => cambiar({ catsFrente })} />
    <Titulo>{tr('¿Cuánto tiempo?')}</Titulo>
    <View style={e.filas}>{[60, 90, 120].map((s) => <Ficha key={s} testID={`seg-${s}`} texto={tr('{n} segundos', { n: s })} activa={datos.segundos === s} onPress={() => cambiar({ segundos: s })} />)}</View>
    </Opciones>
  </Pantalla>;
}

function Jugar({ practica, mazo, segundos, fin, salir }: { practica: boolean; mazo: string[]; segundos: number; fin: (r: Res[]) => void; salir: () => void }) {
  useEffect(() => {
    // En la web el navegador apaga esto solo; soltarlo antes de tiempo da error.
    if (Platform.OS === 'web') return;
    activateKeepAwakeAsync('frente').catch(() => {});
    return () => { deactivateKeepAwake('frente').catch(() => {}); };
  }, []);
  const { width, height } = useWindowDimensions();
  // La primera vez se practican los dos gestos mirando la pantalla, antes del 3, 2, 1.
  const [ensayo, setEnsayo] = useState<null | 'cabal' | 'paso'>(practica ? 'cabal' : null);
  const [cuenta, setCuenta] = useState(practica ? 5 : 3);
  const [s, setS] = useState(segundos);
  const [i, setI] = useState(0);
  const [flash, setFlash] = useState<null | 'cabal' | 'paso'>(null);
  const res = useRef<Res[]>([]);
  const bloqueado = useRef(true);
  const acabado = useRef(false);

  const responder = (ok: boolean) => {
    if (ensayo) {
      if (flash || ok !== (ensayo === 'cabal')) return;
      sonar(ensayo); setFlash(ensayo);
      return;
    }
    if (bloqueado.current || acabado.current) return;
    bloqueado.current = true;
    res.current.push({ t: mazo[res.current.length], ok });
    sonar(ok ? 'cabal' : 'paso');
    setFlash(ok ? 'cabal' : 'paso');
  };
  const respRef = useRef(responder); respRef.current = responder;
  const finRef = useRef(fin); finRef.current = fin;
  const acabar = () => { if (!acabado.current) { acabado.current = true; finRef.current(res.current); } };

  // 3, 2, 1
  useEffect(() => {
    if (ensayo) return;
    if (cuenta === 0) { bloqueado.current = false; return; }
    sonar('tic');
    const t = setTimeout(() => setCuenta(cuenta - 1), 1000);
    return () => clearTimeout(t);
  }, [cuenta, ensayo]);
  // Reloj con hora real: no se atrasa si la app pasa a segundo plano.
  useEffect(() => {
    if (cuenta !== 0) return;
    const hasta = Date.now() + segundos * 1000;
    let antes = segundos;
    const id = setInterval(() => {
      const q = Math.max(0, Math.ceil((hasta - Date.now()) / 1000));
      if (q !== antes) { antes = q; setS(q); if (q > 0 && q <= 5) sonar('tic'); }
      if (q === 0) { clearInterval(id); acabar(); }
    }, 100);
    return () => clearInterval(id);
  }, [cuenta === 0]);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => {
      setFlash(null);
      if (ensayo) return setEnsayo(ensayo === 'cabal' ? 'paso' : null);
      if (res.current.length >= mazo.length) return acabar();
      setI(res.current.length); bloqueado.current = false;
    }, 450);
    return () => clearTimeout(t);
  }, [flash]);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let est = { listo: false };
    let sub: { remove(): void } | undefined, vivo = true;
    Accelerometer.isAvailableAsync().then((hay) => {
      if (!hay || !vivo) return;
      Accelerometer.setUpdateInterval(60);
      // iOS da z = -1 con la pantalla al cielo; Android da +1.
      const signo = Platform.OS === 'ios' ? 1 : -1;
      sub = Accelerometer.addListener(({ z }) => {
        const r = inclinar(est, z * signo); est = r.e;
        if (r.gesto) respRef.current(r.gesto === 'cabal');
      });
    }).catch(() => {});
    return () => { vivo = false; sub?.remove(); };
  }, []);

  const fondo = flash === 'cabal' ? C.sol : flash === 'paso' ? C.rojo : COLOR;
  const tinta = flash === 'cabal' ? C.tinta : C.blanco;
  // Todo va girado 90 grados: el teléfono se usa acostado aunque la app sea vertical.
  return <View style={{ flex: 1, backgroundColor: fondo, overflow: 'hidden' }}>
    <View style={{ position: 'absolute', width: height, height: width, left: (width - height) / 2, top: (height - width) / 2, transform: [{ rotate: '90deg' }], paddingHorizontal: 64, paddingVertical: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Atras onPress={salir} etiqueta={tr('Terminar turno')} tinta={flash === 'cabal' ? C.tinta : undefined} />
        <T testID="reloj" style={{ fontFamily: F.grande, fontSize: 30, lineHeight: 42, color: flash === 'cabal' ? C.tinta : flash === 'paso' ? C.blanco : C.sol }}>{s}</T>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {ensayo && !flash ? <>
          <T testID="ensayo" style={{ fontFamily: F.fuerte, color: C.sol, fontSize: 22, lineHeight: 30 }}>{tr('Probá una vez')}</T>
          <T style={{ fontFamily: F.fuerte, color: C.blanco, fontSize: 34, lineHeight: 48, textAlign: 'center' }}>{ensayo === 'cabal' ? tr('Poné la pantalla hacia el suelo') : tr('Ahora, hacia el cielo')}</T>
          <T style={{ color: C.blanco, fontSize: 21, lineHeight: 29, textAlign: 'center' }}>{ensayo === 'cabal' ? tr('Así decís que le atinaste.') : tr('Así pasás a otra palabra.')}</T>
        </> : <><T testID="palabra" style={{ fontFamily: F.grande, fontSize: cuenta && !flash ? 90 : 46, lineHeight: cuenta && !flash ? 120 : 62, color: tinta, textAlign: 'center' }}>
          {flash === 'cabal' ? tr('¡Cabal!') : flash === 'paso' ? tr('Paso') : cuenta ? cuenta : mazo[i]}
        </T>
        {cuenta && !flash ? <><T style={{ color: C.blanco, fontSize: 22, lineHeight: 30 }}>{tr('Teléfono a la frente')}</T>
          <T testID="gestos" style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 20, lineHeight: 28 }}>{tr('Suelo: le atinaste. Cielo: paso.')}</T></>
          : !flash && !cuenta && glosa(mazo[i]) ? <T testID="glosa" style={{ color: C.blanco, ...GLOSA[idiomaPuesto()], textAlign: 'center' }}>{glosa(mazo[i])}</T> : null}</>}
      </View>
      {cuenta && !ensayo ? null : <View style={{ flexDirection: 'row', gap: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('Paso')} testID="paso" onPress={() => responder(false)} style={[e.boton, e.borde, { flex: 1, borderColor: tinta }]}><T style={{ color: tinta, fontFamily: F.fuerte, fontSize: 20 }}>{tr('Paso')}</T></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('¡Cabal!')} testID="cabal" onPress={() => responder(true)} style={[e.boton, { flex: 1, backgroundColor: C.crema }]}><T style={e.botonT}>{tr('¡Cabal!')}</T></Pressable>
      </View>}
    </View>
  </View>;
}
