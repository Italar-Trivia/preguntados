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
 *                por ejemplo '/preguntas/banderas/b01.svg'. Usá nombres de archivo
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
): PreguntaFuente {
  return {
    pregunta: '¿De qué país es esta bandera?',
    opciones,
    dato,
    imagen: `/preguntas/banderas/${archivo}.svg`,
    imagenAlt: 'Bandera a identificar',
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
    pregunta: '¿En qué deporte se juega el torneo de Wimbledon?',
    opciones: ['Tenis', 'Golf', 'Polo', 'Críquet'],
    dato: 'Es el torneo de tenis más antiguo del mundo y se juega sobre césped.',
  },
  {
    pregunta: 'En el rugby de 15, ¿cuántos puntos vale un try común?',
    opciones: ['5', '3', '6', '4'],
    dato: 'Después del try se patea la conversión: si entra, suma 2 puntos más.',
  },
  {
    pregunta: '¿Qué selección ganó el Mundial de fútbol de Qatar 2022?',
    opciones: ['Argentina', 'Francia', 'Croacia', 'Brasil'],
    dato: 'Argentina le ganó la final a Francia por penales.',
  },
  {
    pregunta: '¿Cuántos jugadores por equipo hay en una cancha de básquet?',
    opciones: ['5', '6', '7', '4'],
    dato: 'Cinco por equipo, y los cambios son ilimitados.',
  },
  {
    pregunta: '¿Cuánto dura un partido de fútbol, sin contar el tiempo adicionado ni el alargue?',
    opciones: ['90 minutos', '80 minutos', '100 minutos', '120 minutos'],
    dato: 'Son dos tiempos de 45 minutos, más lo que adicione el árbitro.',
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
    pregunta: '¿En qué país se jugó el Mundial de fútbol de 1978?',
    opciones: ['Argentina', 'México', 'España', 'Italia'],
    dato: 'Fue el primer Mundial que ganó la Argentina.',
  },
  {
    pregunta: '¿En qué año ganó la Argentina su segundo Mundial de fútbol?',
    opciones: ['1986', '1978', '1990', '2014'],
    dato: 'Fue en México 86, con Diego Maradona como capitán.',
  },
  {
    pregunta: '¿Cuántos anillos tiene la bandera olímpica?',
    opciones: ['5', '4', '6', '7'],
    dato: 'Representan la unión de los cinco continentes.',
  },
  {
    pregunta: '¿Cuántos hoyos tiene una cancha de golf completa?',
    opciones: ['18', '9', '12', '21'],
    dato: 'Muchas canchas chicas tienen 9 hoyos y se juegan dos vueltas.',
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
    pregunta: '¿Cuántos jugadores tiene un equipo de vóley en la cancha?',
    opciones: ['6', '5', '7', '8'],
    dato: 'Rotan de posición cada vez que recuperan el saque.',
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
    pregunta: '¿En cuántos cuartos se divide un partido de básquet?',
    opciones: ['4', '2', '3', '5'],
    dato: 'En las competencias FIBA cada cuarto dura 10 minutos.',
  },
  {
    pregunta: '¿Cuántos puntos vale un tiro de tres en el básquet?',
    opciones: ['3', '2', '4', '1'],
    dato: 'Se cobra cuando el lanzamiento sale desde detrás de la línea de triple.',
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
    pregunta: '¿Qué fecha patria recuerda a la Revolución de Mayo?',
    opciones: ['25 de mayo', '9 de julio', '20 de junio', '17 de agosto'],
    dato: 'El 25 de mayo de 1810 se formó el Primer Gobierno Patrio.',
  },
  {
    pregunta: '¿En qué ciudad se declaró la Independencia en 1816?',
    opciones: ['San Miguel de Tucumán', 'Buenos Aires', 'Córdoba', 'Rosario'],
    dato: 'Fue el 9 de julio de 1816, en la Casa Histórica de Tucumán.',
  },
  {
    pregunta: '¿Quién creó la bandera argentina?',
    opciones: ['Manuel Belgrano', 'José de San Martín', 'Domingo F. Sarmiento', 'Mariano Moreno'],
    dato: 'La izó por primera vez en 1812, a orillas del río Paraná.',
  },
  {
    pregunta: '¿En qué ciudad está el Monumento Nacional a la Bandera?',
    opciones: ['Rosario', 'Buenos Aires', 'Paraná', 'Santa Fe'],
    dato: 'Está a orillas del Paraná, cerca de donde Belgrano izó la bandera.',
  },
  {
    pregunta: '¿Cuál es la montaña más alta de la Argentina y de América?',
    opciones: ['Aconcagua', 'Ojos del Salado', 'Lanín', 'Fitz Roy'],
    dato: 'Está en Mendoza y mide casi 7.000 metros.',
  },
  {
    pregunta: '¿En qué provincia están las Cataratas del Iguazú?',
    opciones: ['Misiones', 'Corrientes', 'Entre Ríos', 'Formosa'],
    dato: 'Son una de las Siete Maravillas Naturales del mundo.',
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
    pregunta: '¿Cómo se llama la sede del Poder Ejecutivo nacional?',
    opciones: ['Casa Rosada', 'Cabildo', 'Palacio San Martín', 'Quinta de Olivos'],
    dato: 'Está frente a la Plaza de Mayo. Olivos es la residencia del presidente.',
  },
  {
    pregunta: '¿Qué día se recuerda al general José de San Martín?',
    opciones: ['17 de agosto', '20 de junio', '11 de septiembre', '12 de octubre'],
    dato: 'Es el aniversario de su muerte, en 1850, en Francia.',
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
    pregunta: '¿Qué personaje de historieta creó Quino?',
    opciones: ['Mafalda', 'Patoruzú', 'Isidoro Cañones', 'Clemente'],
    dato: 'Mafalda apareció por primera vez en 1964.',
  },
  {
    pregunta: '¿Cuál es la provincia más austral de la Argentina?',
    opciones: ['Tierra del Fuego', 'Santa Cruz', 'Chubut', 'Neuquén'],
    dato: 'Su capital, Ushuaia, es conocida como "la ciudad del fin del mundo".',
  },
  {
    pregunta: '¿En qué provincia está el glaciar Perito Moreno?',
    opciones: ['Santa Cruz', 'Tierra del Fuego', 'Chubut', 'Río Negro'],
    dato: 'Está en el Parque Nacional Los Glaciares, cerca de El Calafate.',
  },
  {
    pregunta: '¿Cuál es la capital de la provincia de Buenos Aires?',
    opciones: ['La Plata', 'Mar del Plata', 'Bahía Blanca', 'Ciudad de Buenos Aires'],
    dato: 'La Plata fue fundada en 1882 para ser la capital provincial.',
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
    imagen: `${ILUSTRACION}/i01.svg`,
    imagenAlt: 'Distintivo patrio celeste y blanco',
  },
  {
    pregunta: '¿Qué dulce argentino se hace cocinando leche con azúcar?',
    opciones: ['Dulce de leche', 'Alfajor', 'Mantecol', 'Pastafrola'],
    dato: 'Se usa en alfajores, panqueques y facturas.',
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
    pregunta: '¿En qué país están las pirámides de Guiza?',
    opciones: ['Egipto', 'México', 'Perú', 'Sudán'],
    dato: 'La Gran Pirámide es la única de las siete maravillas antiguas que sigue en pie.',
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
    pregunta: '¿En qué continente está Kenia?',
    opciones: ['África', 'Asia', 'Oceanía', 'América'],
    dato: 'Es famosa por sus safaris y sus corredores de fondo.',
  },
  {
    pregunta: '¿Cuál es el idioma oficial de Brasil?',
    opciones: ['Portugués', 'Español', 'Brasileño', 'Francés'],
    dato: 'Es el país con más hablantes de portugués del mundo.',
  },
  {
    pregunta: '¿Cuál es la capital de Japón?',
    opciones: ['Tokio', 'Kioto', 'Osaka', 'Pekín'],
    dato: 'Kioto fue la capital imperial durante más de mil años.',
  },
  {
    pregunta: '¿En qué país está Machu Picchu?',
    opciones: ['Perú', 'Bolivia', 'Ecuador', 'México'],
    dato: 'Es una ciudadela inca construida en el siglo XV.',
  },
  {
    pregunta: '¿Cuál es la moneda de Japón?',
    opciones: ['El yen', 'El won', 'El yuan', 'La rupia'],
    dato: 'El won es de Corea del Sur y el yuan, de China.',
  },
  {
    pregunta: '¿Qué país tiene forma de bota?',
    opciones: ['Italia', 'Grecia', 'Portugal', 'Chile'],
    dato: 'La "punta" de la bota casi toca la isla de Sicilia.',
  },
  {
    pregunta: '¿Cuál es la capital de Uruguay?',
    opciones: ['Montevideo', 'Punta del Este', 'Colonia', 'Salto'],
    dato: 'Está frente al Río de la Plata, igual que Buenos Aires.',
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
    pregunta: '¿Cuál es la capital de Estados Unidos?',
    opciones: ['Washington D. C.', 'Nueva York', 'Los Ángeles', 'Chicago'],
    dato: 'Nueva York es la ciudad más poblada, pero no la capital.',
  },
  {
    pregunta: '¿En qué país está la Torre Eiffel?',
    opciones: ['Francia', 'Bélgica', 'Italia', 'España'],
    dato: 'Se construyó para la Exposición Universal de París de 1889.',
  },
]

