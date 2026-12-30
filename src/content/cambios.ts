/**
 * Lo que cambia en cada versión. El primero de la lista es el actual.
 * Numeración: 0.MAYOR.menor — la del medio sube cuando hay algo nuevo que se
 * nota, la última cuando solo son arreglos.
 */
export interface Cambio { v: string; fecha: string; titulo: string; puntos: string[] }

export const CAMBIOS: Cambio[] = [
  {
    v: '0.8.0', fecha: '2026-12-27', titulo: 'La sala de investigación',
    puntos: [
      'Los misterios ya no son una cuadrícula de botones: estás en una habitación, con tu aparato delante.',
      'Quien lleva el teléfono ve un teléfono de verdad, con su barra de estado, su hora y sus apps.',
      'Quien lleva el portátil ve una ventana de escritorio, con su barra de título.',
      'Un tablero de corcho compartido: cualquier pista, foto, mensaje o documento se fija con una chincheta.',
      'Las tarjetas se arrastran y se colocan, y el otro las ve moverse en el momento.',
      'Se unen dos con hilo rojo tocándolas, y se quita el hilo tocándolo.',
      'Papelitos amarillos para apuntar una sospecha, hasta 80 caracteres.',
      'La app no opina: no marca qué pistas valen ni avisa de nada. Lo que se cuelga lo decidís vosotros.',
      'El caso se resuelve desde la pared. Acertar la solución entera da 100 puntos a cada uno; llegar al final sin acertarla, 25.',
    ],
  },
  {
    v: '0.7.0', fecha: '2026-12-27', titulo: 'La bomba, en serio',
    puntos: [
      'Cinco niveles encadenados, de Recluta a Omega: menos tiempo, más módulos y menos margen de error en cada uno.',
      'Ocho tipos de módulo: cables, teclado de glifos, el botón, memoria de cuatro etapas, morse, ruedas, interruptores y desarmado cruzado.',
      'Manual completo con buscador que mira dentro de las reglas, no solo en los títulos.',
      'Las reglas se escriben una sola vez: de ahí salen el manual y la comprobación, así que no pueden contradecirse.',
      'Desde el nivel 3 los papeles se cambian a mitad de bomba: el que leía pasa a desarmar.',
      'La carcasa cuenta: número de serie, pilas y puertos cambian lo que dice el manual.',
      'Ganar da de 25 a 120 puntos según el nivel, más bonus si no hay ningún fallo, y aunque reviente quedan puntos por lo desarmado.',
      'Los tres misterios clásicos pasan a la interfaz de habitación: cada uno en un sitio, con candados cruzados e interrogatorios repartidos.',
    ],
  },
  {
    v: '0.6.0', fecha: '2026-12-27', titulo: 'Billar como debe ser',
    puntos: [
      'Mesa nueva: paño a elegir entre tres, diamantes en las bandas, troneras con fondo y bolas con brillo y número.',
      'Marcador arriba con las dos caras, el riel de bolas de cada uno y un reloj de 35 segundos por tiro.',
      'Al apuntar ves la línea punteada, la bola fantasma del contacto, por dónde sale la bola tocada y por dónde se va la blanca.',
      'Barra de fuerza: se baja para cargar y se suelta para tirar, con la marca del porcentaje.',
      'Efecto: eliges dónde golpear la blanca y hay corrida, retroceso y efecto lateral en las bandas.',
      'Ya no se mandan posiciones de bolas: viaja solo la intención del tiro y cada teléfono calcula lo mismo.',
      'Quien mira ve que el otro está apuntando, y al terminar las dos mesas quedan idénticas.',
      'Ganar la partida da 25 puntos y jugarla 5.',
      'Los tres misterios clásicos, al doble: 15 pistas en vez de 8, seis preguntas por sospechoso y de 25 a 45 minutos.',
      'Un servidor para probar en el PC sin gastar despliegues.',
    ],
  },
  {
    v: '0.5.0', fecha: '2026-12-27', titulo: 'El fin de semana',
    puntos: [
      'Un caso nuevo de una hora: uno registra el teléfono y el otro el portátil, con las apps como son de verdad.',
      'Mensajes, fotos, Instagram, Snapchat, correo, banco y ubicaciones, cada uno con su aspecto.',
      'Un buzón de voz que suena en un aparato mientras la transcripción sale en el otro.',
      'Candados cuya clave está en la otra pantalla, y uno en el que quien lee no es quien teclea.',
      'Lo que se recupera desde la copia vuelve de verdad al carrete del teléfono.',
      'Colorear: 48 dibujos nuevos y ahora se pinta tocando, no zona a zona.',
      'Un toque repetido ya no cuenta dos veces en ningún botón.',
      'Los puntos sirven para algo: abren colores, fondos, marcos y adornos del avatar.',
      'En iPhone, un aviso que explica cómo dejarla en la pantalla de inicio.',
    ],
  },
  {
    v: '0.4.0', fecha: '2026-12-27', titulo: 'Arcade de verdad',
    puntos: [
      'Billar a ocho bolas, con física real: apuntas arrastrando y el otro ve rodar las bolas en vivo.',
      'Cup pong: diez vasos, y si metes sigues tirando.',
      'Skeeball: nueve bolas, la del centro vale cien.',
      'Canasta: el aro se mueve después de cada tiro.',
      'Sopa de letras a contrarreloj, los dos en la misma rejilla.',
      'Anagramas: lo que encuentre cada uno queda oculto hasta el final, y las repetidas no puntúan.',
    ],
  },
  {
    v: '0.3.0', fecha: '2026-12-27', titulo: 'Que todo cuente',
    puntos: [
      'Las respuestas del otro ya no salen vacías en Adivina mi respuesta, ¿Qué tanto nos conocemos? y Dos verdades.',
      'Los puntos se cuentan bien, y se reparten aunque paséis rápido de pantalla.',
      'Siguiente ya no se salta una pregunta cuando los dos lo tocáis a la vez.',
      'Otra ronda os deja en la misma partida, y si uno la empieza el otro va detrás.',
      '649 frases nuevas: cada nivel pasó de unas diez a casi treinta.',
      'Las preguntas ya jugadas no vuelven a salir, y eso se recuerda en la sala, no en un teléfono.',
      'Nueve dibujos nuevos para colorear.',
      'Si la página se queda en blanco, se recupera sola.',
    ],
  },
  {
    v: '0.2.0', fecha: '2026-12-24', titulo: 'Arcade y mapas',
    puntos: [
      'Arcade: La bomba, Dos salidas y Las diferencias.',
      'Colorear juntos, con el relleno sincronizado.',
      'Cuánto hay entre los dos, medido en pasitos de hormiga.',
      'Un caso de misterio largo: el teléfono de Nico.',
      'Fotografías de verdad en las pruebas de los misterios.',
    ],
  },
  {
    v: '0.1.0', fecha: '2026-12-23', titulo: 'El principio',
    puntos: [
      'Salas privadas para dos, sin cuentas.',
      'Juegos, preguntas, retos, actividades creativas y románticas.',
      'Tres misterios y cuatro aventuras.',
      'Date Night, chat, temas y modo oscuro.',
    ],
  },
]

export const VERSION: string = typeof __VERSION__ === 'string' ? __VERSION__ : CAMBIOS[0].v
export const COMPILADO: string = typeof __BUILT__ === 'string' ? __BUILT__ : ''
