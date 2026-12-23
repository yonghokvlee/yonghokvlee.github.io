export type Palabra = { t: string; g?: string };
export type Categoria = { id: string; nombre: string; local: boolean; palabras: Palabra[] };

// Una palabra por línea o separadas por "/". Con "=" se agrega el significado.
const L = (s: string): Palabra[] =>
  s.split(/[\/\n]/).map((x) => x.trim()).filter(Boolean).map((x) => {
    const [t, g] = x.split('=').map((y) => y.trim());
    return g ? { t, g } : { t };
  });

export const CATEGORIAS: Categoria[] = [
  { id: 'comida', nombre: 'Comida chapina', local: true, palabras: L(`
Pepián / Kak'ik / Jocón / Hilachas / Shuco / Chuchito / Pache / Tamal colorado / Fiambre / Rellenitos
Mole de plátano / Atol de elote / Arroz con leche / Chiles rellenos / Tostada con guacamol / Garnachas / Dobladas / Enchilada / Revolcado / Caldo de gallina
Caldo de res / Subanik / Pinol / Tapado / Frijoles volteados / Plátanos fritos / Queso seco / Chirmol / Chicharrón / Carnitas
Longaniza / Carne asada / Pan con pollo / Champurradas / Xecas / Pan de manteca / Canillitas de leche / Cocadas / Bocadillo de coco / Torrejas
Buñuelos / Molletes / Mango con pepita / Elote asado / Elote loco / Granizada / Rosa de Jamaica / Horchata / Tamalitos de chipilín / Tayuyos`) },
  { id: 'lugares', nombre: 'Lugares de Guate', local: true, palabras: L(`
Tikal / Antigua Guatemala / Lago de Atitlán / Semuc Champey / Xela / Cobán / Esquipulas / Monterrico / Livingston / Río Dulce
Volcán de Pacaya / Volcán de Fuego / Acatenango / Tajumulco / Volcán de Agua / Chichicastenango / Panajachel / Huehuetenango / Quiriguá / Yaxhá
El Mirador / Isla de Flores / La Sexta Avenida / El Portalito / Palacio Nacional / Catedral Metropolitana / Mercado Central / Torre del Reformador / Mapa en Relieve / Zoológico La Aurora
El Trébol / El Obelisco / Cerro del Carmen / Arco de Santa Catalina / Cerro de la Cruz / Puerto San José / Puerto Barrios / Retalhuleu / Mazatenango / Escuintla
Chimaltenango / Sumpango / Totonicapán / Todos Santos / San Pedro La Laguna / Santiago Atitlán / Fuentes Georginas / Laguna de Chicabal / Castillo de San Felipe / Biotopo del Quetzal`) },
  { id: 'chapinismos', nombre: 'Chapinismos', local: true, palabras: L(`
Púchica = ¡Caramba! / Chilero = Muy bonito / Shute = Metido, entrometido / Patojo = Niño o muchacho / Pisto = Dinero / Canche = Rubio / Casaca = Mentira, cuento / Clavo = Problema / Colocho = Rizado / Cabal = Exacto
Chish = ¡Qué asco! / Caquero = Presumido / Chucho = Perro / Sho = ¡Silencio! / Chapuz = Arreglo mal hecho / Cuaje = Siesta / Chiviado = Apenado / Talishte = Duro, resistente / Chirmolero = Chismoso / Jalón = Llevar a alguien en carro
Choca = Moneda de 25 centavos / Len = Centavo / Chunche = Cosa cualquiera / Cuate = Amigo / Mara = Grupo de gente / Chamba = Trabajo / Güiro = Niño / Ishto = Niño travieso / Chompipe = Pavo / Traido = Novio
Embrocado = Boca abajo / Shuquero = Vendedor de shucos / Achimería = Cositas de venta / Bochinche = Alboroto / Chinear = Cargar a un bebé / Chaye = Pedazo de vidrio / Cachito = Un poquito / Casaquero = Mentiroso / Chipuste = Pedacito de algo / Pushito = Montoncito
Nítido = Excelente / Alagartado = Egoísta, tacaño / Codo = Tacaño / Mishito = Gatito / Cholco = Sin un diente / Chapín = Guatemalteco / Vonós = Vámonos / Muchá = Muchachos / Colazo = Mandado rápido / Pilas = Listo, inteligente`) },
  { id: 'tradiciones', nombre: 'Tradiciones', local: true, palabras: L(`
Barrilete gigante / Quema del Diablo / Alfombra de aserrín / Cucurucho / Procesión / Marimba / Convite / Palo Volador / Baile del Venado / Rabin Ajau
Baile de la Conquista / Torito de fuego / Antorcha de independencia / Desfile del 15 / Feria de Jocotenango / Rueda de Chicago / Lotería de feria / Cofradía / Güipil / Corte típico
Faja tejida / Telar de cintura / Tocoyal / Traje de Sololá / Muñeca quitapenas / Máscara de madera / Chirimía / Tambor y pito / Tun / Marcha fúnebre
Matraca / Incienso / Corozo / Domingo de Ramos / Bacalao de Semana Santa / Día de los Santos / Flor de muerto / Carrera de caballos / Carnaval / Cascarones con pica pica
Juego de trompo / Capirucho / Yoyo de madera / Cincos o canicas / Tenta / Arranca cebolla / Avioncito / Matado de piñata / La Llorona / El Sombrerón
El Cadejo / La Siguanaba / Tecún Umán / Popol Vuh / Ceremonia maya`) },
  { id: 'navidad', nombre: 'Navidad chapina', local: true, palabras: L(`
Ponche de frutas / Nacimiento / Tamal de Nochebuena / Cohetillos / Pinabete / Gusano de pino / Manzanilla / Pashte / Aserrín de colores / Posada
Caparazón de tortuga / Estrellitas / Volcancitos / Ametralladora de cohetes / Canchinflín / Bomba de mortero / Abrazo de medianoche / Estreno de Navidad / Niño Dios / Los Reyes Magos
Misa de Gallo / Villancico / Casita de cartón / Musgo / Pie de gallo / Luces de colores / Bricho / Uvas de Año Nuevo / Maleta de Año Nuevo / Calzón amarillo
Pierna horneada / Pavo relleno / Ensalada de manzana / Chocolate caliente / Pan de yemas / Aguinaldo / Convivio / Amigo secreto / Intercambio de regalos / Piñata de estrella
Robo del Niño / Velitas del 7 / Pastorela / Corona de Adviento / Bota navideña / Recalentado / Siesta del 25 / Cohetes a mediodía / Regalo repetido / Foto familiar`) },
  { id: 'calle', nombre: 'En la calle', local: true, palabras: L(`
Camioneta / Tuctuc / Ayudante de camioneta / Bocinazo / Tráfico de la Roosevelt / Túmulo / Semáforo / Pasarela / Mototaxi / Picop con gente
Carreta de helados / Campanita del heladero / Tienda de barrio / Tortillería / Puesto de atol / Mercado / Regateo / Bolsa con pajilla / Fresco en bolsa / Venta de periódicos
Puesto de dulces / Parque central / Lustre de zapatos / Vuelto en dulces / Parqueo / Cuidacarros / Bache / Aguacero / Paraguas roto / Ventanilla que no abre
Asiento para tres / Parrilla de bultos / Canasto en la cabeza / Bus lleno / Parada / Caites / Tapete en la banqueta / Megáfono / Carro del gas / Camión de la basura
Policía de tránsito / Garita / Barranco / Farmacia de turno / Panadería / Barbería / Cancha de fut / Chamusca / Pelota ponchada / Paletas de fruta`) },
  { id: 'casa', nombre: 'Casa de la abuela', local: false, palabras: L(`
Comal / Piedra de moler / Pila / Palangana / Jícara / Molinillo / Batidor de barro / Poyo de leña / Escoba / Hamaca
Mantel plástico / Florero / Santo en la pared / Foto de graduación / Calendario de panadería / Radio de pilas / Televisor viejo / Máquina de coser / Lata de galletas con hilos / Sillón con forro
Chancla voladora / Remedio de hierbas / Ungüento / Té de manzanilla / Cobija de tigre / Poncho de Momostenango / Ropero / Álbum de fotos / Reloj de pared / Maceta de lata
Gallinero / Tendedero / Paño de cocina / Servilleta bordada / Tortillera / Olla de frijoles / Colador / Vela / Fósforos / Llave escondida
Perico hablador / Gato dormido / Patio / Teja / Portón / Timbre / Cortina de flores / Delantal / Bolsa de bolsas / Vajilla de visita`) },
  { id: 'animales', nombre: 'Animales', local: false, palabras: L(`
Quetzal / Jaguar / Tucán / Mono aullador / Mono araña / Guacamaya / Pizote / Tepezcuintle / Danta / Manatí
Cocodrilo / Tortuga parlama / Iguana / Garrobo / Barba amarilla / Coralillo / Armadillo / Tacuazín / Mapache / Venado
Coche de monte / Ardilla / Conejo / Murciélago / Lechuza / Zopilote / Zanate / Colibrí / Chocoyo / Garza
Gallo / Gallina / Pato / Marrano / Vaca / Caballo / Burro / Chivo / Oveja / Gato
Zompopo de mayo / Luciérnaga / Mariposa / Cucaracha / Zancudo / Araña / Alacrán / Sapo / Cangrejo / Ballena`) },
  { id: 'oficios', nombre: 'Oficios y chambas', local: false, palabras: L(`
Piloto de bus / Panadero / Albañil / Sastre / Zapatero / Carpintero / Mecánico / Electricista / Plomero / Peluquero
Maestra / Enfermera / Doctor / Dentista / Veterinario / Bombero / Cartero / Guardián / Taxista / Repartidor en moto
Pescador / Caficultor / Tejedora / Marimbista / Alfarero / Herrero / Florista / Carnicero / Verdulera / Cocinera
Mesero / Cajero / Contador / Abogado / Arquitecto / Periodista / Locutor de radio / Fotógrafo / Árbitro / Portero de fut
Payaso / Mago / Cantante / Actor / Guía de turistas / Piloto de avión / Astronauta / Programador / Jardinero / Pintor`) },
  { id: 'mimica', nombre: 'Pura mímica', local: true, palabras: L(`
Tortear / Regatear en el mercado / Colgarse de la camioneta / Bailar marimba / Volar barrilete / Quebrar una piñata / Cargar en procesión / Comer elote con las manos / Subir el volcán / Espantar zancudos
Hacer cola en el banco / Manejar tuctuc / Quemar cohetillos / Lavar en la pila / Barrer la banqueta / Pelar un mango / Dormirse en el bus / Correr bajo el aguacero / Tomarse una selfie / Cambiar una llanta
Meter un gol / Fallar un penal / Bailar pegado / Cantar en la ducha / Buscar señal / Matar una cucaracha / Enchilarse / Picar cebolla / Moler maíz / Soplar el fogón
Chinear a un bebé / Bañar al chucho / Perseguir una gallina / Ordeñar una vaca / Remar en el lago / Tejer en telar / Hacer una alfombra / Tocar la chirimía / Partir una sandía / Chupar una paleta
Empujar el carro / Regañar con la chancla / Llorar con la novela / Pedir jalón / Esconder el regalo / Pisar un charco / Contar pisto / Estornudar fuerte / Comer algo muy caliente / Bajar cocos`) },
];