/* ================================================================= CIENCIA */

const CIENCIA: PreguntaFuente[] = [
  {
    pregunta: '¿Cuál es la fórmula química del agua?',
    opciones: ['H₂O', 'CO₂', 'O₂', 'NaCl'],
    dato: 'Dos átomos de hidrógeno y uno de oxígeno.',
  },
  {
    pregunta: '¿Qué planeta es conocido como el planeta rojo?',
    opciones: ['Marte', 'Júpiter', 'Venus', 'Saturno'],
    dato: 'Su color se debe al óxido de hierro de su superficie.',
  },
  {
    pregunta: '¿A qué temperatura hierve el agua a nivel del mar?',
    opciones: ['100 °C', '90 °C', '80 °C', '120 °C'],
    dato: 'En la altura hierve a menos temperatura porque baja la presión.',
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
    pregunta: '¿Cuál es el planeta más cercano al Sol?',
    opciones: ['Mercurio', 'Venus', 'Marte', 'La Tierra'],
    dato: 'Es también el planeta más chico del sistema solar.',
  },
  {
    pregunta: '¿Cuál es el hueso más largo del cuerpo humano?',
    opciones: ['El fémur', 'La tibia', 'El húmero', 'La columna'],
    dato: 'Está en el muslo, entre la cadera y la rodilla.',
  },
  {
    pregunta: '¿Qué tipo de animal es la ballena?',
    opciones: ['Mamífero', 'Pez', 'Reptil', 'Anfibio'],
    dato: 'Respira aire y amamanta a sus crías.',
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
    pregunta: '¿Qué instrumento se usa para ver cosas muy pequeñas?',
    opciones: ['El microscopio', 'El telescopio', 'El periscopio', 'El estetoscopio'],
    dato: 'El telescopio, en cambio, sirve para ver objetos lejanos.',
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
    pregunta: '¿Cuánto tarda la Tierra en dar una vuelta alrededor del Sol?',
    opciones: ['Un año', 'Un mes', 'Un día', 'Diez años'],
    dato: 'Unos 365 días y 6 horas; por eso existen los años bisiestos.',
  },
  {
    pregunta: '¿Qué órgano bombea la sangre por todo el cuerpo?',
    opciones: ['El corazón', 'Los pulmones', 'El hígado', 'Los riñones'],
    dato: 'Late unas 100.000 veces por día.',
  },
  {
    pregunta: '¿En qué estado está el agua cuando se congela?',
    opciones: ['Sólido', 'Líquido', 'Gaseoso', 'Plasma'],
    dato: 'El agua se congela a 0 °C.',
  },
  {
    pregunta: '¿Qué gas necesitamos respirar para vivir?',
    opciones: ['Oxígeno', 'Dióxido de carbono', 'Hidrógeno', 'Helio'],
    dato: 'Representa cerca del 21 % del aire.',
  },
  {
    pregunta: '¿Qué planeta es este?',
    opciones: ['Saturno', 'Júpiter', 'Neptuno', 'Urano'],
    dato: 'Sus anillos están formados por hielo y rocas.',
    imagen: `${ILUSTRACION}/i02.svg`,
    imagenAlt: 'Planeta a identificar',
  },
  {
    pregunta: '¿Qué hace falta para que se forme un arcoíris durante el día?',
    opciones: ['Sol y gotas de agua en el aire', 'Viento fuerte', 'Nubes de tormenta sin sol', 'Que sea de noche'],
    dato: 'Las gotas descomponen la luz del sol en sus colores, como un prisma.',
    imagen: `${ILUSTRACION}/i03.svg`,
    imagenAlt: 'Arcoíris sobre un cielo celeste',
  },
  {
    pregunta: '¿Qué representa este dibujo?',
    opciones: ['Un átomo', 'Una célula', 'Una galaxia', 'Un virus'],
    dato: 'Es un modelo simplificado: el núcleo en el centro y los electrones alrededor.',
    imagen: `${ILUSTRACION}/i04.svg`,
    imagenAlt: 'Dibujo científico a identificar',
  },
]

