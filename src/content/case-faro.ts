import type { PhoneCase } from './case-format'

/**
 * El faro de Punta Niebla, en formato de habitación.
 *
 * Uno se queda dentro del faro y el otro baja al pueblo. Ninguno de los dos
 * puede cerrarlo solo: la clave del archivo de la radio está en la libreta de
 * la cantina, y el candado del astillero solo lo abre quien está en el faro.
 */
export const casoFaro: PhoneCase = {
  id: 'faro',
  title: 'El faro de Punta Niebla',
  tagline: 'Una luz apagada, una hoja arrancada y cuatro personas que mienten sobre la hora.',
  minutes: 65,
  reloj: false,
  escena: { 1: 'El faro', 2: 'El pueblo' },

  intro:
    'La noche del 3 de noviembre el faro de Punta Niebla se apagó durante cuarenta minutos. Al amanecer encontraron a Mauro Celis, el farero, al pie de la escalera de caracol. Sobrevivió, pero no recuerda nada. Falta la hoja del cuaderno donde anotaba todo lo que entraba y salía del puerto. Tenéis hasta el mediodía, antes de que la marea borre el resto.',
  brief: {
    1: 'Tú te quedas en el faro. Tienes el cuaderno, la sala de máquinas, la escalera, el cuarto de Mauro y el archivo de la radio costera, que está cerrado.',
    2: 'Tú bajas al pueblo. Tienes la cantina, el astillero (con candado), capitanía, el muelle y la oficina de correos.',
  },

  apps: [
    { id: 'bitacora', name: 'Cuaderno', icon: 'libro', side: 1 },
    { id: 'maquinas', name: 'Sala de máquinas', icon: 'panel', side: 1 },
    { id: 'escalera', name: 'La escalera', icon: 'puerta', side: 1 },
    { id: 'cuarto', name: 'Cuarto de Mauro', icon: 'notas', side: 1 },
    { id: 'radioap', name: 'Radio costera', icon: 'radio', side: 1, lock: 'lock-radio' },

    { id: 'cantina', name: 'La cantina', icon: 'barra', side: 2 },
    { id: 'astillero', name: 'El astillero', icon: 'herramientas', side: 2, lock: 'lock-astillero' },
    { id: 'capitania', name: 'Capitanía', icon: 'registro', side: 2 },
    { id: 'muelle', name: 'El muelle', icon: 'barco', side: 2 },
    { id: 'correos', name: 'Correos', icon: 'correo', side: 2 },

  { id: 'testigos', name: 'Interrogatorios', icon: 'gente', side: 1 },
  { id: 'vecinos', name: 'Interrogatorios', icon: 'gente', side: 2 },
  ],

  entries: [
    // ——————————————————————— EL FARO ———————————————————————
    {
      id: 'hoja', app: 'bitacora', side: 1, title: 'Falta una hoja', when: 'arriba, junto a la mesa', pic: 'bitacora',
      text: 'Queda el borde dentado de una hoja arrancada. En la página de debajo, marcado a presión, se lee a contraluz: «23:40 — entra barco sin luces, matrícula tapada».',
      gives: ['hora2340', 'barco_oscuro'],
    },
    {
      id: 'margen', app: 'bitacora', side: 1, title: 'Números en el margen', como: 'apunte', needs: ['hora2340'],
      text: 'En los márgenes de las semanas anteriores hay números de casco apuntados a lápiz, de los barcos que Mauro veía repintados. Uno aparece tres veces, siempre subrayado: 4417.',
      gives: ['numero4417'],
    },
    {
      id: 'tres-semanas', app: 'bitacora', side: 1, title: 'Las últimas tres semanas',
      text: 'Desde mediados de octubre hay una anotación casi cada madrugada, siempre entre las once y media y la una. Mauro no dormía: esperaba.',
      gives: ['tres_semanas'],
    },
    {
      id: 'cuadro', app: 'maquinas', side: 1, title: 'El cuadro eléctrico', pic: 'bombilla',
      text: 'La lámpara no está fundida. Alguien bajó el interruptor general. Para llegar al cuadro hace falta la llave de esta sala, y Mauro no la lleva encima.',
      gives: ['cuadro_bajado', 'falta_llave'],
    },
    {
      id: 'abrigo', app: 'maquinas', side: 1, title: 'Un abrigo mojado', needs: ['cuadro_bajado'],
      text: 'Colgado detrás de la puerta hay un abrigo de hombre, todavía empapado. Es dos tallas más grande de lo que le vendría a Leire. En el puño derecho hay una mancha azul, seca y dura.',
      gives: ['abrigo_azul'],
    },
    {
      id: 'bidon', app: 'maquinas', side: 1, title: 'Un bidón de pintura',
      text: 'En el rincón hay medio bidón de pintura naval azul, de la misma que se usa en el astillero. Lleva aquí tiempo: la tapa está pegada por el óxido.',
      red: 'Mauro repintó la barandilla la primavera pasada y Ferrer le vendió lo que le sobraba. La pintura del faro no tiene nada que ver con la del primer escalón.',
    },
    {
      id: 'botas', app: 'escalera', side: 1, title: 'El primer escalón', pic: 'botas',
      text: 'Barro rojizo con restos de pintura naval azul, fresca. Ese barro solo está en el camino del astillero viejo; esa pintura, solo allí.',
      gives: ['pintura_azul'],
    },
    {
      id: 'reloj', app: 'escalera', side: 1, title: 'El reloj de pared', pic: 'reloj',
      text: 'Se paró a las 23:52 con el golpe. Mauro cayó a esa hora, no a medianoche como ha dicho todo el pueblo.',
      gives: ['hora2352'],
    },
    {
      id: 'baranda', app: 'escalera', side: 1, title: 'Un roce en la barandilla', needs: ['pintura_azul'],
      text: 'A la altura del hombro, a media escalera, la pintura de la barandilla está raspada en una franja corta. Alguien bajó deprisa rozando con algo que llevaba en el brazo.',
      gives: ['bajaron_algo'],
    },
    {
      id: 'carta', app: 'cuarto', side: 1, title: 'Una carta sin enviar', pic: 'carta',
      text: '«Llevo tres meses anotando lo que entra de madrugada. Si vuelvo a verlo, lo denuncio, aunque seas tú.» No tiene sobre ni destinatario.',
      gives: ['carta_aviso'],
    },
    {
      id: 'cajon', app: 'cuarto', side: 1, title: 'El cajón de abajo',
      text: 'Un talonario viejo donde Mauro apuntaba lo que prestaba. Media docena de nombres del pueblo, y al lado de cada uno, la fecha en que se lo devolvieron. Todos están saldados.',
      gives: ['nadie_le_debia'],
    },
    {
      id: 'foto-leire', app: 'cuarto', side: 1, title: 'Una foto en el marco',
      text: 'Leire con bata de laboratorio, sonriendo. Detrás de la foto, doblada, una carta de la universidad del 28 de octubre.',
      red: 'Le denegaron la beca del doctorado. Se va igual, pagándoselo ella. Lo de la casa le daba lo mismo: no la quiere.',
    },
    {
      id: 'llamada-2331', app: 'radioap', side: 1, title: 'Llamada de las 23:31', como: 'audio', segundos: 14,
      needs: ['radio_abierta'],
      transcripcion: [
        '— Costera, buenas noches.',
        '— Buenas. ¿El faro estará encendido toda la noche?',
        '— Como siempre, señora. ¿Espera a alguien?',
        '— No. Pregunto y ya está.',
      ],
      text: 'Voz de mujer, acento del norte. La operadora la reconoce: llama a menudo.',
      gives: ['llamada_mujer'],
    },
    {
      id: 'llamada-2347', app: 'radioap', side: 1, title: 'Llamada de las 23:47', como: 'audio', segundos: 6,
      needs: ['llamada_mujer'],
      transcripcion: ['— …ya está. No vuelvas a llamar por aquí.'],
      text: 'Seis segundos. Voz de hombre. Se corta sin que conteste nadie; alguien usó un equipo de barco muy cerca de la costa.',
      gives: ['voz_hombre'],
    },
    {
      id: 'silencio', app: 'radioap', side: 1, title: 'Cuarenta minutos sin nadie', needs: ['llamada_mujer'],
      text: 'Entre las 23:40 y las 00:20 no llamó nadie. En una noche de niebla, con el faro apagado, eso no pasa nunca: es cuando más se llama.',
      gives: ['silencio_raro'],
    },

    // ——————————————————————— EL PUEBLO ———————————————————————
    {
      id: 'delantal', app: 'cantina', side: 2, title: 'El delantal de detrás de la puerta', pic: 'llaves',
      text: 'En el bolsillo está el juego de llaves de la sala de máquinas del faro. El delantal cuelga a la vista y medio pueblo entra aquí a servirse café.',
      gives: ['llaves_delantal'],
    },
    {
      id: 'libreta-tere', app: 'cantina', side: 2, title: 'La libreta de las cuentas', como: 'apunte',
      text: 'Teresa apunta el género y, en el margen, los barcos que entran, con una letra pequeñísima. En la última página, entre dos sumas: «23:31 — llamé a la radio. Niebla cerrada».',
      gives: ['tere_apunta', 'hora2331'],
    },
    {
      id: 'foto-lupo', app: 'cantina', side: 2, title: 'Una foto pegada al espejo',
      text: 'Un chico con un jersey naranja, en la proa de una lancha. Debajo, escrito a mano: «Lupo, 2019». Teresa no habla de ella y nadie pregunta.',
      red: 'Su hijo. El mar se lo llevó en 2019 y nunca apareció. Por eso llama a la costera cada noche de niebla y por eso apunta todos los barcos que entran.',
    },
    {
      id: 'tere-vio', app: 'cantina', side: 2, title: 'Lo que Teresa no dijo al principio', needs: ['tere_apunta'],
      text: '«Vi pasar a Ferrer hacia el faro, pasada la media. Pensé que iba al astillero por el camino de arriba. No lo conté porque aquí todos nos conocemos y no quiero líos.»',
      gives: ['ferrer_paso'],
    },
    {
      id: 'pintura', app: 'astillero', side: 2, title: 'Recibo de pintura', pic: 'recibo', needs: ['astillero_abierto'],
      text: 'Cuarenta litros de pintura naval azul, pagados en efectivo el 2 de noviembre. El nombre está corrido por el agua; se distingue una «T» inicial.',
      gives: ['recibo_T'],
    },
    {
      id: 'cuentas', app: 'astillero', side: 2, title: 'Los libros', como: 'movimientos', needs: ['recibo_T'],
      apuntes: [
        { fecha: 'ene', concepto: 'Reparación declarada', importe: '1 trabajo' },
        { fecha: 'jun', concepto: 'Reparación declarada', importe: '1 trabajo' },
        { fecha: 'oct', concepto: 'Reparación declarada', importe: '1 trabajo' },
        { fecha: '2 años', concepto: 'Pintura comprada', importe: '11 cascos' },
      ],
      text: 'Tres trabajos declarados en dos años. Pintura para once cascos. Todo en efectivo, nada registrado.',
      gives: ['once_cascos'],
    },
    {
      id: 'casco', app: 'astillero', side: 2, title: 'El casco del cobertizo', needs: ['once_cascos'],
      text: 'Una lancha a medio repintar, tapada con una lona. Donde la capa nueva no llega del todo, se transparenta el número viejo: 4417.',
      gives: ['casco4417'],
    },
    {
      id: 'perdon', app: 'astillero', side: 2, title: 'Una deuda perdonada', needs: ['recibo_T'],
      text: 'En el talonario, con fecha del 1 de noviembre: tres meses de reparaciones de Bruno Vidal, tachados. Al lado, de puño y letra de Ferrer: «saldado, no hablamos más del tema».',
      gives: ['deuda_perdonada'],
    },
    {
      id: 'registro-noche', app: 'capitania', side: 2, title: 'El libro de entradas', como: 'apunte',
      text: 'La noche del 3 de noviembre entraron dos barcos: uno a las 21:10 y otro a las 02:40. A las 23:40 no consta ninguno. Según capitanía, ese barco no existió.',
      gives: ['nada_registrado'],
    },
    {
      id: 'matriculas', app: 'capitania', side: 2, title: 'Matrículas dadas de baja', needs: ['nada_registrado'],
      text: 'El 4417 figura dado de baja hace dos años: hundido en temporal frente al cabo. Nadie fue a buscarlo y el seguro pagó.',
      gives: ['4417_hundido'],
    },
    {
      id: 'obras', app: 'capitania', side: 2, title: 'Un permiso de obra nocturna',
      text: 'Hay un permiso firmado para trabajos de noche en el faro esa misma semana: cambio de cable en la sala de máquinas.',
      red: 'La obra se anuló quince días antes porque la empresa no vino. El permiso quedó en el archivo sin tachar. Nadie trabajó allí esa noche.',
    },
    {
      id: 'generador', app: 'muelle', side: 2, title: 'El generador de Bruno',
      text: 'Está fundido de verdad: el bobinado negro y el olor todavía en la sala de máquinas de la lancha. No se puede falsificar una avería así.',
      gives: ['generador_roto'],
    },
    {
      id: 'bruno-dice', app: 'muelle', side: 2, title: 'Lo que cuenta Bruno', needs: ['generador_roto'],
      text: '«Entré a oscuras porque no tenía luces, sí. Y vi el faro apagarse desde el agua, casi encallo. Si hubiera estado en tierra, ¿quién metía la lancha?»',
      gives: ['bruno_en_agua'],
    },
    {
      id: 'carta-leire', app: 'correos', side: 2, title: 'Carta devuelta', como: 'correo',
      de: 'Universidad — Becas de posgrado', asunto: 'Resolución de su solicitud',
      text: 'Dirigida a Leire Soto, al faro. Fechada el 28 de octubre. La resolución es negativa y el sobre está arrugado, como si lo hubieran leído muchas veces.',
      red: 'Le denegaron la beca. Se marcha igual, pagándoselo ella. No necesitaba la casa y no la quiere.',
    },
    {
      id: 'paquete', app: 'correos', side: 2, title: 'Un paquete certificado', needs: ['recibo_T'],
      text: 'El 4 de noviembre, a primera hora, Tomás Ferrer envió un sobre certificado a una dirección del interior. En la declaración de contenido puso: «documentación de embarcación».',
      gives: ['paquete_ferrer'],
    },

    // ——————————————— LO QUE DICEN ———————————————
    {
      id: 'int-tere-1', app: 'testigos', side: 1, title: 'Teresa Ocampo', when: 'Dueña de la cantina', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Dónde estaba a las 23:50?' },
        { de: 'el', t: 'Cerrando. Fregué el suelo, por eso el delantal estaba empapado.' },
        { de: 'ella', t: '¿Llamó usted a la radio costera?' },
        { de: 'el', t: 'Sí. Pregunto cada noche de niebla; tengo clientes que salen a faenar.' },
        { de: 'ella', t: '¿Por qué apunta los barcos?' },
        { de: 'el', t: 'Por costumbre. Mi hijo salía a faenar y nunca volvió; desde entonces los cuento.' },
      ],
      gives: ['dijo_tere_1'],
    },
    {
      id: 'int-tere-2', app: 'vecinos', side: 2, title: 'Teresa Ocampo', when: 'Dueña de la cantina', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Quién tiene acceso a sus llaves?' },
        { de: 'el', t: 'Medio pueblo. Cuelgo el delantal detrás de la puerta y nadie pregunta.' },
        { de: 'ella', t: '¿Discutió con Mauro?' },
        { de: 'el', t: 'Hace años. Me debía dinero y lo pagó. No tengo nada contra él.' },
        { de: 'ella', t: '¿Vio pasar a alguien hacia el faro?' },
        { de: 'el', t: 'A Ferrer, pasada la media. Pensé que iba al astillero. No dije nada porque no quiero líos.' },
      ],
      gives: ['dijo_tere_2'],
    },
    {
      id: 'int-tomas-1', app: 'testigos', side: 1, title: 'Tomás Ferrer', when: 'Dueño del astillero viejo', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Para qué compró la pintura?' },
        { de: 'el', t: 'Para repintar un casco. Un encargo privado, no doy nombres.' },
        { de: 'ella', t: '¿Conoce el barco sin luces?' },
        { de: 'el', t: 'No sé de qué me habla. En invierno entra y sale gente, no soy la autoridad.' },
        { de: 'ella', t: '¿Once cascos y tres trabajos?' },
        { de: 'el', t: 'Repinto por gusto. No todo lo que hago lo cobro, no es delito.' },
      ],
      gives: ['dijo_tomas_1'],
    },
    {
      id: 'int-tomas-2', app: 'vecinos', side: 2, title: 'Tomás Ferrer', when: 'Dueño del astillero viejo', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Esa noche estuvo en el astillero?' },
        { de: 'el', t: 'Hasta tarde. Solo. Nadie puede confirmarlo, ya lo sé.' },
        { de: 'ella', t: '¿Por qué el recibo estaba en el faro?' },
        { de: 'el', t: '¿En el faro? Eso no es posible. Yo guardo mis recibos en la oficina.' },
        { de: 'ella', t: '¿Por qué perdonó la deuda de Bruno?' },
        { de: 'el', t: 'Por lástima. El hombre tiene cuatro bocas y un motor fundido.' },
      ],
      gives: ['dijo_tomas_2'],
    },
    {
      id: 'int-leire-1', app: 'testigos', side: 1, title: 'Leire Soto', when: 'Sobrina de Mauro', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Dónde estaba esa noche?' },
        { de: 'el', t: 'En el faro, durmiendo arriba. Bajé al oír el golpe, pero ya estaba oscuro.' },
        { de: 'ella', t: '¿Sabía del cuaderno?' },
        { de: 'el', t: 'Claro. Mi tío lo enseñaba a todo el mundo. Era su orgullo y su problema.' },
        { de: 'ella', t: '¿Y la beca denegada?' },
        { de: 'el', t: 'Me la denegaron, sí. Me voy igual, pagando. No mato a mi tío por una casa.' },
      ],
      gives: ['dijo_leire_1'],
    },
    {
      id: 'int-leire-2', app: 'vecinos', side: 2, title: 'Leire Soto', when: 'Sobrina de Mauro', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Por qué tardó en pedir ayuda?' },
        { de: 'el', t: 'No tenía señal. Corrí hasta la cantina y estaba cerrada, con la luz encendida.' },
        { de: 'ella', t: '¿Hereda usted algo?' },
        { de: 'el', t: 'La casa, cuando él falte. No la quiero: me voy a hacer un doctorado fuera.' },
        { de: 'ella', t: '¿De quién es el abrigo de la sala de máquinas?' },
        { de: 'el', t: 'Mío no. A mí me llega por las rodillas, ese le queda a un hombre grande.' },
      ],
      gives: ['dijo_leire_2'],
    },
    {
      id: 'int-bruno-1', app: 'testigos', side: 1, title: 'Bruno Vidal', when: 'Patrón de pesca', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Entró su barco sin luces?' },
        { de: 'el', t: 'Se me fundió el generador. Entré a oscuras, sí, pero por avería.' },
        { de: 'ella', t: '¿Vio el faro apagado?' },
        { de: 'el', t: 'Lo vi apagarse desde el agua. Casi encallo. Juro que no estaba en tierra.' },
        { de: 'ella', t: '¿Ferrer le perdonó tres meses?' },
        { de: 'el', t: 'Me los perdonó el día uno. Me dijo que no habláramos más del tema y me fui contento.' },
      ],
      gives: ['dijo_bruno_1'],
    },
    {
      id: 'int-bruno-2', app: 'vecinos', side: 2, title: 'Bruno Vidal', when: 'Patrón de pesca', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Quién le arregla el barco?' },
        { de: 'el', t: 'Ferrer, en el astillero. Le debo tres meses y él lo sabe.' },
        { de: 'ella', t: '¿Mauro lo había denunciado antes?' },
        { de: 'el', t: 'Me avisó dos veces. Era severo, pero no mala persona. No tengo motivo.' },
        { de: 'ella', t: '¿Por qué no declaró el barco sin luces?' },
        { de: 'el', t: 'Porque el sin luces era yo. Entré averiado y callado, y por eso Mauro me apuntó.' },
      ],
      gives: ['dijo_bruno_2'],
    },
  ],

  locks: [
    {
      id: 'lock-radio', app: 'radioap',
      prompt: 'El archivo de la costera pide la hora exacta de la llamada que quieres oír',
      hint: 'En el faro no está. Alguien del pueblo llamó esa noche y lo dejó apuntado en su libreta, entre dos sumas.',
      answer: ['2331', '23:31', '23 31', '11:31'],
      gives: ['radio_abierta'],
    },
    {
      id: 'lock-astillero', app: 'astillero',
      prompt: 'La oficina del astillero tiene un candado de cuatro cifras',
      hint: 'Ferrer usa siempre el mismo número. Está subrayado tres veces en el margen del cuaderno del faro.',
      answer: ['4417'],
      gives: ['astillero_abierto'],
      // Lo teclea quien está en el faro: hasta que lo haga, el otro no entra.
      tecleaEl: 1,
    },
  ],

  links: [
    {
      id: 'l-pintura', needs: ['pintura_azul', 'recibo_T'],
      title: 'La pintura del escalón',
      text: 'El azul del primer escalón es pintura naval, fresca, de la que el astillero compró en efectivo el 2 de noviembre. Entre la compra y la noche del golpe pasó un día.',
      gives: ['pintura_encaja'],
    },
    {
      id: 'l-hora', needs: ['hora2352', 'ferrer_paso'],
      title: 'Las 23:52',
      text: 'El reloj se paró a las 23:52. Teresa vio pasar a Ferrer hacia el faro pasada la media. No llegó después del golpe: llegó antes.',
      gives: ['ferrer_a_esa_hora'],
    },
    {
      id: 'l-fantasma', needs: ['hora2340', 'nada_registrado'],
      title: 'Un barco que no existió',
      text: 'Mauro anotó un barco a las 23:40 con la matrícula tapada. Capitanía no registró ninguno. La única persona que lo vio entrar escribió la hoja que falta.',
      gives: ['barco_fantasma'],
    },
    {
      id: 'l-casco', needs: ['numero4417', 'casco4417'],
      title: 'El 4417',
      text: 'El número que Mauro subrayó tres veces en el margen es el que asoma bajo la capa nueva del cobertizo. Ese casco está dado de baja por hundido.',
      gives: ['prueba_casco'],
    },
    {
      id: 'l-llaves', needs: ['llaves_delantal', 'falta_llave'],
      title: 'Cómo se apagó la luz',
      text: 'Para bajar el cuadro hace falta la llave de la sala de máquinas, y esa llave cuelga en un delantal, detrás de una puerta por la que pasa medio pueblo. No hace falta forzar nada: hace falta saber dónde está.',
      gives: ['cualquiera_llaves'],
    },
    {
      id: 'l-abrigo', needs: ['abrigo_azul', 'once_cascos'],
      title: 'El puño azul',
      text: 'El abrigo de la sala de máquinas es de hombre y le queda grande a Leire. La mancha del puño es la misma pintura que el astillero compra por bidones y casi nunca declara.',
      gives: ['abrigo_de_el'],
    },
    {
      id: 'l-silencio', needs: ['silencio_raro', 'voz_hombre'],
      title: '«Ya está»',
      text: 'En cuarenta minutos de niebla con el faro apagado no llamó nadie, salvo seis segundos de voz de hombre a las 23:47 diciendo que ya estaba. Cinco minutos antes de que el reloj se parara.',
      gives: ['ya_esta'],
    },
  ],

  verdicts: [
    {
      id: 'v-quien', q: '¿Quién subió al faro esa noche?',
      options: ['Teresa Ocampo', 'Tomás Ferrer', 'Leire Soto', 'Bruno Vidal'],
      right: 1,
      why: 'El barro y la pintura del primer escalón son del astillero. El abrigo empapado de la sala de máquinas es de hombre y tiene el puño azul. Y Teresa lo vio pasar hacia el faro pasada la media.',
    },
    {
      id: 'v-porque', q: '¿A qué subió?',
      options: [
        'A cobrarle una deuda a Mauro',
        'A arrancar la hoja donde Mauro anotó la matrícula',
        'A quedarse con la casa del faro',
        'A reparar el cable de la sala de máquinas',
      ],
      right: 1,
      why: 'Mauro apuntó a las 23:40 un barco sin luces con la matrícula tapada. Esa hoja bastaba para acabar con él: tres trabajos declarados en dos años y pintura para once cascos.',
    },
    {
      id: 'v-luz', q: '¿Cómo consiguió apagar el faro?',
      options: [
        'Rompiendo la lámpara',
        'Cortando el cable de la calle',
        'Con las llaves que cuelgan en el delantal de la cantina',
        'Desde el cuadro del pueblo',
      ],
      right: 2,
      why: 'La lámpara no estaba fundida: alguien bajó el interruptor general, y para eso hace falta la llave de la sala de máquinas. Ese juego cuelga a la vista en la cantina.',
    },
    {
      id: 'v-hora', q: '¿Qué desmonta la versión de todos?',
      options: [
        'La llamada de las 23:31',
        'El generador fundido de Bruno',
        'El reloj parado a las 23:52',
        'El permiso de obra nocturna',
      ],
      right: 2,
      why: 'Todo el pueblo situó el golpe a medianoche. El reloj se paró con él a las 23:52, ocho minutos antes, cuando Ferrer ya estaba dentro.',
    },
    {
      id: 'v-negocio', q: '¿Qué hacía Ferrer con los barcos?',
      options: [
        'Los alquilaba sin seguro',
        'Los repintaba y los revendía dados de baja',
        'Los usaba para pescar de noche',
        'Los desguazaba por piezas',
      ],
      right: 1,
      why: 'El 4417 figura hundido hace dos años y el seguro pagó. Está en el cobertizo, a medio repintar. Dos días después del golpe, Ferrer envió por correo «documentación de embarcación».',
    },
  ],

  closing:
    'Tomás Ferrer subió al faro a las 23:40, cuando vio que Mauro había anotado la matrícula del barco que acababa de entrar. Cogió las llaves del delantal de la cantina al pasar, bajó el cuadro para que nadie mirara hacia arriba y subió a arrancar la hoja. Mauro lo encontró en lo alto de la escalera y cayó a las 23:52. A las 23:47, desde el agua, alguien había dicho por radio «ya está».\n\nLos otros tres no mentían por culpables. Teresa llama a la costera cada noche de niebla desde que el mar se llevó a su hijo en 2019, y apunta todos los barcos que entran por la misma razón. A Leire le habían denegado la beca una semana antes: se va igual, pagándoselo ella, y la casa del faro no la quiere. Bruno entró a oscuras porque tenía el generador fundido de verdad, y Ferrer le perdonó tres meses de deuda el día uno para que no hablara del tema. El permiso de obra nocturna llevaba quince días anulado y nadie lo tachó.',
}
