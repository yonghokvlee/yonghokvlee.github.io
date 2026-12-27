export type Idioma = 'es' | 'en' | 'ko';
export type Texto = Record<Idioma, string>;
export const CATEGORIAS = ['taller', 'navidad', 'museo', 'luces', 'aire', 'bazar', 'parque'] as const;
export type Categoria = (typeof CATEGORIAS)[number];
/** Dibujos para los planes sin foto. */
export const ICONOS = ['juegos', 'arte', 'museo', 'navidad', 'luces', 'bazar', 'aire', 'libro', 'globo', 'musica', 'circo', 'deporte', 'bloques', 'nieve', 'telefono', 'regalo', 'postre', 'animales', 'piscina', 'carro', 'tren'] as const;
export type Icono = (typeof ICONOS)[number];
export type Periodo = { desde: string; hasta: string; de?: string; a?: string; /** 0 = domingo; sin lista = todos los días. */ dias?: number[]; /** Fechas en que cierra o no se sabe. */ salvo?: string[]; /** Cierra al mediodía: desde y hasta. */ pausa?: [string, string]; /** La fuente no asegura que abra en estas fechas. */ duda?: boolean };
export type Evento = {
  id: string; categoria: Categoria; titulo: Texto; lugar: string; zona: string; cuando: Periodo[];
  /** Quetzales por niño. 0 = gratis; null = la fuente no lo publica. */
  precio: number | null;
  /** Lo que paga el adulto que acompaña. Sin este dato no se suma nada. */ adulto?: number;
  /** Desde qué edad publican el precio de niño, si no dicen cuánto pagan los más chicos. */ ninoDesde?: number; /** Hasta qué edad, sin incluirla, no paga el niño. */ libreHasta?: number; /** El lugar lo mide por altura (menos de 1 m); la edad es nuestro cálculo. */ porAltura?: boolean;
  /** Se entra con una factura de compra de al menos estos quetzales; true si sirve cualquier factura. */ compra?: number | true; /** El mall anuncia el mes, pero no qué días: se muestra el rango y no el día que se está viendo. */ sinDia?: boolean; /** El precio es por estos minutos. */ minutos?: number;
  /** Edades que publica la fuente; null = no lo publica. */
  edad: [number, number] | null;
  /** Qué van a hacer ahí, en una línea corta. */
  gancho?: Texto;
  /** Nombre de una foto de fotos.ts. Tiene que mostrar el lugar o justo lo que se hace ahí; si no hay una así, se deja sin foto. */ foto?: string; /** Dibujo cuando no hay foto y el de la categoría no va. */ icono?: Icono;
  /** Foto que el lugar u organizador nos dio con permiso escrito. Es una copia en nuestro sitio, nunca un enlace a la suya. */ imagen?: Imagen;
  nota?: Texto; /** Último día en que la nota todavía sirve. */ notaHasta?: string; /** La nota solo explica los días con duda. */ notaDuda?: boolean; reserva?: string;
  /** Hay que apartar el lugar antes de ir. */ previa?: boolean;
  /** Lo que se cobra además de la entrada, en dos o tres palabras. */ aparte?: Texto;
  /** Entrar no cuesta, pero todo lo que se hace ahí se paga: no sale con «Gratis». */ adentro?: boolean;
  /** Cuando el lugar solo da el precio en dólares, por persona. */ dolares?: number;
  /** Qué es lo que hay que confirmar, si la fuente se contradice. */ duda?: Texto;
  /** Está dentro de un centro comercial, pero la fuente no dice si es techado: con lluvia también se propone y se avisa. */ enMall?: boolean;
  /** El precio es el más bajo: hay otros más altos. */ minimo?: boolean;
  /** Lo que paga cada extranjero cuando es distinto. */ extranjero?: number;
  /** Desde esta edad el niño paga como adulto. */ ninoHasta?: number;
  /** Teléfono que publica el propio lugar, para confirmar antes de salir. */ telefono?: string;
  /** La fuente dice que es para niños. */ peques: boolean;
  /** Bajo techo; null = no se sabe. */ techo: boolean | null;
  /** Empieza a una hora fija: hay que llegar puntual. */ puntual?: boolean;
  /** Perfil oficial, enlazado desde el sitio del lugar. */ instagram?: string;
  /** Edad mínima que pedían en años anteriores: sirve para no recomendar, no para afirmar. */ desdeAntes?: number;
  /** Edades que creemos que más lo disfrutan: opinión nuestra, solo ordena y nunca se muestra como dato. */ ideal?: [number, number];
  /** Lugar que abre todo el año: sus fechas no son un final que haya que anunciar. */ fijo?: boolean;
  /** La fuente se contradice o no dice hasta cuándo: se avisa en la tarjeta y nunca va de primero si hay otra cosa. */ dudoso?: boolean;
  /** Fecha de la fuente cuando es de un año anterior. */ publicado?: string;
  /** Aviso de las autoridades para esa zona. Mientras dura se dice en la tarjeta y solo se propone a quien ya vive ahí. */ alerta?: { hasta: string; texto: Texto; /** Las zonas donde viven quienes ya están ahí. */ para: string[]; fuente: { nombre: string; url: string } };
  fuente: { nombre: string; url: string; tipo: 'oficial' | 'prensa' | 'organizador' };
  verificado: string;
};
export type Imagen = { url: string; /** Nombre que se muestra junto a la foto. */ credito: string; /** Fecha en que dieron el permiso; la constancia se guarda fuera del repositorio. */ permiso: string };
/** Publicidad de un negocio local. Va aparte de los eventos para que pagar nunca cambie qué se recomienda. */
export type Patrocinio = { id: string; negocio: string; titulo: Texto; texto: Texto; url: string; desde: string; hasta: string };
export type Agenda = { version: 1; actualizado: string; eventos: Evento[]; anuncios?: Patrocinio[] };

