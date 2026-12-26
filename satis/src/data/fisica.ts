import type { Fila } from './tipos.ts';
export const FISICA: Fila[][] = [
  [ // Medición
    [1, '¿Cuántas cifras significativas tiene 0.0450?', '3', '5', '4', '2', 'Los ceros de la izquierda no cuentan; el cero final después del punto sí.'],
    [2, '¿Cuántas cifras significativas tiene 1.007?', '4', '2', '3', '1', 'Los ceros entre dígitos sí cuentan.'],
    [1, '¿Cuál es la unidad de tiempo del Sistema Internacional?', 'El segundo', 'La hora', 'El minuto', 'El metro', 'Las unidades base más usadas son metro, kilogramo y segundo.'],
  ],
  [ // Escalares y vectores
    [1, '¿Cuál es una cantidad vectorial?', 'La fuerza', 'La masa', 'El tiempo', 'La temperatura', 'Un vector tiene magnitud y dirección.'],
    [1, '¿Cuál es una cantidad escalar?', 'La masa', 'La velocidad', 'La aceleración', 'El desplazamiento', 'Un escalar solo tiene magnitud.'],
    [2, 'El producto punto de dos vectores perpendiculares vale…', '0', '1', 'el producto de sus magnitudes', '−1', 'A·B = AB cos 90° = 0.'],
    [2, 'Dos vectores de 5 y 3 hacia el mismo lado suman…', '8', '2', '15', '4', 'Hacia el mismo lado, las magnitudes se suman. En contra se restarían.'],
    [3, 'El producto cruz de dos vectores da como resultado…', 'un vector perpendicular a ambos', 'un número', 'un vector paralelo a ambos', 'siempre cero', 'El producto punto da un número; el cruz da un vector.'],
  ],
  [ // Movimiento en una dimensión
    [1, 'Caminás 3 m al este y 3 m al oeste. ¿Cuál es tu desplazamiento?', '0 m', '6 m', '3 m', '9 m', 'La distancia es 6 m, pero volviste al punto de partida.'],
    [1, 'Si la velocidad es constante, la aceleración es…', 'cero', 'positiva', 'negativa', 'igual a la velocidad', 'La aceleración mide el cambio de velocidad.'],
    [2, '¿Qué diferencia a la velocidad de la rapidez?', 'La velocidad tiene dirección', 'La rapidez tiene dirección', 'La velocidad no tiene unidades', 'No hay diferencia', 'La velocidad es un vector; la rapidez, un escalar.'],
    [2, 'Un carro frena. Su aceleración apunta…', 'en contra de su movimiento', 'a favor de su movimiento', 'hacia arriba', 'a ningún lado, es cero', 'Por eso su rapidez disminuye.'],
  ],
  [ // Movimiento en dos dimensiones
    [2, 'En un tiro parabólico sin aire, la velocidad horizontal…', 'se mantiene constante', 'aumenta', 'disminuye', 'es cero', 'No hay fuerza horizontal que la cambie.'],
    [2, 'En el punto más alto de un tiro parabólico, la velocidad vertical es…', 'cero', 'máxima', 'igual a g', 'igual a la inicial', 'Ahí deja de subir y empieza a bajar.'],
    [2, '¿Con qué ángulo se logra el mayor alcance, sin aire y en terreno plano?', '45°', '30°', '60°', '90°', 'El alcance depende de sen 2θ, máximo en 45°.'],
    [2, 'En un movimiento circular uniforme, la aceleración apunta…', 'hacia el centro', 'hacia afuera', 'en la dirección del movimiento', 'a ningún lado', 'Es la aceleración centrípeta: cambia la dirección, no la rapidez.'],
    [2, 'En una gráfica de velocidad contra tiempo, la pendiente es…', 'la aceleración', 'la distancia', 'la fuerza', 'la posición', 'El área bajo la curva es el desplazamiento.'],
  ],
  [ // Caída libre
    [1, 'En un tubo sin aire soltás a la vez una pluma y una piedra. ¿Cuál llega primero?', 'Llegan al mismo tiempo', 'La piedra', 'La pluma', 'Depende de su tamaño', 'Sin aire, todo cae con la misma aceleración.'],
    [2, 'Lanzás una pelota hacia arriba. En el punto más alto, su aceleración es…', '9.8 m/s² hacia abajo', 'cero', '9.8 m/s² hacia arriba', 'igual a su velocidad', 'La velocidad es cero ahí, pero la gravedad nunca se apaga.'],
    [2, 'Sin aire, una pelota lanzada hacia arriba a 12 m/s vuelve a tu mano a…', '12 m/s', '6 m/s', '24 m/s', '0 m/s', 'El movimiento es simétrico: regresa con la misma rapidez.'],
  ],
  [ // Leyes de Newton
    [1, 'Vas en la camioneta, frena de golpe y te vas hacia adelante. ¿Qué lo explica?', 'La inercia', 'La fricción', 'La acción y reacción', 'La gravedad', 'Primera ley: tu cuerpo tiende a seguir en movimiento.'],
    [1, '¿Cuál es la segunda ley de Newton?', 'F = m·a', 'E = m·c²', 'v = d/t', 'P = W/t', 'La fuerza neta es la masa por la aceleración.'],
    [1, 'Empujás la pared y la pared te empuja. ¿Qué ley es?', 'Tercera ley de Newton', 'Primera ley de Newton', 'Segunda ley de Newton', 'Ley de Hooke', 'A toda acción corresponde una reacción igual y opuesta.'],
    [2, 'Las fuerzas de acción y reacción no se anulan porque…', 'actúan sobre cuerpos distintos', 'son de distinto tamaño', 'van en la misma dirección', 'actúan en tiempos distintos', 'Para anularse tendrían que actuar sobre el mismo cuerpo.'],
    [1, '¿Cuál es la diferencia entre masa y peso?', 'El peso depende de la gravedad', 'La masa depende de la gravedad', 'Son lo mismo', 'El peso se mide en kilogramos', 'En la Luna tu masa es igual, pero pesás menos.'],
    [2, 'Un libro está quieto en una mesa. La fuerza neta sobre él es…', 'cero', 'su peso', 'el doble de su peso', 'la fuerza normal', 'La normal equilibra al peso: está en equilibrio.'],
    [2, 'Si duplicás la fuerza neta y la masa no cambia, la aceleración…', 'se duplica', 'se reduce a la mitad', 'no cambia', 'se cuadruplica', 'a = F/m: es proporcional a la fuerza.'],
    [3, 'Una lámpara cuelga quieta de un cable. La tensión del cable es…', 'igual al peso', 'mayor que el peso', 'menor que el peso', 'cero', 'En equilibrio, la tensión hacia arriba compensa el peso.'],
  ],
  [ // Trabajo y energía
    [1, '¿Qué unidad mide la energía en el Sistema Internacional?', 'El joule', 'El newton', 'El watt', 'El pascal', 'Un joule es un newton por un metro. El watt mide potencia y el newton, fuerza.'],
    [2, 'Caminás en terreno plano con una caja en brazos. El trabajo de la fuerza que la sostiene es…', 'cero', 'máximo', 'negativo', 'igual al peso', 'La fuerza es perpendicular al desplazamiento.'],
    [2, 'Si la velocidad se duplica, la energía cinética…', 'se cuadruplica', 'se duplica', 'no cambia', 'se reduce a la mitad', 'La energía depende de v²: con el doble de velocidad, la energía es 2² = 4 veces la de antes.'],
    [2, 'Sin fricción, una pelota cae. Su energía mecánica total…', 'se conserva', 'aumenta', 'disminuye', 'se vuelve cero', 'La potencial se convierte en cinética.'],
    [1, 'Un resorte comprimido guarda energía…', 'potencial elástica', 'cinética', 'potencial gravitacional', 'térmica', 'Al soltarlo se convierte en movimiento.'],
  ],
  [ // Cantidad de movimiento e impulso
    [1, 'La cantidad de movimiento se calcula como…', 'masa por velocidad', 'masa por aceleración', 'fuerza por distancia', 'fuerza entre área', 'Se escribe p = m·v: a más masa o más velocidad, mayor es.'],
    [2, 'El impulso es igual a…', 'el cambio en la cantidad de movimiento', 'la energía cinética', 'el trabajo realizado', 'la masa del objeto', 'La fuerza por el tiempo da el cambio: F·Δt = Δp.'],
    [2, '¿Por qué una bolsa de aire reduce la fuerza del golpe?', 'Alarga el tiempo del choque', 'Reduce tu masa', 'Aumenta la velocidad', 'Elimina el impulso', 'Mismo impulso en más tiempo significa menos fuerza.'],
    [2, 'La cantidad de movimiento de un sistema se conserva si…', 'la fuerza externa neta es cero', 'los objetos son iguales', 'no hay movimiento', 'el choque es elástico únicamente', 'Se conserva en todo choque sin fuerza externa neta.'],
  ],
  [ // Choques
    [1, 'En un choque perfectamente inelástico, los objetos…', 'quedan unidos', 'rebotan con igual rapidez', 'se detienen siempre', 'no se tocan', 'Se mueven juntos después del choque.'],
    [2, '¿Qué se conserva en un choque elástico?', 'La energía cinética y la cantidad de movimiento', 'Solo la energía cinética', 'Solo la cantidad de movimiento', 'Ninguna de las dos', 'En el inelástico solo se conserva la cantidad de movimiento.'],
    [2, 'En un choque inelástico, parte de la energía cinética…', 'se vuelve calor y deformación', 'desaparece sin más', 'se vuelve masa', 'se duplica', 'La energía no se destruye: se transforma.'],
    [2, 'Una bola choca de frente con otra igual que está quieta. El choque es elástico. ¿Qué pasa?', 'Intercambian velocidades', 'Se quedan pegadas', 'Las dos se detienen', 'Las dos rebotan hacia atrás', 'La que venía se detiene y la otra sale con esa velocidad.'],
    [1, '¿Cuál se parece más a un choque elástico?', 'Dos bolas de billar', 'Dos bolas de plastilina', 'Un carro contra un muro', 'Un huevo en el piso', 'Las bolas de billar casi no pierden energía.'],
  ],
];
