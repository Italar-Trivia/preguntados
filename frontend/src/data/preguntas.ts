/**
 * BANCO DE PREGUNTAS
 * ------------------
 * Para cambiar las preguntas, editá solo este archivo y volvé a publicar.
 *
 * Cada categoría tiene:
 *   - nombre: texto que aparece en la ruleta (corto, idealmente 1 o 2 palabras).
 *   - color:  color del gajo de la ruleta (formato #RRGGBB).
 *   - preguntas: lista de preguntas.
 *
 * Cada pregunta tiene:
 *   - pregunta:  el texto de la pregunta.
 *   - opciones:  4 respuestas. LA PRIMERA ES LA CORRECTA (en pantalla se mezclan).
 *   - dato:      texto que se muestra después de responder.
 *   - imagen:    (opcional) ruta de una imagen dentro de frontend/public,
 *                por ejemplo '/preguntas/banderas/b01.jpg'. Usá nombres de archivo
 *                neutros (b01, i01...) para que el nombre no delate la respuesta.
 *   - imagenAlt: (opcional) descripción de la imagen SIN revelar la respuesta.
 *
 * Una categoría sin preguntas no aparece en la ruleta hasta que se le carguen.
 */

export interface PreguntaFuente {
  pregunta: string
  opciones: [string, string, string, string]
  dato: string
  imagen?: string
  imagenAlt?: string
}

export interface CategoriaFuente {
  nombre: string
  color: string
  preguntas: PreguntaFuente[]
}

/** Atajo para las preguntas de banderas. */
function bandera(
  archivo: string,
  opciones: [string, string, string, string],
  dato: string,
  extension: 'jpg' | 'svg' = 'jpg',
): PreguntaFuente {
  return {
    pregunta: '¿De qué país es esta bandera?',
    opciones,
    dato,
    imagen: `/preguntas/banderas/${archivo}.${extension}`,
    imagenAlt: extension === 'jpg' ? 'Bandera de tela en un mástil' : 'Bandera a identificar',
  }
}

const ILUSTRACION = '/preguntas/ilustraciones'

/* ================================================================ DEPORTES */

const DEPORTES: PreguntaFuente[] = [
  {
    pregunta: '¿Cuántos jugadores puede tener como máximo un equipo de fútbol dentro de la cancha?',
    opciones: ['11', '10', '9', '12'],
    dato: 'Diez jugadores de campo más el arquero.',
  },
  {
    pregunta: '¿Cada cuántos años se juegan los Juegos Olímpicos de verano?',
    opciones: ['4', '2', '3', '5'],
    dato: 'Se juegan cada cuatro años, igual que el Mundial de fútbol.',
  },
  {
    pregunta: '¿Qué tenista argentino ganó Roland Garros en 2004?',
    opciones: ['Gastón Gaudio', 'Guillermo Coria', 'Guillermo Vilas', 'David Nalbandian'],
    dato: 'Le ganó la final a Guillermo Coria, en una definición entre argentinos.',
  },
  {
    pregunta: 'En el rugby de 15, ¿cuántos puntos vale un try común?',
    opciones: ['5', '3', '6', '4'],
    dato: 'Después del try se patea la conversión: si entra, suma 2 puntos más.',
  },
  {
    pregunta: '¿Quién fue el máximo goleador del Mundial de Qatar 2022?',
    opciones: ['Kylian Mbappé', 'Lionel Messi', 'Julián Álvarez', 'Olivier Giroud'],
    dato: 'Mbappé hizo 8 goles, con un hat-trick en la final; Messi hizo 7.',
  },
  {
    pregunta: '¿A qué altura está el aro de básquet?',
    opciones: ['3,05 m', '2,80 m', '3,20 m', '2,95 m'],
    dato: 'Equivale a 10 pies, la altura que fijó James Naismith en 1891.',
  },
  {
    pregunta: '¿Cuánto dura cada tiempo del alargue en un partido de fútbol?',
    opciones: ['15 minutos', '10 minutos', '20 minutos', '30 minutos'],
    dato: 'Son dos tiempos de 15 minutos; si sigue el empate, se patean penales.',
  },
  {
    pregunta: '¿En qué deporte se destacó Emanuel "Manu" Ginóbili?',
    opciones: ['Básquet', 'Tenis', 'Fútbol', 'Vóley'],
    dato: 'Ganó el oro olímpico en Atenas 2004 y cuatro títulos de la NBA con San Antonio.',
  },
  {
    pregunta: '¿Cómo se apoda a la selección argentina de rugby?',
    opciones: ['Los Pumas', 'Los Leones', 'Los Gladiadores', 'Los Cóndores'],
    dato: 'El apodo nació en una gira por Sudáfrica en 1965.',
  },
  {
    pregunta: '¿Cómo se apoda a la selección femenina argentina de hockey sobre césped?',
    opciones: ['Las Leonas', 'Las Panteras', 'Las Pumas', 'Las Águilas'],
    dato: '"Las Panteras" es el apodo de la selección femenina de vóley.',
  },
  {
    pregunta: '¿En qué estadio se jugó la final del Mundial 1978?',
    opciones: ['El Monumental', 'La Bombonera', 'El Cilindro de Avellaneda', 'El Gigante de Arroyito'],
    dato: 'Argentina le ganó 3 a 1 a Países Bajos en el alargue.',
  },
  {
    pregunta: '¿En qué año ganó la Argentina su segundo Mundial de fútbol?',
    opciones: ['1986', '1978', '1990', '2014'],
    dato: 'Fue en México 86, con Diego Maradona como capitán.',
  },
  {
    pregunta: '¿En qué Juegos Olímpicos ganó la Argentina su primer oro en fútbol masculino?',
    opciones: ['Atenas 2004', 'Pekín 2008', 'Atlanta 1996', 'Sídney 2000'],
    dato: 'Le ganó la final a Paraguay 1 a 0, con gol de Carlos Tevez. En Pekín 2008 repitió el oro.',
  },
  {
    pregunta: '¿Qué golfista argentino ganó el Masters de Augusta en 2009?',
    opciones: ['Ángel Cabrera', 'Roberto De Vicenzo', 'Andrés Romero', 'Emiliano Grillo'],
    dato: 'Cabrera también había ganado el US Open de 2007.',
  },
  {
    pregunta: '¿Qué jugador ganó más Balones de Oro en la historia?',
    opciones: ['Lionel Messi', 'Cristiano Ronaldo', 'Michel Platini', 'Johan Cruyff'],
    dato: 'Messi ganó ocho, el último en 2023.',
  },
  {
    pregunta: '¿En qué ciudad se jugaron los Juegos Olímpicos de 2024?',
    opciones: ['París', 'Londres', 'Tokio', 'Los Ángeles'],
    dato: 'París ya había organizado los Juegos en 1900 y 1924.',
  },
  {
    pregunta: '¿Qué piloto argentino fue cinco veces campeón de Fórmula 1?',
    opciones: [
      'Juan Manuel Fangio',
      'Carlos Reutemann',
      'Franco Colapinto',
      'José Froilán González',
    ],
    dato: 'Fangio ganó en 1951, 1954, 1955, 1956 y 1957.',
  },
  {
    pregunta: '¿Cuántos sets hay que ganar para llevarse un partido de vóley?',
    opciones: ['3', '2', '4', '5'],
    dato: 'Se juega al mejor de cinco sets; el quinto, o tie-break, va a 15 puntos.',
  },
  {
    pregunta: '¿Sobre qué superficie se juega el torneo de tenis Roland Garros?',
    opciones: ['Polvo de ladrillo', 'Césped', 'Cemento', 'Moqueta'],
    dato: 'Es el Grand Slam más importante sobre polvo de ladrillo.',
  },
  {
    pregunta: '¿Qué tenista argentino ganó el US Open en 2009?',
    opciones: ['Juan Martín del Potro', 'David Nalbandian', 'Guillermo Vilas', 'Gastón Gaudio'],
    dato: 'Le ganó la final a Roger Federer.',
  },
  {
    pregunta: '¿Qué club argentino es conocido como "el Xeneize"?',
    opciones: ['Boca Juniors', 'River Plate', 'Racing Club', 'Independiente'],
    dato: '"Xeneize" quiere decir genovés, por los inmigrantes del barrio de La Boca.',
  },
  {
    pregunta: '¿Qué club argentino ganó más veces la Copa Libertadores?',
    opciones: ['Independiente', 'Boca Juniors', 'River Plate', 'Estudiantes de La Plata'],
    dato: 'Independiente la ganó siete veces y es el máximo ganador del torneo.',
  },
  {
    pregunta: '¿En qué deporte ganó Paula Pareto la medalla de oro en Río 2016?',
    opciones: ['Judo', 'Boxeo', 'Taekwondo', 'Lucha'],
    dato: 'Fue la primera mujer argentina en ganar un oro olímpico individual.',
  },
  {
    pregunta: '¿Cuál es el deporte nacional de la Argentina?',
    opciones: ['El pato', 'El fútbol', 'El polo', 'El básquet'],
    dato: 'Fue declarado deporte nacional por decreto en 1953 y por ley en 2017.',
  },
  {
    pregunta: '¿Cuánto mide una maratón?',
    opciones: ['42,195 km', '40 km', '21 km', '50 km'],
    dato: 'La media maratón mide la mitad: 21,0975 km.',
  },
  {
    pregunta: '¿En qué deporte se hace un "home run"?',
    opciones: ['Béisbol', 'Golf', 'Hockey', 'Rugby'],
    dato: 'Se logra cuando el bateador recorre todas las bases en una sola jugada.',
  },
  {
    pregunta: '¿Quién fue el arquero titular de la Argentina en la final de Qatar 2022?',
    opciones: ['Emiliano Martínez', 'Franco Armani', 'Sergio Romero', 'Gerónimo Rulli'],
    dato: 'El "Dibu" ganó el Guante de Oro al mejor arquero del Mundial.',
  },
  {
    pregunta: 'En el básquet FIBA, ¿cuántos segundos tiene un equipo para lanzar al aro?',
    opciones: ['24', '30', '20', '35'],
    dato: 'Si no lanza antes de que se cumplan, pierde la posesión.',
  },
  {
    pregunta: 'En el rugby, ¿cuántos puntos vale un drop?',
    opciones: ['3', '2', '5', '1'],
    dato: 'Vale lo mismo que un penal convertido.',
  },
  {
    pregunta: '¿En qué deporte compiten Los Murciélagos, campeones mundiales?',
    opciones: ['Fútbol para ciegos', 'Básquet en silla de ruedas', 'Rugby', 'Handball'],
    dato: 'Ganaron varios Mundiales; el primero, en 2002.',
  },
]

