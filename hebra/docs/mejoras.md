# Mejoras por ronda

Cada ronda simula entre 5 y 7 horas de juego sumadas entre 36 personas inventadas. La espera real es de menos de un minuto porque el reloj va acelerado.

| Ronda | Horas simuladas | Se van hartos | Qué se encontró | Qué se cambió |
|---|---|---|---|---|
| 1 | 5,8 | 20 de 36 | muros en los niveles 9, 16, 19 y 26 | curva mucho más lenta, medida con `humano` |
| 2 | 7,2 | 0 de 36 | sin muros. El robot también se cambió, así que no es comparación pura | 300 niveles, gata, ronda loca |
| 3 | 7,2 | 0 de 36 | la ronda loca podía no terminar | el reloj ya no regala segundos |

Encontrado al mirar las pantallas:
- El puntaje de la ronda loca nunca se veía: la pantalla final se volvía a crear en cada cuadro. Corregido.
- El botón de regresar no respondía en la ronda loca. Corregido.
- Los números de la pista se tapaban entre sí. Ahora se corren sobre su hilo.
- «실패» en coreano significa carrete y también fracaso. Ahora dice «실감개».

De quien lo jugó de verdad (una persona): al principio no supo cómo jugar, el nivel 9 le costó y los niveles se le hicieron parecidos. De ahí salieron la guía con el dedo, la curva lenta, la gata, la ronda loca y las telas.

Velocidad con la CPU 6 veces más lenta, sin tarjeta gráfica: 106 ms por cuadro al inicio, 33 ms ahora. Casi todo lo que queda es pintar por software; falta medir en un teléfono barato de verdad.