const DIA = 86_400_000;
/** Guatemala usa UTC-6 todo el año, sin horario de verano. */
export const hoyGuate = (ahora = Date.now()) => new Date(ahora - 6 * 3_600_000).toISOString().slice(0, 10);
export const sumar = (f: string, n: number) => new Date(Date.parse(f) + n * DIA).toISOString().slice(0, 10);
export const diaSemana = (f: string) => new Date(f).getUTCDay();
export const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);

export const abre = (p: Periodo, f: string) => p.desde <= f && f <= p.hasta && (!p.dias || p.dias.includes(diaSemana(f))) && !p.salvo?.includes(f);
export const periodoEn = (e: Evento, f: string) => e.cuando.find((p) => abre(p, f));
export function proxima(e: Evento, hoy: string): string | null {
  const fin = e.cuando.reduce((m, p) => (p.hasta > m ? p.hasta : m), '');
  for (let f = hoy; f <= fin; f = sumar(f, 1)) if (periodoEn(e, f)) return f;
  return null;
}

const enMin = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3);
/** Si hoy ya no se puede ir: cerró o la cita ya empezó. */
export const paso = (e: Evento, p: Periodo, ahora: number) => (e.puntual && p.de ? ahora >= enMin(p.de) : !!p.a && ahora >= enMin(p.a));
/** Próximo día en que todavía se alcanza a ir, contando la hora. */
export function proximaVez(e: Evento, hoy: string, ahora: number): string | null {
  const f = proxima(e, hoy);
  return f === hoy && paso(e, periodoEn(e, f)!, ahora) ? proxima(e, sumar(hoy, 1)) : f;
}

