/** Fotos reales de cada lugar, de Wikimedia Commons, recortadas. La licencia pide mostrar autor, licencia y enlace. */
export type DelLugar = { titulo: string; autor: string; licencia: string; /** Vacío si la ficha no lo dice. */ anio: string; url: string };
export const DEL_LUGAR: Record<string, DelLugar | undefined> = {
  'lugar-ninos': { titulo: 'Museo de los Niños', autor: 'Francisco Escalante Donis', licencia: 'CC BY-SA 4.0', anio: '2017', url: 'https://commons.wikimedia.org/wiki/File:Museo_de_los_Ni%C3%B1os_de_Guatemala.jpg' },
  'lugar-zoo': { titulo: 'Oso en el Zoológico La Aurora', autor: 'Josué Goge', licencia: 'CC BY 2.0', anio: '2011', url: 'https://commons.wikimedia.org/wiki/File:Oso_-_Zool%C3%B3gico_La_Aurora.jpg' },
  'lugar-casa-te': { titulo: 'Casa de Té, Zoológico La Aurora', autor: 'Jose Fernando', licencia: 'CC BY-SA 2.0', anio: '2008', url: 'https://commons.wikimedia.org/wiki/File:Casa_de_t%C3%A9_-_Parque_la_Aurora,_Guatemala_2008_01.jpg' },
  'lugar-relieve': { titulo: 'Mapa en Relieve', autor: 'Rene Hernandez', licencia: 'CC BY-SA 2.0', anio: '2021', url: 'https://commons.wikimedia.org/wiki/File:Mapa_en_Relieve_de_Guatemala_-_51575825278.jpg' },
  'lugar-arqueologia': { titulo: 'Museo Nacional de Arqueología y Etnología', autor: 'jjmusgrove', licencia: 'CC BY 2.0', anio: '2018', url: 'https://commons.wikimedia.org/wiki/File:Courtyard_of_Museo_Nacional_de_Arqueolog%C3%ADa_y_Etnolog%C3%ADa_de_Guatemala_in_Guatemala_City.jpg' },
  'lugar-miraflores': { titulo: 'Museo Miraflores', autor: 'Simon Burchell', licencia: 'CC BY-SA 4.0', anio: '2022', url: 'https://commons.wikimedia.org/wiki/File:Museo_Miraflores_031.jpg' },
  'lugar-jaguar': { titulo: 'Museo Miraflores', autor: 'Simon Burchell', licencia: 'CC BY-SA 4.0', anio: '2022', url: 'https://commons.wikimedia.org/wiki/File:Museo_Miraflores_029.jpg' },
  'lugar-tren': { titulo: 'Museo del Ferrocarril', autor: 'Josué Goge', licencia: 'CC BY 2.0', anio: '2012', url: 'https://commons.wikimedia.org/wiki/File:Ferrocarril_-_7805723962.jpg' },
  'lugar-sexta': { titulo: 'Paseo de la Sexta', autor: 'Edgouno', licencia: 'CC BY-SA 4.0', anio: '2019', url: 'https://commons.wikimedia.org/wiki/File:El_Paseo_de_la_Sexta_desde_la_novena_calle.jpg' },
  'lugar-biblioteca': { titulo: 'Biblioteca Nacional', autor: 'Garin Fons', licencia: 'CC BY 2.0', anio: '2008', url: 'https://commons.wikimedia.org/wiki/File:Biblioteca_nacional_in_guatemala_city.jpg' },
  'lugar-ixchel': { titulo: 'Museo Ixchel', autor: 'Clau.mrossal', licencia: 'dominio público', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Museo_Ixchel.JPG' },
  'lugar-americas': { titulo: 'Avenida Las Américas', autor: 'Rene Hernandez', licencia: 'CC BY-SA 2.0', anio: '2022', url: 'https://commons.wikimedia.org/wiki/File:Las_Am%C3%A9ricas_y_Zona_14.jpg' },
  'lugar-castillo': { titulo: 'Castillo de San Felipe de Lara', autor: 'xorge', licencia: 'CC BY-SA 2.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Rio_dulce2_sm_(4290055704).jpg' },
  'lugar-zaculeu': { titulo: 'Zaculeu', autor: 'HJPD', licencia: 'CC BY 3.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Zacuelu2.jpg' },
  'lugar-xetulul': { titulo: 'Réplica del Gran Jaguar en Xetulul', autor: 'Fernando Reyes Palencia; recorte de IronGargoyle', licencia: 'CC BY-SA 2.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Xetulul_El_Gran_Jaguar,_la_R%C3%A9plica_crop.jpg' },
  'lugar-xocomil': { titulo: 'Toboganes de Xocomil', autor: 'Netogonzalez', licencia: 'CC BY 2.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Xocomil.jpg' },
  'lugar-petencito': { titulo: 'Llegada a Petencito', autor: 'EulaliaNexeli', licencia: 'CC BY-SA 4.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Llegando_a_Petencito.JPG' },
  'lugar-palacio': { titulo: 'Palacio Nacional de la Cultura', autor: 'Waender Alonso Bello', licencia: 'CC BY 3.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Palacio_De_Gobierno_De_Guatemala_(243091369).jpeg' },
  'lugar-kaminal': { titulo: 'Parque Kaminaljuyú', autor: 'Simon Burchell', licencia: 'CC BY-SA 3.0', anio: '', url: 'https://commons.wikimedia.org/wiki/File:Kaminaljuyu_14.jpg' },
};
