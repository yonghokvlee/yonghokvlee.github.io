import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type ViewInstance } from 'react-native';
import { useAtras } from './atras';
import { Boton, Compartir, Icono, Opciones, T, Tapa, todo } from './base';
import { galDe, galonDe, limpio, MARCAS, montoDe, nombreGas, type Cargas, type Prefs } from './datos';
import { contra, fecha, frescura, hoyEs, nombreDe, otroMes, nombreMes, pagado, plata, porGal, porFecha, porMes, q, resumen, usualAl, usualDe, veredicto, type Carga, type Comb, type Datos, type Servicio } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Lo gastado en el mes y cada carga. Tocar una la abre para corregir lo pagado o borrarla. */
export function MisCargas({ d, p, t, cargas, asomar, foco, alRodar }: { foco: number; alRodar: { current: (() => void) | null }; d: Datos; p: Prefs; t: Textos; cargas: Cargas; asomar: (x: ViewInstance) => void }) {
  const [abierta, setAbierta] = useState(0), [alMonto, setAlMonto] = useState(false), [nueva, setNueva] = useState(0), [v, setV] = useState({ est: '', precio: '', monto: '' }), [antes, setAntes] = useState<Carga | null>(null), [era, setEra] = useState({ f: '', mes: false, barras: false }), { borradas } = cargas, [mes, setMes] = useState(''), ref = mes ? `${mes}-28` : hoyEs(Date.now()), lista = abierta ? [...cargas.lista].sort((a, b) => porFecha(a.id === abierta ? { ...a, f: era.f } : a, b.id === abierta ? { ...b, f: era.f } : b)) : cargas.lista, m = resumen(lista, ref), meses = porMes(lista, hoyEs(Date.now())), tope = Math.max(1, ...meses.map((x) => x.total)), alto = m.dif > Math.max(0.25, m.gal * 0.2 + 0.01 * m.n), bajo = m.dif <= -Math.max(0.25, m.gal * 0.05), panel = useRef<ViewInstance>(null);
  useEffect(() => { if (!abierta) return; const x = setTimeout(() => { if (panel.current) asomar(panel.current); }, 50); return () => clearTimeout(x); }, [abierta]);
  useAtras(!!abierta, () => cerrar());
  // Quien abre una nota para apuntar y se arrepiente no deja una nota vacía
  useEffect(() => { const id = nueva; return id ? () => cargas.descartar(id) : undefined; }, [nueva]);
  // Con una nota abierta, ni el orden ni el resumen de arriba cambian de lugar: moverían los campos bajo el dedo
  const tocaBarras = meses.some((x, i) => i < 5 && x.total), hayMes = abierta ? era.mes : meses.some((x) => x.total), hayBarras = abierta ? era.barras : tocaBarras;
  // Si al cambiar la fecha ya hay meses que comparar, la gráfica aparece en cuanto la persona se mueve por la pantalla
  useEffect(() => { alRodar.current = abierta && tocaBarras && !era.barras ? () => setEra((e) => ({ ...e, mes: true, barras: true })) : null; return () => { alRodar.current = null; }; });
  // Un precio que la persona no escribió sigue al lugar, al día, al combustible y al servicio: el que anotó hace poco en esa gasolinera o, si no hay, lo usual. Lo que pagó se queda igual
  const mover = (x: Carga, y: Partial<Carga>) => {
    const n = { ...x, ...y }, z = lista.find((o) => o.id !== n.id && !!n.est && o.est === n.est && !o.supuesto && !o.traido && o.comb === n.comb && (o.serv ?? 'a') === (n.serv ?? 'a') && Math.abs(Date.parse(o.f) - Date.parse(n.f)) <= 7 * 864e5), precio = z?.precio ?? n.justo;
    if (!(x.supuesto || x.traido) || !precio) { cargas.completar(x.id, y); return; }
    const c = { ...y, precio, gal: x.gal ? galDe(pagado(x), precio) : 0, supuesto: !z, traido: !!z };
    cargas.completar(x.id, c); setV((o) => ({ ...o, precio: precio.toFixed(2) })); setAntes({ ...x, ...c });
  };
  // El aviso de borrado queda donde estaba la nota, para que se vea sin subir
  const lugar = (b: Carga) => lista.findIndex((x) => porFecha(b, x) < 0), dia = (f: string, n: number) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), hoy = hoyEs(Date.now()), ponerDia = (x: Carga, f: string) => mover(x, { f, justo: usualAl(d, x, f) });
  // Lo borrado hace poco se ve entero, para poder recuperar también lo que se borró antes
  const deshacer = (en: number) => borradas.slice(-3).reverse().map((b, i) => (lugar(b) === en ? <View key={b.id} style={s.fila}><T style={{ flex: 1, minWidth: 0 }}>{t.borraste(`${nombreGas(b, t)}, ${fecha(b.f, p.idioma, b.f.slice(0, 4) !== hoy.slice(0, 4))}, ${b.gal ? plata(pagado(b)) : `${t.visto.toLowerCase()} ${q(b.precio)}`}`)}</T><Pressable testID={i ? `deshacer-${i}` : 'deshacer'} accessibilityRole="button" onPress={() => cargas.devolver(b)} style={s.enlace}><T style={s.enlaceT}>{t.deshacer}</T></Pressable></View> : null));
  const abrir = (x: Carga) => { setNueva(0); setAbierta(abierta === x.id ? 0 : x.id); setAntes(x); setEra({ f: x.f, mes: hayMes, barras: hayBarras }); setV({ est: x.est ?? '', precio: x.precio.toFixed(2), monto: x.gal ? pagado(x).toFixed(2) : '' }); };
  const cerrar = () => { setAbierta(0); setNueva(0); };
  // Volver a echar en el mismo lugar copia la nota con fecha de hoy y la abre, para cambiar solo lo que fue distinto
  const repetir = ({ id: _, f: __, justo: ___, nota: ____, ...x }: Carga) => {
    const dep = x.dep ?? p.dep, justo = frescura(d, Date.now()).estado === 'viejo' ? 0 : veredicto(d, { dep, mun: x.mun }, x.comb, x.serv ?? 'a', x.precio).techo, precio = (x.supuesto && justo) || x.precio, y = { ...x, precio, gal: x.gal ? galDe(pagado(x as Carga), precio) : 0, traido: !x.supuesto }, id = cargas.anotar({ ...y, justo });
    setAlMonto(false); abrir({ ...y, id, justo, f: hoy }); setNueva(id);
  };
  // Apuntar un gasto empieza por lo que pagó. El precio del galón queda en lo usual mientras no lo cambie
  const apuntar = () => {
    const v0 = veredicto(d, p, p.comb, p.servicio, 30), precio = v0.techo, justo = frescura(d, Date.now()).estado === 'viejo' ? 0 : precio, x = { comb: p.comb, serv: p.servicio, dep: p.dep, mun: p.mun, est: '', precio, justo, gal: 0, supuesto: true }, id = cargas.anotar(x);
    setMes(''); setAlMonto(true); abrir({ ...x, id, f: hoy }); setNueva(id);
  };
  // Desde Hoy se llega con la nota ya abierta
  useEffect(() => { const x = lista.find((y) => y.id === foco); if (x) abrir(x); }, []);
  // El mismo tope que en «¿Está caro?»: más de 35 % lejos de lo usual es un dedazo
  const loco = (x: Carga, y: string) => x.justo > 0 && Math.abs(galonDe(y) / x.justo - 1) > 0.35, vale = (x: Carga, y: string) => (loco(x, y) ? 0 : galonDe(y));
  // Un monto o un precio imposible no se cierra callado: el aviso queda a la vista
  const terminar = () => { const x = lista.find((y) => y.id === abierta); if (!x || (vale(x, v.precio) && (nada(v.monto) || montoDe(v.monto)))) cerrar(); };
  const delMes = lista.filter((x) => x.gal && x.f.slice(0, 7) === ref.slice(0, 7));
  const falta = (id: string, texto: string) => <T testID={`falta-${id}`} accessibilityLiveRegion="polite" style={[s.gris, { color: C.alto }]}>{texto}</T>;
  // Un cero es lo mismo que dejarlo vacío: solo precio visto
  const nada = (y: string) => /^0*$/.test(y);
  // Se guarda con cada letra; si lo que queda escrito no sirve, la nota vuelve a como estaba al abrirla. Al cambiar el precio, lo pagado se queda y los galones se ajustan. Sin monto, queda como precio visto
  const corregir = (x: Carga, k: 'est' | 'precio' | 'monto', y: string) => {
    const n = { ...v, [k]: k === 'est' ? y : limpio(y) }, de = antes ?? x, precio = vale(x, n.precio) || de.precio, monto = !nada(n.monto) ? montoDe(n.monto) || (de.gal ? pagado(de) : 0) : 0;
    setV(n); cargas.completar(x.id, k === 'est' ? { est: y.trim() || de.est } : { precio, gal: monto ? galDe(monto, precio) : 0, ...((x.supuesto || x.traido) && k === 'precio' && precio !== de.precio ? { supuesto: false, traido: false } : {}) });
  };
  const elegirGas = (x: Carga, est: string) => { setV({ ...v, est }); mover(x, { est }); };
  const quitar = (x: Carga) => <Pressable testID="quitar" accessibilityRole="button" onPress={() => { cargas.borrar(x); setAbierta(0); }} style={s.enlace}><T style={s.enlaceT}>{t.quitar}</T></Pressable>;
  const cambia = (x: Carga, y: { comb?: Comb; serv?: Servicio }) => mover(x, { ...y, justo: usualDe(d, { dep: x.dep ?? p.dep, mun: x.mun }, { ...x, ...y }) });
  if (!lista.length) return <View testID="cargas" style={[s.cuerpo, { flexGrow: 1, paddingTop: 24, gap: 12 }]}>
    <T accessibilityRole="header" style={s.titulo}>{t.sinCargas}</T><T>{t.sinCargasSub}</T><View style={{ flexDirection: 'row' }}><Boton testID="ir-a-revisar" fuerte texto={t.apuntar} onPress={apuntar} /></View>{deshacer(-1)}
  </View>;
  return <View testID="cargas" style={{ flexGrow: 1 }}>
    {hayMes && <View style={s.pantalla}>
      <T style={{ color: C.tenue }}>{mes ? nombreMes(Number(mes.slice(5)), p.idioma) : t.esteMes}</T>
      <T testID="mes-total" maxFontSizeMultiplier={1.1} style={s.total}>{plata(m.total)}</T>
      <T style={{ color: C.blanco }}>{t.gastado(m.n, String(m.gal))}</T>
      {m.comparadas > 0 && <><T testID="mes-dif" style={[s.dif, { color: alto ? C.altoClaro : bajo ? C.bajoClaro : C.blanco }]}>{alto ? t.deMas(plata(m.dif)) : bajo ? t.ahorrado(plata(-m.dif)) : Math.abs(m.dif) < 0.01 ? t.justoMes : `${t.casiMes}: ${m.dif > 0 ? t.miaMas(q(m.dif)) : t.miaMenos(q(m.dif))}`}</T><T style={{ color: C.tenue, fontSize: 16, lineHeight: 21 }}>{t.contraRef}</T></>}
    </View>}
    {hayMes && hayBarras && <View testID="meses" style={[s.cuerpo, { paddingTop: 16 }]}><T accessibilityRole="header" style={{ fontFamily: F.fuerte }}>{t.seisMeses}</T><T style={s.gris}>{t.tocaMes}</T><View style={s.barras}>{meses.map((x, i) => { const elegido = mes ? x.f === mes : i === 5; return <Pressable key={i} testID={`mes-${i}`} accessibilityRole="button" accessibilityState={{ selected: x.f === mes }} accessibilityLabel={`${nombreMes(x.mes, p.idioma)}, ${plata(x.total)}`} disabled={!x.total} onPress={() => { cerrar(); setMes(mes === x.f ? '' : x.f); }} style={s.columna}>
      <T maxFontSizeMultiplier={1} style={s.gris}>{x.total ? (Number.isInteger(x.total) ? x.total.toLocaleString('en-US') : plata(x.total).slice(1)) : ''}</T><View style={{ width: '70%', height: Math.max(2, (x.total / tope) * 84), backgroundColor: elegido ? C.ambar : C.tinta }} /><T maxFontSizeMultiplier={1} style={[s.gris, elegido && { color: C.tinta, fontFamily: F.fuerte }]}>{nombreMes(x.mes, p.idioma)}</T>
    </Pressable>; })}</View></View>}
    <View style={s.cuerpo}><T accessibilityRole="header" style={[s.titulo, { paddingTop: 16 }]}>{t.tusPrecios}</T><T style={s.gris}>{t.tocaCarga}</T>{!!mes && <Pressable testID="todos-meses" accessibilityRole="button" onPress={() => setMes('')} style={s.enlace}><T style={s.enlaceT}>{t.todosMeses}</T></Pressable>}{lista.map((x, i) => mes && x.f.slice(0, 7) !== mes && abierta !== x.id ? null : <View key={x.id} style={s.carga}>{deshacer(i)}
      {/* El renglón de una nota nueva aparece al terminarla: si saliera al escribir el monto, bajaría los campos bajo el dedo */}
      {nueva !== x.id && <Pressable testID={`carga-${i}`} accessibilityRole="button" accessibilityState={{ expanded: abierta === x.id }} aria-expanded={abierta === x.id} onPress={() => { setAlMonto(false); abrir(x); }} style={s.fila}>
        <View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{nombreGas(x, t)}</T><T style={s.gris}>{x.gal || x.supuesto ? '' : `${t.visto}. `}{x.est !== undefined && (x.mun !== p.mun || (x.dep ?? p.dep) !== p.dep) ? `${x.dep ? nombreDe(d, { dep: x.dep, mun: x.mun }, t.ciudad) : x.mun}, ` : ''}{fecha(x.f, p.idioma, x.f.slice(0, 4) !== hoy.slice(0, 4))}, {t.comb[x.comb]} {q(x.precio)}{x.supuesto ? ` (${t.supuesto})` : ''}{x.serv && x.serv !== p.servicio ? `, ${(x.serv === 'c' ? t.completo : t.auto).toLowerCase()}` : ''}{x.gal ? `, ${Math.round(x.gal * 100) / 100}${p.idioma === 'ko' ? '' : ' '}${t.gal}` : ''}</T>{!!x.nota && <T testID={`nota-${i}`} style={{ fontSize: 17, lineHeight: 22 }}>{x.nota}</T>}{x.gal > p.tanque * 1.25 && abierta !== x.id && <T testID={`mucho-${i}`} style={[s.gris, { color: C.alto }]}>{t.noCabe(String(Math.round(x.gal * 100) / 100), t.tanqueDe(p.tanque))}</T>}{!x.gal && abierta !== x.id && <T testID={`poner-${i}`} onPress={() => { setAlMonto(true); abrir(x); }} style={[s.gris, { color: C.tinta, textDecorationLine: 'underline', paddingVertical: 4 }]}>{t.ponerMonto}</T>}</View>{x.gal ? <View style={{ alignItems: 'flex-end' }}><T style={s.pagado}>{plata(pagado(x))}</T>{x.justo > 0 && !x.supuesto && <T testID={`contra-${i}`} style={[s.gris, { color: contra(x.precio - x.justo) > 0 ? C.alto : contra(x.precio - x.justo) ? C.bajo : C.gris }]}>{contra(x.precio - x.justo) > 0 ? t.miaMas(q(porGal(x.precio - x.justo, x.gal))) : contra(x.precio - x.justo) ? t.miaMenos(q(porGal(x.precio - x.justo, x.gal))) : Math.abs(porGal(x.precio - x.justo, x.gal)) < 0.01 ? t.miaIgual : (x.precio > x.justo ? t.miaMas : t.miaMenos)(q(porGal(x.precio - x.justo, x.gal)))}</T>}</View> : <View style={{ alignItems: 'flex-end' }}>{x.justo > 0 && <T style={{ fontFamily: F.fuerte, color: contra(x.precio - x.justo) > 0 ? C.alto : contra(x.precio - x.justo) ? C.bajo : C.tinta }}>{contra(x.precio - x.justo) > 0 ? t.miaMas(q(porGal(x.precio - x.justo, p.tanque))) : contra(x.precio - x.justo) ? t.miaMenos(q(porGal(x.precio - x.justo, p.tanque))) : t.miaIgual}</T>}{x.justo > 0 && !!contra(x.precio - x.justo) && <T style={s.gris}>{t.porTanque}</T>}</View>}<Icono de="abajo" tam={18} color={C.gris} />
      </Pressable>}
      {abierta === x.id && <View ref={panel} style={s.abierta}>
        {/* Desde Hoy se llega aquí tocando la gasolinera: quien volvió a echar no debe escribir encima de la carga anterior */}
        {(x.gal > 0 || nueva === x.id) && <View testID="es-vieja" style={[s.fila, { justifyContent: 'space-between' }]}><T style={{ flex: 1, minWidth: 0, fontFamily: F.fuerte }}>{nueva === x.id ? t.notaNueva : t.corrigiendo(fecha(x.f, p.idioma))}</T><View style={{ flexDirection: 'row', gap: 22 }}>{nueva === x.id && quitar(x)}<Pressable testID="listo-arriba" accessibilityRole="button" onPress={terminar} style={s.enlace}><T style={s.enlaceT}>{t.cerrar}</T></Pressable></View></View>}
        {/* Borrar va arriba: al final del formulario no lo encontraban */}
        {nueva !== x.id && <View style={s.dos}>{x.gal > 0 ? <Pressable testID="otra-carga" accessibilityRole="button" onPress={() => repetir(x)} style={s.enlace}><T style={s.enlaceT}>{t.otraCarga}</T></Pressable> : <View />}{quitar(x)}</View>}
        {([['monto', t.pague], ['est', t.gasolinera], ['precio', t.conPrecio]] as const).map(([k, rotulo]) => <View key={k}><View style={[s.fila, k === 'est' && { flexDirection: 'column', alignItems: 'stretch', gap: 4 }]}>
          <T style={{ width: 104 }}>{rotulo}</T>
          <View style={[s.caja, k === 'est' && { flex: undefined }]}>{k !== 'est' && <T style={{ fontFamily: F.fuerte }}>Q</T>}<TextInput testID={`corregir-${k}`} onClick={k === 'est' ? undefined : (e) => todo(e.currentTarget, v[k].length)} autoFocus={k === 'monto' && alMonto} value={v[k]} onChangeText={(y) => corregir(x, k, y)} onBlur={() => { setAntes(x); setV((y) => ({ ...y, ...(vale(x, y.precio) ? { precio: x.precio.toFixed(2) } : {}), ...(montoDe(y.monto) && x.gal ? { monto: pagado(x).toFixed(2) } : {}) })); }} maxLength={k === 'est' ? 300 : 12} keyboardType={k === 'est' ? 'default' : 'decimal-pad'} selectTextOnFocus={k !== 'est'} placeholder={k === 'est' && x.est === '' ? t.otraGas : undefined} placeholderTextColor={C.gris} accessibilityLabel={rotulo} maxFontSizeMultiplier={1.2} style={s.entrada} /></View></View>
          {k === 'est' && (nueva === x.id || antes?.est === '') && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 7 }}>{[...MARCAS, ...lista.flatMap((y) => (y.est && y.id !== x.id && !MARCAS.includes(y.est) && (y.dep ?? p.dep) === x.dep ? [y.est] : [])).filter((y, j, l) => l.indexOf(y) === j).slice(0, 3)].map((y) => <Pressable key={y} testID={`marca-${y}`} accessibilityRole="button" accessibilityState={{ selected: v.est === y }} onPress={() => elegirGas(x, y)} style={[s.marca, v.est === y && { backgroundColor: C.tinta }]}><T numberOfLines={2} style={v.est === y && { color: C.blanco }}>{y}</T></Pressable>)}</View>}
          {k === 'precio' && x.supuesto && <T testID="es-usual" style={s.gris}>{t.esUsual}</T>}
          {k === 'precio' && x.traido && <T testID="es-traido" style={s.gris}>{t.esTraido}</T>}
          {k === 'est' && !v.est.trim() && x.est ? falta('est', t.cualNombre) : k === 'precio' && !vale(x, v.precio) ? falta('precio', galonDe(v.precio) ? t.raro : t.precioMal) : k === 'monto' && !nada(v.monto) && !montoDe(v.monto) ? falta('monto', t.montoMal) : k === 'monto' && nada(v.monto) && nueva !== x.id ? <T testID="sin-monto" style={s.gris}>{t.sinMonto}</T> : k === 'est' && x.gal > 0 && x.gal < 0.3 ? falta('poco', t.muyPoco(String(Math.round(x.gal * 100) / 100))) : k === 'est' && x.gal > p.tanque * 1.25 ? falta('cabe', t.noCabe(String(Math.round(x.gal * 100) / 100), t.tanqueDe(p.tanque))) : null}</View>)}
        <View style={s.fila}><T style={{ width: 104 }}>{t.dia}</T>
          <Pressable testID="dia-menos" accessibilityRole="button" accessibilityLabel={`${t.dia} -1`} onPress={() => ponerDia(x, dia(x.f, -1))} style={s.paso}><Icono de="menos" /></Pressable>
          <T testID="dia" style={{ flex: 1, textAlign: 'center', fontFamily: F.fuerte }}>{t.dias[new Date(`${x.f}T12:00:00Z`).getUTCDay()]} {fecha(x.f, p.idioma, x.f.slice(0, 4) !== hoy.slice(0, 4))}</T>
          <Pressable testID="dia-mas" accessibilityRole="button" accessibilityLabel={`${t.dia} +1`} disabled={x.f >= hoy} onPress={() => ponerDia(x, dia(x.f, 1))} style={[s.paso, x.f >= hoy && { opacity: 0.35 }]}><Icono de="mas" /></Pressable></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 16 }}><Pressable testID="semana-menos" accessibilityRole="button" onPress={() => ponerDia(x, dia(x.f, -7))} style={s.enlace}><T style={s.enlaceT}>{t.semanaAntes}</T></Pressable><Pressable testID="mes-menos" accessibilityRole="button" onPress={() => ponerDia(x, otroMes(x.f, -1))} style={s.enlace}><T style={s.enlaceT}>{t.mesAntes}</T></Pressable>{otroMes(x.f, 1) <= hoy && <Pressable testID="mes-mas" accessibilityRole="button" onPress={() => ponerDia(x, otroMes(x.f, 1))} style={s.enlace}><T style={s.enlaceT}>{t.mesDespues}</T></Pressable>}</View>
        <Opciones<Comb> activa={x.comb} elegir={(comb) => cambia(x, { comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `nota-comb-${c}`, texto: t.comb[c] }))} />
        <Opciones<Servicio> activa={x.serv ?? 'a'} elegir={(serv) => cambia(x, { serv })} lista={[{ k: 'a', id: 'nota-serv-a', texto: t.auto }, { k: 'c', id: 'nota-serv-c', texto: t.completo }]} />
        <View style={s.caja}><TextInput testID="corregir-nota" value={x.nota ?? ''} onChangeText={(nota) => cargas.completar(x.id, { nota })} maxLength={200} placeholder={t.notaLibre} placeholderTextColor={C.gris} accessibilityLabel={t.notaLibre} maxFontSizeMultiplier={1.2} style={s.entrada} /></View>
        <T testID="solo" style={s.gris}>{t.seGuarda}</T>
        <View style={s.dos}><Boton testID="cerrar-nota" fuerte texto={t.cerrar} onPress={terminar} /></View>
      </View>}
    </View>)}{deshacer(-1)}<View style={[s.fila, { marginVertical: 18 }]}><Boton testID="otra-nota" fuerte texto={t.apuntar} onPress={apuntar} /></View>{delMes.length > 0 && <Compartir testID="mandar-mes" texto={mes ? t.mandarDe(nombreMes(Number(mes.slice(5)), p.idioma)) : t.mandarMes} copiado={t.copiado} mensaje={() => [`${nombreMes(Number(ref.slice(5, 7)), p.idioma)} ${ref.slice(0, 4)}: ${plata(m.total)}, ${t.gastado(m.n, String(m.gal))}`, ...delMes.map((x) => `${fecha(x.f, p.idioma)}, ${nombreGas(x, t)}, ${t.comb[x.comb]} ${q(x.precio)}, ${plata(pagado(x))}${x.nota ? `, ${x.nota}` : ''}`)].join('\n')} />}</View><Tapa de={`nota${abierta}`} />
  </View>;
}
const s = StyleSheet.create({
  marca: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, maxWidth: 230 },
  abierta: { backgroundColor: '#E6EAE4', marginHorizontal: -M, paddingHorizontal: M, paddingVertical: 4, marginTop: 6 },
  pantalla: { backgroundColor: C.noche, paddingHorizontal: M, paddingVertical: 16 },
  total: { fontFamily: F.fuerte, fontSize: 48, lineHeight: 54, color: C.ambar },
  dif: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, marginTop: 10 },
  cuerpo: { paddingHorizontal: M },
  barras: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 8, marginBottom: 6 },
  columna: { flex: 1, alignItems: 'center', gap: 3 },
  titulo: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 32 },
  carga: { borderBottomWidth: 1, borderColor: C.linea },
  dos: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fila: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  paso: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, backgroundColor: C.blanco },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris },
  pagado: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
  caja: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 10, backgroundColor: C.blanco },
  entrada: { flex: 1, minWidth: 0, minHeight: 46, outlineStyle: 'solid', outlineWidth: 0, fontFamily: F.fuerte, fontSize: 20, color: C.tinta, padding: 0 },
  enlace: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'flex-end', alignSelf: 'flex-end' },
  enlaceT: { fontFamily: F.fuerte, textDecorationLine: 'underline' },
});
