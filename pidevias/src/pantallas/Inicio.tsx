import { type ComponentRef, Fragment, type ReactNode, useRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { debe, rondaDe, ultimaNota, type Estado } from '../guardado.ts';
import type { NombreIcono } from '../data/iconos.ts';
import { SENALES } from '../data/senales.ts';
import { da, DICE, FICHAS, hecha, hojasDe, itemsDe, META, acertadas, alSeguir, faltanDe, numDia, minutosHoja, minutosPara, nivel, seguidas, flojas, pendientes, primeras, puntos, REPASO, type HojaLista, type Paso } from '../motor.ts';
import { diasPara, hechasHoy, minutosPorDia } from '../plan.ts';
import { C } from '../tema.ts';
import { deTres, rato, tx } from '../textos.ts';
import { Barra, Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Marcador } from '../ui/Marcador.tsx';
import { Emblema } from '../ui/Piezas.tsx';
export type Ir = 'examen' | 'ultimo' | 'guantera' | 'ajustes' | 'temas' | 'senales' | 'mas' | 'fecha' | 'pasos' | 'fuentes';
type T = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => string;
/** El botón de lo que sigue: siempre dice qué hacer y, debajo, con qué. Lo usan el inicio y el final de cada ronda. */
export function rotuloDe(p: Paso, e: Estado, t: T): [string, string] {
  if (p.k === 'examen') return [t('examenHacer'), t('examenSub')];
  if (p.k === 'repaso') return [t('repasoN', { n: p.items.length }), t('repasoSub')];
  const v = p.h.preguntas.filter((x) => e.mem[x.id]).length, x = p.h.t[deTres(e.idioma)];
  return v && (e.leidos?.includes(p.h.id) || rondaDe(e, p.h.id, numDia(new Date()))) ? [t('temaSeguir', { n: p.h.n }), t('hojaSigue', { x, n: faltanDe(e.mem, p.h, numDia(new Date())) })] : [t(!v && e.lee?.[p.h.id] ? 'temaSeguir' : 'temaIr', { n: p.h.n }), t('hojaSub', { x, m: minutosHoja(p.h) })];
}
/** Cuánto falta para la meta: un solo dato, el que importa. */
export function rumbo(e: Estado, hoy: number) {
  if (puntos(e.mem, e.lic, hoy) >= META) return tx(e.idioma, 'yaLinea');
  const m = minutosPara(e.mem, e.lic, hoy, META), al = minutosPorDia(e, hoy), min = (n: number) => rato(e.idioma, n).replace(/^(Como|About|약) /, '');
  // Dos horas de golpe desaniman a quien acaba de empezar: se dice por día. Con fecha y tiempo de sobra, lo mismo que en el calendario.
  if (al !== null && al <= 60 && diasPara(e.examen, hoy)! > 1) return tx(e.idioma, 'conFecha', { m: min(al) });
  return al === null && m > 40 ? tx(e.idioma, 'aDiario', { m: min(10), d: Math.ceil(m / 10) }) : tx(e.idioma, 'faltaTiempo', { m: rato(e.idioma, m).toLowerCase() });
}
/** Un tramo de la calle que une los temas. */
const Tramo = ({ k, children }: { k?: 'primero' | 'ultimo'; children?: ReactNode }) => (
  <View style={{ width: 46, alignSelf: 'stretch', backgroundColor: C.asfalto, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderTopLeftRadius: k === 'primero' ? 10 : 0, borderTopRightRadius: k === 'primero' ? 10 : 0, borderBottomLeftRadius: k === 'ultimo' ? 10 : 0, borderBottomRightRadius: k === 'ultimo' ? 10 : 0 }}>
    <View style={{ position: 'absolute', top: 5, bottom: 0, width: 3, gap: 9 }}>{Array.from({ length: 9 }, (_, i) => <View key={i} style={{ height: 11, backgroundColor: 'rgba(255,255,255,.55)' }} />)}</View>
    {children}
  </View>
);
const Placa = ({ t, claro }: { t: string; claro?: boolean }) => <View style={{ alignSelf: 'flex-start', borderRadius: 5, backgroundColor: claro ? C.ambar : C.verde, paddingHorizontal: 9, paddingTop: 4, paddingBottom: 2 }}><Tx t={14.5} p="g" c={claro ? C.tinta : '#fff'} style={{ lineHeight: 19 }}>{t}</Tx></View>;
const Losa = ({ id, icono, t, sub, alTocar, chica }: { chica: boolean; id: string; icono: NombreIcono; t: string; sub?: string; alTocar: () => void }) => (
  <Pressable testID={id} accessibilityRole="button" onPress={alTocar} style={({ pressed }) => ({ width: '48.5%', minHeight: 64, borderRadius: 11, backgroundColor: C.fondo, flexDirection: 'row', alignItems: 'center', gap: chica ? 7 : 10, paddingHorizontal: chica ? 9 : 12, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
    <Icono n={icono} s={chica ? 20 : 25} c={C.verde} /><View style={{ flex: 1 }}><Tx t={15.5} p="m" style={{ lineHeight: 19 }}>{t}</Tx>{sub && <Tx t={14} c={C.gris} style={{ lineHeight: 18 }}>{sub}</Tx>}</View>
  </Pressable>
);
type Base = { e: Estado; hoy: number; paso: Paso };
/** El inicio cabe en una pantalla: una sola cosa que hacer, los puntos y cuatro puertas a lo demás. */
export function Inicio({ e, w, h, arriba, prende, hoy, paso, seguir, ir, memorizar }: Base & { memorizar: () => void; w: number; h: number; arriba: number; prende: boolean; seguir: () => void; ir: (a: Ir) => void }) {
  const i = e.idioma, t: T = (k, v) => tx(i, k, v), d = diasPara(e.examen, hoy), p = Math.floor(puntos(e.mem, e.lic, hoy)), hojas = hojasDe(e.lic), listas = hojas.filter((x) => hecha(e.mem, x) && !debe(e, x.id, hoy)).length, fichas = pendientes(e.mem, e.lic, hoy, e.fichas);
  const van = hechasHoy(e, hoy), nota = ultimaNota(e), flojo = nota?.d === hoy && nota.n < META && (!e.ultimo || e.ultimo.ids.some((x, k) => !e.ultimo!.r[k]?.ok && !seguidas(e.mem[x]))), cumplio = !!e.dia && van >= e.dia.meta && !flojo, manana = cumplio ? Math.min(REPASO, flojas(e.mem, e.lic, hoy + 1).length) : 0, primera = !Object.keys(e.mem).length, toca = paso.k === 'hoja' ? paso.h : null, [boton] = rotuloDe(paso, e, t), lado = h > 760 ? 84 : 60;
  const titulo = toca ? toca.t[deTres(i)] : paso.k === 'repaso' ? t('repasoFila') : t('examen'), sin = toca ? toca.preguntas.filter((x) => !e.mem[x.id]).length : 0, tocan = toca ? alSeguir(e.mem, toca, hoy) : [], ahora = tocan.length, quedan = toca ? faltanDe(e.mem, toca, hoy) : 0, de = itemsDe(e.lic).length, mazo = e.mazo?.d === hoy && e.mazo.lic === e.lic ? e.mazo : undefined, ronda = rondaDe(e, toca?.id, hoy), /** ya salieron todas: solo quedan las que se fallaron */ ultimas = ronda && new Set(ronda.cola.slice(0, ronda.n)).size === ronda.ids.length ? ronda.cola.length - ronda.n : 0, bien = acertadas(e.mem, e.lic), pts = puntos(e.mem, e.lic, hoy), va = p < 1 && bien ? pts.toFixed(1) : p;
  const meta = toca ? (ronda ? ultimas === 1 ? t('otraUltimaCasa') : ultimas ? t('otraFaltanCasa', { n: ultimas }) : t('rondaVan', { a: new Set(ronda.cola.slice(0, ronda.n)).size, b: ronda.ids.length }) : sin < toca.preguntas.length ? quedan === 1 ? t('temaQueda') : ahora < quedan ? t('temaVan', { n: quedan - ahora, k: ahora }) : t('temaQuedan', { n: quedan }) : t('temaMeta', { n: toca.n, de: hojas.length, m: minutosHoja(toca) })) : paso.k === 'repaso' ? t('repasoSub') : t('examenSub');
  return (
    <ScrollView style={{ backgroundColor: C.verde }} contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fff' }} showsVerticalScrollIndicator={false} bounces={false}>
      <View style={{ flexGrow: 1, backgroundColor: C.verde, paddingTop: arriba + 6, paddingBottom: h > 660 ? 18 : 10, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Pressable testID="ir-dia" accessibilityRole="button" onPress={() => ir('fecha')} style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icono n="calendar" s={22} c="#fff" /><Tx t={16} p="m" c="#fff" style={{ flexShrink: 1, paddingTop: 2 }} numberOfLines={1}>{d === null || d < 0 ? t('fecha') : d === 0 ? t('examenHoy') : d === 1 ? t('examenManana') : t('examenEn', { n: d })}</Tx></Pressable><Pressable testID="ir-mas" accessibilityRole="button" accessibilityLabel={t('tramites')} onPress={() => ir('mas')} style={{ minWidth: 48, height: 48, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' }}>{w < 350 ? <Icono n="dots" s={26} c="#fff" g={3} /> : <View style={{ borderWidth: 1.5, borderColor: 'rgba(255,255,255,.55)', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 }}><Tx t={15.5} p="m" c="#fff" style={{ paddingTop: 2 }}>{t('tramites')}</Tx></View>}</Pressable><Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ width: 48, height: 48, marginRight: -11, alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={25} c="#fff" /></Pressable></View>
        <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: h > 660 ? 8 : 0 }}>
          {(h > 660 || primera) && <Placa claro t={t((primera || (toca && !cumplio && (sin === toca.preguntas.length || boton === t('temaIr', { n: toca.n })))) && !(toca && e.lee?.[toca.id]) ? 'empezaAqui' : cumplio ? 'hoyListo' : 'seguiAqui')} />}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: h > 660 ? 12 : 4, marginBottom: h > 660 ? 16 : 10 }}>
            <View style={{ width: lado + 10, height: lado + 10, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>{toca ? <Emblema h={toca} s={lado} /> : <Icono n={paso.k === 'repaso' ? 'refresh' : 'clipboard-check'} s={lado * 0.62} c={C.verde} g={2.2} />}</View>
            <View style={{ flex: 1 }}><Tx t={w < 380 ? 25 : 28} p="g" c="#fff" style={{ lineHeight: w < 380 ? 29 : 32, letterSpacing: -0.4 }}>{titulo}</Tx><Tx t={15.5} p="m" c="#CFE6DA" style={{ marginTop: 2 }}>{meta}</Tx></View>
          </View>
          <Boton grande tono="claro" id="arrancar" t={boton} icono="arrow-right" alTocar={seguir} />
          {!primera && e.dia && <View testID="meta-hoy" style={{ marginTop: h > 660 ? 14 : 9 }}><View style={{ height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,.25)', overflow: 'hidden' }}><View style={{ height: 7, borderRadius: 4, width: `${Math.min(100, (100 * van) / e.dia.meta)}%`, backgroundColor: C.ambar }} /></View><Pressable testID="ir-fallos" accessibilityRole={flojo ? 'button' : undefined} disabled={!(flojo && van >= e.dia.meta)} onPress={() => ir('ultimo')}><Tx t={15} p="m" c="#fff" style={{ marginTop: 6 }}>{flojo && van >= e.dia.meta ? t('hoyFlojo', { n: e.notas.at(-1)!.n }) + '\u00a0›' : !cumplio ? t(e.examen ? 'hoyMetaFecha' : 'hoyMeta', { n: van, de: e.dia.meta }) : paso.k === 'repaso' ? t('hoyLista') : manana ? t('mananaN', { n: manana }) : t('mananaNada')}</Tx></Pressable></View>}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 6, marginBottom: -20 }}><Tx testID="puntos" t={primera ? 24 : w < 350 ? 30 : 36} p="g" c="#fff" style={{ letterSpacing: -1 }}>{bien}</Tx><Tx t={w < 350 ? 14.5 : 16} p="m" c="#fff">{t(bien === 1 ? 'acertadaUna' : 'acertadas', { de })}</Tx></View>
        <Marcador p={p} lic={e.lic} idioma={i} w={w - 40} prende={prende} />
        {!primera && <Tx testID="vistas" t={15} p="m" c="#fff" style={{ marginTop: h > 660 ? 8 : 4, lineHeight: 19 }}>{pts < DICE ? t('metaBien', { n: Math.max(1, Math.ceil(de * 0.75) - bien) }) : t(w < 380 ? 'valenCorto' : 'valen', { n: va })}</Tx>}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 }}>
        <Losa chica={w < 350} id="ir-memorizar" icono="cards" t={t('memorizar')} sub={mazo ? `${mazo.ids.length - new Set(mazo.cola.slice(mazo.n)).size}/${mazo.ids.length}` : fichas >= 10 ? t('porRepasarN', { n: FICHAS }) : undefined} alTocar={memorizar} />
        <Losa chica={w < 350} id="ir-senales" icono="alert-triangle" t={t('senales')} sub={t('senalesN', { n: SENALES.length })} alTocar={() => ir('senales')} />
        <Losa chica={w < 350} id="ir-temas" icono="road" t={t('temas')} sub={`${listas}/${hojas.length}`} alTocar={() => ir('temas')} />
        <Losa chica={w < 350} id="ir-examen" icono="clipboard-check" t={t('examen')} sub={e.prueba?.lic === e.lic && e.prueba.r.length ? (e.prueba.r.length === e.prueba.ids.length ? t('sinEntregar') : t('exVas', { n: e.prueba.r.length, de: e.prueba.ids.length })) : nota ? `${nota.n}/100` : undefined} alTocar={() => ir('examen')} />
      </View>
    </ScrollView>
  );
}
/** La ruta: todos los temas en orden sobre una calle, hasta los 75 puntos. Se abre donde vas. */
export function Temas({ e, hoy, paso, abrir, ir, alSalir, vengo }: Base & { /** el tema del que se regresa: la lista se abre ahí */ vengo?: string; abrir: (h: HojaLista) => void; ir: (a: Ir) => void; alSalir: () => void }) {
  const i = e.idioma, t: T = (k, v) => tx(i, k, v), hojas = hojasDe(e.lic), corto = primeras(e.lic), toca = paso.k === 'hoja' ? paso.h : null, rollo = useRef<ComponentRef<typeof ScrollView>>(null), fue = useRef(false);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('temas')} alSalir={alSalir} />
      {Object.keys(e.mem).length > 0 && <View style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 20, paddingBottom: 8 }}>{([[C.verde, 'barraSabe'], [C.ambar, 'barraCasi']] as const).map(([c, k]) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 16, height: 6, borderRadius: 3, backgroundColor: c }} /><Tx t={14} c={C.gris}>{t(k)}</Tx></View>)}</View>}
      {hojas.some((h) => h.preguntas.some((x) => e.mem[x.id]) && !e.leidos?.includes(h.id)) && <Tx t={14} c={C.gris} style={{ paddingHorizontal: 20, paddingBottom: 8 }}>{t('temasSuma')}</Tx>}
      <ScrollView ref={rollo} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 26 }}>
        {hojas.map((h) => { const n = h.preguntas.length, bien = h.preguntas.filter((x) => nivel(e.mem, x.id, hoy) === 'sabida').length, casi = h.preguntas.filter((x) => e.mem[x.id]).length - bien, ya = bien + casi === n && !debe(e, h.id, hoy), aqui = toca?.id === h.id; return (<Fragment key={h.id}>
          <Pressable testID={`hoja-${h.id}`} accessibilityRole="button" onPress={() => abrir(h)} onLayout={(vengo ?? toca?.id) === h.id ? (ev) => { if (!fue.current) { fue.current = true; rollo.current?.scrollTo({ y: Math.max(0, ev.nativeEvent.layout.y - 130), animated: false }); } } : undefined} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.55 : 1 })}>
            <Tramo k={h.n === 1 ? 'primero' : undefined}><View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: ya ? C.verde : aqui ? C.ambar : '#fff', borderWidth: ya ? 2 : 0, borderColor: '#fff' }}>{ya ? <Icono n="check" s={17} c="#fff" g={3.4} /> : <Tx t={15.5} p="g" maxFontSizeMultiplier={1} style={{ lineHeight: 20, paddingTop: 3 }}>{h.n}</Tx>}</View></Tramo>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.linea }}>
              <View style={{ flex: 1 }}>{aqui && <View style={{ marginBottom: 4 }}><Placa claro t={t(Object.keys(e.mem).length ? 'seguiAqui' : 'empezaAqui')} /></View>}<Tx t={16.5} p="m" style={{ lineHeight: 21 }}>{h.t[deTres(i)]}</Tx>{bien + casi > 0 && <View accessibilityLabel={`${bien}/${n}`} style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: '#DDE4DF', marginTop: 5, marginBottom: 2 }}><View style={{ flex: bien, backgroundColor: C.verde }} /><View style={{ flex: casi, backgroundColor: C.ambar }} /><View style={{ flex: n - bien - casi }} /></View>}</View>
              <Emblema h={h} s={40} />
            </View>
          </Pressable>
          {h.n === corto.length && !corto.every((x) => hecha(e.mem, x)) && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Tramo /><View style={{ flex: 1, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.linea }}><Placa t={t('en30', { p: da(...corto) })} /></View></View>}
        </Fragment>); })}
        <Pressable testID="ruta-meta" accessibilityRole="button" onPress={() => ir('examen')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Tramo k="ultimo"><Icono n="clipboard-check" s={25} c="#fff" /></Tramo><View style={{ flex: 1, minHeight: 70, justifyContent: 'center', gap: 4 }}><Placa t={t('metaRuta')} /><Tx t={15} p="m">{t('examenHacer')}</Tx></View></Pressable>
      </ScrollView>
    </View>
  );
}
/** Lo que no hace falta para estudiar hoy. */
export function Mas({ e, hoy, ir, alSalir }: Omit<Base, 'paso'> & { ir: (a: Ir) => void; alSalir: () => void }) {
  const i = e.idioma, t: T = (k, v) => tx(i, k, v), d = diasPara(e.examen, hoy);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('tramites')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
        <Fila id="mas-fecha" icono="calendar" t={t('fechaCorta')} sub={d === null || d < 0 ? t('fechaSub') : d === 0 ? t('examenHoy') : d === 1 ? t('examenManana') : t('examenEn', { n: d })} alTocar={() => ir('fecha')} />
        <Fila id="ir-pasos" icono="certificate" t={t('pasosT')} sub={t('pasosSub')} alTocar={() => ir('pasos')} />
        <Fila id="ir-guantera" icono="receipt" t={t('guantera')} sub={t('guanteraSub')} alTocar={() => ir('guantera')} />
        <Fila id="ir-fuentes" icono="file-text" t={t('comoSale')} alTocar={() => ir('fuentes')} ultima />
      </ScrollView>
    </View>
  );
}
