import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { CATEGORIAS } from '../data/palabras';
import type { Cambiar, Datos } from '../guardado';
import { inclinar } from '../logic/frente';
import { sacar } from '../logic/mazo';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Atras, Boton, Categorias, e, Ficha, Pantalla, T, Titulo } from '../ui';

const COLOR = RUTAS.frente.color;
type Res = { t: string; ok: boolean };

export function Frente({ datos, cambiar, salir, terminada }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: () => void }) {
  const [mazo, setMazo] = useState<string[] | null>(null);
  const [res, setRes] = useState<Res[] | null>(null);
  const [record, setRecord] = useState(false);
  const arrancar = () => {
    const ids = CATEGORIAS.filter((c) => datos.catsFrente.includes(c.id)).flatMap((c) => c.palabras.map((p) => p.t));
    // Solo se marcan como vistas las que salieron, al terminar.
    const libres = ids.filter((x) => !datos.vistos.includes(x));
    setMazo(sacar(ids, libres.length < 40 ? datos.vistos.filter((x) => !ids.includes(x)) : datos.vistos, Math.min(ids.length, 40)).cartas);
    setRes(null);
  };
  if (mazo && !res) return <Jugar mazo={mazo} segundos={datos.segundos} salir={() => setMazo(null)} fin={(r) => {
    const ok = r.filter((x) => x.ok).length;
    setRecord(ok > datos.mejorFrente && datos.mejorFrente > 0);
    setRes(r); terminada(); sonar('fin');
    cambiar({ cabales: datos.cabales + ok, mejorFrente: Math.max(ok, datos.mejorFrente), vistos: [...new Set([...datos.vistos, ...r.map((x) => x.t)])] });
  }} />;
  if (res) {
    const ok = res.filter((r) => r.ok).length;
    return <Pantalla color={COLOR} titulo="Se acabó el tiempo" salir={() => { setMazo(null); setRes(null); }}
      pie={<Boton texto="Le toca a otro" testID="otra" onPress={arrancar} />}>
      <T testID="total" style={{ fontFamily: F.grande, color: C.sol, fontSize: 80, lineHeight: 108, textAlign: 'center' }}>{ok}</T>
      <T style={{ color: C.blanco, fontSize: 22, lineHeight: 30, textAlign: 'center', marginBottom: 14 }}>{ok === 1 ? 'palabra adivinada' : 'palabras adivinadas'}</T>
      <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 21, lineHeight: 29, textAlign: 'center', marginBottom: 14 }}>{record ? '¡Nuevo récord de este teléfono!' : `Récord de este teléfono: ${datos.mejorFrente}`}</T>
      {res.length ? <View style={e.tarjeta}>{res.map((r, i) => <View key={i} testID={r.ok ? 'res-ok' : 'res-paso'} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 6 }}>
        <T style={{ flex: 1, fontFamily: r.ok ? F.fuerte : F.texto, fontSize: 19 }}>{r.t}</T><T style={{ color: r.ok ? C.verde : C.cafe, fontFamily: F.medio }}>{r.ok ? 'Cabal' : 'Paso'}</T>
      </View>)}</View> : null}
    </Pantalla>;
  }
  return <Pantalla color={COLOR} titulo={RUTAS.frente.nombre} salir={salir} pie={<Boton texto="¡Dale, dale!" testID="arrancar" onPress={arrancar} />}>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, marginTop: 10 }}>Ponete el teléfono acostado en la frente. Los demás te dan pistas o te lo actúan.</T>
    <Titulo>¿De qué jugamos?</Titulo>
    <Categorias elegidas={datos.catsFrente} onCambio={(catsFrente) => cambiar({ catsFrente })} />
    <Titulo>¿Cuánto tiempo?</Titulo>
    <View style={e.filas}>{[60, 90, 120].map((s) => <Ficha key={s} testID={`seg-${s}`} texto={`${s} segundos`} activa={datos.segundos === s} onPress={() => cambiar({ segundos: s })} />)}</View>
  </Pantalla>;
}

function Jugar({ mazo, segundos, fin, salir }: { mazo: string[]; segundos: number; fin: (r: Res[]) => void; salir: () => void }) {
  useEffect(() => {
    // En la web el navegador apaga esto solo; soltarlo antes de tiempo da error.
    if (Platform.OS === 'web') return;
    activateKeepAwakeAsync('frente').catch(() => {});
    return () => { deactivateKeepAwake('frente').catch(() => {}); };
  }, []);
  const { width, height } = useWindowDimensions();
  const [cuenta, setCuenta] = useState(3);
  const [s, setS] = useState(segundos);
  const [i, setI] = useState(0);
  const [flash, setFlash] = useState<null | 'cabal' | 'paso'>(null);
  const res = useRef<Res[]>([]);
  const bloqueado = useRef(true);
  const acabado = useRef(false);

  const responder = (ok: boolean) => {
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
    if (cuenta === 0) { bloqueado.current = false; return; }
    sonar('tic');
    const t = setTimeout(() => setCuenta(cuenta - 1), 1000);
    return () => clearTimeout(t);
  }, [cuenta]);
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
        <Atras onPress={salir} etiqueta="Terminar turno" />
        <T testID="reloj" style={{ fontFamily: F.grande, fontSize: 30, lineHeight: 42, color: flash === 'cabal' ? C.tinta : flash === 'paso' ? C.blanco : C.sol }}>{s}</T>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <T testID="palabra" style={{ fontFamily: F.grande, fontSize: cuenta ? 90 : 46, lineHeight: cuenta ? 120 : 62, color: tinta, textAlign: 'center' }}>
          {cuenta ? cuenta : flash === 'cabal' ? '¡Cabal!' : flash === 'paso' ? 'Paso' : mazo[i]}
        </T>
        {cuenta ? <T style={{ color: C.blanco, fontSize: 22, lineHeight: 30 }}>Teléfono a la frente</T> : null}
      </View>
      {cuenta ? null : <View style={{ flexDirection: 'row', gap: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Paso" testID="paso" onPress={() => responder(false)} style={[e.boton, e.borde, { flex: 1, borderColor: tinta }]}><T style={{ color: tinta, fontFamily: F.fuerte, fontSize: 20 }}>Paso</T></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Cabal" testID="cabal" onPress={() => responder(true)} style={[e.boton, { flex: 1, backgroundColor: C.crema }]}><T style={e.botonT}>¡Cabal!</T></Pressable>
      </View>}
    </View>
  </View>;
}
