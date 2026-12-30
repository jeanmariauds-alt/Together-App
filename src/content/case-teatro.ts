import type { PhoneCase } from './case-format'

/**
 * Butaca 14, segundo acto, en formato de habitación.
 *
 * Uno se queda entre bambalinas y el otro baja al foso y la sala. El registro
 * de la consola no se abre sin el número de cue, que está en un atril; y la
 * taquilla de los atriles la abre quien está arriba.
 */
export const casoTeatro: PhoneCase = {
  id: 'teatro',
  title: 'Butaca 14, segundo acto',
  tagline: 'El collar desapareció con las luces apagadas. Catorce segundos de oscuridad.',
  minutes: 65,
  reloj: false,
  escena: { 1: 'Entre bambalinas', 2: 'El foso y la sala' },

  intro:
    'En el segundo acto la escena pide catorce segundos de oscuridad total. Cuando volvió la luz, el collar de esmeraldas que Dalia Vergara llevaba puesto —prestado por un museo— ya no estaba en su cuello. Nadie salió del teatro: las puertas estaban cerradas por protocolo. Sois los dos primeros en entrar y el telón no puede levantarse mañana sin una respuesta.',
  brief: {
    1: 'Tú te quedas entre bambalinas: camerinos, la consola de luces (cerrada), las cámaras, la oficina de producción y el vestuario.',
    2: 'Tú bajas al foso y a la sala: el foso de la orquesta, el escenario, la taquilla de los atriles (cerrada), el palco de dirección y conserjería.',
  },

  apps: [
    { id: 'camerino', name: 'Camerinos', icon: 'camerino', side: 1 },
    { id: 'consola', name: 'Consola de luces', icon: 'consola', side: 1, lock: 'lock-consola' },
    { id: 'camaras', name: 'Cámaras', icon: 'camaras', side: 1 },
    { id: 'produccion', name: 'Producción', icon: 'taquilla', side: 1 },
    { id: 'vestuario', name: 'Vestuario', icon: 'joya', side: 1 },

    { id: 'foso', name: 'El foso', icon: 'musica', side: 2 },
    { id: 'escenario', name: 'El escenario', icon: 'escenario', side: 2 },
    { id: 'atriles', name: 'Taquilla de atriles', icon: 'llaves', side: 2, lock: 'lock-atriles' },
    { id: 'palco', name: 'Palco de dirección', icon: 'registro', side: 2 },
    { id: 'conserjeria', name: 'Conserjería', icon: 'puerta', side: 2 },

  { id: 'declaraciones', name: 'Interrogatorios', icon: 'gente', side: 1 },
  { id: 'testimonios', name: 'Interrogatorios', icon: 'gente', side: 2 },
  ],

  entries: [
    // ——————————————————— ENTRE BAMBALINAS ———————————————————
    {
      id: 'nota', app: 'camerino', side: 1, title: 'Una nota sin firma', pic: 'carta_amenaza',
      text: '«Devuelve lo que no es tuyo o lo contaré en el estreno.» Escrita a mano, doblada en dos, dejada en el tocador de Dalia el lunes.',
      gives: ['nota_anonima'],
    },
    {
      id: 'peluca', app: 'camerino', side: 1, title: 'La peluca del segundo acto',
      text: 'En la nuca, a la altura del broche, faltan unos pelos arrancados en seco. El peluquero jura que al salir a escena estaba intacta.',
      gives: ['peluca_pelo'],
    },
    {
      id: 'letra', app: 'camerino', side: 1, title: 'Libretos anotados', needs: ['nota_anonima'],
      text: 'En el camerino compartido hay libretos con anotaciones. La letra de uno coincide con la de la nota, trazo por trazo: es el de la sustituta de Dalia.',
      gives: ['letra_sustituta'],
    },
    {
      id: 'tocador', app: 'camerino', side: 1, title: 'El cajón del tocador',
      text: 'Un sobre con dinero en efectivo, bastante, guardado bajo el forro. Dalia gana bien, pero esto está escondido como se esconde lo que no se declara.',
      red: 'Son las propinas de las clases particulares que da los lunes, en negro. Da vergüenza y no es delito grave: no tiene nada que ver con el collar.',
    },
    {
      id: 'registro-luces', app: 'consola', side: 1, title: 'Registro del apagón', pic: 'luces',
      needs: ['consola_abierta'],
      text: 'El apagón duró diecinueve segundos. En el registro, la palanca figura retenida a mano durante los últimos cinco: no es un corte, es alguien esperando.',
      gives: ['19_segundos'],
    },
    {
      id: 'rele', app: 'consola', side: 1, title: 'El relé', needs: ['19_segundos'],
      text: 'Néstor dice que falló el relé. Se probó a la mañana siguiente treinta veces seguidas y no falló ni una.',
      gives: ['rele_bien'],
    },
    {
      id: 'ensayos', app: 'consola', side: 1, title: 'Los ensayos', needs: ['19_segundos'],
      text: 'En los nueve ensayos anteriores el apagón duró catorce segundos clavados. Solo el día del estreno duró cinco más.',
      gives: ['catorce_ensayo'],
    },
    {
      id: 'camara-pasillo', app: 'camaras', side: 1, title: 'La cámara del pasillo', pic: 'camara',
      text: 'La del pasillo de camerinos lleva dos semanas desconectada «por obras». Justo la que daba al único paso hacia el escenario desde arriba.',
      gives: ['camara_off'],
    },
    {
      id: 'quien-firmo', app: 'camaras', side: 1, title: 'Quién firmó la desconexión', needs: ['camara_off'],
      text: 'La firma es de Néstor. En el parte escribió: «a petición de producción». Las obras del pasillo eran reales y están a medio hacer.',
      gives: ['firma_nestor'],
    },
    {
      id: 'camara-foso', app: 'camaras', side: 1, title: 'La cámara que nadie apagó', needs: ['camara_off'],
      text: 'Hay una segunda cámara, vieja, encarada al foso para que el director vea a la orquesta. Esa sigue grabando. En los diecinueve segundos no se ve nada: está a oscuras. Pero el audio sí está.',
      gives: ['camara_foso'],
    },
    {
      id: 'poliza', app: 'produccion', side: 1, title: 'La póliza', pic: 'seguro',
      text: 'El collar está asegurado por una cifra enorme y la póliza la firmó la producción del teatro hace un mes. Normalmente la firma el museo.',
      gives: ['poliza_firmada'],
    },
    {
      id: 'condicion', app: 'produccion', side: 1, title: 'La condición del museo', needs: ['poliza_firmada'],
      text: 'El préstamo venía con una cláusula escrita: el collar no podía salir del escenario ni un minuto. Si salía, la responsabilidad pasaba entera al teatro.',
      gives: ['condicion_museo'],
    },
    {
      id: 'anticipo', app: 'produccion', side: 1, title: 'Nóminas de la orquesta', como: 'movimientos',
      needs: ['poliza_firmada'],
      apuntes: [
        { fecha: 'oct', concepto: 'Nómina orquesta (24 músicos)', importe: 'impagada' },
        { fecha: 'nov', concepto: 'Nómina orquesta (24 músicos)', importe: 'impagada' },
        { fecha: '14 nov', concepto: 'Anticipo a 1 músico', importe: '2 nóminas' },
      ],
      text: 'Dos meses sin cobrar los veinticuatro. Un solo anticipo, tres semanas antes del estreno, por el importe exacto de dos nóminas.',
      gives: ['anticipo_musico'],
    },
    {
      id: 'cuentas-teatro', app: 'produccion', side: 1, title: 'Las cuentas del teatro',
      text: 'Dos años de pérdidas y una carpeta llena de cartas a patrocinadores. Olga lleva meses buscando quien ponga dinero.',
      red: 'Lo encontró. El contrato de patrocinio está firmado desde la semana pasada y cubre la temporada entera. El teatro estaba salvado antes del estreno.',
    },
    {
      id: 'guante', app: 'vestuario', side: 1, title: 'Un guante blanco', pic: 'guante',
      text: 'Apareció en el foso, entre dos atriles. Es de vestuario, del número más pequeño que hay, y tiene una mancha de resina en la palma.',
      gives: ['guante_resina'],
    },

    // ——————————————————— EL FOSO Y LA SALA ———————————————————
    {
      id: 'cierre', app: 'escenario', side: 2, title: 'El cierre del collar', pic: 'cierre',
      text: 'No está roto ni forzado: se abrió con las dos manos, de frente. Quien lo hizo estuvo cara a cara con Dalia y supo dónde estaba el broche a oscuras.',
      gives: ['cierre_frente'],
    },
    {
      id: 'resina', app: 'escenario', side: 2, title: 'Resina en el cuello', needs: ['cierre_frente'],
      text: 'En la piel de Dalia, justo bajo la nuca, queda un rastro pegajoso. Es resina de arco, la que usan en el foso.',
      gives: ['resina_cuello'],
    },
    {
      id: 'catorce', app: 'escenario', side: 2, title: 'Catorce segundos',
      text: 'El guion pide catorce segundos de oscuridad total mientras el coro cambia de posición. Está así desde el primer ensayo y todo el mundo lo sabe.',
      gives: ['catorce_guion'],
    },
    {
      id: 'dalia-dice', app: 'escenario', side: 2, title: 'Lo que recuerda Dalia', needs: ['resina_cuello'],
      text: '«Estaba cantando. El vestido pesa, la peluca aprieta, no sentí nada. Pero olí resina, ahora que lo pienso. Y alguien respiraba muy cerca.»',
      gives: ['olio_resina'],
    },
    {
      id: 'escalones', app: 'foso', side: 2, title: 'Los tres escalones',
      text: 'Del foso al escenario hay tres escalones que nadie usa durante la función. En el segundo queda una huella pegajosa, todavía fresca al tacto.',
      gives: ['escalones_pegajoso'],
    },
    {
      id: 'caja-resina', app: 'foso', side: 2, title: 'La caja de resina',
      text: 'Está abierta junto a la escalera, al alcance de cualquiera que pase. Todos los del foso tienen las manos llenas de resina todas las noches.',
      gives: ['resina_abierta'],
    },
    {
      id: 'silla-iris', app: 'foso', side: 2, title: 'La primera silla', needs: ['escalones_pegajoso'],
      text: 'La primera violinista se sienta a metro y medio de esos escalones. Es la única de los veinticuatro que podría subirlos y volver sin cruzar delante de nadie.',
      gives: ['silla_cerca'],
    },
    {
      id: 'solo', app: 'foso', side: 2, title: 'El solo del segundo acto',
      text: 'El acto abre con un solo de violín de cuarenta segundos. Esa noche sonó, como siempre, y el público aplaudió al final.',
      gives: ['hubo_solo'],
    },
    {
      id: 'quien-toco', app: 'atriles', side: 2, title: 'Quién tocó el solo', needs: ['atriles_abierta'],
      text: 'En la hoja de foso de esa función, con la letra del concertino: el solo lo tocó Alba, la segunda violinista. Es la única noche de la temporada que no lo toca Iris.',
      gives: ['toco_alba'],
    },
    {
      id: 'partitura', app: 'atriles', side: 2, title: 'La partitura de Iris', needs: ['toco_alba'],
      text: 'En su atril, el solo está tachado a lápiz con una palabra: «tacet». Solo en la hoja de esa noche. Las de las demás funciones están limpias.',
      gives: ['tacet'],
    },
    {
      id: 'muneca', app: 'atriles', side: 2, title: 'Una muñequera en el estuche', needs: ['toco_alba'],
      text: 'Una muñequera de neopreno y un informe médico de hace un mes: tendinitis en la muñeca izquierda, reposo recomendado.',
      red: 'La tendinitis es real y está documentada. Por eso nadie preguntó cuando pidió no tocar el solo. Lo que la vuelve sospechosa no es la lesión: es la noche que eligió.',
    },
    {
      id: 'plano', app: 'palco', side: 2, title: 'Plano del teatro', pic: 'plano',
      text: 'Desde el centro del escenario, en catorce segundos y a oscuras, solo se llega a dos sitios: al foso o a la bambalina derecha. Los camerinos están a cincuenta metros.',
      gives: ['plano_14s'],
    },
    {
      id: 'olga-palco', app: 'palco', side: 2, title: 'Dónde estaba Olga',
      text: 'En el palco de dirección con dos patrocinadores durante todo el segundo acto. Los dos lo confirman por separado y uno enseña fotos con la hora.',
      gives: ['olga_coartada'],
    },
    {
      id: 'guardarropa', app: 'conserjeria', side: 2, title: 'Un abrigo sin recoger',
      text: 'Un hombre salió con prisa en el entreacto y dejó el abrigo. El resguardo sigue en el mostrador.',
      red: 'Es un médico al que llamaron de urgencias. En el bolsillo está la tarjeta del hospital y la llamada figura a las 22:04, antes del apagón.',
    },
    {
      id: 'listado', app: 'conserjeria', side: 2, title: 'Entradas y salidas del foso', needs: ['silla_cerca'],
      text: 'La hoja de conserjería anota quién baja al foso y a qué hora. Esa noche nadie bajó durante el segundo acto. Nadie necesitaba bajar: ya estaba dentro.',
      gives: ['nadie_bajo'],
    },

    // ——————————————— LO QUE DICEN ———————————————
    {
      id: 'int-iris-1', app: 'declaraciones', side: 1, title: 'Iris Montano', when: 'Primera violinista', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Dónde estaba en el apagón?' },
        { de: 'el', t: 'En el foso, con el arco levantado. El segundo acto empieza con mi solo.' },
        { de: 'ella', t: '¿Escribió usted la nota?' },
        { de: 'el', t: 'No. Pero sé de qué habla: aquí todos sabemos que algo raro pasa con el collar.' },
        { de: 'ella', t: '¿Por qué tachó su solo esa noche?' },
        { de: 'el', t: 'Me dolía la muñeca. Pedí que lo tocara Alba y nadie se enteró.' },
      ],
      gives: ['dijo_iris_1'],
    },
    {
      id: 'int-iris-2', app: 'testimonios', side: 2, title: 'Iris Montano', when: 'Primera violinista', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Y el guante del foso?' },
        { de: 'el', t: 'No es mío. En el foso no usamos guantes, no se puede tocar así.' },
        { de: 'ella', t: '¿Quién sube resina al escenario?' },
        { de: 'el', t: 'Cualquiera que pase por el foso. La caja está abierta junto a la escalera.' },
        { de: 'ella', t: '¿Qué anticipo recibió de la producción?' },
        { de: 'el', t: 'Un adelanto de dos nóminas. Lo pedí yo, llevamos dos meses sin cobrar.' },
      ],
      gives: ['dijo_iris_2'],
    },
    {
      id: 'int-nestor-1', app: 'declaraciones', side: 1, title: 'Néstor Quiroga', when: 'Director técnico', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Por qué duró diecinueve segundos?' },
        { de: 'el', t: 'Un fallo del relé. Pasa a veces, lo tengo reportado.' },
        { de: 'ella', t: '¿Estuvo en la consola todo el tiempo?' },
        { de: 'el', t: 'Sí, se me ve en el registro. No puedo estar en dos sitios.' },
        { de: 'ella', t: '¿El relé falló o lo retuvieron?' },
        { de: 'el', t: 'El registro dice fallo. Si alguien tocó la palanca, no fui yo.' },
      ],
      gives: ['dijo_nestor_1'],
    },
    {
      id: 'int-nestor-2', app: 'testimonios', side: 2, title: 'Néstor Quiroga', when: 'Director técnico', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Quién desconectó la cámara?' },
        { de: 'el', t: 'Yo firmé, pero me lo pidió producción. Las obras eran de verdad.' },
        { de: 'ella', t: '¿Conocía el valor del collar?' },
        { de: 'el', t: 'Todos lo conocíamos. Se habló en la reunión de producción.' },
        { de: 'ella', t: '¿Se puede subir del foso al escenario a oscuras?' },
        { de: 'el', t: 'Se puede. Tres escalones. Se lo digo yo, que los he subido mil veces.' },
      ],
      gives: ['dijo_nestor_2'],
    },
    {
      id: 'int-dalia-1', app: 'declaraciones', side: 1, title: 'Dalia Vergara', when: 'Soprano protagonista', como: 'chat',
      chat: [
        { de: 'ella', t: '¿No sintió el cierre abrirse?' },
        { de: 'el', t: 'Estaba cantando. El vestido pesa, la peluca aprieta. No sentí nada.' },
        { de: 'ella', t: '¿Sabe de la póliza?' },
        { de: 'el', t: 'Me enteré hoy. ¿La firmó la producción? Eso debería firmarlo el museo.' },
        { de: 'ella', t: '¿Qué condición puso el museo?' },
        { de: 'el', t: 'Que no saliera del escenario. Me lo repitieron tres veces antes de ponérmelo.' },
      ],
      gives: ['dijo_dalia_1'],
    },
    {
      id: 'int-dalia-2', app: 'testimonios', side: 2, title: 'Dalia Vergara', when: 'Soprano protagonista', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Quién se le acercó en la oscuridad?' },
        { de: 'el', t: 'Nadie debía acercarse. Pero olí resina, ahora que lo pienso.' },
        { de: 'ella', t: '¿Recibió usted la nota?' },
        { de: 'el', t: 'La encontré en mi camerino el lunes. Creí que era de alguna compañera celosa.' },
        { de: 'ella', t: '¿Quién tocó el solo esa noche?' },
        { de: 'el', t: 'Alba, la segunda. Lo noté distinto, pero no dije nada en mitad del acto.' },
      ],
      gives: ['dijo_dalia_2'],
    },
    {
      id: 'int-olga-1', app: 'declaraciones', side: 1, title: 'Olga Rey', when: 'Productora ejecutiva', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Por qué firmó la póliza la producción?' },
        { de: 'el', t: 'Porque el museo lo exigió como condición. Es habitual.' },
        { de: 'ella', t: '¿Pidió desconectar la cámara?' },
        { de: 'el', t: 'Pedí las obras del pasillo, no la cámara. Néstor decidió el resto.' },
        { de: 'ella', t: '¿Autorizó un anticipo a la orquesta?' },
        { de: 'el', t: 'Autoricé uno. Si cada músico que cobra antes es sospechoso, estamos listos.' },
      ],
      gives: ['dijo_olga_1'],
    },
    {
      id: 'int-olga-2', app: 'testimonios', side: 2, title: 'Olga Rey', when: 'Productora ejecutiva', como: 'chat',
      chat: [
        { de: 'ella', t: '¿Dónde estaba en el apagón?' },
        { de: 'el', t: 'En el palco de dirección, con dos patrocinadores. Pueden confirmarlo.' },
        { de: 'ella', t: '¿Cómo están las cuentas del teatro?' },
        { de: 'el', t: 'Mal, como las de todos. Pero de ahí a robar hay un abismo.' },
        { de: 'ella', t: '¿Qué pasa si el collar sale del escenario?' },
        { de: 'el', t: 'Que la responsabilidad es nuestra. Por eso quería que no se moviera de ahí.' },
      ],
      gives: ['dijo_olga_2'],
    },
  ],

  locks: [
    {
      id: 'lock-consola', app: 'consola',
      prompt: 'El registro de la consola pide el número de cue del apagón',
      hint: 'Arriba no está escrito en ninguna parte. Está en un atril del foso, al margen de la partitura, donde el director marca las entradas.',
      answer: ['47', 'cue 47', 'q47'],
      gives: ['consola_abierta'],
    },
    {
      id: 'lock-atriles', app: 'atriles',
      prompt: 'La taquilla de los atriles tiene una llave de cuatro cifras',
      hint: 'La combinación es la misma que la del almacén de vestuario, y esa está apuntada en el tablón de producción.',
      answer: ['1409', '14 09', '14/09'],
      gives: ['atriles_abierta'],
      // La abre quien está arriba: hasta entonces, el del foso no entra.
      tecleaEl: 1,
    },
  ],

  links: [
    {
      id: 'l-guante', needs: ['guante_resina', 'resina_cuello'],
      title: 'Una mano pequeña con resina',
      text: 'El guante del foso es del número más pequeño y tiene resina en la palma. En el cuello de Dalia hay resina. Quien abrió el cierre llevaba ese guante.',
      gives: ['mano_pequena'],
    },
    {
      id: 'l-tacet', needs: ['hubo_solo', 'tacet'],
      title: 'El solo que no tocó',
      text: 'El solo sonó esa noche, pero en el atril de Iris está tachado a lápiz solo en esa hoja. Durante los diecinueve segundos, su silla estaba vacía y nadie lo notó porque el violín seguía sonando.',
      gives: ['silla_vacia'],
    },
    {
      id: 'l-19s', needs: ['19_segundos', 'catorce_guion'],
      title: 'Cinco segundos de más',
      text: 'El guion pide catorce y el registro marca diecinueve, con la palanca retenida a mano. Alguien decidió, en el momento, que hacían falta cinco segundos más.',
      gives: ['cinco_mas'],
    },
    {
      id: 'l-escalones', needs: ['escalones_pegajoso', 'plano_14s'],
      title: 'El único camino',
      text: 'A oscuras, en catorce segundos, al escenario solo se llega desde el foso o desde la bambalina derecha. En el segundo escalón del foso hay una huella pegajosa.',
      gives: ['camino_foso'],
    },
    {
      id: 'l-anticipo', needs: ['anticipo_musico', 'toco_alba'],
      title: 'El único anticipo',
      text: 'Veinticuatro músicos sin cobrar dos meses y un solo anticipo, por dos nóminas, tres semanas antes. Fue a parar a la única que esa noche no tenía que tocar.',
      gives: ['pagada_antes'],
    },
    {
      id: 'l-condicion', needs: ['condicion_museo', 'poliza_firmada'],
      title: 'Quién cobra si desaparece',
      text: 'El museo exigió por escrito que el collar no saliera del escenario, y la póliza la firmó la producción, no el museo. Si desaparece ahí, paga el seguro y cobra el teatro.',
      gives: ['cobra_teatro'],
    },
    {
      id: 'l-nota', needs: ['nota_anonima', 'letra_sustituta'],
      title: 'La nota no iba del collar',
      text: 'La letra es de la sustituta de Dalia. «Lo que no es tuyo» era un aria que Dalia le quitó en el ensayo general. La nota llegó el lunes, cuatro días antes de que el collar saliera siquiera del museo.',
      gives: ['nota_resuelta'],
    },
  ],

  verdicts: [
    {
      id: 'v-quien', q: '¿Quién abrió el cierre del collar?',
      options: ['Olga Rey', 'Néstor Quiroga', 'Iris Montano', 'La sustituta de Dalia'],
      right: 2,
      why: 'Resina en el cuello de Dalia y en un guante del número más pequeño, una huella pegajosa en el escalón que sube del foso, y su silla vacía durante los diecinueve segundos porque el solo lo tocó Alba.',
    },
    {
      id: 'v-como', q: '¿Cómo supo que tendría tiempo?',
      options: [
        'Porque alguien retuvo la palanca cinco segundos más',
        'Porque el apagón siempre duraba diecinueve segundos',
        'Porque cortó la luz ella misma desde el foso',
        'Porque el relé fallaba a menudo',
      ],
      right: 0,
      why: 'El guion pide catorce segundos y en los nueve ensayos duró catorce clavados. Esa noche duró diecinueve, con la palanca retenida a mano desde la consola.',
    },
    {
      id: 'v-dinero', q: '¿Quién cobra si el collar desaparece en escena?',
      options: ['El museo', 'La aseguradora', 'La producción del teatro', 'Nadie: se anula el préstamo'],
      right: 2,
      why: 'El museo exigió por escrito que no saliera del escenario y la póliza la firmó la producción. Desapareciendo ahí, la responsabilidad —y el cobro— son del teatro.',
    },
    {
      id: 'v-solo', q: '¿Qué delata la noche elegida?',
      options: [
        'Que la cámara del pasillo estaba desconectada',
        'Que su partitura está tachada solo en esa hoja',
        'Que la caja de resina estaba abierta',
        'Que el guante era de vestuario',
      ],
      right: 1,
      why: 'La tendinitis era real y nadie preguntó. Pero el solo está tachado a lápiz únicamente en la hoja de esa función: las demás están limpias.',
    },
    {
      id: 'v-nota', q: '¿De qué hablaba la nota del camerino?',
      options: [
        'Del collar del museo',
        'De un aria que Dalia le quitó a su sustituta',
        'De las clases que Dalia da en negro',
        'Del contrato de patrocinio',
      ],
      right: 1,
      why: 'La letra es de la sustituta y la nota llegó el lunes, cuatro días antes de que el collar saliera del museo. «Lo que no es tuyo» era el aria del ensayo general.',
    },
  ],

  closing:
    'Iris Montano subió los tres escalones del foso a oscuras, abrió el cierre de frente porque sabía dónde estaba el broche, y volvió a su silla antes de que la luz volviera. El solo de esa noche lo tocó Alba: su partitura está tachada a lápiz solo en esa hoja. Desde la consola, alguien retuvo la palanca cinco segundos más de los catorce que pide el guion, y eso no lo decide quien está abajo. El anticipo de dos nóminas, tres semanas antes, salió de producción.\n\nLos demás no mentían por culpables. La nota del camerino era de la sustituta de Dalia y hablaba de un aria, no del collar: llegó el lunes, antes de que el collar saliera del museo. El dinero escondido en el tocador son clases particulares en negro. El abrigo sin recoger es de un médico al que llamaron de urgencias a las 22:04. Y las cuentas del teatro estaban mal, sí, pero el contrato de patrocinio se firmó la semana anterior: Olga ya no necesitaba el seguro. Lo cual deja una pregunta incómoda que no cierra el expediente: si el teatro estaba salvado, ¿quién le dijo a Iris que todavía hacía falta?',
}
