/** Los 22 departamentos, en un orden que se puede recorrer de vecino en vecino, y la postal de cada uno. */
export const DEPTOS: { n: string; lugar: string; d: string; vista: string; color: string }[] = [
  { n: 'Guatemala', lugar: 'Mapa en Relieve', d: 'Todo el país en chiquito, hecho a mano en 1905.', vista: 'iglesia', color: '#C9D6C2' },
  { n: 'Sacatepéquez', lugar: 'Antigua', d: 'El Arco de Santa Catalina, con el Volcán de Agua atrás.', vista: 'arco', color: '#F2B73C' },
  { n: 'Chimaltenango', lugar: 'Iximché', d: 'La antigua capital de los kaqchikeles.', vista: 'templo', color: '#3F7D4E' },
  { n: 'Sololá', lugar: 'Lago de Atitlán', d: 'Un lago con tres volcanes de vecinos.', vista: 'lago', color: '#4A6FA5' },
  { n: 'Totonicapán', lugar: 'San Andrés Xecul', d: 'La iglesia amarilla, llena de figuras de colores.', vista: 'iglesia', color: '#FFC61A' },
  { n: 'Quetzaltenango', lugar: 'Xela', d: 'La ciudad de los altos. Llevá suéter.', vista: 'montana', color: '#6C8F5B' },
  { n: 'San Marcos', lugar: 'Tajumulco', d: 'El techo de Centroamérica.', vista: 'volcan', color: '#5B6E8C' },
  { n: 'Huehuetenango', lugar: 'Los Cuchumatanes', d: 'Montañas frías, ovejas y neblina.', vista: 'montana', color: '#7C9A6A' },
  { n: 'Quiché', lugar: 'Chichicastenango', d: 'Mercado los jueves y los domingos.', vista: 'iglesia', color: '#FFFFFF' },
  { n: 'Baja Verapaz', lugar: 'Biotopo del Quetzal', d: 'Hay que madrugar para verlo. Y tener suerte.', vista: 'montana', color: '#2F6B45' },
  { n: 'Alta Verapaz', lugar: 'Semuc Champey', d: 'Pozas verdes sobre un puente de piedra.', vista: 'lago', color: '#2F7D5B' },
  { n: 'Petén', lugar: 'Tikal', d: 'Templos mayas en plena selva.', vista: 'templo', color: '#005A3F' },
  { n: 'Izabal', lugar: 'Río Dulce', d: 'El Castillo de San Felipe cuida la entrada al lago.', vista: 'playa', color: '#3E8FB0' },
  { n: 'Zacapa', lugar: 'Estanzuela', d: 'Su museo guarda huesos de mastodonte.', vista: 'montana', color: '#C49A5A' },
  { n: 'El Progreso', lugar: 'Guastatoya', d: 'Tierra seca y calor del bueno.', vista: 'montana', color: '#D0A868' },
  { n: 'Jalapa', lugar: 'Volcán Jumay', d: 'El cerro que se ve desde toda la ciudad.', vista: 'volcan', color: '#6A8A55' },
  { n: 'Chiquimula', lugar: 'Esquipulas', d: 'La casa del Cristo Negro.', vista: 'iglesia', color: '#FFF6E0' },
  { n: 'Jutiapa', lugar: 'Volcán Suchitán', d: 'El gigante del oriente.', vista: 'volcan', color: '#8A7A5A' },
  { n: 'Santa Rosa', lugar: 'Laguna de Ayarza', d: 'Una laguna azul dentro de un volcán viejo.', vista: 'lago', color: '#3A5F8A' },
  { n: 'Escuintla', lugar: 'Puerto San José', d: 'Playa de arena negra.', vista: 'playa', color: '#3E8FB0' },
  { n: 'Suchitepéquez', lugar: 'Mazatenango', d: 'El carnaval más famoso del país.', vista: 'volcan', color: '#4E7D5A' },
  { n: 'Retalhuleu', lugar: 'Takalik Abaj', d: 'Esculturas mayas y olmecas en el mismo lugar.', vista: 'templo', color: '#4F8A4A' },
];
export const POR_DEPTO = 3;
export const VIAJES = DEPTOS.length * POR_DEPTO;