/* ============================================ CULTURA GENERAL (Argentina) */

const CULTURA_GENERAL: PreguntaFuente[] = [
  {
    pregunta: '¿Quién presidió la Primera Junta de 1810?',
    opciones: ['Cornelio Saavedra', 'Mariano Moreno', 'Manuel Belgrano', 'Juan José Castelli'],
    dato: 'Mariano Moreno y Juan José Paso fueron sus secretarios.',
  },
  {
    pregunta: '¿En qué ciudad se declaró la Independencia en 1816?',
    opciones: ['San Miguel de Tucumán', 'Buenos Aires', 'Córdoba', 'Rosario'],
    dato: 'Fue el 9 de julio de 1816, en la Casa Histórica de Tucumán.',
  },
  {
    pregunta: '¿A orillas de qué río izó Belgrano la bandera por primera vez?',
    opciones: ['Paraná', 'Uruguay', 'Salado', 'Río de la Plata'],
    dato: 'Fue el 27 de febrero de 1812, junto a las baterías Libertad e Independencia.',
  },
  {
    pregunta: '¿En qué ciudad está el Monumento Nacional a la Bandera?',
    opciones: ['Rosario', 'Buenos Aires', 'Paraná', 'Santa Fe'],
    dato: 'Se inauguró el 20 de junio de 1957, Día de la Bandera.',
  },
  {
    pregunta: '¿Cuánto mide, aproximadamente, el Aconcagua?',
    opciones: ['6.960 m', '5.890 m', '7.450 m', '8.850 m'],
    dato: 'Está en Mendoza y es la montaña más alta de América.',
  },
  {
    pregunta: '¿Con qué país compartimos las Cataratas del Iguazú?',
    opciones: ['Brasil', 'Paraguay', 'Uruguay', 'Bolivia'],
    dato: 'La mayoría de los saltos están del lado argentino, en Misiones.',
  },
  {
    pregunta: '¿Quién escribió el "Martín Fierro"?',
    opciones: ['José Hernández', 'Domingo F. Sarmiento', 'Jorge Luis Borges', 'Esteban Echeverría'],
    dato: 'Por su nacimiento, el 10 de noviembre se celebra el Día de la Tradición.',
  },
  {
    pregunta: '¿Cuántas provincias tiene la Argentina?',
    opciones: ['23', '24', '22', '25'],
    dato: 'Son 23 provincias más la Ciudad Autónoma de Buenos Aires.',
  },
  {
    pregunta: '¿Quién fue el primer presidente constitucional de la Argentina?',
    opciones: ['Justo José de Urquiza', 'Bernardino Rivadavia', 'Bartolomé Mitre', 'Domingo F. Sarmiento'],
    dato: 'Asumió en 1854, tras la Constitución de 1853. Rivadavia había sido presidente en 1826, antes de esa Constitución.',
  },
  {
    pregunta: '¿En qué ciudad de Francia murió José de San Martín?',
    opciones: ['Boulogne-sur-Mer', 'París', 'Marsella', 'Burdeos'],
    dato: 'Murió el 17 de agosto de 1850; por eso ese día se lo recuerda.',
  },
  {
    pregunta: '¿Qué se celebra en la Argentina el 11 de septiembre?',
    opciones: ['Día del Maestro', 'Día de la Bandera', 'Día del Estudiante', 'Día de la Tradición'],
    dato: 'Recuerda la muerte de Domingo Faustino Sarmiento.',
  },
  {
    pregunta: '¿Qué médico argentino ganó el Premio Nobel de Medicina en 1947?',
    opciones: ['Bernardo Houssay', 'Luis F. Leloir', 'René Favaloro', 'César Milstein'],
    dato: 'Fue el primer latinoamericano en ganar un Nobel de ciencias.',
  },
  {
    pregunta: '¿Qué invento patentó Ladislao Biro en la Argentina en 1943?',
    opciones: ['El bolígrafo', 'El colectivo', 'El dulce de leche', 'La lapicera fuente'],
    dato: 'Por eso en la Argentina al bolígrafo le decimos "birome".',
  },
  {
    pregunta: '¿Qué argentino desarrolló el sistema de identificación por huellas dactilares usado en todo el mundo?',
    opciones: ['Juan Vucetich', 'Ladislao Biro', 'Bernardo Houssay', 'Florentino Ameghino'],
    dato: 'Lo desarrolló en la policía de La Plata a fines del siglo XIX.',
  },
  {
    pregunta: '¿Qué cirujano argentino desarrolló la técnica de bypass aortocoronario con vena safena?',
    opciones: ['René Favaloro', 'Bernardo Houssay', 'Arturo Illia', 'Ramón Carrillo'],
    dato: 'Lo hizo en la Cleveland Clinic de Estados Unidos, en 1967.',
  },
  {
    pregunta: '¿Cuál es la flor nacional argentina?',
    opciones: ['El ceibo', 'El jacarandá', 'El lapacho', 'La rosa'],
    dato: 'Fue declarada flor nacional en 1942.',
  },
  {
    pregunta: '¿Cuál es el ave nacional argentina?',
    opciones: ['El hornero', 'El cóndor', 'El ñandú', 'El benteveo'],
    dato: 'Es famoso por su nido de barro con forma de horno.',
  },
  {
    pregunta: '¿Qué escritor argentino escribió "El Aleph"?',
    opciones: ['Jorge Luis Borges', 'Julio Cortázar', 'Ernesto Sabato', 'Adolfo Bioy Casares'],
    dato: 'Es un libro de cuentos publicado en 1949.',
  },
  {
    pregunta: '¿Quién escribió la novela "Rayuela"?',
    opciones: ['Julio Cortázar', 'Jorge Luis Borges', 'Manuel Puig', 'Roberto Arlt'],
    dato: 'Se publicó en 1963 y se puede leer en distintos órdenes.',
  },
  {
    pregunta: '¿Cuál de los amigos de Mafalda sueña con tener una cadena de supermercados?',
    opciones: ['Manolito', 'Felipe', 'Miguelito', 'Guille'],
    dato: 'Trabaja en el almacén de su papá, don Manolo.',
  },
  {
    pregunta: '¿Cuál es la capital de la provincia de Santa Cruz?',
    opciones: ['Río Gallegos', 'El Calafate', 'Caleta Olivia', 'Puerto Deseado'],
    dato: 'Es la capital provincial más austral del territorio continental.',
  },
  {
    pregunta: '¿En qué provincia está el glaciar Perito Moreno?',
    opciones: ['Santa Cruz', 'Tierra del Fuego', 'Chubut', 'Río Negro'],
    dato: 'Está en el Parque Nacional Los Glaciares, cerca de El Calafate.',
  },
  {
    pregunta: '¿Quién fundó la ciudad de La Plata en 1882?',
    opciones: ['Dardo Rocha', 'Julio A. Roca', 'Bartolomé Mitre', 'Carlos Pellegrini'],
    dato: 'Era el gobernador bonaerense; la ciudad se creó para ser la capital provincial.',
  },
  {
    pregunta: '¿Qué se celebra el 10 de noviembre?',
    opciones: [
      'Día de la Tradición',
      'Día de la Soberanía Nacional',
      'Día del Maestro',
      'Día de la Bandera',
    ],
    dato: 'Recuerda el nacimiento de José Hernández, autor del "Martín Fierro".',
  },
  {
    pregunta: '¿En qué año volvió la democracia con la asunción de Raúl Alfonsín?',
    opciones: ['1983', '1976', '1989', '1973'],
    dato: 'Alfonsín asumió el 10 de diciembre de 1983.',
  },
  {
    pregunta: '¿Qué ciudad argentina es conocida como "La Docta"?',
    opciones: ['Córdoba', 'Mendoza', 'Salta', 'Tucumán'],
    dato: 'Por su universidad, fundada en 1613, la más antigua del país.',
  },
  {
    pregunta: '¿Qué ciudad argentina es conocida como "La Linda"?',
    opciones: ['Salta', 'Córdoba', 'San Juan', 'Bariloche'],
    dato: 'Es famosa por su arquitectura colonial y sus peñas folklóricas.',
  },
  {
    pregunta: '¿Cómo se llama este distintivo patrio?',
    opciones: ['La escarapela', 'La banda presidencial', 'El escudo', 'La bandera de ceremonia'],
    dato: 'Su día se celebra el 18 de mayo.',
    imagen: `${ILUSTRACION}/i01.jpg`,
    imagenAlt: 'Distintivo patrio celeste y blanco',
  },
  {
    pregunta: '¿Qué se recuerda en la Argentina el 2 de abril?',
    opciones: ['A los veteranos y caídos en Malvinas', 'La Soberanía Nacional', 'La Memoria por la Verdad y la Justicia', 'La Independencia'],
    dato: 'Recuerda el desembarco en las Islas Malvinas de 1982.',
  },
  {
    pregunta: '¿En qué provincia está la Quebrada de Humahuaca?',
    opciones: ['Jujuy', 'Salta', 'Catamarca', 'La Rioja'],
    dato: 'Es Patrimonio de la Humanidad desde 2003.',
  },
]