/** Un evento con fecha se revisa cada semana; un lugar que abre todo el año, cada mes. */
export const sinRevisar = (e: Evento, hoy: string) => diasEntre(e.verificado, hoy) > (e.fijo ? 35 : 7);
/** De cuándo es la nota, si ya tiene más de dos meses. */
export const notaVieja = (e: Evento, hoy: string) => (e.publicado && diasEntre(e.publicado, hoy) > 60 ? e.publicado : null);
export const alerta = (e: Evento, hoy: string) => (e.alerta && hoy <= e.alerta.hasta ? e.alerta.texto : null);
/** Donde vive la familia hay un aviso oficial: cuenta para el camino, aunque vayan a otro departamento. */
export const avisoEnCasa = (eventos: Evento[], zona: string | null, hoy: string) => !!zona && eventos.some((e) => !!alerta(e, hoy) && e.alerta!.para.includes(zona));
export const prudente = (e: Evento, zona: string | null, hoy: string) => !alerta(e, hoy) || (!!zona && e.alerta!.para.includes(zona));
/** Si la fuente es de este año, no se contradice y la revisamos hace poco. Sin eso no se dice «abierto»: se dice qué suele abrir y se pide confirmar. */
export const seguro = (e: Evento, hoy: string, p?: Periodo) => !sinRevisar(e, hoy) && !e.publicado && !e.dudoso && !p?.duda && !alerta(e, hoy);
/** Desde qué edad va bien: la que pide el lugar o, si no dice, la que nos parece. */
export const desdeEdad = (e: Evento) => Math.max(e.edad?.[0] ?? 0, e.ideal?.[0] ?? 0);
/** La fuente misma deja dudas: esto se dice con palabras en cada tarjeta. */
export const flojo = (e: Evento, p: Periodo) => !!(e.dudoso || p.duda || (!e.fijo && !p.de));
/** Hay que confirmar antes de salir: la fuente deja dudas, es de hace más de dos meses o no la revisamos hace poco. */
export const porConfirmar = (e: Evento, hoy: string, p: Periodo) => flojo(e, p) || !!alerta(e, hoy) || !!notaVieja(e, hoy) || sinRevisar(e, hoy);
export const notaDe = (e: Evento, hoy: string, p?: Periodo) => (e.nota && !(e.notaHasta && hoy > e.notaHasta) && !(e.notaDuda && p && !p.duda) ? e.nota : null);
/** Pasadas dos semanas sin una agenda nueva, los eventos con fecha ya no se recomiendan: pudieron cambiar o cancelarse. */
export const agendaVieja = (a: Pick<Agenda, 'actualizado'>, hoy: string) => diasEntre(a.actualizado, hoy) > 14;
/** Feriado en que casi ningún lugar nos dijo si abre. */
export const sinDatosDelDia = (eventos: Evento[], f: string) => eventos.filter((e) => e.fijo && e.cuando.some((p) => p.desde <= f && f <= p.hasta && p.salvo?.includes(f))).length > 10;
/** Q por un adulto y todos los hermanos; null si la fuente no da los dos precios. */
export const familia = (e: Evento, edades: number[], adultos = 1) => { const v = (edades.length ? edades : [null]).map((n) => entreDos(e, n)); return v[0] === null ? null : v.reduce<number>((s, q) => s + q! - e.adulto!, e.adulto! * adultos); };
/** Q por un niño de esa edad y un adulto; null si la fuente no da los dos precios. */
export const entreDos = (e: Evento, edad: number | null) => (e.precio === null || e.adulto === undefined ? null : e.adulto + (edad !== null && e.libreHasta !== undefined && edad < e.libreHasta ? 0 : edad !== null && e.ninoHasta !== undefined && edad >= e.ninoHasta ? e.adulto : e.precio));