/* ================================================================== MÚSICA */

const MUSICA: PreguntaFuente[] = [
  {
    pregunta: '¿Cómo se llama este conjunto de líneas donde se escriben las notas?',
    opciones: ['Pentagrama', 'Partitura', 'Compás', 'Clave'],
    dato: '"Penta" significa cinco en griego.',
    imagen: `${ILUSTRACION}/i05.svg`,
    imagenAlt: 'Líneas con notas musicales',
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
    pregunta: '¿Cuántas cuerdas tiene una guitarra clásica?',
    opciones: ['6', '4', '5', '12'],
    dato: 'Hay guitarras de 12 cuerdas, pero la clásica tiene 6.',
  },
  {
    pregunta: '¿Quién compuso la Quinta Sinfonía, famosa por sus cuatro notas iniciales?',
    opciones: ['Beethoven', 'Mozart', 'Bach', 'Chopin'],
    dato: 'Ludwig van Beethoven la estrenó en 1808.',
  },
  {
    pregunta: '¿Cuántas notas naturales tiene la escala (do, re, mi...)?',
    opciones: ['7', '5', '8', '12'],
    dato: 'Do, re, mi, fa, sol, la y si.',
  },
  {
    pregunta: '¿Qué banda grabó "Hey Jude"?',
    opciones: ['The Beatles', 'The Rolling Stones', 'Queen', 'The Who'],
    dato: 'La escribió Paul McCartney en 1968.',
  },
  {
    pregunta: '¿Quién era el cantante de Queen?',
    opciones: ['Freddie Mercury', 'Mick Jagger', 'Elton John', 'David Bowie'],
    dato: 'Es recordado por canciones como "Bohemian Rhapsody".',
  },
  {
    pregunta: '¿Quién era el cantante de Soda Stereo?',
    opciones: ['Gustavo Cerati', 'Charly García', 'Fito Páez', 'Andrés Calamaro'],
    dato: 'Soda Stereo se formó en Buenos Aires en 1982.',
  },
  {
    pregunta: '¿Con qué apodo se conocía a Carlos Gardel?',
    opciones: ['El Zorzal Criollo', 'El Polaco', 'El Flaco', 'El Indio'],
    dato: '"El Polaco" era Roberto Goyeneche y "El Flaco", Luis Alberto Spinetta.',
  },
  {
    pregunta: '¿Qué cantante folklórica era conocida como "La Negra"?',
    opciones: ['Mercedes Sosa', 'Soledad Pastorutti', 'Teresa Parodi', 'Chabuca Granda'],
    dato: 'Nació en Tucumán y fue una de las grandes voces de Latinoamérica.',
  },
  {
    pregunta: '¿Qué instrumento de percusión típico del folklore se hace con un tronco hueco y cuero?',
    opciones: ['Bombo legüero', 'Cajón peruano', 'Pandereta', 'Timbal'],
    dato: 'Se dice que su sonido se escucha a una legua de distancia.',
  },
  {
    pregunta: '¿Quién es conocido como "el Rey del Pop"?',
    opciones: ['Michael Jackson', 'Elvis Presley', 'Prince', 'Madonna'],
    dato: '"Thriller" es uno de los discos más vendidos de la historia.',
  },
  {
    pregunta: '¿Cuántos músicos forman un cuarteto?',
    opciones: ['4', '3', '5', '6'],
    dato: 'Un trío tiene tres músicos y un quinteto, cinco.',
  },
  {
    pregunta: '¿Qué instrumento tocaba Jimi Hendrix?',
    opciones: ['Guitarra eléctrica', 'Batería', 'Bajo', 'Teclado'],
    dato: 'Es considerado uno de los mejores guitarristas de la historia.',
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
    imagen: `${ILUSTRACION}/i06.svg`,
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
    pregunta: '¿Qué banda de rock argentino lideraba el Indio Solari?',
    opciones: [
      'Patricio Rey y sus Redonditos de Ricota',
      'Soda Stereo',
      'Sumo',
      'Los Fabulosos Cadillacs',
    ],
    dato: 'Sus recitales eran famosos como "misas ricoteras".',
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
]

/* ============================================================== CATEGORÍAS */

export const CATEGORIAS: CategoriaFuente[] = [
  { nombre: 'Deportes', color: '#ef5350', preguntas: DEPORTES },
  { nombre: 'Agricultura', color: '#7cb342', preguntas: AGRICULTURA },
  { nombre: 'Cultura General', color: '#ab47bc', preguntas: CULTURA_GENERAL },
  { nombre: 'Países', color: '#29b6f6', preguntas: PAISES },
  { nombre: 'Ciencia', color: '#26a69a', preguntas: CIENCIA },
  { nombre: 'Música', color: '#ffa726', preguntas: MUSICA },
  {
    nombre: 'Nuestra Empresa',
    color: '#ffc94a',
    // Pendiente: cargar las preguntas sobre la empresa.
    preguntas: [],
  },
]
