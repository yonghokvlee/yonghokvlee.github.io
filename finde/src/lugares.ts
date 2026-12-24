/** Fotos reales de cada lugar, de Wikimedia Commons, recortadas. La licencia pide mostrar autor, licencia y enlace. */
export type DelLugar = { titulo: string; autor: string; licencia: string; anio: string; url: string };
export const DEL_LUGAR: Record<string, DelLugar | undefined> = {
  'lugar-ninos': { titulo: 'Museo de los Niños', autor: 'Francisco Escalante Donis', licencia: 'CC BY-SA 4.0', anio: '2017', url: 'https://commons.wikimedia.org/wiki/File:Museo_de_los_Ni%C3%B1os_de_Guatemala.jpg' },
};
