// La ruta diaria: cada juego suma kilómetros. Meta corta, para que se cumpla en una sentada.
export const KM_META = 20;
export const KM = { parrilla: 10, impostor: 5, frente: 5, trivia: 8, reto: 10, prueba: 5, viaje: 8 } as const;
export type Juego = keyof typeof KM;
export const NIVELES = [
  { t: 'Pasajero', km: 0 }, { t: 'Brocha', km: 60 }, { t: 'Piloto', km: 200 }, { t: 'Dueño de camioneta', km: 500 }, { t: 'Rey de la terminal', km: 1200 },
];
export const nivel = (km: number) => NIVELES.findLastIndex((n) => km >= n.km);
export function sumarKm(d: { km: number; kmHoy: number; kmDia: number }, juego: Juego, hoy: number) {
  return { km: d.km + KM[juego], kmHoy: (d.kmDia === hoy ? d.kmHoy : 0) + KM[juego], kmDia: hoy };
}