const FECHA = /^\d{4}-\d{2}-\d{2}$/, HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const fechaOk = (f: unknown) => typeof f === 'string' && FECHA.test(f) && !Number.isNaN(Date.parse(f)) && new Date(f).toISOString().startsWith(f);
const textoOk = (t: any) => !!t && ['es', 'en', 'ko'].every((k) => typeof t[k] === 'string' && t[k].trim());
const IMAGEN = /^https:\/\/yonghokvlee\.github\.io\/finde\/fotos\/[\w-]+\.(webp|jpg)$/;
const RED_SOCIAL = /(^|\.)(instagram|facebook|fb|tiktok)\.com$/;
export function errores(e: any): string[] {
  const m: string[] = [], https = (u: unknown) => { try { return new URL(String(u)).protocol === 'https:'; } catch { return false; } };
  if (!e || typeof e !== 'object') return ['no es un objeto'];
  if (typeof e.id !== 'string' || !e.id) m.push('falta id');
  if (!CATEGORIAS.includes(e.categoria)) m.push('categoría desconocida');
  if (e.icono !== undefined && !ICONOS.includes(e.icono)) m.push('icono desconocido');
  if (!textoOk(e.titulo)) m.push('falta título en es, en o ko');
  if (e.nota !== undefined && !textoOk(e.nota)) m.push('nota incompleta');
  if (e.gancho !== undefined && !(textoOk(e.gancho) && Object.values(e.gancho).every((x) => (x as string).length <= 42))) m.push('gancho incompleto o de más de 42 letras');
  if (typeof e.lugar !== 'string' || !e.lugar || typeof e.zona !== 'string' || !e.zona) m.push('falta lugar o zona');
  if (typeof e.peques !== 'boolean' || ![true, false, null].includes(e.techo)) m.push('falta peques o techo');
  if (e.instagram !== undefined && !/^https:\/\/www\.instagram\.com\/[\w.]+\/$/.test(e.instagram)) m.push('instagram debe ser un perfil');
  if (e.imagen !== undefined && !(IMAGEN.test(e.imagen?.url) && typeof e.imagen.credito === 'string' && e.imagen.credito.trim() && fechaOk(e.imagen.permiso))) m.push('imagen sin permiso, sin crédito o fuera de nuestro sitio');
  if (e.telefono !== undefined && !/^\+502\d{8}$/.test(e.telefono)) m.push('teléfono inválido');
  if (e.alerta !== undefined && !(fechaOk(e.alerta?.hasta) && Array.isArray(e.alerta.para) && e.alerta.fuente?.nombre && https(e.alerta.fuente.url) && textoOk(e.alerta.texto))) m.push('alerta incompleta');
  if (e.aparte !== undefined && !textoOk(e.aparte)) m.push('aparte incompleto');
  if (e.notaHasta !== undefined && !fechaOk(e.notaHasta)) m.push('notaHasta inválida');
  if ([e.previa, e.minimo, e.notaDuda, e.enMall].some((x) => x !== undefined && typeof x !== 'boolean')) m.push('previa o minimo inválido');
  if ([e.extranjero, e.ninoHasta].some((x) => x !== undefined && !(typeof x === 'number' && x >= 0))) m.push('extranjero o ninoHasta inválido');
  if (e.publicado !== undefined && !fechaOk(e.publicado)) m.push('publicado inválido');
  if (e.ideal !== undefined && !(Array.isArray(e.ideal) && e.ideal.length === 2 && e.ideal[0] <= e.ideal[1])) m.push('ideal inválido');
  if (e.fijo !== undefined && typeof e.fijo !== 'boolean') m.push('fijo inválido');
  if (e.dudoso !== undefined && typeof e.dudoso !== 'boolean') m.push('dudoso inválido');
  if (e.desdeAntes !== undefined && typeof e.desdeAntes !== 'number') m.push('desdeAntes inválido');
  if (!Array.isArray(e.cuando) || !e.cuando.length) m.push('faltan fechas');
  else for (const p of e.cuando) {
    if (!fechaOk(p?.desde) || !fechaOk(p?.hasta) || p.desde > p.hasta) m.push('fecha inválida');
    else if (p.dias !== undefined && !(Array.isArray(p.dias) && p.dias.every((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 7))) m.push('días inválidos');
    else if (p.salvo !== undefined && !(Array.isArray(p.salvo) && p.salvo.every(fechaOk))) m.push('excepciones inválidas');
    else if (p.pausa !== undefined && !(Array.isArray(p.pausa) && p.pausa.length === 2 && p.pausa.every((h: unknown) => typeof h === 'string' && HORA.test(h)) && p.pausa[0] < p.pausa[1])) m.push('pausa inválida');
    else if ([p.de, p.a].some((h) => h !== undefined && !HORA.test(h))) m.push('hora inválida');
  }
  if (e.precio !== null && !(typeof e.precio === 'number' && e.precio >= 0)) m.push('precio inválido');
  if ([e.adulto, e.libreHasta].some((n) => n !== undefined && !(typeof n === 'number' && n >= 0))) m.push('adulto o libreHasta inválido');
  if (e.compra !== undefined && !((e.compra === true || (typeof e.compra === 'number' && e.compra > 0)) && e.precio === null)) m.push('compra inválida');
  if (e.minutos !== undefined && !(typeof e.minutos === 'number' && e.minutos > 0 && e.precio)) m.push('minutos inválidos');
  if (e.sinDia !== undefined && !(typeof e.sinDia === 'boolean' && e.cuando?.every((p: Periodo) => !p.de))) m.push('sinDia solo va sin hora');
  if (e.edad !== null && !(Array.isArray(e.edad) && e.edad.length === 2 && e.edad.every((n: unknown) => typeof n === 'number') && e.edad[0] <= e.edad[1])) m.push('edad inválida');
  if (!fechaOk(e.verificado)) m.push('falta fecha de verificación');
  if (e.reserva !== undefined && !https(e.reserva)) m.push('reserva sin https');
  if (!e.fuente?.nombre || !https(e.fuente?.url)) m.push('falta fuente con enlace https');
  else {
    if (!['oficial', 'prensa', 'organizador'].includes(e.fuente.tipo)) m.push('tipo de fuente desconocido');
    // Regla del proyecto: un enlace a redes solo entra si el organizador nos mandó el evento.
    if (RED_SOCIAL.test(new URL(e.fuente.url).hostname) && e.fuente.tipo !== 'organizador') m.push('red social sin envío del organizador');
  }
  return m;
}
/** Lee una agenda descargada y descarta lo que venga mal; null si no sirve. */
export function leerAgenda(x: any): Agenda | null {
  if (x?.version !== 1 || !fechaOk(x.actualizado) || !Array.isArray(x.eventos)) return null;
  const eventos = x.eventos.filter((e: unknown) => !errores(e).length);
  const anuncios = Array.isArray(x.anuncios) ? x.anuncios.filter((p: unknown) => !erroresAnuncio(p).length) : [];
  return eventos.length ? { version: 1, actualizado: x.actualizado, eventos, anuncios } : null;
}
export function erroresAnuncio(p: any): string[] {
  const m: string[] = [];
  if (!p || typeof p !== 'object') return ['no es un objeto'];
  if (![p.id, p.negocio].every((v) => typeof v === 'string' && v)) m.push('falta id o negocio');
  if (!textoOk(p.titulo) || !textoOk(p.texto)) m.push('falta texto en es, en o ko');
  if (!fechaOk(p.desde) || !fechaOk(p.hasta) || p.desde > p.hasta) m.push('fecha inválida');
  if (typeof p.url !== 'string' || !/^https:\/\/[^/]/.test(p.url)) m.push('falta enlace https');
  return m;
}
/** Reparte los espacios entre los anunciantes vigentes: cada día empieza uno distinto. */
export function anunciosDe(a: Agenda, hoy: string, n: number): (Patrocinio | undefined)[] {
  const v = (a.anuncios ?? []).filter((p) => p.desde <= hoy && hoy <= p.hasta), d = diasEntre('2026-01-01', hoy);
  return Array.from({ length: n }, (_, k) => (k < v.length ? v[(d + k) % v.length] : undefined));
}