/* ================================================================== PAÍSES */

const PAISES: PreguntaFuente[] = [
  bandera('b01', ['Japón', 'Corea del Sur', 'China', 'Bangladés'], 'El círculo rojo representa al sol naciente.'),
  bandera('b02', ['Francia', 'Países Bajos', 'Rusia', 'Italia'], 'La "tricolor" azul, blanca y roja nació con la Revolución Francesa.'),
  bandera('b03', ['Italia', 'México', 'Irlanda', 'Hungría'], 'México tiene los mismos colores, pero con un escudo en el centro.'),
  bandera('b04', ['Alemania', 'Bélgica', 'España', 'Colombia'], 'Bélgica usa los mismos colores, pero en franjas verticales.'),
  bandera('b05', ['Suecia', 'Dinamarca', 'Noruega', 'Finlandia'], 'Los países nórdicos usan la cruz escandinava en sus banderas.'),
  bandera('b06', ['Suiza', 'Dinamarca', 'Austria', 'Georgia'], 'Es una de las dos únicas banderas nacionales cuadradas.'),
  bandera('b07', ['Chile', 'Cuba', 'Panamá', 'Costa Rica'], 'La estrella blanca se conoce como "la estrella solitaria".'),
  bandera('b08', ['Colombia', 'Venezuela', 'Bolivia', 'Armenia'], 'Venezuela usa los mismos colores, pero en franjas iguales y con estrellas.'),
  bandera('b09', ['Reino Unido', 'Australia', 'Nueva Zelanda', 'Islandia'], 'La "Union Jack" combina las cruces de Inglaterra, Escocia e Irlanda.'),
  bandera('b10', ['Noruega', 'Islandia', 'Dinamarca', 'Finlandia'], 'La de Islandia tiene los colores invertidos: fondo azul y cruz roja.'),
  bandera('b11', ['Ucrania', 'Suecia', 'Polonia', 'Rumania'], 'El azul representa el cielo y el amarillo, los campos de trigo.'),
  bandera('b12', ['Perú', 'Canadá', 'Austria', 'Letonia'], 'Austria y Letonia también son rojo-blanco-rojo, pero en franjas horizontales.'),
  {
    pregunta: '¿Cuál es la capital de Australia?',
    opciones: ['Canberra', 'Sídney', 'Melbourne', 'Perth'],
    dato: 'Canberra fue elegida capital para no favorecer a Sídney ni a Melbourne.',
  },
  {
    pregunta: '¿Cuál es el país más grande del mundo por superficie?',
    opciones: ['Rusia', 'Canadá', 'China', 'Estados Unidos'],
    dato: 'Rusia ocupa parte de Europa y de Asia.',
  },
  {
    pregunta: '¿Con cuántos países limita la Argentina?',
    opciones: ['5', '4', '6', '3'],
    dato: 'Chile, Bolivia, Paraguay, Brasil y Uruguay.',
  },
  {
    pregunta: '¿En qué país está la antigua ciudad de Petra?',
    opciones: ['Jordania', 'Egipto', 'Israel', 'Siria'],
    dato: 'Fue tallada en roca rosada hace más de 2.000 años.',
  },
  {
    pregunta: '¿Cuál es la capital de Canadá?',
    opciones: ['Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
    dato: 'Toronto es la ciudad más poblada, pero la capital es Ottawa.',
  },
  {
    pregunta: '¿Cuál es la capital de Brasil?',
    opciones: ['Brasilia', 'Río de Janeiro', 'San Pablo', 'Salvador'],
    dato: 'Brasilia fue construida especialmente para ser capital y se inauguró en 1960.',
  },
  {
    pregunta: '¿Cuál es el país más poblado del mundo?',
    opciones: ['India', 'China', 'Estados Unidos', 'Indonesia'],
    dato: 'India superó a China en 2023.',
  },
  {
    pregunta: '¿Cuál es la capital de Nueva Zelanda?',
    opciones: ['Wellington', 'Auckland', 'Christchurch', 'Sídney'],
    dato: 'Auckland es la ciudad más poblada, pero la capital es Wellington.',
  },
  {
    pregunta: '¿Cuál es el idioma oficial de Surinam?',
    opciones: ['Neerlandés', 'Inglés', 'Francés', 'Portugués'],
    dato: 'Fue colonia de los Países Bajos hasta 1975.',
  },
  {
    pregunta: '¿Cuál es la capital de Suiza?',
    opciones: ['Berna', 'Zúrich', 'Ginebra', 'Basilea'],
    dato: 'Zúrich es la ciudad más grande y Ginebra tiene muchos organismos internacionales.',
  },
  {
    pregunta: '¿En qué país está la ciudad de Marrakech?',
    opciones: ['Marruecos', 'Egipto', 'Túnez', 'Argelia'],
    dato: 'Es una de las cuatro ciudades imperiales de Marruecos.',
  },
  {
    pregunta: '¿Cuál es la moneda de Japón?',
    opciones: ['El yen', 'El won', 'El yuan', 'La rupia'],
    dato: 'El won es de Corea del Sur y el yuan, de China.',
  },
  {
    pregunta: '¿Qué río atraviesa la ciudad de Londres?',
    opciones: ['El Támesis', 'El Sena', 'El Danubio', 'El Rin'],
    dato: 'El Sena cruza París, y el Danubio, Viena y Budapest.',
  },
  {
    pregunta: '¿Cuál es la capital de Ecuador?',
    opciones: ['Quito', 'Guayaquil', 'Cuenca', 'Bogotá'],
    dato: 'Está a unos 2.850 metros de altura, muy cerca de la línea del ecuador.',
  },
  {
    pregunta: '¿Cuál es el país más chico del mundo?',
    opciones: ['Ciudad del Vaticano', 'Mónaco', 'San Marino', 'Liechtenstein'],
    dato: 'Mide menos de medio kilómetro cuadrado y está dentro de Roma.',
  },
  {
    pregunta: '¿Cuál de estos países NO limita con la Argentina?',
    opciones: ['Perú', 'Bolivia', 'Paraguay', 'Uruguay'],
    dato: 'Perú limita con Chile y Bolivia, pero no con la Argentina.',
  },
  {
    pregunta: '¿Cuál es la capital de Vietnam?',
    opciones: ['Hanói', 'Ciudad Ho Chi Minh', 'Bangkok', 'Nom Pen'],
    dato: 'Ciudad Ho Chi Minh, la antigua Saigón, es la más poblada.',
  },
  {
    pregunta: '¿Cuál es la capital de Turquía?',
    opciones: ['Ankara', 'Estambul', 'Esmirna', 'Antalya'],
    dato: 'Estambul es la ciudad más grande, pero la capital es Ankara desde 1923.',
  },
]

/* ================================================================= CIENCIA */

const CIENCIA: PreguntaFuente[] = [
  {
    pregunta: '¿Cuál es el elemento químico más abundante en el universo?',
    opciones: ['Hidrógeno', 'Helio', 'Oxígeno', 'Carbono'],
    dato: 'Cerca de las tres cuartas partes de la materia común es hidrógeno.',
  },
  {
    pregunta: '¿Cuál es el planeta más caliente del sistema solar?',
    opciones: ['Venus', 'Mercurio', 'Marte', 'Júpiter'],
    dato: 'Mercurio está más cerca del Sol, pero la atmósfera densa de Venus atrapa el calor.',
  },
  {
    pregunta: '¿A qué temperatura marcan lo mismo las escalas Celsius y Fahrenheit?',
    opciones: ['-40°', '0°', '-32°', '100°'],
    dato: '-40 °C equivale exactamente a -40 °F.',
  },
  {
    pregunta: '¿Qué gas absorben las plantas para hacer la fotosíntesis?',
    opciones: ['Dióxido de carbono', 'Oxígeno', 'Nitrógeno', 'Helio'],
    dato: 'Con luz solar y agua lo transforman en azúcares y liberan oxígeno.',
  },
  {
    pregunta: '¿Cuántos huesos tiene el cuerpo humano adulto?',
    opciones: ['206', '180', '250', '312'],
    dato: 'Al nacer tenemos más, pero varios se fusionan al crecer.',
  },
  {
    pregunta: '¿Cuál es el planeta más grande del sistema solar?',
    opciones: ['Júpiter', 'Saturno', 'Neptuno', 'La Tierra'],
    dato: 'En Júpiter entrarían más de 1.300 planetas como la Tierra.',
  },
  {
    pregunta: '¿Cuál es el órgano más grande del cuerpo humano?',
    opciones: ['La piel', 'El hígado', 'Los pulmones', 'El intestino'],
    dato: 'En un adulto cubre unos dos metros cuadrados.',
  },
  {
    pregunta: '¿Qué científico formuló la teoría de la relatividad?',
    opciones: ['Albert Einstein', 'Isaac Newton', 'Galileo Galilei', 'Charles Darwin'],
    dato: 'De ella sale la famosa fórmula E = mc².',
  },
  {
    pregunta: '¿Cuál es el símbolo químico del oro?',
    opciones: ['Au', 'Ag', 'Or', 'Go'],
    dato: 'Viene del latín "aurum". Ag es la plata.',
  },
  {
    pregunta: '¿Cuántos planetas tiene el sistema solar?',
    opciones: ['8', '9', '7', '10'],
    dato: 'Plutón dejó de considerarse planeta en 2006.',
  },
  {
    pregunta: '¿Cuál es la estrella más cercana a la Tierra?',
    opciones: ['El Sol', 'Alfa Centauri', 'Sirio', 'La estrella Polar'],
    dato: 'Después del Sol, la más cercana es Próxima Centauri.',
  },
  {
    pregunta: '¿Qué científico explicó la evolución por selección natural?',
    opciones: ['Charles Darwin', 'Gregor Mendel', 'Louis Pasteur', 'Isaac Newton'],
    dato: 'Publicó "El origen de las especies" en 1859.',
  },
  {
    pregunta: 'En las células de plantas y animales, ¿dónde se guarda principalmente el ADN?',
    opciones: ['En el núcleo', 'En la membrana', 'En el citoplasma', 'En la pared celular'],
    dato: 'El ADN tiene las instrucciones para el funcionamiento de la célula.',
  },
  {
    pregunta: '¿A qué velocidad aproximada viaja la luz?',
    opciones: ['300.000 km/s', '3.000 km/s', '30.000 km/s', '3.000.000 km/s'],
    dato: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra.',
  },
  {
    pregunta: '¿Quién formuló la ley de la gravitación universal?',
    opciones: ['Isaac Newton', 'Albert Einstein', 'Nicolás Copérnico', 'Marie Curie'],
    dato: 'Según la leyenda, se inspiró al ver caer una manzana.',
  },
  {
    pregunta: '¿Qué metal es líquido a temperatura ambiente?',
    opciones: ['Mercurio', 'Plomo', 'Estaño', 'Aluminio'],
    dato: 'Por eso se usaba en los termómetros antiguos.',
  },
  {
    pregunta: '¿Cuál es el hueso más largo del cuerpo humano?',
    opciones: ['El fémur', 'La tibia', 'El húmero', 'La columna'],
    dato: 'Está en el muslo, entre la cadera y la rodilla.',
  },
  {
    pregunta: '¿Cuál es el animal más grande que se conoce?',
    opciones: ['La ballena azul', 'El tiburón ballena', 'El elefante africano', 'El calamar gigante'],
    dato: 'Puede superar los 30 metros de largo.',
  },
  {
    pregunta: '¿Cuál es el símbolo químico del sodio?',
    opciones: ['Na', 'So', 'Sd', 'S'],
    dato: 'Viene del latín "natrium". La S es el azufre.',
  },
  {
    pregunta: '¿Cuántos dientes tiene un adulto, contando las muelas de juicio?',
    opciones: ['32', '28', '30', '36'],
    dato: 'Sin las muelas de juicio son 28.',
  },
  {
    pregunta: '¿Qué vitamina produce la piel al recibir luz solar?',
    opciones: ['Vitamina D', 'Vitamina C', 'Vitamina A', 'Vitamina B12'],
    dato: 'Ayuda a absorber el calcio y a fortalecer los huesos.',
  },
  {
    pregunta: 'Una solución acuosa con pH 7 (a 25 °C), ¿cómo es?',
    opciones: ['Neutra', 'Ácida', 'Básica', 'Oxidante'],
    dato: 'El agua pura tiene pH 7. Menos de 7 es ácido y más de 7, básico.',
  },
  {
    pregunta: '¿Cuánto tarda la Luna, aproximadamente, en dar una vuelta a la Tierra?',
    opciones: ['Alrededor de un mes', 'Un día', 'Una semana', 'Un año'],
    dato: 'Tarda unos 27 días; las fases, en cambio, se repiten cada 29 días y medio.',
  },
  {
    pregunta: '¿Qué científica ganó dos Premios Nobel en ciencias distintas?',
    opciones: ['Marie Curie', 'Rosalind Franklin', 'Lise Meitner', 'Ada Lovelace'],
    dato: 'Ganó el de Física en 1903 y el de Química en 1911.',
  },
  {
    pregunta: '¿Cuántas cavidades tiene el corazón humano?',
    opciones: ['4', '2', '3', '6'],
    dato: 'Dos aurículas y dos ventrículos.',
  },
  {
    pregunta: '¿Qué partícula del átomo tiene carga negativa?',
    opciones: ['El electrón', 'El protón', 'El neutrón', 'El positrón'],
    dato: 'El protón tiene carga positiva y el neutrón no tiene carga.',
  },
  {
    pregunta: '¿Cuál es el gas más abundante en el aire?',
    opciones: ['Nitrógeno', 'Oxígeno', 'Dióxido de carbono', 'Argón'],
    dato: 'Es cerca del 78 % del aire; el oxígeno, alrededor del 21 %.',
  },
  {
    pregunta: '¿Qué planeta es este?',
    opciones: ['Saturno', 'Júpiter', 'Neptuno', 'Urano'],
    dato: 'Sus anillos están formados por hielo y rocas.',
    imagen: `${ILUSTRACION}/i02.jpg`,
    imagenAlt: 'Planeta con anillos sobre un fondo oscuro',
  },
  {
    pregunta: '¿Qué hace falta para que se forme un arcoíris durante el día?',
    opciones: ['Sol y gotas de agua en el aire', 'Viento fuerte', 'Nubes de tormenta sin sol', 'Que sea de noche'],
    dato: 'Las gotas descomponen la luz del sol en sus colores, como un prisma.',
    imagen: `${ILUSTRACION}/i03.jpg`,
    imagenAlt: 'Arco de colores entre las nubes, sobre un campo',
  },
  {
    pregunta: '¿Qué representa este modelo?',
    opciones: ['Un átomo', 'Una célula', 'Una galaxia', 'Un virus'],
    dato: 'Es un modelo simplificado: el núcleo en el centro y los electrones alrededor.',
    imagen: `${ILUSTRACION}/i04.jpg`,
    imagenAlt: 'Maqueta de esferas de colores rodeadas por aros de alambre',
  },
]

/* ================================================================== MÚSICA */

const MUSICA: PreguntaFuente[] = [
  {
    pregunta: '¿Cómo se llama este conjunto de líneas donde se escriben las notas?',
    opciones: ['Pentagrama', 'Partitura', 'Compás', 'Clave'],
    dato: '"Penta" significa cinco en griego.',
    imagen: `${ILUSTRACION}/i05.jpg`,
    imagenAlt: 'Líneas paralelas con notas impresas en papel',
  },
  {
    pregunta: '¿Dónde nació el tango?',
    opciones: ['En el Río de la Plata', 'En España', 'En Cuba', 'En Brasil'],
    dato: 'Surgió a fines del siglo XIX entre Buenos Aires y Montevideo.',
  },
  {
    pregunta: '¿Qué instrumento tocaba Astor Piazzolla?',
    opciones: ['Bandoneón', 'Piano', 'Violín', 'Guitarra'],
    dato: 'Revolucionó el tango con lo que se llamó "nuevo tango".',
  },
  {
    pregunta: '¿Cuántas cuerdas tiene un charango?',
    opciones: ['10', '6', '8', '12'],
    dato: 'Tiene cinco pares de cuerdas.',
  },
  {
    pregunta: '¿Quién compuso la Quinta Sinfonía, famosa por sus cuatro notas iniciales?',
    opciones: ['Beethoven', 'Mozart', 'Bach', 'Chopin'],
    dato: 'Ludwig van Beethoven la estrenó en 1808.',
  },
  {
    pregunta: '¿Cuántos semitonos tiene una octava?',
    opciones: ['12', '7', '8', '10'],
    dato: 'Son las 12 teclas, blancas y negras, que hay entre un do y el siguiente.',
  },
  {
    pregunta: '¿De qué ciudad inglesa eran The Beatles?',
    opciones: ['Liverpool', 'Londres', 'Mánchester', 'Birmingham'],
    dato: 'Se formaron allí en 1960.',
  },
  {
    pregunta: '¿Dónde nació Freddie Mercury, el cantante de Queen?',
    opciones: ['En Zanzíbar (hoy Tanzania)', 'En Londres', 'En Bombay', 'En Nueva York'],
    dato: 'Nació en 1946 y pasó parte de su infancia en la India.',
  },
  {
    pregunta: '¿Cuál fue el último disco de estudio de Soda Stereo?',
    opciones: ['Sueño Stereo', 'Canción Animal', 'Signos', 'Doble Vida'],
    dato: 'Salió en 1995; la banda se despidió en 1997 con "El último concierto".',
  },
  {
    pregunta: '¿Con qué apodo se conocía a Carlos Gardel?',
    opciones: ['El Zorzal Criollo', 'El Polaco', 'El Flaco', 'El Indio'],
    dato: '"El Polaco" era Roberto Goyeneche y "El Flaco", Luis Alberto Spinetta.',
  },
  {
    pregunta: '¿En qué provincia nació Mercedes Sosa?',
    opciones: ['Tucumán', 'Salta', 'Santiago del Estero', 'Jujuy'],
    dato: 'Nació en San Miguel de Tucumán en 1935 y la apodaban "La Negra".',
  },
  {
    pregunta: '¿Qué instrumento de percusión típico del folklore se hace con un tronco hueco y cuero?',
    opciones: ['Bombo legüero', 'Cajón peruano', 'Pandereta', 'Timbal'],
    dato: 'Se dice que su sonido se escucha a una legua de distancia.',
  },
  {
    pregunta: '¿Cuál es el disco más vendido de Michael Jackson?',
    opciones: ['Thriller', 'Bad', 'Off the Wall', 'Dangerous'],
    dato: 'Salió en 1982 y es considerado el disco más vendido de la historia.',
  },
  {
    pregunta: '¿De qué país era Frédéric Chopin?',
    opciones: ['Polonia', 'Francia', 'Austria', 'Alemania'],
    dato: 'Nació cerca de Varsovia en 1810 y vivió sus últimos años en París.',
  },
  {
    pregunta: '¿En qué festival de 1969 tocó Jimi Hendrix su versión del himno de Estados Unidos?',
    opciones: ['Woodstock', 'Monterey', 'Isla de Wight', 'Altamont'],
    dato: 'Fue el último en tocar, la mañana del lunes, ante un público ya reducido.',
  },
  {
    pregunta: '¿En qué país se originó la cumbia?',
    opciones: ['Colombia', 'Argentina', 'México', 'Perú'],
    dato: 'Nació en la costa del Caribe colombiano.',
  },
  {
    pregunta: '¿Quién compuso "Las cuatro estaciones"?',
    opciones: ['Antonio Vivaldi', 'Wolfgang A. Mozart', 'Johann S. Bach', 'Georg F. Händel'],
    dato: 'Son cuatro conciertos para violín compuestos alrededor de 1720.',
  },
  {
    pregunta: '¿Con qué productor argentino grabó Shakira su famosa "Music Session #53"?',
    opciones: ['Bizarrap', 'Duki', 'Paulo Londra', 'Tiago PZK'],
    dato: 'Se publicó en enero de 2023 y rompió récords de reproducciones.',
  },
  {
    pregunta: '¿Qué danza folklórica argentina se baila con pañuelo?',
    opciones: ['La zamba', 'El malambo', 'El tango', 'El cuarteto'],
    dato: 'La pareja hace girar los pañuelos en un juego de conquista.',
  },
  {
    pregunta: '¿En qué provincia nació el cuarteto?',
    opciones: ['Córdoba', 'Santa Fe', 'Tucumán', 'Mendoza'],
    dato: 'Nació en los años 40 y tiene figuras como La Mona Jiménez y Rodrigo.',
  },
  {
    pregunta: '¿De qué región del país es típico el chamamé?',
    opciones: ['Del Litoral', 'De Cuyo', 'De la Patagonia', 'Del Noroeste'],
    dato: 'Es especialmente popular en Corrientes.',
  },
  {
    pregunta: '¿Qué instrumento tiene estas teclas?',
    opciones: ['Piano', 'Arpa', 'Xilofón', 'Órgano de boca'],
    dato: 'Las teclas negras dan los sostenidos y bemoles.',
    imagen: `${ILUSTRACION}/i06.jpg`,
    imagenAlt: 'Teclas blancas y negras',
  },
  {
    pregunta: '¿Cuántas teclas tiene un piano estándar?',
    opciones: ['88', '76', '100', '64'],
    dato: 'Son 52 blancas y 36 negras.',
  },
  {
    pregunta: '¿Cuál es el instrumento de cuerda más grande y grave de la orquesta?',
    opciones: ['Contrabajo', 'Violonchelo', 'Viola', 'Violín'],
    dato: 'Mide alrededor de dos metros y suele tocarse de pie.',
  },
  {
    pregunta: '¿Qué exintegrante de The Beatles canta "Imagine"?',
    opciones: ['John Lennon', 'Paul McCartney', 'Bob Dylan', 'Elton John'],
    dato: 'Se publicó en 1971 y Yoko Ono figura como coautora.',
  },
  {
    pregunta: '¿Con qué dúo se hizo conocido Charly García junto a Nito Mestre?',
    opciones: ['Sui Generis', 'Serú Girán', 'La Máquina de Hacer Pájaros', 'Almendra'],
    dato: 'Se despidieron en 1975 con un recital histórico en el Luna Park.',
  },
  {
    pregunta: '¿Qué músico argentino era conocido como "el Flaco"?',
    opciones: ['Luis Alberto Spinetta', 'Charly García', 'Fito Páez', 'León Gieco'],
    dato: 'Lideró bandas como Almendra, Pescado Rabioso e Invisible.',
  },
  {
    pregunta: '¿Quién compuso la canción "11 y 6"?',
    opciones: ['Fito Páez', 'Charly García', 'Andrés Calamaro', 'Abel Pintos'],
    dato: 'Es del disco "Giros", de 1985.',
  },
  {
    pregunta: '¿Cuántas cuerdas tiene un violín?',
    opciones: ['4', '5', '6', '3'],
    dato: 'Se afinan en sol, re, la y mi.',
  },
  {
    pregunta: '¿Qué banda grabó la canción en la que se basa el "Muchachos" del Mundial 2022?',
    opciones: ['La Mosca Tsé-Tsé', 'Los Palmeras', 'Los Auténticos Decadentes', 'Damas Gratis'],
    dato: 'Los hinchas le pusieron letra nueva a "Muchachos, esta noche me emborracho".',
  },
]

/* ============================================================== AGRICULTURA */

const AGRICULTURA: PreguntaFuente[] = [
  {
    pregunta: '¿Qué es la siembra directa?',
    opciones: [
      'Sembrar sin arar el suelo',
      'Sembrar a mano',
      'Sembrar solo en invierno',
      'Sembrar con riego por goteo',
    ],
    dato: 'Deja el rastrojo en superficie, cuida la humedad y reduce la erosión.',
  },
  {
    pregunta: '¿Qué elemento del aire fijan las leguminosas, como la soja, gracias a bacterias de sus raíces?',
    opciones: ['Nitrógeno', 'Potasio', 'Calcio', 'Hierro'],
    dato: 'Las bacterias viven en nódulos de las raíces y dejan ese nitrógeno disponible para la planta.',
  },
  {
    pregunta: '¿Cómo se llama la máquina que corta y trilla el grano en la cosecha?',
    opciones: ['Cosechadora', 'Sembradora', 'Pulverizadora', 'Enfardadora'],
    dato: 'En un solo paso corta la planta, separa el grano y lo guarda en la tolva.',
  },
  {
    pregunta: '¿Qué cultivo de flor amarilla grande se usa para hacer aceite?',
    opciones: ['Girasol', 'Sorgo', 'Cebada', 'Algodón'],
    dato: 'Argentina es uno de los principales productores de girasol del mundo.',
  },
  {
    pregunta: '¿Qué cereal es la base de la harina para hacer pan?',
    opciones: ['Trigo', 'Maíz', 'Arroz', 'Avena'],
    dato: 'En la Argentina el trigo se siembra en otoño-invierno y se cosecha a fin de año.',
  },
  {
    pregunta: '¿De qué cultivo es esta espiga?',
    opciones: ['Maíz', 'Sorgo', 'Trigo', 'Arroz'],
    dato: 'En el campo también se la llama mazorca o choclo.',
    imagen: `${ILUSTRACION}/i07.jpg`,
    imagenAlt: 'Espiga con hileras de granos amarillos, todavía unida a la planta',
  },
  {
    pregunta: '¿Cómo se llama esta forma de guardar granos en el campo?',
    opciones: ['Silobolsa', 'Silo australiano', 'Celda de acopio', 'Fardo'],
    dato: 'La bolsa se cierra sin aire, y así el grano se conserva por meses.',
    imagen: `${ILUSTRACION}/i08.jpg`,
    imagenAlt: 'Gran bolsa blanca acostada en el campo',
  },
  {
    pregunta: '¿Qué máquina es esta?',
    opciones: ['Pulverizadora autopropulsada', 'Cosechadora', 'Sembradora', 'Tolva autodescargable'],
    dato: 'Le dicen "mosquito" por sus patas altas y sus botalones largos.',
    imagen: `${ILUSTRACION}/i09.jpg`,
    imagenAlt: 'Máquina agrícola de ruedas altas con brazos extendidos sobre el cultivo',
  },
  {
    pregunta: '¿Qué insecto es este, aliado del productor porque come pulgones?',
    opciones: ['Vaquita de San Antonio', 'Chinche', 'Langosta', 'Gorgojo'],
    dato: 'Es un ejemplo de control biológico de plagas.',
    imagen: `${ILUSTRACION}/i10.jpg`,
    imagenAlt: 'Insecto rojo con manchas negras sobre una hoja',
  },
  {
    pregunta: '¿De qué producto es la Argentina el mayor exportador mundial?',
    opciones: ['Harina de soja', 'Trigo', 'Carne vacuna', 'Café'],
    dato: 'También lidera las exportaciones mundiales de aceite de soja.',
  },
  {
    pregunta: '¿Cómo se llama la gran llanura fértil donde se concentra la agricultura argentina?',
    opciones: ['Región pampeana', 'Región chaqueña', 'Patagonia', 'Puna'],
    dato: 'Abarca Buenos Aires y partes de Córdoba, Santa Fe, Entre Ríos y La Pampa.',
  },
  {
    pregunta: '¿Qué insecto forma grandes mangas que arrasan cultivos y reapareció en el país en 2015?',
    opciones: ['La langosta', 'La chinche verde', 'El pulgón', 'La vaquita de San Antonio'],
    dato: 'El Senasa monitorea las mangas para controlarlas a tiempo.',
  },
  {
    pregunta: '¿Qué insecto transmitió el achaparramiento que afectó al maíz en la campaña 2023/24?',
    opciones: ['La chicharrita', 'La isoca', 'La langosta', 'El picudo'],
    dato: 'Transmite un microorganismo que deja las plantas petisas y con espigas chicas.',
  },
  {
    pregunta: '¿Qué plaga chupa los granos de la soja mientras se forman?',
    opciones: ['Las chinches', 'Las langostas', 'Los trips', 'Los gorgojos'],
    dato: 'La chinche verde y la de la alfalfa están entre las más comunes.',
  },
  {
    pregunta: '¿Cómo se llama en el campo a las larvas de mariposas y polillas que comen hojas de los cultivos?',
    opciones: ['Isocas', 'Chinches', 'Trips', 'Pulgones'],
    dato: 'Por ejemplo, la isoca bolillera o la oruga militar.',
  },
  {
    pregunta: '¿Cómo se llama el carro que recibe el grano de la cosechadora en el lote y lo pasa al camión?',
    opciones: ['Tolva autodescargable', 'Acoplado playo', 'Embolsadora', 'Rastra'],
    dato: 'Evita que los camiones entren al lote y compacten el suelo.',
  },
  {
    pregunta: '¿Qué parte del tractor transmite la potencia del motor a implementos como una desmalezadora?',
    opciones: ['La toma de fuerza', 'El enganche de tres puntos', 'El radiador', 'El contrapeso'],
    dato: 'Es un eje estriado, en la parte trasera, que gira con el motor.',
  },
  {
    pregunta: '¿Cómo se llamó el primer tractor fabricado en serie en la Argentina, en 1952?',
    opciones: ['Pampa', 'Zanello', 'Rastrojero', 'Deutz'],
    dato: 'Lo fabricó la empresa estatal IAME, en Córdoba.',
  },
  {
    pregunta: '¿En qué estación se siembra la soja de primera en la región pampeana?',
    opciones: ['Primavera', 'Otoño', 'Invierno', 'Verano tardío'],
    dato: 'La soja de segunda se siembra después de cosechar el trigo, a fin de año.',
  },
  {
    pregunta: '¿Cómo se llama la cosecha de los cultivos de invierno, como el trigo y la cebada?',
    opciones: ['Cosecha fina', 'Cosecha gruesa', 'Cosecha temprana', 'Cosecha tardía'],
    dato: 'La gruesa es la de maíz, soja y girasol.',
  },
  {
    pregunta: '¿Para qué se usa principalmente la cebada cervecera?',
    opciones: ['Para hacer malta', 'Para hacer harina de pan', 'Para hacer aceite', 'Para hacer biodiésel'],
    dato: 'La malta es la base de la cerveza.',
  },
  {
    pregunta: '¿En qué provincias se cultiva la yerba mate en la Argentina?',
    opciones: ['Misiones y Corrientes', 'Salta y Jujuy', 'Chaco y Formosa', 'Tucumán y Catamarca'],
    dato: 'Misiones concentra la mayor parte de la producción.',
  },
  {
    pregunta: '¿Qué provincia produce más vino en la Argentina?',
    opciones: ['Mendoza', 'San Juan', 'Salta', 'La Rioja'],
    dato: 'El malbec es su cepa más emblemática.',
  },
  {
    pregunta: '¿Qué provincia es la principal productora de caña de azúcar?',
    opciones: ['Tucumán', 'Misiones', 'Corrientes', 'Santa Fe'],
    dato: 'La cosecha de la caña se llama zafra.',
  },
  {
    pregunta: '¿En qué zona se producen la mayoría de las peras y manzanas del país?',
    opciones: ['Alto Valle de Río Negro y Neuquén', 'Valle de Uco', 'Valle de Lerma', 'Valles Calchaquíes'],
    dato: 'La Argentina es uno de los grandes exportadores de peras del mundo.',
  },
  {
    pregunta: '¿Cuál de estas razas vacunas es de origen británico y muy común en la pampa?',
    opciones: ['Aberdeen Angus', 'Brahman', 'Holando Argentino', 'Nelore'],
    dato: 'El Hereford, otra raza británica, también es muy común.',
  },
  {
    pregunta: '¿Cómo se llama el engorde de ganado a corral con alimento balanceado?',
    opciones: ['Feedlot', 'Tambo', 'Pastoreo rotativo', 'Cría'],
    dato: 'En español también se le dice "engorde a corral".',
  },
  {
    pregunta: '¿Cómo se llama el establecimiento donde se ordeñan vacas para producir leche?',
    opciones: ['Tambo', 'Feedlot', 'Haras', 'Cabaña'],
    dato: 'Un haras cría caballos, y una cabaña, reproductores de raza.',
  },
  {
    pregunta: '¿En qué unidad se expresa habitualmente el rinde de un cultivo?',
    opciones: ['Quintales por hectárea', 'Litros por metro', 'Kilos por planta', 'Toneladas por mes'],
    dato: 'Un quintal son 100 kilos.',
  },
  {
    pregunta: '¿Cuántos metros cuadrados tiene una hectárea?',
    opciones: ['10.000', '1.000', '100.000', '5.000'],
    dato: 'Es un cuadrado de 100 por 100 metros.',
  },
  // Preguntas generales de la Trivia Despedida de Año 2026.
  {
    pregunta: '¿Qué es, en realidad, la fibra del algodón?',
    opciones: ['Pelos que crecen de la semilla', 'Pétalos secos de la flor', 'Hojas modificadas', 'La corteza del tallo'],
    dato: 'La desmotadora separa esa fibra de la semilla.',
  },
  {
    pregunta: 'En una pulverizadora, ¿qué se expresa en litros por hectárea (L/ha)?',
    opciones: ['El volumen de caldo aplicado', 'El consumo de gasoil', 'La capacidad del tanque', 'La velocidad de avance'],
    dato: 'El caldo es la mezcla de agua y producto que sale por los picos.',
  },
  {
    pregunta: '¿De qué país es originaria la marca John Deere?',
    opciones: ['Estados Unidos', 'Alemania', 'Canadá', 'Brasil'],
    dato: 'La empresa nació en 1837 en Illinois.',
  },
  {
    pregunta: '¿Cómo se llama el instrumento que mide la lluvia?',
    opciones: ['Pluviómetro', 'Barómetro', 'Anemómetro', 'Higrómetro'],
    dato: '1 mm de lluvia equivale a 1 litro por m².',
  },
]

/* ========================================================= NUESTRA EMPRESA */

/**
 * Preguntas BONUS: no están en la ruleta. Aparece una cada 10 preguntas
 * normales (ver GAME_RULES.bonusEvery) y suma 1 punto si se acierta.
 */
const NUESTRA_EMPRESA: PreguntaFuente[] = [
  {
    pregunta: '¿Cuál de estos cultivos NO hacemos?',
    opciones: ['Trigo sarraceno', 'Soja', 'Girasol', 'Algodón'],
    dato: 'Soja, girasol y algodón sí forman parte de nuestros cultivos.',
  },
  {
    pregunta: '¿Cuál es nuestro campo más grande?',
    opciones: ['La Hamburguesa – Las Charatas', 'La Candela', 'Las Parrillas', 'Curva Novoa'],
    dato: 'Suman 2.595 ha (La Hamburguesa 2.018 + Las Charatas 577). Le siguen La Candela con 1.919 ha, Las Parrillas con 1.169 y Curva Novoa con 655.',
  },
  {
    pregunta: 'El empleado con más antigüedad en la empresa, ¿hace cuántos años nos acompaña?',
    opciones: ['26 años', '18 años', '21 años', '30 años'],
    dato: 'Es Darío Maldonado, que nos acompaña hace 26 años.',
  },
  {
    pregunta: '¿Cuál es nuestro lote más grande?',
    opciones: ['Lote 12 – La Candela', 'Lote Sarmiento 1 – Luija', 'Lote 27 y 28 – Las Charatas', 'Lote Z-9 – Las Parrillas'],
    dato: 'Tiene 493 ha. Le siguen Sarmiento 1 (Luija) con 430 ha, 27 y 28 (Las Charatas) con 316 ha y Z-9 (Las Parrillas) con 302 ha.',
  },
  {
    pregunta: '¿Quién es el empleado con más antigüedad en la empresa?',
    opciones: ['Darío Maldonado', 'Beto Utz', 'Marcelo Sichlers', 'Marcelo Maldonado'],
    dato: 'Nos acompaña hace 26 años; entró 3 meses antes que Marcelo Sichlers.',
  },
]

/* ============================================================== CATEGORÍAS */

export const CATEGORIAS: CategoriaFuente[] = [
  { nombre: 'Deportes', color: '#ef5350', preguntas: DEPORTES },
  { nombre: 'Agricultura', color: '#7cb342', preguntas: AGRICULTURA },
  { nombre: 'Cultura General', color: '#ab47bc', preguntas: CULTURA_GENERAL },
  { nombre: 'Países', color: '#29b6f6', preguntas: PAISES },
  { nombre: 'Ciencia', color: '#f48fb1', preguntas: CIENCIA },
  { nombre: 'Música', color: '#ffa726', preguntas: MUSICA },
  // Categoría BONUS: no aparece en la ruleta (ver GAME_RULES.bonusCategory).
  { nombre: 'Nuestra Empresa', color: '#ffc94a', preguntas: NUESTRA_EMPRESA },
]
