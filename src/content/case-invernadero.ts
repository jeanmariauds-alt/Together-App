import type { PhoneCase } from './case-format'

/**
 * El invernadero de la doctora Ibáñez, en formato de habitación.
 *
 * Uno se queda dentro de la casa y el otro sale al invernadero y al campo. El
 * despacho de Amparo no se abre sin un número que está en una etiqueta del
 * invernadero, y el garaje lo abre quien está dentro de la casa.
 */
export const casoInvernadero: PhoneCase = {
  id: 'invernadero',
  title: 'El invernadero de la doctora Ibáñez',
  tagline: 'Una orquídea única, un café frío y una familia que necesitaba dinero.',
  minutes: 65,
  reloj: false,
  escena: { 1: 'La casa', 2: 'El invernadero y el campo' },

  intro:
    'La doctora Amparo Ibáñez pasó treinta años creando una orquídea que no existe en ninguna otra parte del mundo. Anoche alguien entró en su invernadero, se llevó la planta madre y dejó la calefacción apagada: el resto de la colección murió de frío antes del amanecer. Amparo estaba en la casa, dormida por un somnífero que jura no haber tomado. Habéis llegado con la policía rural y tenéis la mañana.',
  brief: {
    1: 'Tú te quedas dentro de la casa: la cocina, el baño de invitados, el pasillo con el sensor, el cuarto de Amparo y su despacho, que está cerrado con clave.',
    2: 'Tú sales fuera: el invernadero, el cobertizo, el camino trasero, el garaje (cerrado) y la casa del vecino.',
  },

  apps: [
    { id: 'cocina', name: 'La cocina', icon: 'cocina', side: 1 },
    { id: 'bano', name: 'Baño de invitados', icon: 'botiquin', side: 1 },
    { id: 'pasillo', name: 'El pasillo', icon: 'reloj', side: 1 },
    { id: 'cuarto', name: 'Cuarto de Amparo', icon: 'notas', side: 1 },
    { id: 'despacho', name: 'El despacho', icon: 'libro', side: 1, lock: 'lock-despacho' },

    { id: 'invernadero', name: 'El invernadero', icon: 'planta', side: 2 },
    { id: 'termo', name: 'La calefacción', icon: 'termostato', side: 2 },
    { id: 'cobertizo', name: 'El cobertizo', icon: 'herramientas', side: 2 },
    { id: 'camino', name: 'Camino trasero', icon: 'camino', side: 2 },
    { id: 'garaje', name: 'El garaje', icon: 'puerta', side: 2, lock: 'lock-garaje' },

  { id: 'familia', name: 'Interrogatorios', icon: 'gente', side: 1 },
  { id: 'fuera', name: 'Interrogatorios', icon: 'gente', side: 2 },
  ],

  entries: [
    // ——————————————————————— LA CASA ———————————————————————
    {
      id: 'taza', app: 'cocina', side: 1, title: 'La taza de la mesilla', pic: 'taza',
      text: 'Media taza de café frío. En el fondo, un polvo blanco sin disolver del todo. El café se lo sube alguien de la casa, como cada noche a las once.',
      gives: ['polvo_taza'],
    },
    {
      id: 'hervidor', app: 'cocina', side: 1, title: 'El hervidor', needs: ['polvo_taza'],
      text: 'El hervidor tiene contador de usos y registra dos esa noche: uno a las once y otro pasadas las dos de la madrugada. Amparo ya tenía su taza arriba desde las once.',
      gives: ['hervidor_dos'],
    },
    {
      id: 'fregadero', app: 'cocina', side: 1, title: 'Una segunda taza',
      text: 'En el escurridor hay otra taza, lavada y boca abajo, todavía húmeda por dentro.',
      red: 'Raúl se tomó un café a las once antes de irse y la fregó él. Su madre lo vio marcharse y el vecino vio salir su furgoneta por delante.',
    },
    {
      id: 'botiquin', app: 'bano', side: 1, title: 'La caja de somníferos', pic: 'receta',
      text: 'En el armario del baño de invitados, una caja empezada. Según la fecha de apertura y la pauta, deberían quedar doce. Quedan ocho.',
      gives: ['faltan_cuatro'],
    },
    {
      id: 'receta', app: 'bano', side: 1, title: 'A nombre de quién', needs: ['faltan_cuatro'],
      text: 'La receta está a nombre de Clara Ibáñez. Dice que las guarda en el baño de invitados porque su hijo duerme en el suyo.',
      gives: ['pastillas_clara'],
    },
    {
      id: 'sensor', app: 'pasillo', side: 1, title: 'El sensor de paso', pic: 'reloj_casa',
      text: 'El reloj del pasillo lleva sensor y guarda las horas. Esa noche registró movimiento a las 02:06 y a las 05:04. Nada más entre medias.',
      gives: ['sensor_dos_horas'],
    },
    {
      id: 'puerta-principal', app: 'pasillo', side: 1, title: 'La puerta principal', needs: ['sensor_dos_horas'],
      text: 'La cerradura también registra. Desde las 23:10, cuando se fue Raúl, hasta las siete de la mañana no se abrió ni una vez.',
      gives: ['nadie_entro'],
    },
    {
      id: 'barro-escalera', app: 'pasillo', side: 1, title: 'Barro en el tercer escalón',
      text: 'Barro rojizo, seco, en el tercer escalón de la escalera interior. Ese color de tierra solo está en el camino trasero, no en la entrada.',
      gives: ['barro_dentro'],
    },
    {
      id: 'amparo', app: 'cuarto', side: 1, title: 'Lo que dice Amparo',
      text: '«Yo no tomo nada para dormir, nunca. Me bebí el café, me puse a leer y no recuerdo haber apagado la luz. Me desperté a las ocho con la cabeza como una piedra.»',
      gives: ['amparo_dormida'],
    },
    {
      id: 'agenda', app: 'cuarto', side: 1, title: 'La agenda de la mesilla',
      text: 'Entre las citas de la semana, escrito y subrayado: «llamar al notario — lunes». Y debajo, cuatro cifras sueltas, sin explicación.',
      gives: ['notario', 'cifras_agenda'],
    },
    {
      id: 'notario', app: 'cuarto', side: 1, title: 'La llamada al notario', needs: ['notario'],
      text: 'El notario lo confirma sin problema: Amparo había pedido cita para cambiar el testamento. La casa seguía siendo para los hijos. La colección, entera, al jardín botánico.',
      gives: ['testamento'],
    },
    {
      id: 'botas-raul', app: 'cuarto', side: 1, title: 'Unas botas en el recibidor',
      text: 'Botas de hombre con barro, del número de Raúl, junto al perchero.',
      red: 'Raúl aparcó detrás porque delante estaba el coche de su hermana, y entró por el camino. A las once, cuando se fue, el barro ya estaba en el recibidor y Amparo seguía despierta.',
    },
    {
      id: 'cuaderno', app: 'despacho', side: 1, title: 'El cuaderno de la doctora', pic: 'cuaderno',
      needs: ['despacho_abierto'],
      text: 'Hace un mes escribió: «Ya decidí. Cuando lo registre, va al jardín botánico, no a la familia. Que lo sepan antes». Está subrayado dos veces.',
      gives: ['al_botanico'],
    },
    {
      id: 'formulario', app: 'despacho', side: 1, title: 'El formulario a medias', needs: ['al_botanico'],
      text: 'El impreso de registro de la variedad, relleno hasta la mitad y fechado la semana pasada. Le faltan dos cosas: la firma y una fotografía del ejemplar vivo.',
      gives: ['formulario'],
    },
    {
      id: 'nevera', app: 'cocina', side: 1, title: 'Un dibujo en la nevera',
      text: 'Un dibujo firmado «para la abuela, de Nico». Al lado, sujeto con el mismo imán, un presupuesto de logopedia: cuatrocientos euros al mes, un año.',
      red: 'Clara necesita ese dinero y no lo esconde. Pero necesitarlo no es llevárselo: el presupuesto lleva ahí desde septiembre y Amparo lo estaba pagando.',
    },

    // ————————————————— EL INVERNADERO Y EL CAMPO —————————————————
    {
      id: 'maceta', app: 'invernadero', side: 2, title: 'La maceta que falta', pic: 'maceta',
      text: 'En el banco central queda el cerco limpio de una maceta y tierra húmeda alrededor. La planta madre no está.',
      gives: ['maceta_vacia'],
    },
    {
      id: 'sustrato', app: 'invernadero', side: 2, title: 'La marca en la tierra', needs: ['maceta_vacia'],
      text: 'A los lados del hueco hay dos hundimientos de pulgar, simétricos. Quien la sacó la sostuvo con las dos manos por debajo, sin tocar el tallo.',
      gives: ['pulgares'],
    },
    {
      id: 'etiqueta', app: 'invernadero', side: 2, title: 'La etiqueta del banco',
      text: 'La etiqueta de la planta madre sigue clavada en el sustrato. Lleva el nombre provisional de la variedad y, debajo, el año en que Amparo la cruzó por primera vez: 1996.',
      gives: ['anio1996'],
    },
    {
      id: 'coleccion', app: 'invernadero', side: 2, title: 'El resto de la colección', needs: ['termo_bajado'],
      text: 'Doscientas plantas muertas de frío. Solo falta una: la madre. Quien entró no vino a llevarse plantas, vino a llevarse esa.',
      gives: ['solo_la_madre'],
    },
    {
      id: 'termostato', app: 'termo', side: 2, title: 'El termostato', pic: 'termostato',
      text: 'La calefacción no falló. Alguien la bajó a cuatro grados a las 02:10 y la volvió a subir a las 05:00, cuando ya no servía de nada.',
      gives: ['termo_bajado'],
    },
    {
      id: 'subir', app: 'termo', side: 2, title: 'Por qué volver a subirla', needs: ['termo_bajado'],
      text: 'Subirla a las cinco no salva nada: a esa hora la colección llevaba horas muerta. Solo sirve para que, por la mañana, la avería parezca un fallo pasajero.',
      gives: ['disfrazar'],
    },
    {
      id: 'guantes', app: 'cobertizo', side: 2, title: 'Los guantes de jardín', pic: 'guantes',
      text: 'Limpios por fuera y llenos de tierra por dentro. Alguien se los puso del revés, con prisa y a oscuras, y no se dio cuenta.',
      gives: ['guantes_reves'],
    },
    {
      id: 'mireia', app: 'cobertizo', side: 2, title: 'Quién sabe moverla', needs: ['guantes_reves'],
      text: 'Mireia lo explica despacio: hay que sostenerla por el sustrato, con las dos manos por debajo, nunca por el tallo. «Eso lo sabemos Amparo y yo. Y se lo enseñé yo a ella, y ella a su hija.»',
      gives: ['quien_sabe'],
    },
    {
      id: 'herramienta', app: 'cobertizo', side: 2, title: 'Falta una herramienta',
      text: 'En el panel del cobertizo hay un hueco: falta el trasplantador grande, el que se usa para mover ejemplares con raíz aérea.',
      red: 'Mireia se lo llevó a su casa el viernes para afilarlo y lo trae esa misma mañana, envuelto en un trapo. La planta madre no se saca con herramienta: se saca con las manos.',
    },
    {
      id: 'rodadas', app: 'camino', side: 2, title: 'Rodadas frescas', pic: 'coche',
      text: 'Huellas de furgoneta en el camino trasero, hechas sobre tierra mojada. La puerta del camino solo se abre con mando y en la casa hay tres mandos.',
      gives: ['rodadas_furgo'],
    },
    {
      id: 'mandos', app: 'camino', side: 2, title: 'Los tres mandos', needs: ['rodadas_furgo'],
      text: 'El de Amparo está en el recibidor. El de Clara, en su llavero. El de Raúl no aparece: dice que lo perdió hace semanas, que se lo prestó a su hermana y lo dio por perdido.',
      gives: ['falta_mando'],
    },
    {
      id: 'hugo', app: 'camino', side: 2, title: 'Lo que vio el vecino',
      text: 'Hugo Pena vive a cien metros. Vio luces de furgoneta en el camino trasero sobre las dos y volvió a oírlas antes de las cinco. No distinguió quién iba dentro.',
      gives: ['hugo_vio'],
    },
    {
      id: 'tasacion', app: 'camino', side: 2, title: 'La tasación', needs: ['hugo_vio'],
      text: 'Hugo tasó la colección hace un mes para el seguro. Se la encargó Clara, con permiso de su madre. En su informe, la planta madre vale por sí sola más que el resto junto.',
      red: 'La tasación era legal y Amparo la autorizó por escrito. Hugo no vende plantas y sus informes los ve la aseguradora, no los coleccionistas.',
    },
    {
      id: 'garaje-mando', app: 'garaje', side: 2, title: 'La guantera', needs: ['garaje_abierto'],
      text: 'En la guantera del coche de Clara, debajo de un paquete de pañuelos, hay un mando de la puerta del camino. No es el suyo: el suyo está en su llavero.',
      gives: ['mando_en_coche'],
    },
    {
      id: 'maletero', app: 'garaje', side: 2, title: 'El maletero', needs: ['mando_en_coche'],
      text: 'En el borde del maletero, tierra suelta. Es sustrato de orquídea: corteza de pino triturada y perlita, el que Amparo prepara ella misma y no se vende hecho.',
      gives: ['tierra_maletero'],
    },
    {
      id: 'coleccionista', app: 'garaje', side: 2, title: 'Un correo impreso', pic: 'correo',
      needs: ['garaje_abierto'],
      text: 'Doblado en el bolsillo de la puerta: un coleccionista extranjero ofrece una cifra de seis dígitos por un ejemplar vivo «sin preguntas». Va dirigido al apellido Ibáñez, sin nombre. Recibió dos respuestas desde direcciones distintas: una decía que no; la otra pedía plazo hasta diciembre.',
      gives: ['dos_respuestas'],
    },

    // ——————————————— LO QUE DICEN ———————————————
    {
      id: 'int-clara-1', app: 'familia', side: 1, title: 'Clara Ibáñez', when: 'Hija, veterinaria', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Usted subió el café?' },
        { de: 'el', t: 'Como siempre, a las once. Se lo dejo y me voy a mi cuarto.' },
        { de: 'ella', t: '¿Qué pensó del jardín botánico?' },
        { de: 'el', t: 'Que era injusto. Mi madre llevaba treinta años y nosotros treinta años aguantando.' },
        { de: 'ella', t: '¿El presupuesto de la logopedia?' },
        { de: 'el', t: 'Cuatrocientos al mes por mi hijo. Sí, necesito dinero. Eso no me convierte en ladrona.' },
      ],
      gives: ['dijo_clara_1'],
    },
    {
      id: 'int-clara-2', app: 'fuera', side: 2, title: 'Clara Ibáñez', when: 'Hija, veterinaria', como: 'chat',
      chat: [
        { de: 'ella', t: '¿De quién son los somníferos?' },
        { de: 'el', t: 'Míos. Los dejo en el baño de invitados porque mi hijo duerme en el mío.' },
        { de: 'ella', t: '¿Dónde estaba a las dos de la mañana?' },
        { de: 'el', t: 'Dormida. El sensor del pasillo no me registró porque no salí.' },
        { de: 'ella', t: '¿Qué hace el mando de Raúl en su coche?' },
        { de: 'el', t: 'Se lo pedí para una mudanza. Se me olvidó devolvérselo, nada más.' },
      ],
      gives: ['dijo_clara_2'],
    },
    {
      id: 'int-raul-1', app: 'familia', side: 1, title: 'Raúl Ibáñez', when: 'Hijo, empresario', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Estuvo aquí anoche?' },
        { de: 'el', t: 'Vine a cenar y me fui a las once. Mi furgoneta estuvo en el camino, sí.' },
        { de: 'ella', t: '¿Sabe manejar las orquídeas?' },
        { de: 'el', t: 'Ni idea. Yo las riego y se mueren. Mi madre no me dejaba ni entrar.' },
        { de: 'ella', t: '¿Dónde está su mando?' },
        { de: 'el', t: 'No lo encuentro desde hace semanas. Se lo presté a Clara y lo di por perdido.' },
      ],
      gives: ['dijo_raul_1'],
    },
    {
      id: 'int-raul-2', app: 'fuera', side: 2, title: 'Raúl Ibáñez', when: 'Hijo, empresario', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Conoce al coleccionista?' },
        { de: 'el', t: 'Me escribió a mí hace meses. Le dije que no. No borré el correo, ahí está.' },
        { de: 'ella', t: '¿Necesita dinero?' },
        { de: 'el', t: 'Mucho. No lo voy a negar. Por eso pedí un préstamo, no una planta.' },
        { de: 'ella', t: '¿Contestó dos veces al coleccionista?' },
        { de: 'el', t: 'Una vez, para decirle que no. Si hay otra respuesta, no salió de mi correo.' },
      ],
      gives: ['dijo_raul_2'],
    },
    {
      id: 'int-mireia-1', app: 'familia', side: 1, title: 'Mireia Salas', when: 'Ayudante del invernadero', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Sabía lo del jardín botánico?' },
        { de: 'el', t: 'Lo propuse yo. Era la única forma de protegerla de la familia.' },
        { de: 'ella', t: '¿Amparo iba a registrar la variedad?' },
        { de: 'el', t: 'Esta semana. Solo le faltaba la firma y la foto del ejemplar vivo.' },
        { de: 'ella', t: '¿Por qué los guantes del revés?' },
        { de: 'el', t: 'Eso no lo hace nadie que trabaje aquí. Se nota que fue alguien con prisa.' },
      ],
      gives: ['dijo_mireia_1'],
    },
    {
      id: 'int-mireia-2', app: 'fuera', side: 2, title: 'Mireia Salas', when: 'Ayudante del invernadero', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Quién sabe mover esa planta?' },
        { de: 'el', t: 'Amparo y yo. Hay que sostenerla por el sustrato, nunca por el tallo.' },
        { de: 'ella', t: '¿Tiene mando del camino?' },
        { de: 'el', t: 'No. Entro por la puerta de servicio con llave, y anoche no vine.' },
        { de: 'ella', t: '¿Y el trasplantador que falta?' },
        { de: 'el', t: 'Me lo llevé el viernes a afilar. Lo traigo aquí, envuelto en un trapo.' },
      ],
      gives: ['dijo_mireia_2'],
    },
    {
      id: 'int-hugo-1', app: 'familia', side: 1, title: 'Hugo Pena', when: 'Vecino y tasador', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Para quién hizo la tasación?' },
        { de: 'el', t: 'Para el seguro. Me la encargó Clara, con permiso de su madre.' },
        { de: 'ella', t: '¿Dónde estaba anoche?' },
        { de: 'el', t: 'En mi casa, a cien metros. Vi una furgoneta hacia las dos, eso sí.' },
        { de: 'ella', t: '¿Cuánto vale la planta madre?' },
        { de: 'el', t: 'Para el seguro, mucho. Para un coleccionista, el doble y sin papeles.' },
      ],
      gives: ['dijo_hugo_1'],
    },
    {
      id: 'int-hugo-2', app: 'fuera', side: 2, title: 'Hugo Pena', when: 'Vecino y tasador', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Habló con algún coleccionista?' },
        { de: 'el', t: 'Les llegan mis informes, no lo controlo. Yo no vendo plantas.' },
        { de: 'ella', t: '¿Qué vio exactamente?' },
        { de: 'el', t: 'Luces en el camino trasero. No distinguí quién iba dentro.' },
        { de: 'ella', t: '¿A qué hora vio la furgoneta?' },
        { de: 'el', t: 'Sobre las dos. Y volvió a pasar antes de las cinco, ahora que lo pienso.' },
      ],
      gives: ['dijo_hugo_2'],
    },
  ],

  locks: [
    {
      id: 'lock-despacho', app: 'despacho',
      prompt: 'El despacho de Amparo tiene una cerradura de cuatro cifras',
      hint: 'Amparo usa siempre el año en que cruzó la planta por primera vez. Está escrito en la etiqueta que sigue clavada en el banco del invernadero.',
      answer: ['1996'],
      gives: ['despacho_abierto'],
    },
    {
      id: 'lock-garaje', app: 'garaje',
      prompt: 'El garaje tiene un teclado de cuatro cifras',
      hint: 'No está fuera. Amparo lo apuntó suelto, sin explicar qué era, debajo de una cita en la agenda de su mesilla.',
      answer: ['2208', '22 08', '22/08'],
      gives: ['garaje_abierto'],
      // Lo teclea quien está en la casa: hasta que lo haga, el de fuera no entra.
      tecleaEl: 1,
    },
  ],

  links: [
    {
      id: 'l-pastillas', needs: ['polvo_taza', 'pastillas_clara'],
      title: 'El polvo de la taza',
      text: 'Faltan cuatro pastillas de una caja a nombre de Clara, y el café de las once se lo sube Clara todas las noches. No hace falta forzar nada para dormir a alguien que confía en ti.',
      gives: ['durmio_amparo'],
    },
    {
      id: 'l-dentro', needs: ['sensor_dos_horas', 'nadie_entro'],
      title: 'Ya estaba dentro',
      text: 'El sensor del pasillo registró paso a las 02:06 y a las 05:04, y la puerta principal no se abrió en toda la noche. Quien bajó y subió el termostato dormía en la casa.',
      gives: ['era_de_casa'],
    },
    {
      id: 'l-hervidor', needs: ['hervidor_dos', 'amparo_dormida'],
      title: 'El segundo café',
      text: 'El hervidor se usó dos veces y la segunda fue pasadas las dos. Amparo no bajó —el sensor la habría registrado— y Raúl se había ido a las once. Alguien se preparó un café antes de salir al invernadero.',
      gives: ['cafe_de_noche'],
    },
    {
      id: 'l-pulgares', needs: ['pulgares', 'quien_sabe'],
      title: 'Dos manos por debajo',
      text: 'Los hundimientos de pulgar a los lados del hueco son de quien la sostuvo como se enseña aquí: por el sustrato, nunca por el tallo. Mireia se lo enseñó a Amparo y Amparo a su hija.',
      gives: ['manos_aprendidas'],
    },
    {
      id: 'l-mando', needs: ['falta_mando', 'mando_en_coche'],
      title: 'El mando perdido',
      text: 'El mando que Raúl dio por perdido estaba en la guantera de Clara, debajo de un paquete de pañuelos. Con él se abre la puerta del camino sin pasar por delante de la casa.',
      gives: ['mando_encontrado'],
    },
    {
      id: 'l-motivo', needs: ['al_botanico', 'testamento'],
      title: 'Lo que iba a pasar el lunes',
      text: 'Amparo escribió hace un mes que la colección iría al jardín botánico y que la familia debía saberlo antes. Tenía cita con el notario para el lunes.',
      gives: ['sabia_el_motivo'],
    },
    {
      id: 'l-prisa', needs: ['formulario', 'solo_la_madre'],
      title: 'Por qué esa noche',
      text: 'Al formulario de registro le faltaba una fotografía del ejemplar vivo. Sin planta madre no hay registro, y sin registro no hay nada que donar. Por eso se llevaron una sola planta y dejaron morir las demás.',
      gives: ['por_que_ya'],
    },
  ],

  verdicts: [
    {
      id: 'v-quien', q: '¿Quién se llevó la planta madre?',
      options: ['Raúl Ibáñez', 'Mireia Salas', 'Clara Ibáñez', 'Hugo Pena'],
      right: 2,
      why: 'Las pastillas que faltan son suyas y el café de las once lo sube ella. El sensor registró paso a las 02:06 y la puerta principal no se abrió en toda la noche. Y el mando de su hermano estaba en su guantera, con sustrato de orquídea en el maletero.',
    },
    {
      id: 'v-dormir', q: '¿Cómo durmió a su madre?',
      options: [
        'Con las pastillas de su propia receta, en el café de las once',
        'Con un somnífero comprado esa tarde',
        'Amparo se lo tomó ella sin acordarse',
        'Con una infusión del invernadero',
      ],
      right: 0,
      why: 'Faltan cuatro pastillas de una caja a su nombre en el baño de invitados, y en el fondo de la taza quedaba polvo blanco sin disolver.',
    },
    {
      id: 'v-frio', q: '¿Para qué bajó la calefacción y volvió a subirla?',
      options: [
        'Para que la planta aguantara el viaje',
        'Porque se equivocó de mando',
        'Para que pareciera un robo de fuera y una avería pasajera',
        'Para cubrir el ruido de la furgoneta',
      ],
      right: 2,
      why: 'Subirla a las cinco no salva nada: la colección llevaba horas muerta. Solo sirve para que por la mañana parezca un fallo y para que falte una planta entre doscientas, no una sola.',
    },
    {
      id: 'v-cuando', q: '¿Por qué esa noche y no otra?',
      options: [
        'Porque el coleccionista ponía plazo hasta diciembre',
        'Porque el formulario de registro solo esperaba la foto del ejemplar vivo',
        'Porque Raúl había dejado el mando',
        'Porque Mireia se había llevado el trasplantador',
      ],
      right: 1,
      why: 'Amparo tenía el impreso relleno a medias y cita con el notario el lunes. Sin planta madre no hay fotografía, sin fotografía no hay registro y sin registro no hay nada que donar.',
    },
    {
      id: 'v-manos', q: '¿Qué descarta a quien trabaja en el invernadero?',
      options: [
        'Que falte el trasplantador',
        'Que los guantes estuvieran puestos del revés',
        'Que la etiqueta siguiera clavada',
        'Que el sustrato estuviera húmedo',
      ],
      right: 1,
      why: 'Nadie que trabaje allí se pone los guantes del revés. Lo hace quien entra a oscuras y con prisa, y aun así sabía sostener la planta con las dos manos por debajo.',
    },
  ],

  closing:
    'Clara Ibáñez supo por el cuaderno de su madre que la colección iría al jardín botánico y que el lunes había notario. Le puso cuatro de sus propias pastillas en el café de las once, bajó a las 02:06, se hizo un café, salió por el camino trasero con el mando que su hermano daba por perdido y se llevó la única planta que podía parar el registro. Bajó la calefacción para que pareciera un robo de fuera y la volvió a subir a las cinco para que pareciera una avería. Se puso los guantes del revés, a oscuras, y aun así sacó la planta como le enseñaron: con las dos manos por debajo.\n\nLos demás no mentían. Raúl se fue a las once y el barro de sus botas ya estaba en el recibidor; su mando se lo había prestado a su hermana hacía semanas. Mireia tenía el trasplantador en su casa para afilarlo, y la planta madre no se saca con herramienta. Hugo tasó la colección con permiso de Amparo, para el seguro, y sus informes no llegan a ningún coleccionista. Y el presupuesto de logopedia de Nico lleva en la nevera desde septiembre: Clara necesitaba ese dinero, es verdad, pero eso no es lo que la delata. La delata que cuando su madre le dijo que la planta no sería de la familia, Clara ya sabía exactamente cómo se sostiene.',
}
