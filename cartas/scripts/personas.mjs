// 24 personas inventadas. Rasgos de -1 a 1: A corazón/cabeza, B gente/cueva, C plan/improvisa, D directo/suave.
// ppm: palabras por minuto; min: minutos que aguanta por visita; ig: idioma; px: pantalla; manda: a cuánta gente le escribe.
const P = (n, edad, lugar, A, B, C, D, ppm, min, manda, px, ig = 'es-GT', nota = '') => ({ n, edad, lugar, r: { A, B, C, D }, ppm, min, manda, px, ig, nota });
export const personas = [
  P('Karla', 19, 'Mixco', .8, .9, -.5, .6, 230, 8, 6, [360, 720], 'es-GT', 'manda todo al grupo de la U'),
  P('Josué', 21, 'zona 18', -.3, .7, -.8, .7, 200, 5, 4, [360, 640], 'es-GT', 'solo abre si es chistoso'),
  P('Andrea', 24, 'Villa Nueva', .6, -.5, .7, -.6, 240, 7, 2, [393, 851], 'es-GT', 'le gusta leer el resultado completo'),
  P('Brandon', 18, 'Escuintla', -.5, .6, -.7, .8, 170, 3, 5, [320, 568], 'es-GT', 'teléfono viejo y pantalla chica'),
  P('Mishel', 22, 'Quetzaltenango', .9, .3, .2, -.4, 220, 9, 3, [360, 800], 'es-GT', 'quiere saber si combina con alguien'),
  P('Doña Lety', 52, 'Chimaltenango', .9, .7, .6, .8, 130, 6, 8, [360, 740], 'es-GT', 'letra grande, manda todo a la familia'),
  P('Kevin', 26, 'zona 1', -.8, -.4, .3, .5, 210, 3, 1, [412, 915], 'es-GT', 'desconfía de los tests'),
  P('Sofía', 20, 'Antigua', .4, .8, -.6, .2, 250, 10, 7, [390, 844], 'es-GT', 'sube resultados a sus historias'),
  P('Wendy', 29, 'Amatitlán', .5, -.7, .8, -.7, 200, 6, 1, [360, 720], 'es-GT', 'abre en la noche, ya acostada'),
  P('Luis Pedro', 31, 'zona 10', -.9, .2, .9, .4, 230, 2, 1, [430, 932], 'es-GT', 'tiene dos minutos entre reuniones'),
  P('Dulce', 18, 'Huehuetenango', .7, -.8, -.4, -.8, 180, 8, 2, [360, 640], 'es-GT', 'internet lento'),
  P('Estuardo', 35, 'Cobán', .2, .5, .5, -.3, 180, 4, 3, [384, 832], 'es-GT', 'grupo de futbol'),
  P('Paola', 27, 'San Salvador', .6, .6, -.2, .7, 220, 6, 5, [360, 780], 'es-SV', 'compite con sus primas'),
  P('Nery', 23, 'Jutiapa', -.4, -.6, -.7, -.5, 150, 5, 1, [360, 640], 'es-GT', 'lee despacio'),
  P('Valeria', 25, 'Ciudad de México', .3, .8, .4, .6, 240, 7, 6, [393, 873], 'es-MX', 'no usa vos'),
  P('Camila', 21, 'Bogotá', .8, -.3, -.6, -.2, 230, 8, 4, [360, 800], 'es-CO', 'no usa vos'),
  P('Ashley', 22, 'Houston', .5, .4, -.3, .3, 230, 6, 4, [390, 844], 'en-US', 'hija de guatemaltecos, lee en inglés'),
  P('Jiwon', 28, 'zona 14', -.2, -.5, .7, -.6, 260, 7, 3, [412, 915], 'ko-KR', 'coreana en Guatemala, conoce este tipo de tests'),
  P('Minho', 41, 'Mixco', -.7, .1, .8, .2, 240, 3, 1, [360, 780], 'ko-KR', 'coreano, usa el teléfono en la fábrica'),
  P('Gaby', 33, 'zona 11', .7, .5, .9, .5, 210, 4, 4, [360, 720], 'es-GT', 'mamá, abre con un niño encima'),
  P('Marlon', 28, 'Puerto Barrios', .1, .9, -.9, .4, 180, 6, 6, [360, 760], 'es-GT', 'el alma de la fiesta'),
  P('Ingrid', 38, 'Retalhuleu', .4, -.2, .4, -.9, 170, 5, 3, [360, 720], 'es-GT', 'no quiere que nadie vea sus respuestas'),
  P('Diego', 19, 'zona 7', -.6, -.9, -.2, .9, 250, 9, 1, [412, 892], 'es-GT', 'hace todos los tests seguidos'),
  P('Abuela Tere', 66, 'Sololá', .9, .4, .3, -.3, 100, 5, 2, [360, 720], 'es-GT', 'letra muy grande'),
];
