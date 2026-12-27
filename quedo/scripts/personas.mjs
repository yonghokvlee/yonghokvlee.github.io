// 40 repartidores inventados. Las cifras son supuestos para la prueba, no datos de personas reales.
// bruto: quetzales por hora antes de gastos · kml: km por litro · llena: cada cuántos días echa (1 = a diario) · olvida: no toca "Salgo" / no apunta ese día
// torpe: errores al teclear · real: cuánto le cuesta la moto frente al ejemplo · ajusta: pone sus propios precios · fijo: cuota mensual
const L = `Wilmer|24|Zona 18, dos apps|es|390x844|44|9|1|38|1|.1|.05|.03|1.1|0|650
Yeison|19|Mixco, primera semana|es|360x640|32|7|2|42|1|.4|.15|.05|1|0|0
Doña Marta|47|Villa Nueva, mandados|es|360x740|34|6|1|45|2|.5|.1|.1|.8|1|0
Kevin|27|Zona 10, tres apps y sumas largas|es|412x915|52|10|1|36|2|.1|.03|.03|1.3|1|890
Brayan|22|Quetzaltenango|es|360x800|30|8|1|44|3|.3|.1|.04|1|0|520
Don Chepe|58|mensajero de oficina, letra grande|es|360x640|28|8|2|40|5|.6|.1|.12|.9|0|0
Lesly|31|zona 1, mamá, medio turno|es|393x873|38|4|2|43|3|.3|.08|.04|1|1|480
Óscar|35|noches y fines de semana|es|390x844|48|6|3|35|2|.2|.08|.03|1.2|1|0
Estuardo|29|cambió de carro a moto|es|430x932|40|9|1|33|1|.2|.06|.03|1.4|1|1100
Maynor|41|no confía en apps|es|360x720|36|9|1|39|1|.7|.25|.06|1|0|0
Selvin|26|Escuintla, moto vieja|es|360x640|33|9|1|28|1|.3|.1|.05|1.9|1|0
Génesis|23|estudia y reparte|es|375x667|36|5|2|46|4|.3|.12|.04|.9|0|560
Rony|33|paga renta de moto|es|412x892|45|11|1|40|1|.1|.05|.03|.5|1|1600
Edwin|38|paquetería, rutas largas|es|393x852|42|9|2|37|1|.2|.05|.04|1.3|1|700
Alisson|21|turnos partidos, dos salidas|es|360x800|40|8|1|41|2|.2|.06|.04|1|0|600
Byron|45|cierra el domingo toda la semana|es|360x740|38|9|1|38|3|1|.6|.05|1.1|0|0
Jefferson|25|Antigua, propinas en dólares|es|390x844|46|7|1|44|3|.2|.07|.03|1|0|450
Hugo L.|52|vista cansada|es|360x640|33|8|1|40|2|.5|.1|.1|1|0|0
Nelson|30|registra todo, usa Excel|es|412x915|44|9|1|39|1|0|0|.02|1.1|1|750
Vilma|36|Chimaltenango, reparte pan|es|360x780|27|5|1|48|4|.4|.1|.06|.8|0|0
Marvin|28|teléfono robado, usa uno viejo|es|320x568|37|9|1|38|1|.3|.1|.07|1|0|0
Cristian|20|compite con sus amigos|es|393x873|47|10|1|37|1|.1|.04|.03|1.1|0|820
Josué|34|se cansa rápido de las apps|es|390x844|39|8|2|40|2|.4|.3|.04|1|0|500
Heidy|29|Cobán, lluvia seguido|es|360x800|31|7|2|35|2|.3|.1|.05|1.5|1|0
Diego|26|Ciudad de México|es-MX|412x915|45|9|1|38|1|.2|.07|.04|1.1|0|700
Fernanda|32|Monterrey, scooter|es-MX|390x844|48|7|2|34|2|.2|.06|.03|1|1|800
Andrés|24|Bogotá|es-CO|360x800|40|10|1|42|1|.2|.08|.04|1|0|620
Camila|28|Medellín|es-CO|393x852|42|8|1|43|2|.2|.06|.03|1.1|1|600
Luis|37|Lima|es-PE|360x740|38|9|1|40|1|.3|.1|.05|1|0|0
Nahún|23|Tegucigalpa|es-HN|360x640|30|9|1|41|1|.3|.1|.05|1.2|0|500
Mauricio|31|San Salvador|es-SV|390x844|43|8|1|40|2|.2|.07|.03|1|1|640
Ramón|44|Santo Domingo|es-DO|360x800|36|10|1|36|1|.4|.12|.06|1.3|0|0
Tyler|27|Houston, moped|en|390x844|95|6|2|34|3|.2|.08|.03|2|1|900
Priya|30|New York, e-bike sin gasolina|en|430x932|100|7|2|60|0|.2|.06|.03|1.5|1|0
Sam|35|habla inglés, vive en Antigua|en-GT|360x740|40|5|3|42|4|.4|.12|.05|1|0|0
Marcus|42|Miami, weekends only|en|412x892|90|8|5|36|2|.3|.1|.04|1.6|0|0
민수|33|서울 배달 전업|ko|390x844|100|10|1|38|2|.1|.05|.03|2|1|1500
지은|29|부산 저녁 부업|ko|360x780|85|4|2|42|4|.3|.1|.03|1.5|0|0
영호|46|과테말라에 사는 한국인|ko-GT|360x640|42|7|2|40|2|.4|.1|.06|1|0|0
태현|24|대전, 스쿠터 렌탈|ko|412x915|95|9|1|36|1|.2|.07|.03|.6|1|2400`;
const ZONA = { MX: 'America/Mexico_City', CO: 'America/Bogota', PE: 'America/Lima', HN: 'America/Tegucigalpa', SV: 'America/El_Salvador', DO: 'America/Santo_Domingo', en: 'America/New_York', ko: 'Asia/Seoul' };
export const PERSONAS = L.split('\n').map((l, i) => {
  const [nombre, edad, quien, loc, pant, ...n] = l.split('|'), [bruto, horas, libres, kml, llena, olvida, salta, torpe, real, ajusta, fijo] = n.map(Number), [a, r] = loc.split('-');
  return { i, nombre, edad: +edad, quien, idioma: a, loc: a === 'es' && !r ? (i % 3 ? 'es-US' : 'es-GT') : r === 'GT' ? a : loc, zona: ZONA[r] || (r ? 'America/Guatemala' : ZONA[a]) || 'America/Guatemala', pant: pant.split('x').map(Number), bruto, horas, libres, kml, llena, olvida, salta, torpe, real, ajusta: !!ajusta, fijo };
});
