import type { PhoneCase } from './case-format'

/**
 * «El fin de semana». Un teléfono y un portátil, dos personas registrando a la vez.
 *
 * Reglas que sigue este caso, por si sirve para escribir otros:
 *  · La app no explica nada. Lo que hay es material; lo que significa lo dicen ellos.
 *  · Cuatro hilos abiertos desde el principio; dos no llevan a ninguna parte.
 *  · Los candados se abren con algo que está en la otra pantalla, y en uno de ellos
 *    quien lee la pista no es quien teclea: hay que dictárselo.
 *  · Los callejones sin salida tienen explicación conmovedora, no tonta.
 */
export const casoFinde: PhoneCase = {
  id: 'finde',
  title: 'El fin de semana',
  tagline: 'Un teléfono, un portátil y tres semanas que no cuadran.',
  minutes: 60,
  intro: 'Nico dejó el teléfono cargando y se fue a la ducha. El portátil estaba abierto. Ustedes dos tienen hasta que salga.',
  brief: {
    1: 'Tienes el teléfono en la mano. Mensajes, fotos, llamadas y lo que haya en las redes.',
    2: 'Tienes el portátil. Correo, calendario, banco, ubicaciones y la copia de seguridad.',
  },

  apps: [
    { id: 'msg', name: 'Mensajes', icon: 'mensajes', side: 1, badge: '4' },
    { id: 'fotos', name: 'Fotos', icon: 'fotos', side: 1 },
    { id: 'insta', name: 'Instagram', icon: 'insta', side: 1 },
    { id: 'snap', name: 'Snapchat', icon: 'snap', side: 1, badge: '2' },
    { id: 'llam', name: 'Llamadas', icon: 'llamadas', side: 1 },
    { id: 'notas', name: 'Notas', icon: 'notas', side: 1 },
    { id: 'album', name: 'Privado', icon: 'album', side: 1, lock: 'pin-album' },

    { id: 'correo', name: 'Correo', icon: 'correo', side: 2, badge: '3' },
    { id: 'cal', name: 'Calendario', icon: 'calendario', side: 2 },
    { id: 'banca', name: 'Banco', icon: 'banca', side: 2 },
    { id: 'mapa', name: 'Ubicaciones', icon: 'mapa', side: 2 },
    { id: 'nube', name: 'Copia', icon: 'facturas', side: 2 },
    { id: 'desc', name: 'Descargas', icon: 'salud', side: 2, lock: 'clave-desc' },
  ],

  entries: [
    // ——— TELÉFONO · Mensajes ———
    {
      id: 'chat-mara', cara: 'perfil-mara', app: 'msg', side: 1, title: 'Mara', when: 'jueves, 23:41', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Sigue en pie lo del sábado?', h: '23:41' },
        { de: 'el', t: 'Sí. Salgo en el de las 7:10', h: '23:44' },
        { de: 'ella', t: 'Perfecto. Yo llego antes y voy preparando', h: '23:45' },
        { de: 'ella', t: 'Nico, en serio. A T no le digas nada todavía', h: '23:46' },
        { de: 'el', t: 'Que no. Tranquila', h: '23:52' },
      ],
      gives: ['sabado', 'mara', 'calla_T'],
    },
    {
      id: 'chat-dani', cara: 'perfil-dani', app: 'msg', side: 1, title: 'Dani', when: 'viernes, 18:02', como: 'chat',
      chat: [
        { de: 'el', t: 'Oye, ¿te queda sitio el finde?', h: '18:02' },
        { de: 'ella', t: 'Claro tío. La habitación de atrás', h: '18:09' },
        { de: 'ella', t: '¿Se lo has dicho ya?', h: '18:09' },
        { de: 'el', t: 'No', h: '18:14' },
        { de: 'ella', t: 'Nico.', h: '18:15' },
        { de: 'ella', t: 'Se lo tienes que decir', h: '18:15' },
        { de: 'el', t: 'Ya lo sé. Déjame hacerlo bien', h: '18:31' },
      ],
      gives: ['dani_sabe', 'habitacion'],
    },
    {
      id: 'chat-lucia', cara: 'perfil-lucia', app: 'msg', side: 1, title: 'Lucía', when: 'sábado, 09:12', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Ya estás allí?', h: '09:12' },
        { de: 'el', t: 'Llegando', h: '09:20' },
        { de: 'ella', t: 'Acuérdate de la medida. Si te equivocas no hay arreglo', h: '09:21' },
        { de: 'el', t: 'La tengo apuntada', h: '09:22' },
        { de: 'ella', t: 'Que no se te note nada esta semana, hermanito', h: '09:40' },
      ],
      gives: ['lucia_sabe', 'medida'],
    },
    {
      id: 'chat-mama', app: 'msg', side: 1, title: 'Mamá', when: 'domingo, 12:30', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Qué tal el trabajo, cariño?', h: '12:30' },
        { de: 'el', t: 'Bien, mucho lío', h: '14:02' },
        { de: 'ella', t: 'No te mates. ¿Comemos el jueves?', h: '14:03' },
        { de: 'el', t: 'El jueves no puedo, tengo reunión todo el día', h: '14:05' },
      ],
      gives: ['dice_trabajo'],
    },

    // ——— TELÉFONO · Fotos ———
    {
      id: 'carrete', app: 'fotos', side: 1, title: 'Carrete · este mes', como: 'rejilla',
      fotos: [
        { src: 'foto-anden', pie: 'sábado, 07:04', da: 'tren' },
        { src: 'foto-ventana', pie: 'sábado, 08:31' },
        { src: 'foto-taller', pie: 'sábado, 11:17', da: 'taller' },
        { src: 'foto-pulsera', pie: 'sábado, 11:40', da: 'pulsera' },
        { src: 'foto-llaves', pie: 'sábado, 19:55', da: 'recibo' },
        { src: 'foto-puerta', pie: 'sábado, 20:12' },
        { src: 'foto-hoguera', pie: 'domingo, 22:48' },
        { src: 'foto-bar', pie: 'viernes, 23:10' },
      ],
    },
    {
      id: 'f-ascensor', app: 'fotos', side: 1, title: 'Una suelta, sin fecha', como: 'foto',
      pic: 'foto-ascensor',
      text: 'Está fuera del carrete, en «recientes eliminadas». Un espejo de ascensor con madera oscura. Se le ve la manga y nada más.',
      gives: ['ascensor'], red: 'El ascensor es el del edificio de Dani. Subió con las manos llenas y se hizo la foto porque le hizo gracia verse cargado como una mula.',
    },
    {
      id: 'f-vestibulo', app: 'fotos', side: 1, title: 'Recibidor de un hotel', como: 'foto',
      pic: 'foto-vestibulo', when: 'sábado, 21:30',
      text: 'Mostrador, dos sillones, una planta. No hay nadie.',
      gives: ['hotel'],
    },
    {
      id: 'f-tarjeta', app: 'fotos', side: 1, title: 'Mesilla de noche', como: 'foto',
      pic: 'foto-tarjeta', when: 'sábado, 23:58', needs: ['hotel'],
      text: 'Una tarjeta blanca sin nada escrito y un teléfono boca abajo.',
      gives: ['tarjeta'], red: 'El hotel era para Mara, que venía de fuera y no iba a dormir en el taller. La tarjeta es la de su habitación, que él le subió porque ella estaba con las manos ocupadas.',
    },

    // Lo que el portátil devuelve aparece de verdad aquí, en el teléfono
    {
      id: 'recuperada-recibo', app: 'fotos', side: 1, title: 'Recuperada desde la copia', como: 'foto',
      pic: 'foto-llaves', needs: ['recibo_taller'],
      text: 'Ha vuelto al carrete. Ampliando, el papel pone «TALLER E. R.» y un importe de tres cifras que empieza por 5.',
      gives: ['recibo_en_mano'],
    },
    {
      id: 'recuperada-nota', app: 'fotos', side: 1, title: 'Nota recuperada', como: 'foto',
      pic: 'foto-nota', needs: ['nota_mano'],
      text: 'La letra se lee mejor en la pantalla grande. Aquí solo se distingue el final: «cuando lo tenga».',
      gives: ['nota_en_mano'],
    },

    // ——— TELÉFONO · Instagram ———
    {
      id: 'insta-perfil', app: 'insta', side: 1, title: 'Su perfil', como: 'rejilla',
      fotos: [
        { src: 'post-cena', pie: 'Los de siempre 🍷' },
        { src: 'post-concierto', pie: 'qué noche' },
        { src: 'post-balcon', pie: 'ventanas' },
        { src: 'post-perro', pie: 'el jefe' },
      ],
      text: 'Cuatro publicaciones este mes. Ninguna del fin de semana.',
      gives: ['insta_vacio'],
    },
    {
      id: 'insta-dm', cara: 'perfil-mara', app: 'insta', side: 1, title: 'Mensaje de Mara', when: 'domingo, 01:12', como: 'chat',
      chat: [
        { de: 'ella', t: 'No subas nada del taller, ¿vale?' },
        { de: 'el', t: 'Ya lo sé' },
        { de: 'ella', t: 'Que te conozco' },
      ],
      gives: ['no_subir'],
    },

    // ——— TELÉFONO · Snapchat ———
    {
      id: 'snap-1', app: 'snap', side: 1, title: 'Guardado · sábado 20:14', como: 'foto',
      pic: 'snap-puerta',
      text: 'Flash en un rellano oscuro. El número de la puerta queda medio tapado por una manga.',
      gives: ['puerta_num'], red: 'Es la puerta nueva de Dani. Se mudó en marzo y Nico le hizo la foto para mandársela a Lucía y que supiera el piso.',
    },
    {
      id: 'snap-2', app: 'snap', side: 1, title: 'Guardado · domingo 00:40', como: 'foto',
      pic: 'snap-mesa',
      text: 'Dos copas por la mitad y una caja oscura cerrada encima de la mesa.',
      gives: ['caja'],
    },
    {
      id: 'snap-3', app: 'snap', side: 1, title: 'Guardado · domingo 02:05', como: 'foto',
      pic: 'snap-coche',
      text: 'Dentro de un coche parado, de noche, con lluvia en el parabrisas. Una mano en la palanca.',
      gives: ['coche_noche'], red: 'A las dos de la mañana se quedó dormido en el coche esperando a que pasara la tormenta, porque Dani vive a media hora y no quería conducir con esa agua.',
    },

    // ——— TELÉFONO · Llamadas ———
    {
      id: 'llamadas', app: 'llam', side: 1, title: 'Recientes', como: 'apunte',
      text: 'Tomás · 3 perdidas · lunes 09:02, 09:40, 11:15\nTomás · saliente 1 min · lunes 11:20\nElena (taller) · 4 llamadas esta semana\nMara · 9 llamadas este mes\nLucía · ayer, 41 min',
      gives: ['tomas_llama', 'elena_existe'],
    },
    {
      id: 'buzon', cara: 'perfil-tomas', app: 'llam', side: 1, title: 'Buzón de voz · Tomás', como: 'audio',
      segundos: 26, needs: ['tomas_llama'],
      text: 'Un mensaje sin oír, de hace nueve días. Se oye mal.',
      transcripcion: [
        'Nico, soy Tomás.',
        'Mira, ya sé que no es fácil…',
        '…pero llevas tres semanas sin pasarte por aquí a firmar.',
        'El finiquito está desde el día dos.',
        'Llámame, hombre. Que no pasa nada.',
      ],
      gives: ['finiquito'],
    },

    // ——— TELÉFONO · Notas ———
    {
      id: 'nota-medidas', app: 'notas', side: 1, title: 'Sin título', como: 'apunte',
      text: '52\nblanco, no amarillo\nla piedra de la abuela va en el centro\npreguntar si se puede antes del 14',
      gives: ['nota_52'],
    },
    {
      id: 'nota-clave', app: 'notas', side: 1, title: 'Cosas', como: 'apunte',
      text: 'wifi casa: lacasaazul\ncandado maleta: 0417\ncarpeta portátil: el mes y el año en que nos conocimos, sin espacios\n\ncomprar pilas',
      gives: ['pista_desc'],
    },

    // ——— TELÉFONO · Álbum privado (tras el candado) ———
    {
      id: 'album-proceso', app: 'album', side: 1, title: 'Catorce fotos del mismo día', como: 'rejilla',
      text: 'Todas del sábado, todas del taller, todas de lo mismo desde ángulos distintos.',
      fotos: [
        { src: 'foto-pulsera', pie: 'antes de tocarla' },
        { src: 'foto-taller', pie: '11:17' },
        { src: 'foto-nota', pie: 'la medida, por si acaso' },
      ],
      gives: ['album_fotos'],
    },
    {
      id: 'album-ensayo', app: 'album', side: 1, title: 'Nota de voz transcrita', como: 'apunte',
      text: 'intento 1 — «hay algo que llevo tiempo»… no\nintento 2 — empezar por la mala, que si no no me sale\nintento 3 — no digas la palabra despido. di «me quedé sin»\nintento 4 — decirlo mirándola. nada de hacerlo en la cocina\n\nacordarse: no llorar primero',
      gives: ['ensayo'],
    },
    {
      id: 'album-abuela', app: 'album', side: 1, title: 'Una foto vieja, escaneada', como: 'foto',
      pic: 'perfil-elena',
      text: 'No es Elena. Es la abuela de Nico, a la misma edad y en una cocina parecida. Lleva la pulsera puesta.',
      gives: ['abuela'],
    },

    // ——— PORTÁTIL · Correo ———
    {
      id: 'mail-tomas', cara: 'perfil-tomas', app: 'correo', side: 2, title: 'Baja voluntaria — documentación', como: 'correo',
      de: 'Tomás Arce', asunto: 'Baja voluntaria — documentación', when: 'hace 22 días',
      text: 'Nico,\n\nTe adjunto lo que te dije. Está todo preparado desde el día 2; solo falta que vengas a firmar y te llevas el finiquito.\n\nQue conste que esto no lo decidí yo solo y que me parece una pena. Si necesitas una carta para donde sea, me la pides.\n\nUn abrazo,\nTomás',
      gives: ['despido'],
    },
    {
      id: 'mail-elena', cara: 'perfil-elena', app: 'correo', side: 2, title: 'Presupuesto · pieza única', como: 'correo',
      de: 'Taller Elena Roldán', asunto: 'Presupuesto · pieza única', when: 'hace 18 días',
      text: 'Buenos días, Nico:\n\nConfirmado lo que hablamos por teléfono. Con el material que me trae se puede hacer sin fundirlo todo: se conserva la piedra central y se rehace el aro.\n\nSon 1.150 €. La mitad al empezar y el resto al recoger. Necesito la medida exacta antes del día 14 o no llego.\n\nUn saludo,\nElena',
      gives: ['presupuesto', 'elena_taller'],
    },
    {
      id: 'mail-tren', app: 'correo', side: 2, title: 'Tu billete · 2 viajeros', como: 'correo',
      de: 'Renfe', asunto: 'Tu billete · 2 viajeros', when: 'hace 9 días',
      text: 'Sábado 14 · 07:10 · Chamartín → Costa\nViajeros: 2\nVuelta: domingo 15 · 21:05 · 1 viajero\n\nNo es necesario imprimir este correo.',
      gives: ['dos_billetes', 'vuelta_solo'],
    },
    {
      id: 'mail-banco', app: 'correo', side: 2, title: 'Aviso de disposición', como: 'correo',
      de: 'Tu banco', asunto: 'Aviso de disposición en efectivo', when: 'hace 17 días',
      text: 'Se ha realizado una disposición de 575,00 € en cajero automático.\n\nSi no reconoce esta operación, contacte con nosotros.',
      gives: ['aviso_575'],
    },

    // ——— PORTÁTIL · Calendario ———
    {
      id: 'cal-mes', app: 'cal', side: 2, title: 'Este mes', como: 'apunte',
      text: 'Lunes a viernes · 09:00 · Reunión de equipo (se repite)\nSábado 14 · todo el día · (sin título)\nDomingo 15 · 21:05 · vuelta\nJueves 19 · 20:00 · ANIVERSARIO — no inventarte nada\nViernes 20 · 18:00 · recoger',
      gives: ['cal_sabado', 'aniversario', 'recoger', 'reunion_diaria'],
    },
    {
      id: 'cal-aniversario', app: 'cal', side: 2, title: 'Aniversario · detalle', como: 'apunte',
      needs: ['aniversario'],
      text: 'Jueves 19 a las 20:00.\nNota del evento: «cuatro años. 19·06».\nSe repite cada año desde hace cuatro.',
      gives: ['fecha_1906'],
    },

    // ——— PORTÁTIL · Banco ———
    {
      id: 'banco', app: 'banca', side: 2, title: 'Últimos movimientos', como: 'movimientos',
      apuntes: [
        { fecha: '02', concepto: 'NÓMINA — ARCE Y ASOCIADOS', importe: '+2.410,00' },
        { fecha: '02', concepto: 'TRANSFERENCIA RECIBIDA — ARCE Y ASOCIADOS', importe: '+4.880,00' },
        { fecha: '05', concepto: 'CAJERO', importe: '−575,00' },
        { fecha: '09', concepto: 'RENFE', importe: '−96,40' },
        { fecha: '12', concepto: 'CAJERO', importe: '−575,00' },
        { fecha: '14', concepto: 'HOTEL MIRAMAR', importe: '−84,00' },
        { fecha: '14', concepto: 'BAR EL ANCLA', importe: '−31,20' },
        { fecha: '20', concepto: 'PENDIENTE — 575,00', importe: '' },
      ],
      gives: ['movimientos', 'ingreso_raro', 'hotel_pagado'],
    },

    // ——— PORTÁTIL · Ubicaciones ———
    {
      id: 'mapa', app: 'mapa', side: 2, title: 'Dónde estuvo el teléfono', como: 'apunte',
      text: 'Lunes a viernes, 09:00 a 18:00 · Casa (últimas tres semanas)\nAntes de eso · Oficina, todos los días\nSábado 14 · Estación, 06:48 · Costa, 10:30 · Taller, 11:00 a 19:30\nSábado 14 · Hotel Miramar, 21:20 a 21:50\nSábado 14 · calle Miralpeix 8, desde las 22:10\nDomingo 15 · Playa, 22:30',
      gives: ['en_casa', 'taller_horas', 'miralpeix'],
    },

    // ——— PORTÁTIL · Copia ———
    {
      id: 'nube-borradas', app: 'nube', side: 2, title: 'Eliminadas hace 6 días', como: 'apunte',
      text: 'Se borraron tres fotos del teléfono. La copia todavía las tiene.\n\n· Un recibo\n· Una nota escrita a mano\n· Un espejo de ascensor\n\nAl abrirlas aquí vuelven al carrete del teléfono.',
      gives: ['puede_restaurar'],
    },
    {
      id: 'nube-recibo', app: 'nube', side: 2, title: 'Recibo recuperado', como: 'foto',
      pic: 'foto-llaves', needs: ['puede_restaurar'],
      text: 'El papel está doblado y la impresión salió corrida. Se lee «TALLER E. R.» y un importe que empieza por 5.',
      gives: ['recibo_taller'],
    },
    {
      id: 'nube-nota', app: 'nube', side: 2, title: 'Nota recuperada', como: 'foto',
      pic: 'foto-nota', needs: ['puede_restaurar'],
      text: 'Letra apretada, azul. Se distingue «perdona» en la primera línea y «cuando lo tenga» en la última.',
      gives: ['nota_mano'],
    },

    // ——— PORTÁTIL · Descargas (con candado) ———
    {
      id: 'desc-factura', app: 'desc', side: 2, title: 'factura-final.pdf', como: 'correo',
      de: 'Taller Elena Roldán', asunto: 'Factura 2026/118',
      text: 'Concepto: transformación de pulsera en anillo. Montaje de piedra propia.\nMaterial aportado por el cliente: una pulsera de plata con piedra central.\n\nTotal: 1.150,00 €\nA cuenta: 1.150,00 €\nPendiente: 0,00 €\n\nRecogida: viernes 20.',
      gives: ['factura'],
    },
    {
      id: 'desc-carta', app: 'desc', side: 2, title: 'para-el-jueves.txt', como: 'apunte',
      text: 'borrador 4\n\nno sé por dónde empezar esto así que empiezo por lo peor: llevo tres semanas sin trabajo y no te lo he dicho.\n\nme daba miedo que pensaras que no podíamos, justo este año. así que cogí el finiquito y lo metí en lo único que no quería retrasar más.\n\nla piedra es de mi abuela. el resto lo ha hecho Elena, que tiene setenta años y unas manos que ya quisiera yo.\n\nel jueves te lo doy todo junto: la noticia mala y la pregunta.',
      gives: ['carta'],
    },
  ],

  locks: [
    {
      id: 'pin-album', app: 'album',
      prompt: 'El álbum «Privado» pide cuatro cifras',
      hint: 'No está en el teléfono. Está en algo que se repite cada año en el portátil.',
      answer: ['1906', '19 06', '19/06'],
      gives: ['album_abierto'],
    },
    {
      id: 'clave-desc', app: 'desc',
      prompt: 'La carpeta de descargas pide una contraseña',
      hint: 'La regla para formarla está escrita en las notas del teléfono. La respuesta, en el calendario.',
      answer: ['junio2022', 'junio 2022', '062022'],
      gives: ['desc_abierto'],
      tecleaEl: 2,
    },
  ],

  links: [
    {
      id: 'x-dos',
      needs: ['tren', 'dos_billetes'],
      title: 'No fue solo',
      text: 'La foto del andén es de las 07:04. El billete es de las 07:10 y pone dos viajeros. La vuelta, un viajero.',
      gives: ['fue_con_alguien'],
    },
    {
      id: 'x-dinero',
      needs: ['movimientos', 'presupuesto'],
      title: 'La cuenta sale',
      text: 'Dos retiradas de 575 y una tercera pendiente. 575 por dos es 1.150, que es exactamente el presupuesto de Elena.',
      gives: ['dinero_taller'],
    },
    {
      id: 'x-medida',
      needs: ['medida', 'nota_52'],
      title: 'Cincuenta y dos',
      text: 'Lucía le recuerda la medida y le dice que si se equivoca no hay arreglo. En las notas hay un 52, un «blanco, no amarillo» y una piedra que va en el centro.',
      gives: ['es_anillo'],
    },
    {
      id: 'x-trabajo',
      needs: ['reunion_diaria', 'en_casa'],
      title: 'Tres semanas de reuniones en el salón',
      text: 'El calendario repite una reunión de equipo cada mañana. El teléfono lleva tres semanas sin salir de casa en horario de oficina.',
      gives: ['miente_trabajo'],
    },
    {
      id: 'x-finiquito',
      needs: ['despido', 'ingreso_raro'],
      title: 'De dónde salió el dinero',
      text: 'La transferencia del día 2 de Arce y Asociados no es una nómina: es el finiquito del que habla Tomás.',
      gives: ['dinero_finiquito'],
    },
    {
      id: 'x-mara',
      needs: ['mara', 'calla_T', 'despido'],
      title: 'La T no era quien parecía',
      text: '«A T no le digas nada todavía.» Mara no hablaba de ti. Hablaba de Tomás, que llevaba nueve días intentando que Nico fuera a firmar.',
      gives: ['t_es_tomas'],
    },
    {
      id: 'x-hotel',
      needs: ['hotel_pagado', 'fue_con_alguien', 'taller_horas'],
      title: 'Una habitación, dos sitios distintos',
      text: 'El hotel se pagó a las 21:20 y a las 22:10 el teléfono ya estaba en Miralpeix 8. Quien durmió en el Miramar no fue él.',
      gives: ['hotel_de_ella'],
    },
    {
      id: 'x-ensayo',
      needs: ['ensayo', 'despido'],
      title: 'Lo ensayó cuatro veces',
      text: 'En el álbum hay cuatro intentos de decir lo mismo. En todos empieza por lo del trabajo, y en ninguno le sale.',
      gives: ['le_costaba'],
    },
    {
      id: 'x-pulsera',
      needs: ['pulsera', 'factura'],
      title: 'Lo que entró y lo que sale',
      text: 'La foto de la pulsera es del sábado a las 11:40, en el taller. La factura dice: transformación de pulsera en anillo, material aportado por el cliente.',
      gives: ['resuelto'],
    },
  ],

  verdicts: [
    {
      id: 'v1', q: '¿Hubo alguien más?',
      options: ['Sí, Mara', 'Sí, pero no Mara', 'No', 'No se puede saber'],
      right: 2,
      why: 'Mara fue con él a la costa y durmió en el hotel que él pagó, pero estaba ayudándole. El sábado entero lo pasó en el taller de Elena.',
    },
    {
      id: 'v2', q: '¿Qué se hizo con la pulsera de la abuela?',
      options: ['La vendió', 'La empeñó', 'La regaló', 'La convirtió en un anillo'],
      right: 3,
      why: 'La factura lo dice entero: transformación de pulsera en anillo, conservando la piedra central. Medida 52, oro blanco.',
    },
    {
      id: 'v3', q: '¿De dónde salieron los 1.150 €?',
      options: ['De su nómina', 'Del finiquito', 'Se los prestó Dani', 'De un crédito'],
      right: 1,
      why: 'El día 2 entraron 4.880 € de Arce y Asociados. No era una nómina: era lo que le quedaba al irse.',
    },
    {
      id: 'v4', q: '¿Qué estaba escondiendo de verdad?',
      options: ['Que se iba a mudar', 'Que se había gastado los ahorros', 'Que lleva tres semanas sin trabajo', 'Que se había peleado con su madre'],
      right: 2,
      why: 'Lo del anillo era una sorpresa. Lo del trabajo era una mentira, y llevaba tres semanas sosteniéndola con un calendario falso.',
    },
    {
      id: 'v5', q: '¿Quiénes lo sabían?',
      options: ['Nadie', 'Solo Dani', 'Dani y Lucía', 'Toda su familia'],
      right: 2,
      why: 'Dani le dejó la habitación de atrás y le insistió en que lo contara. Lucía le llevó la medida y le dijo que no se le notara nada.',
    },
  ],

  closing: 'El jueves es el aniversario. Iba a daros las dos cosas la misma noche: la pregunta y la noticia. Ahora ya sabéis cuál de las dos le daba más miedo.',
}
