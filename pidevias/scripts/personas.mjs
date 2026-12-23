// 34 personas inventadas a partir de quienes sacan licencia en Guatemala. No son personas reales.
// sabe: lo que ya sabe (0 a 1). aprende: qué tanto se le queda una explicación. olvida: qué tan rápido pierde. min: minutos libres al día. aguante: paciencia. dias: días hasta su examen.
const p = (nombre, quien, lic, idioma, sabe, aprende, olvida, min, aguante, dias, pantalla = [360, 740]) => ({ nombre, quien, lic, idioma, sabe, aprende, olvida, min, aguante, dias, pantalla });
export const PERSONAS = [
  p('Kevin', '17 años, primera licencia, Mixco, celular sencillo', 'M', 'es', 0.3, 0.75, 1, 12, 0.5, 14, [360, 640]), p('Andrea', '18, universitaria, zona 12', 'C', 'es', 0.35, 0.85, 0.9, 10, 0.6, 21, [393, 851]),
  p('Don Rolando', '58, renueva por fin después de años sin licencia, letra grande', 'C', 'es', 0.6, 0.5, 1.4, 15, 0.8, 30, [360, 740]), p('Yesenia', '24, repartidora en moto, Villa Nueva', 'M', 'es', 0.45, 0.75, 1, 6, 0.35, 7, [360, 800]),
  p('Marvin', '31, quiere manejar bus', 'B', 'es', 0.6, 0.65, 1.1, 15, 0.6, 20), p('Lucía', '22, le da miedo el examen práctico', 'C', 'es', 0.3, 0.8, 1, 20, 0.8, 25, [412, 915]),
  p('Byron', '19, falló la teórica una vez', 'C', 'es', 0.4, 0.65, 1.1, 18, 0.55, 8), p('Heidy', '27, mamá, estudia cuando duerme el bebé', 'C', 'es', 0.35, 0.75, 1.2, 5, 0.45, 30, [360, 800]),
  p('Josué', '16, con permiso de su papá', 'M', 'es', 0.2, 0.75, 1, 10, 0.3, 28, [360, 780]), p('Sucely', '35, comerciante de Chimaltenango', 'C', 'es', 0.4, 0.6, 1.2, 8, 0.5, 15, [360, 640]),
  p('Estuardo', '45, chofer de camión con 20 años de práctica', 'B', 'es', 0.75, 0.55, 1.1, 5, 0.25, 6), p('Gabriela', '20, estudia de noche en Xela', 'C', 'es', 0.3, 0.8, 1, 10, 0.6, 18, [393, 851]),
  p('Wilmer', '23, mecánico, moto prestada', 'M', 'es', 0.55, 0.6, 1.1, 7, 0.35, 10), p('Ana Lucía', '29, contadora, muy ordenada', 'C', 'es', 0.4, 0.85, 0.9, 15, 0.9, 21, [412, 915]),
  p('Edgar', '40, trabajó en Estados Unidos y conoce otras reglas', 'C', 'es', 0.5, 0.65, 1.1, 10, 0.5, 12), p('María José', '18, compite con sus amigas', 'C', 'es', 0.3, 0.8, 1, 12, 0.4, 20, [393, 851]),
  p('Tomás', '52, k’iche’ hablante, lee despacio el español', 'M', 'es', 0.4, 0.5, 1.3, 15, 0.7, 30, [360, 640]), p('Karla', '26, atiende llamadas en inglés', 'C', 'en', 0.4, 0.8, 1, 10, 0.5, 14, [393, 851]),
  p('Brandon', '21, deportado, lee mejor en inglés', 'C', 'en', 0.45, 0.65, 1.1, 10, 0.4, 16), p('Emily', '30, voluntaria estadounidense en Antigua', 'C', 'en', 0.4, 0.8, 1, 10, 0.6, 20, [390, 844]),
  p('김현수', '44, encargado de fábrica en Villa Nueva', 'C', 'ko', 0.5, 0.6, 1.1, 10, 0.5, 25, [412, 915]), p('박지은', '38, recién llegada a la capital', 'C', 'ko', 0.45, 0.7, 1.1, 12, 0.6, 21, [360, 780]),
  p('이준호', '20, hijo de familia coreana, colegio aquí', 'C', 'ko', 0.35, 0.8, 0.9, 8, 0.4, 14, [390, 844]), p('Selvin', '28, guardia de seguridad, turnos de 24 horas', 'M', 'es', 0.45, 0.6, 1.2, 10, 0.5, 18, [360, 640]),
  p('Paola', '33, dejó de manejar 8 años', 'C', 'es', 0.55, 0.7, 1.1, 8, 0.5, 10), p('Óscar', '25, estudia la noche anterior', 'C', 'es', 0.35, 0.7, 1, 60, 0.6, 1, [360, 800]),
  p('Rosa', '48, primera licencia de su vida', 'C', 'es', 0.25, 0.5, 1.4, 15, 0.8, 30, [360, 740]), p('Diego', '17, juega mucho en el celular', 'C', 'es', 0.25, 0.75, 1, 10, 0.2, 21, [412, 915]),
  p('Mynor', '37, taxista con licencia vencida', 'B', 'es', 0.65, 0.55, 1.1, 5, 0.3, 5), p('Claudia', '23, usa el teléfono de su hermano', 'C', 'es', 0.3, 0.75, 1, 7, 0.45, 12, [360, 640]),
  p('Fredy', '30, repartidor en Escuintla, poca señal', 'M', 'es', 0.5, 0.65, 1.1, 6, 0.35, 9, [360, 800]), p('Ingrid', '41, maestra', 'C', 'es', 0.45, 0.75, 1, 15, 0.8, 21),
  p('Alejandro', '19, desconfía de las apps y busca la fuente', 'C', 'es', 0.4, 0.85, 0.9, 12, 0.5, 14, [393, 851]), p('Doña Marta', '62, solo quiere saber multas y qué hacer si choca', 'C', 'es', 0.6, 0.45, 1.5, 3, 0.4, 30, [360, 640]),
];
