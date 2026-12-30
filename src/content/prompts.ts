export type Level = 'suave' | 'media' | 'intensa'
type Bank = Record<Level, string[]>

export const likely: Bank = {
  suave: [
    'quemar una receta siguiendo el tutorial', 'llorar con un comercial', 'perder el teléfono teniéndolo en la mano', 'llegar tarde a su propia fiesta', 'adoptar un animal sin avisar', 'dormirse a mitad de la película', 'cantar en un elevador con gente', 'olvidar dónde dejó las llaves', 'hacerse amigo de un desconocido en una fila', 'comprar algo inútil a las 2 de la mañana', 'ganar un concurso de baile', 'perderse usando el mapa', 'contestar un mensaje en la mente y nunca enviarlo', 'comer el postre antes de la cena', 'hablar con las plantas', 'quedarse dormido en una videollamada', 'mandar un audio de cinco minutos para contar algo de treinta segundos', 'olvidarse de contestar y acordarse al día siguiente', 'ponerse a cantar sin darse cuenta', 'perder el cargador justo cuando hace falta', 'hacer una captura de pantalla de una tontería nuestra', 'llegar tarde y echarle la culpa al tráfico', 'hablar con un animal en la calle', 'comprar algo solo porque era bonito', 'contar el mismo chiste dos veces', 'quedarse mirando el teléfono esperando que escriba el otro', 'hacer un plan y cancelarlo para quedarse en casa', 'mandar un meme en vez de contestar una pregunta seria', 'decir que ya va saliendo sin haberse levantado', 'pedir siempre lo mismo en el restaurante'
  ],
  media: [
    'guardar una captura de pantalla de nuestra primera conversación', 'ponerse celoso y negarlo', 'aparecer de sorpresa en la puerta del otro', 'revisar el perfil de una ex pareja', 'pedir perdón primero', 'decir “no tengo nada” teniendo algo', 'renunciar a su trabajo por una corazonada', 'contarle a su familia de más sobre nosotros', 'planear la boda en secreto', 'ganar una discusión sin tener la razón', 'soñar con el otro esta semana', 'quedarse despierto para escuchar al otro dormir', 'mudarse de país primero', 'releer nuestros chats antiguos', 'inventar una excusa para colgar menos', 'aprenderse la canción que le gusta al otro para sorprenderlo', 'revisar el clima de la ciudad del otro cada mañana', 'quedarse despierto hasta tarde solo para hablar un rato más', 'emocionarse haciendo planes que aún faltan meses', 'callarse algo para no preocupar al otro', 'ponerse de mal humor si el otro tarda en contestar', 'escribir un mensaje largo y borrarlo entero', 'hacer cuentas para ver cuándo se pueden ver otra vez', 'guardar un regalo durante semanas antes de darlo', 'mirar fotos viejas cuando extraña', 'contar los días en voz alta', 'enfadarse por algo y arrepentirse a los diez minutos', 'aprenderse los nombres de todos los amigos del otro', 'imaginar cómo sería un día normal viviendo juntos'
  ],
  intensa: [
    'decir “te amo” en el peor momento posible', 'mandar una foto atrevida a la persona equivocada', 'dar el primer beso al reencontrarnos', 'no dejar que el otro salga de la cama', 'olvidar todo el plan del viaje por quedarnos en el cuarto', 'ponerse nervioso al vernos otra vez', 'proponer matrimonio sin anillo', 'dejarlo todo y comprar un boleto hoy', 'guardar un secreto que debería contar', 'pensar en el otro en plena reunión de trabajo', 'llorar en el aeropuerto al despedirnos', 'guardar el billete de avión de la primera vez', 'quedarse mirando al otro mientras duerme', 'mandar un mensaje a las 4 de la mañana sin pensarlo', 'perdonar antes de que el otro pida perdón', 'cambiar de trabajo para estar más cerca', 'decir te quiero primero después de una pelea', 'confesar algo que llevaba meses guardando', 'llorar viendo el avión despegar', 'proponer vivir juntos antes de tiempo', 'dejar un trabajo bueno por estar cerca', 'perdonar algo que al principio parecía imparable', 'decir en voz alta que esto es para siempre', 'hablar con su familia de la boda antes de que exista', 'pedirle al otro que no se vaya', 'aguantar una discusión en silencio para no empeorarla', 'soñar con el otro y contárselo al despertar', 'escribir una carta a mano y no mandarla', 'prometer algo grande en mitad de la noche'
  ],
}

export const never: Bank = {
  suave: [
    'he fingido entender un chiste', 'he comido algo que cayó al suelo', 'me he reído en un momento muy serio', 'he saludado a alguien que no me saludaba a mí', 'he visto una serie entera en dos días', 'he mentido sobre haber leído un libro', 'me he quedado dormido en el transporte y me he pasado', 'he cantado en la ducha a todo volumen', 'he llorado con una película animada', 'he usado la misma ropa tres días seguidos', 'he regalado un regalo que me dieron', 'he hablado solo en la calle', 'he dicho “voy en camino” desde la cama', 'he roto algo y no lo he confesado', 'he puesto una alarma solo para hablar contigo', 'he fingido que se cortó la llamada', 'me he reído de algo tuyo cuando no mirabas', 'he mirado tu perfil solo por verte la foto', 'he puesto nuestra canción en bucle', 'he dormido con el teléfono en la mano', 'he contado una historia tuya como si fuera mía', 'he comido algo solo porque te gusta a ti', 'me he quedado despierto viendo cómo dormías en videollamada', 'he guardado un ticket de algo que hicimos juntos', 'he buscado vuelos sin decírtelo', 'he puesto un apodo tuyo que no te he dicho'
  ],
  media: [
    'he releído nuestros mensajes para sentirte cerca', 'he presumido de ti con mis amigos', 'he tenido celos de alguien que nombraste', 'he ensayado frente al espejo lo que iba a decirte', 'he fingido estar bien para no preocuparte', 'he buscado vuelos para verte sin decírtelo', 'he dormido con algo tuyo', 'he stalkeado tu perfil antes de conocerte', 'he borrado un mensaje largo antes de enviártelo', 'he llorado al colgar una llamada contigo', 'he imaginado cómo sería nuestra casa', 'he contado los días para vernos', 'he inventado un plan para hablar más tiempo', 'he escrito tu nombre en un cristal empañado', 'he estado a punto de llamarte y he colgado antes', 'he mirado tu última conexión más de una vez', 'he imaginado nuestra casa con todo el detalle', 'me he puesto tu ropa para olerte', 'he ensayado lo que te iba a decir', 'he contado nuestra historia a un desconocido', 'he fingido estar bien después de colgar', 'he discutido contigo en mi cabeza', 'he guardado el audio tuyo que más me gusta', 'me he saltado un plan para hablar contigo', 'he llorado de alivio al verte aparecer'
  ],
  intensa: [
    'he tenido un sueño contigo que no te conté', 'he pensado en ti en un momento muy inapropiado', 'he escrito una carta que nunca te di', 'he querido decirte algo y me he arrepentido', 'he sentido miedo de perderte', 'he besado a alguien en un lugar prohibido', 'he mandado una foto atrevida', 'me he enamorado de quien no debía', 'he fantaseado con nuestro reencuentro', 'he guardado un secreto por no lastimar a alguien', 'he borrado el historial por algo que buscamos juntos', 'he mentido sobre dónde estaba para darte una sorpresa', 'he pensado en cómo sería mi vida sin ti y me ha dado miedo', 'he leído un mensaje tuyo diez veces seguidas', 'he llorado de alegría por algo que me dijiste', 'he guardado una prenda tuya sin lavar', 'he sentido que esto me cambió la vida y no te lo he dicho así', 'he dudado y no te lo conté', 'he tenido miedo de quererte tanto', 'he pensado en rendirme y seguí por ti', 'he escondido lo mal que lo estaba pasando', 'he agradecido en voz alta que existieras', 'he sentido celos de tu vida sin mí', 'he querido parar el tiempo en un momento contigo', 'he perdonado algo sin que me lo pidieras', 'he dicho tu nombre dormido'
  ],
}

export const truth: Bank = {
  suave: [
    '¿Cuál fue tu primera impresión de mí?', '¿Qué hábito tuyo te da un poco de vergüenza?', '¿Cuál es la mentira más tonta que has dicho?', '¿Qué canción te sabes completa y no lo admites?', '¿Qué fue lo último que buscaste en internet?', '¿Cuál es tu talento más inútil?', '¿Qué comida finges que te gusta?', '¿A quién imitas cuando nadie te ve?', '¿Qué te hace reír aunque no deberías?', '¿Qué cosa infantil sigues haciendo?', '¿Qué fue lo primero que pensaste al verme?', '¿Qué canción te recuerda a mí sin falta?', '¿Qué manía mía te hace gracia?', '¿Qué te da vergüenza que sepa de ti?', '¿Cuál es tu recuerdo más tonto y más feliz conmigo?', '¿Qué cosa mía copiarías si pudieras?', '¿Qué comida nunca compartirías, ni conmigo?', '¿Qué foto mía es tu favorita y por qué?', '¿Qué es lo último que te hizo reír solo?', '¿Qué le dirías a quien fuiste hace un año?'
  ],
  media: [
    '¿Cuándo supiste que yo te gustaba de verdad?', '¿Qué es lo que más te cuesta de la distancia?', '¿Qué has hecho para impresionarme?', '¿Cuál ha sido tu momento de más celos conmigo?', '¿Qué parte de ti te cuesta mostrarme?', '¿Qué frase mía recuerdas palabra por palabra?', '¿Qué cambiarías de nuestra última discusión?', '¿Qué dijiste de mí a tu mejor amigo la primera vez?', '¿Qué te gustaría que te preguntara más?', '¿En qué momento te has sentido más cerca de mí?', '¿Qué te costó más admitir de lo que sientes?', '¿Qué parte de mí te sorprendió cuando me conociste mejor?', '¿Qué te asusta de esto que tenemos?', '¿Cuándo te sentiste más lejos de mí?', '¿Qué cosa mía cambiarías si pudieras?', '¿Qué te calla cuando discutimos?', '¿Qué esperas de mí y no me has pedido?', '¿En qué momento pensaste que esto iba en serio?', '¿Qué te pone de mal humor y no lo dices?', '¿Qué harías si yo no estuviera mañana?'
  ],
  intensa: [
    '¿Qué miedo sobre nosotros no me has contado?', '¿Qué es lo primero que harías si estuviera en tu puerta ahora?', '¿Qué parte de mí extrañas más cuando te vas a dormir?', '¿Qué te gustaría que hiciéramos y te da pena proponer?', '¿Cuál es el beso que más recuerdas y por qué?', '¿Qué verdad te ha costado más decirme?', '¿Qué te desarma de mí sin que yo lo sepa?', '¿Qué promesa te da miedo hacerme?', '¿Qué fue lo último que imaginaste sobre nosotros?', '¿Qué harías si te dijera que me mudo a tu ciudad el mes que viene?', '¿Qué es lo que más te cuesta perdonarte a ti mismo?', '¿Hay algo que hayas dejado de contarme por costumbre?', '¿Qué te daría más vergüenza que yo supiera?', '¿Qué parte de nuestra intimidad te gustaría que habláramos más?', '¿Qué necesitas oírme decir más a menudo?', '¿Qué es lo que más te duele de la distancia, de verdad?', '¿Qué parte de tu pasado no quieres que se repita conmigo?', '¿Qué harías si tuvieras que elegir entre tu carrera y yo?', '¿Qué te prometiste a ti mismo y has roto?', '¿Qué piensas cuando digo que te quiero?', '¿Hay algo mío que te haya hecho dudar?', '¿Qué necesitas de mí que no sepas pedir?', '¿Qué te imaginas de nosotros dentro de diez años?', '¿Qué es lo más sincero que no me has dicho nunca?'
  ],
}
export const dare: Bank = {
  suave: [
    'Imita mi forma de hablar durante un minuto.', 'Enséñame lo que tienes a tu izquierda y cuéntame su historia.', 'Habla como narrador de documental sobre lo que estás haciendo.', 'Cámbiate un nombre ridículo en la sala hasta la próxima ronda.', 'Baila 20 segundos sin música.', 'Muéstrame la foto número 10 de tu galería.', 'Ponte tres prendas extra en 30 segundos.', 'Di un trabalenguas tres veces sin equivocarte.', 'Dibuja mi cara en papel con los ojos cerrados y enséñamela.', 'Haz tu mejor imitación de un animal que yo elija.', 'Cuéntame un chiste malo con total seriedad.', 'Mándame una foto de lo que ves ahora mismo.', 'Di tres cosas que te gustan de ti.', 'Canta el estribillo de la canción que más te avergüenza.', 'Pon la cámara y enséñame lo primero que toques.', 'Imita mi forma de hablar.', 'Cuenta un chiste malo sin reírte.', 'Describe tu día de hoy en tres palabras.', 'Ponte lo primero que encuentres en la cabeza y sal en la cámara.', 'Escribe mi nombre con la mano que no usas y enséñamelo.', 'Di lo que estabas pensando justo antes de este reto.'
  ],
  media: [
    'Mándame un audio diciendo por qué me elegirías otra vez.', 'Mírame a la cámara 30 segundos sin reírte.', 'Escribe en el chat un poema de cuatro versos sobre mí, ahora.', 'Pon una canción que te recuerde a mí y explica por qué.', 'Descríbeme como si me presentaras a tu familia.', 'Planea nuestra próxima cita en 60 segundos, en voz alta.', 'Enséñame algo que guardas por mí.', 'Dime tres cosas que hice esta semana que te gustaron.', 'Graba un saludo para nuestro yo de dentro de diez años.', 'Cántame el coro de una canción de amor, bien o mal.', 'Mándame un audio diciéndome algo que nunca me has dicho.', 'Enséñame la última foto de tu galería, sea cual sea.', 'Léeme el primer mensaje que te escribí.', 'Cuéntame el momento del día en que más me extrañas.', 'Hazme un cumplido que te dé vergüenza.', 'Escríbeme en un papel lo que sientes y enséñamelo.', 'Manda un mensaje de voz imitando cómo me enfado.', 'Dime tres cosas que harías conmigo este fin de semana.', 'Pon una canción que me describa y no digas el título.'
  ],
  intensa: [
    'Descríbeme nuestro reencuentro con todos los detalles.', 'Susúrrame lo que harías si no hubiera distancia.', 'Dime tu parte favorita de mí mirándome a los ojos.', 'Mándame un audio de buenas noches como si estuviera a tu lado.', 'Cuéntame el sueño más atrevido que recuerdes.', 'Dame un beso a la cámara, uno de verdad.', 'Dime algo que nunca le has dicho a nadie.', 'Háblame dos minutos en voz baja; yo solo escucho.', 'Mándame ahora mismo la última foto que te hiciste pensando en mí.', 'Pon la cámara, cierra los ojos y cuenta lo primero que imaginas al pensar en mi cuello.', 'Léeme en voz alta el mensaje más atrevido que me hayas escrito.', 'Dime despacio, sin reírte, tres cosas que quieres hacerme cuando nos veamos.', 'Describe mi cuerpo como si fueras a dibujarlo de memoria.', 'Hazme una promesa en voz alta y no la rompas.', 'Dime en voz alta lo que más te gusta de mi cuerpo.', 'Cuéntame algo que hayas pensado y no te atreviste a escribir.', 'Mírame y dime lo que harías si estuviera ahí ahora.', 'Describe nuestro próximo reencuentro, hora por hora.', 'Dime una cosa que te gustaría que te pidiera.', 'Léeme el mensaje más atrevido que me hayas escrito.', 'Dime lo que sentiste la última vez que nos despedimos.'
  ],
}

export const deep: Bank = {
  suave: [
    '¿Qué te enseñó tu familia sobre el amor, sin decirlo?', '¿Qué momento de tu infancia te gustaría enseñarme?', '¿Qué te da calma cuando todo va mal?', '¿Qué cosa pequeña hace que un día valga la pena?', '¿Quién te conoce mejor y qué sabe que yo no sé?', '¿Qué versión de ti mismo extrañas?', '¿Qué te gustaría aprender aunque nunca te sirva?', '¿Qué lugar sientes como hogar, además de tu casa?', '¿De qué estás orgulloso y casi nadie sabe?', '¿Qué consejo te salvó alguna vez?', '¿Qué te hace sentir en casa?', '¿Qué cosa pequeña te alegra siempre el día?', '¿Con qué sueñas cuando no te vigila nadie?', '¿Qué aprendiste de tus padres que quieres conservar?', '¿Qué te da paz?', '¿Cuándo fue la última vez que te sentiste orgulloso de ti?', '¿Qué te gustaría que te preguntaran más?', '¿Qué parte de tu infancia echas de menos?', '¿Qué te cuesta pedir?', '¿Qué te hace sentir seguro?'
  ],
  media: [
    '¿Cuándo fue la última vez que te sentiste realmente visto?', '¿Qué te cuesta pedir cuando lo necesitas?', '¿Qué has perdonado que creías imperdonable?', '¿Qué creencia tuya ha cambiado en los últimos años?', '¿Qué parte de tu vida estás viviendo por costumbre?', '¿Qué te gustaría que tu yo de quince años supiera de ti?', '¿Qué significa para ti que alguien te cuide?', '¿Qué te asusta de que las cosas salgan bien?', '¿Qué discusión de tu casa te marcó?', '¿Cómo sabes que puedes confiar en alguien?', '¿Qué te gustaría dejar de hacer y no puedes?', '¿De qué tienes miedo que casi nadie sepa?', '¿A quién te gustaría parecerte y por qué?', '¿Qué decisión tuya te cambió más?', '¿Qué te enfada de ti mismo?', '¿Qué cosa buena te cuesta aceptar cuando te la dicen?', '¿Qué te quita el sueño últimamente?', '¿Qué harías con un año libre y sin consecuencias?', '¿Qué parte de tu vida está esperando a que empiece?', '¿Qué te hace sentir pequeño?'
  ],
  intensa: [
    '¿Qué herida tuya te gustaría que yo entendiera mejor?', '¿Qué te haría sentir que hemos fracasado, y qué que lo logramos?', '¿Qué es lo que más temes que descubra de ti?', '¿Cuándo te has sentido solo estando conmigo?', 'Si solo te quedara un año, ¿qué cambiarías mañana?', '¿Qué pérdida te cambió para siempre?', '¿Qué necesitas de mí que todavía no me has dicho?', '¿Qué parte de amar te resulta más difícil?', '¿Qué estás evitando mirar de frente?', '¿Qué te gustaría que se dijera de ti cuando no estés?', '¿Qué versión de ti mismo te da miedo que yo conozca?', '¿Qué te enseñó el peor año de tu vida?', '¿A quién tendrías que perdonar para estar en paz?', '¿Qué dirías en tu propio funeral si pudieras?', '¿Qué estás posponiendo porque te da miedo que salga bien?', '¿Qué has dejado de pedirle a la vida y no deberías?', '¿Qué te queda por sanar?', '¿Qué te prometiste de pequeño que todavía cumples?', '¿De qué te arrepientes y nunca lo has dicho?', '¿Qué te haría sentir que has vivido bien?', '¿Qué le dirías a quien te hizo daño si estuviera delante?', '¿Qué parte de ti escondes incluso conmigo?', '¿Qué necesitarías para perdonarte?', '¿Qué te da más miedo: quedarte solo o quedarte con quien no debes?'
  ],
}
export const romantic: Bank = {
  suave: [
    '¿Qué detalle mío te sacó la primera sonrisa?', '¿Qué canción pondrías en la escena en que nos conocimos?', '¿Qué apodo me pondrías solo para nosotros?', '¿Cuál es tu recuerdo favorito de los dos?', '¿A qué hora del día piensas más en mí?', '¿Qué comida te gustaría cocinarme?', '¿Qué objeto mío te gustaría tener contigo?', '¿Qué foto nuestra elegirías para enmarcar?', '¿Cómo sería un domingo perfecto conmigo?', '¿Qué haces igual que yo sin darte cuenta?', '¿Qué te gusta de nuestras mañanas?', '¿Qué gesto mío te derrite y nunca te he visto decirlo?', '¿Cómo me presentarías a alguien importante para ti?', '¿Qué canción pondrías para bailar conmigo en la cocina?', '¿Qué cosa nuestra te gustaría repetir cada semana?', '¿Cuál es el mejor mensaje que te he mandado?', '¿Qué te gustaría que te preparara de comer?', '¿Dónde te gustaría dormir la siesta conmigo?', '¿Qué plan nuestro recuerdas con más cariño?', '¿Qué te hace sentir querido sin que diga nada?'
  ],
  media: [
    '¿En qué instante exacto supiste que esto iba en serio?', '¿Qué hago yo que te hace sentir querido?', '¿Qué parte de nuestra historia contarías a nuestros nietos?', '¿Qué has descubierto de ti desde que estamos juntos?', '¿Qué es lo primero que quieres hacer cuando nos veamos?', '¿Qué te gustaría que nunca cambiara entre nosotros?', '¿Qué gesto mío te gustaría recibir más seguido?', '¿Qué mensaje mío has leído más veces?', '¿Cómo explicarías lo nuestro a alguien que no cree en la distancia?', '¿Qué ritual nuevo deberíamos inventar?', '¿Cómo sería nuestro domingo perfecto?', '¿Qué te gustaría que no cambiara nunca de nosotros?', '¿Cuál ha sido nuestro mejor día hasta ahora?', '¿Qué te gustaría aprender conmigo?', '¿Qué cosa mía te calma?', '¿Qué te imaginas la primera noche que vivamos juntos?', '¿Qué recuerdo nuestro te salva un día malo?', '¿Qué querrías decirme si no te diera vergüenza?', '¿Qué querrías que hiciéramos cada aniversario?', '¿Qué parte de mi rutina te gustaría compartir?'
  ],
  intensa: [
    'Describe un abrazo mío a alguien que nunca ha tenido uno.', '¿Qué me dirías si esta fuera nuestra última llamada antes de vernos?', '¿Qué votos me harías hoy, sin prepararlos?', '¿Qué parte de ti es distinta porque existo yo?', '¿Qué te gustaría susurrarme al oído ahora mismo?', '¿Qué sacrificio por nosotros harías sin dudar?', '¿Qué sientes en el cuerpo cuando ves que te llamo?', '¿Cómo quieres que te despierte el primer día que vivamos juntos?', '¿Qué es lo más valiente que has hecho por amor?', '¿Qué harías si tuvieras un día entero conmigo y nadie supiera dónde estamos?', '¿Qué canción pondrías la primera noche que durmamos bajo el mismo techo?', '¿Qué parte de mí te gustaría memorizar con los ojos cerrados?', '¿Qué me dirías al oído si estuviera a tu lado ahora mismo?', '¿Qué te gustaría que hiciéramos cada mañana el resto de la vida?', '¿Cómo sabrías que estoy triste sin que yo te lo dijera?'
  ],
}
export const fun: Bank = {
  suave: [
    'Si fuéramos un dúo de superhéroes, ¿cuáles serían nuestros poderes inútiles?', '¿Qué título tendría el reality show de nuestra relación?', 'Si tu mascota (o una planta) hablara, ¿qué diría de ti?', '¿Qué ley absurda pondrías si gobernaras un día?', '¿Qué comida serías y por qué?', 'Inventa una excusa ridícula para faltar mañana.', '¿Qué objeto de tu casa sobreviviría a un apocalipsis?', '¿Cuál sería tu nombre de villano?', 'Si pudieras prohibir una palabra, ¿cuál sería?', '¿Qué deporte olímpico inventarías para ganar siempre?', 'Si fuéramos un dúo cómico, ¿quién sería el gracioso?', '¿Qué animal seríamos cada uno?', '¿Qué nombre le pondrías a nuestra banda?', 'Si nos perdiéramos en un centro comercial, ¿dónde te buscaría?', '¿Qué superpoder inútil te gustaría tener?', '¿Cuál sería nuestro plato estrella si abriéramos un restaurante?', '¿Qué haríamos si nos tocara la lotería un martes?', 'Si fuéramos vecinos, ¿quién pediría azúcar primero?', '¿Qué emoji me describe?', '¿Qué haríamos con una máquina del tiempo de un solo uso?'
  ],
  media: [
    '¿Qué haríamos si intercambiáramos cuerpos por un día?', '¿Cuál ha sido tu momento más vergonzoso conmigo?', 'Si nos detuviera la policía, ¿cuál sería el motivo?', '¿Qué cosa rara mía explicarías a un extraterrestre?', 'Escribe el titular de prensa de nuestra primera cita.', '¿Qué haría yo en una película de terror: morir primero o ser el culpable?', '¿Cuál sería nuestra canción de entrada en una pelea?', 'Vende nuestra relación como si fuera un electrodoméstico.', '¿Qué superpoder tengo yo a las tres de la mañana?', '¿Qué producto patrocinaría nuestras llamadas?', 'Si tuviéramos que escapar de la ciudad, ¿qué nos llevamos?', '¿Qué película protagonizaríamos y con qué título?', '¿Quién sobreviviría más en una isla y por qué?', 'Invéntate una mentira sobre mí que suene creíble.', '¿Qué haríamos si despertáramos con el cuerpo del otro?', '¿Qué pondrías en nuestra placa si fuéramos un monumento?', '¿Qué nos delataría si fuéramos espías?', 'Si tuviéramos un negocio juntos, ¿quién lo arruinaría antes?', '¿Qué nos preguntarían en una entrevista de pareja famosa?'
  ],
  intensa: [
    '¿Cuál es la peor idea que has tenido y que casi funciona?', '¿Qué dirías en mi boda si no fuera contigo?', '¿Cuál es el mensaje más vergonzoso que has enviado?', 'Confiesa tu peor corte de pelo con todos los detalles.', '¿Qué harías si te quedaras atrapado en el baño de mis padres?', '¿Qué has buscado sobre mí en internet?', '¿Cuál es la discusión más absurda que hemos tenido?', '¿Qué excusa darías si mi familia leyera nuestro chat?', '¿Qué es lo más ridículo que harías por un boleto gratis para verme?', 'Si tuviéramos un programa de televisión, ¿qué pasaría en el primer capítulo?', '¿Cuál sería el peor regalo que podrías hacerme y aun así yo fingiría que me encanta?', '¿Qué harías si me convirtiera en gato durante una semana?', 'Describe nuestra relación como si fuera el manual de un electrodoméstico roto.', '¿Qué mentira piadosa me has dicho que más gracia te dio?', 'Si tuviéramos que robar algo juntos, ¿qué sería y cómo lo haríamos?'
  ],
}
export const spicy: Bank = {
  suave: [
    '¿Qué ropa mía te gusta más y por qué?', '¿Qué parte de mi voz te gusta?', '¿Dónde te gustaría que fuera nuestro próximo beso?', '¿Prefieres un beso lento o uno por sorpresa?', '¿Qué fue lo primero que te atrajo de mí físicamente?', '¿Qué perfume o aroma te hace pensar en mí?', '¿Qué gesto mío te pone nervioso?', '¿Qué canción pondrías con las luces bajas?', '¿Qué prenda mía te gustaría que me pusiera más?', '¿Cómo te gusta que te despierten?', '¿Qué miras primero cuando aparezco en la videollamada?', '¿Qué canción te parece que tenemos pendiente bailar pegados?', '¿Qué parte de mí mirarías más rato?', '¿Qué te gusta que haga cuando estamos solos?', '¿Qué perfume te recuerda a mí?', '¿Cómo te gusta que te abracen?', '¿Qué foto mía guardarías para ti solo?'
  ],
  media: [
    '¿Qué piensas cuando ves una foto mía que te gusta mucho?', '¿Cuál es tu recuerdo más atrevido de nosotros?', '¿Qué te gustaría que te dijera al oído?', '¿Prefieres tomar la iniciativa o que la tome yo?', '¿Qué lugar te parece emocionante para un beso robado?', '¿Qué parte de tu cuerpo te gusta que mire?', 'Describe nuestro reencuentro cuando por fin cierre la puerta.', '¿Qué prenda te gustaría verme puesta… o no puesta?', '¿Qué mensaje mío te hizo sonrojar?', '¿Qué recuerdo nuestro te viene a la cabeza cuando estás solo?', '¿Qué te gustaría que te hiciera nada más abrir la puerta?', '¿Prefieres que te lo diga o que te lo demuestre?', '¿Qué gesto mío te desarma más de lo que admites?', '¿Qué foto mía borrarías de tu teléfono si alguien lo cogiera?', '¿Qué te gustaría que te susurrara al oído?', '¿Qué te haría perder la concentración ahora mismo?', '¿Qué recuerdo nuestro te acelera?', '¿Dónde te gustaría que te besara primero?', '¿Qué ropa mía te gustaría quitarme?', '¿Qué te gustaría que te hiciera lento?'
  ],
  intensa: [
    '¿Qué fantasía te gustaría contarme esta noche?', '¿Qué harías primero si tuviéramos una noche sin límite de tiempo?', '¿Qué es algo nuevo que te gustaría probar conmigo?', '¿Qué hago yo que te vuelve loco?', 'Cuéntame un sueño atrevido en el que aparezco.', '¿Qué te gustaría que hiciera más despacio?', '¿Qué palabra o frase te enciende?', '¿Hay algún límite o deseo que quieras que conozca mejor?', '¿Qué momento nuestro repites en tu cabeza?', '¿Qué quieres que pase la primera noche que durmamos juntos otra vez?', '¿Qué te gustaría escucharme decir cuando estemos solos?', '¿Qué parte del cuerpo te gustaría que te besaran más despacio?', '¿Qué has imaginado conmigo y nunca te has atrevido a contar?', '¿Hay algo que te gustaría que te pidiera y no te he pedido nunca?', '¿Qué tendría que pasar para que te quedaras sin palabras?', '¿Qué te gustaría probar conmigo y no lo has dicho?', '¿Qué te imaginas cuando piensas en la próxima vez?', '¿Qué te gustaría que te pidiera sin preguntar?', '¿Qué te desarma de mí por completo?', '¿Qué te gustaría oírme decir en ese momento?'
  ],
}
export const future: Bank = {
  suave: [
    '¿Cómo imaginas nuestra primera mañana viviendo juntos?', '¿Ciudad, playa o montaña para nuestra casa?', '¿Qué tradición nuestra debería existir cada diciembre?', '¿Qué mascota tendríamos y cómo se llamaría?', '¿Qué cocinaríamos los viernes por la noche?', '¿Qué viaje haríamos el primer año?', '¿Qué no puede faltar en nuestra sala?', '¿Cómo celebraríamos un ascenso del otro?', '¿En qué ciudad te gustaría despertar conmigo?', '¿Qué desayuno tendríamos siempre en casa?', '¿Tendríamos plantas o mascota?', '¿Quién cocinaría y quién fregaría?', '¿Cómo sería nuestro salón?', '¿Qué costumbre nueva inventaríamos?', '¿Cómo celebraríamos los cumpleaños?'
  ],
  media: [
    '¿Cuál debería ser el siguiente paso para acortar la distancia?', '¿Cómo repartiríamos las tareas de la casa?', '¿Qué significa para ti la estabilidad económica en pareja?', '¿Qué espacio propio necesitas para estar bien conviviendo?', '¿Qué lugar tendrían nuestras familias en nuestra vida?', '¿Cómo queremos resolver los desacuerdos importantes?', '¿Qué meta personal quieres que yo te ayude a cumplir?', '¿Dónde te ves trabajando dentro de cinco años?', '¿Cuántos años nos damos para vivir juntos?', '¿Qué trabajo dejarías por estar cerca?', '¿Cómo repartiríamos las vacaciones entre las dos familias?', '¿Qué querrías que no perdiéramos nunca con la rutina?', '¿Qué harías si nos tocara mudarnos lejos otra vez?', '¿Qué gastos compartiríamos y cuáles no?', '¿Cómo decidiríamos algo grande si no estuviéramos de acuerdo?', '¿Qué te gustaría que fuera nuestro aniversario de verdad?'
  ],
  intensa: [
    '¿Quieres tener hijos? ¿Qué te emociona y qué te da miedo de eso?', '¿Quién se mudaría y qué necesitaría para hacerlo tranquilo?', '¿Cuánto tiempo más podemos vivir a distancia, siendo honestos?', '¿Qué significa para ti casarse, si es que significa algo?', '¿Qué haríamos si uno recibe el trabajo de sus sueños en otro país?', '¿Cómo cuidaríamos de nuestros padres cuando envejezcan?', '¿Qué cosa no estarías dispuesto a negociar?', '¿Cómo quieres que sea nuestra vejez?', '¿Cómo repartiríamos el dinero si uno ganara mucho más que el otro?', '¿Qué pasaría si uno de los dos se pusiera muy enfermo?', '¿Qué harías si tus padres no aceptaran nuestra decisión?', '¿Cuántos años más estás dispuesto a esperar?', '¿Qué parte de tu vida de ahora no quieres perder al vivir juntos?', '¿Qué necesitarías para sentir que esto es definitivo?'
  ],
}
export const confession: Bank = {
  suave: [
    'Confiesa algo que hiciste esta semana pensando en mí.', 'Confiesa una mentira pequeña que me hayas dicho.', 'Confiesa qué pensaste la primera vez que hablamos.', 'Confiesa un gusto culposo que no sé.', 'Confiesa qué foto mía miras más.', 'Confiesa algo que finges que no te molesta.', 'Confiesa una cosa que copiaste de mí.', 'Confiesa algo que te hace feliz y te da vergüenza decir.', 'Confiesa qué nombre me tienes guardado en el teléfono.', 'Confiesa la última vez que lloraste y por qué.', 'Confiesa qué canción nuestra escuchas a escondidas.', 'Confiesa algo que hiciste hoy solo porque pensaste en mí.', 'Confiesa la tontería más grande que te hace feliz.', 'Confiesa qué foto mía tienes guardada.', 'Confiesa cuántas veces has leído un mensaje mío.'
  ],
  media: [
    'Confiesa un momento en que quisiste llamarme y no lo hiciste.', 'Confiesa algo que te dio celos y nunca dijiste.', 'Confiesa qué parte de nuestra historia te sigue emocionando.', 'Confiesa algo que te gustaría que hiciéramos distinto.', 'Confiesa cuándo te sentiste orgulloso de mí en silencio.', 'Confiesa una inseguridad que tienes en esta relación.', 'Confiesa algo que agradeces y no me has agradecido.', 'Confiesa qué cosa mía imitas sin darte cuenta.', 'Confiesa una conversación nuestra que te gustaría repetir.', 'Confiesa algo que hiciste para que yo me fijara en ti.', 'Confiesa algo que te callaste para no discutir.', 'Confiesa qué pensaste la primera vez que te hablé.', 'Confiesa un plan que hiciste en tu cabeza y nunca propusiste.', 'Confiesa qué te da miedo de que me acerque más.', 'Confiesa algo bueno mío que te cuesta reconocer.'
  ],
  intensa: [
    'Confiesa lo que más miedo te da de querer tanto a alguien.', 'Confiesa una vez que me heriste y te quedaste pensando.', 'Confiesa algo que necesitas y te cuesta pedir.', 'Confiesa qué soñaste sobre nosotros y no te atreviste a contar.', 'Confiesa lo que me dirías si no te diera vergüenza.', 'Confiesa cuándo supiste que me amabas.', 'Confiesa algo que quieres que recordemos siempre.', 'Confiesa el momento exacto en que supiste que esto era serio.', 'Confiesa qué parte de ti ha cambiado por mí y no te gusta.', 'Confiesa qué pensaste la última vez que discutimos de verdad.', 'Confiesa qué harías si yo desapareciera un año.'
  ],
}
export const guess: Bank = {
  suave: [
    'Mi comida favorita cuando estoy triste', 'La película que vería mil veces', 'El primer lugar al que iría si ganara la lotería', 'Lo primero que hago al despertar', 'El animal que me representa', 'La canción que más he repetido este mes', 'Mi mayor manía en casa', 'El olor que más me gusta', 'Lo que siempre llevo conmigo', 'Mi postre preferido', 'Mi comida favorita de la infancia', 'Mi mayor manía', 'Lo que haría un domingo libre', 'Mi canción para el coche', 'El regalo que más me gustó'
  ],
  media: [
    'Lo que más me gusta de ti', 'El momento en que me enamoré', 'Lo que más me enoja', 'Mi mejor recuerdo contigo', 'La cualidad que más admiro en la gente', 'Lo que haría en un día sin responsabilidades', 'La decisión de la que más me alegro', 'Lo que me calma cuando estoy nervioso', 'El regalo que más me ha gustado', 'Mi mayor miedo tonto', 'La cosa que nunca tiraría', 'El lugar donde me gustaría vivir', 'Lo que me saca de quicio', 'Lo que me hace llorar en una película', 'Mi plan perfecto contigo'
  ],
  intensa: [
    'Mi mayor miedo', 'Lo que más extraño de ti', 'Lo que nunca le perdonaría a alguien', 'El sueño que casi no cuento', 'Mi parte favorita de tu cuerpo', 'Lo que me gustaría que mejoráramos', 'Lo que más me costó superar', 'La frase tuya que más me marcó', 'Lo que haría si tuviera un día libre sin avisar a nadie', 'La conversación que más miedo me da tener contigo', 'Lo que más me gusta cuando estamos solos', 'Lo que no soporto de mí mismo', 'El recuerdo que más repito en la cabeza'
  ],
}

export const know: { c: string; q: string; o: string[] }[] = [
  { c: 'Gustos', q: '¿Qué pediría {n} en una cafetería por primera vez?', o: ['Café solo', 'Algo con mucha leche', 'Un té', 'Lo más dulce de la carta'] },
  { c: 'Manías', q: '¿Cómo deja {n} el teléfono por la noche?', o: ['Boca abajo', 'Cargando lejos de la cama', 'En la mano hasta dormirse', 'Debajo de la almohada'] },
  { c: 'Viajes', q: '¿Cómo hace la maleta {n}?', o: ['Con lista y días de antelación', 'La noche antes', 'Media hora antes', 'Le ayuda alguien'] },
  { c: 'Carácter', q: '¿Qué hace {n} cuando se enfada de verdad?', o: ['Se calla', 'Lo suelta todo', 'Se va a caminar', 'Hace como si nada'] },
  { c: 'Carácter', q: '¿Qué le da más vergüenza a {n}?', o: ['Cantar delante de gente', 'Bailar', 'Hablar en público', 'Que le canten el cumpleaños'] },
  { c: 'Dinero', q: '¿En qué gasta {n} sin pensarlo?', o: ['Comida', 'Ropa', 'Tecnología', 'Planes con gente'] },
  { c: 'Rutina', q: '¿Qué hace {n} nada más llegar a casa?', o: ['Quitarse los zapatos', 'Abrir la nevera', 'Tirarse en el sofá', 'Poner música'] },
  { c: 'Rutina', q: '¿Cuántas veces pulsa posponer la alarma {n}?', o: ['Ninguna', 'Una o dos', 'Tres o cuatro', 'Las que hagan falta'] },
  { c: 'Gustos', q: '¿Qué película volvería a ver {n} esta noche?', o: ['Una comedia', 'Una de miedo', 'Un clásico', 'Algo de animación'] },
  { c: 'Amor', q: '¿Qué detalle le llega más a {n}?', o: ['Un mensaje largo', 'Una llamada inesperada', 'Un regalo pequeño', 'Que le hagan reír'] },
  { c: 'Amor', q: '¿Cómo pide perdón {n}?', o: ['Con palabras', 'Con un gesto', 'Con comida', 'Tarda, pero lo hace'] },
  { c: 'Comida', q: '¿Qué no comería {n} ni por dinero?', o: ['Algo muy picante', 'Marisco', 'Verdura cruda', 'Comería de todo'] },
  { c: 'Comida', q: '¿Cómo toma el desayuno {n}?', o: ['Dulce', 'Salado', 'Solo café', 'Depende del día'] },
  { c: 'Fiesta', q: '¿Dónde está {n} en una fiesta?', o: ['En la cocina', 'Bailando', 'Hablando con una persona en un rincón', 'Mirando el móvil'] },
  { c: 'Miedos', q: '¿Qué le da más respeto a {n}?', o: ['Las alturas', 'Los insectos', 'El mar abierto', 'Hablar con desconocidos'] },
  { c: 'Música', q: '¿Qué pone {n} para animarse?', o: ['Reguetón', 'Rock', 'Pop de hace años', 'Algo tranquilo'] },
  { c: 'Tiempo libre', q: '¿Qué haría {n} con una tarde libre y lluvia?', o: ['Dormir', 'Ver una serie', 'Cocinar algo', 'Salir igual'] },
  { c: 'Nosotros', q: '¿Qué guardaría {n} de nuestra historia en una caja?', o: ['Fotos', 'Mensajes impresos', 'Un billete o entrada', 'Algo de ropa'] },
  { c: 'Nosotros', q: '¿Qué extraña más {n}?', o: ['Los abrazos', 'Dormir juntos', 'Las tonterías del día a día', 'Comer juntos'] },
  { c: 'Nosotros', q: '¿Qué haría {n} el primer día de volver a vernos?', o: ['No salir de casa', 'Un plan preparado', 'Caminar sin rumbo', 'Dormir la siesta juntos'] },
  { c: 'Gustos', q: '¿Qué plan elegiría {n} un viernes por la noche?', o: ['Quedarse en casa con una serie', 'Salir a cenar', 'Fiesta con amigos', 'Improvisar'] },
  { c: 'Gustos', q: '¿Qué sabor gana siempre para {n}?', o: ['Dulce', 'Salado', 'Picante', 'Ácido'] },
  { c: 'Gustos', q: '¿Cuál es la estación favorita de {n}?', o: ['Primavera', 'Verano', 'Otoño', 'Invierno'] },
  { c: 'Gustos', q: '¿Qué tipo de película elige {n}?', o: ['Comedia', 'Terror', 'Romántica', 'Acción o ciencia ficción'] },
  { c: 'Gustos', q: '¿Qué prefiere tomar {n} por la mañana?', o: ['Café', 'Té', 'Jugo o batido', 'Nada, solo agua'] },
  { c: 'Gustos', q: '¿Qué regalo prefiere {n}?', o: ['Algo hecho a mano', 'Una experiencia', 'Algo útil', 'Una sorpresa cara'] },
  { c: 'Gustos', q: '¿Qué vacaciones sueña {n}?', o: ['Playa sin planes', 'Ciudad y museos', 'Montaña y aventura', 'Ruta por carretera'] },
  { c: 'Gustos', q: '¿Qué mascota tendría {n}?', o: ['Perro', 'Gato', 'Algo exótico', 'Ninguna'] },
  { c: 'Manías', q: '¿Qué hace {n} cuando está nervioso?', o: ['Habla mucho', 'Se queda en silencio', 'Come', 'Ordena o limpia'] },
  { c: 'Manías', q: '¿Cómo duerme {n}?', o: ['Boca arriba', 'Boca abajo', 'De lado', 'En una forma imposible'] },
  { c: 'Manías', q: '¿Cuántas alarmas pone {n}?', o: ['Una', 'Dos o tres', 'Más de cuatro', 'Ninguna'] },
  { c: 'Manías', q: '¿Cómo es {n} con la puntualidad?', o: ['Llega antes', 'Llega justo', 'Diez minutos tarde', 'Vive en otra zona horaria'] },
  { c: 'Manías', q: '¿Qué le molesta más a {n}?', o: ['El ruido al comer', 'Que lo interrumpan', 'El desorden', 'Que lo dejen en visto'] },
  { c: 'Manías', q: '¿Cómo compra {n}?', o: ['Compara todo', 'Por impulso', 'Solo con descuento', 'Casi nunca'] },
  { c: 'Emociones', q: 'Cuando {n} está triste necesita…', o: ['Un abrazo', 'Espacio', 'Hablarlo', 'Distraerse'] },
  { c: 'Emociones', q: 'En una discusión, {n}…', o: ['Quiere resolverlo ya', 'Necesita tiempo', 'Hace un chiste', 'Se pone serio'] },
  { c: 'Emociones', q: '¿Qué hace sentir más querido a {n}?', o: ['Palabras', 'Tiempo juntos', 'Detalles y ayuda', 'Contacto físico'] },
  { c: 'Emociones', q: '¿Qué le da más miedo a {n}?', o: ['Fracasar', 'La soledad', 'Los bichos', 'Hablar en público'] },
  { c: 'Emociones', q: '¿Qué emociona más a {n}?', o: ['Una canción', 'Una sorpresa', 'Un logro propio', 'Ver feliz a su gente'] },
  { c: 'Nosotros', q: '¿Qué le gustó primero de ti a {n}?', o: ['La sonrisa', 'La forma de hablar', 'El humor', 'La mirada'] },
  { c: 'Nosotros', q: '¿Qué haría {n} al vernos en persona?', o: ['Abrazar sin soltar', 'Besar primero', 'Reírse de nervios', 'Llorar un poco'] },
  { c: 'Nosotros', q: '¿Qué parte de nuestras llamadas prefiere {n}?', o: ['Los silencios cómodos', 'Las risas', 'Las conversaciones profundas', 'Las despedidas eternas'] },
  { c: 'Nosotros', q: '¿Cuál sería la cita ideal de {n}?', o: ['Cocinar en casa', 'Un concierto', 'Una caminata y picnic', 'Cena elegante'] },
  { c: 'Nosotros', q: '¿Quién dice {n} que se enamoró primero?', o: ['Yo', 'Tú', 'Los dos a la vez', 'Prefiere no decirlo'] },
  { c: 'Sueños', q: '¿Qué superpoder elegiría {n}?', o: ['Teletransportarse', 'Leer la mente', 'Detener el tiempo', 'Ser invisible'] },
  { c: 'Sueños', q: 'Si {n} ganara la lotería, primero…', o: ['Viajaría', 'Compraría una casa', 'Ayudaría a su familia', 'Lo invertiría'] },
  { c: 'Sueños', q: '¿Dónde viviría {n} dentro de diez años?', o: ['Gran ciudad', 'Pueblo tranquilo', 'Junto al mar', 'En otro país'] },
  { c: 'Sueños', q: '¿A qué época viajaría {n}?', o: ['Al futuro', 'A los años 80', 'A la antigüedad', 'A su propia infancia'] },
]

export const either: [string, string][] = [
  ['Un fin de semana en la montaña', 'Un fin de semana en la playa'],
  ['Desayuno en la cama', 'Cena con velas'],
  ['Vivir en una ciudad grande', 'Vivir en un pueblo tranquilo'],
  ['Viajar con todo planeado', 'Viajar sin reservar nada'],
  ['Saber siempre la verdad', 'Que nunca te mientan por mentir'],
  ['Una casa con jardín', 'Un piso con vistas'],
  ['Tener más tiempo', 'Tener más dinero'],
  ['Dormir abrazados toda la noche', 'Cada uno en su lado y desayunar juntos'],
  ['Una mascota enorme', 'Tres mascotas pequeñas'],
  ['Un concierto de tu grupo favorito', 'Una cena en el mejor restaurante'],
  ['Que te sorprendan', 'Elegir tú el plan'],
  ['Hablar todos los días un rato', 'Hablar poco pero horas'],
  ['Mudarte tú', 'Que se mude el otro'],
  ['Un amanecer', 'Un atardecer'],
  ['Recibir una carta a mano', 'Recibir una llamada a medianoche'],
  ['Cocinar juntos', 'Que alguien cocine para los dos'],
  ['Una boda enorme', 'Casarse en secreto'],
  ['Trabajar juntos', 'No cruzarse nunca en el trabajo'],
  ['Volver al primer día', 'Saltar al día que vivamos juntos'],
  ['Un coche viejo con historia', 'Un coche nuevo sin alma'],
  ['Un picnic bajo las estrellas', 'Una cena en una azotea'], ['Cartas escritas a mano', 'Audios de cinco minutos'], ['Ver el amanecer', 'Ver el atardecer'], ['Bailar en la cocina', 'Bailar bajo la lluvia'],
  ['Cabaña con nieve', 'Bungaló frente al mar'], ['Decirlo con palabras', 'Demostrarlo con hechos'], ['Boda pequeña', 'Fiesta enorme'], ['Un día entero en la cama', 'Un día entero explorando'],
  ['Cocinar juntos', 'Pedir comida y ver películas'], ['Primera cita otra vez', 'Adelantar diez años'], ['Serenata pública', 'Canción solo para mí'], ['Mirarnos en silencio', 'Hablar hasta las cuatro'],
  ['Abrazo de reencuentro', 'Beso de reencuentro'], ['Una casa con jardín', 'Un ático con vistas'], ['Baño de burbujas', 'Masaje sin prisa'], ['Paseo en moto', 'Paseo en barco'],
  ['Adoptar un perro', 'Adoptar un gato'], ['Álbum de fotos', 'Video de recuerdos'], ['Aeropuerto con cartel', 'Sorpresa en la puerta'], ['Concierto juntos', 'Museo juntos'],
  ['Domingo de mercado', 'Domingo de playa'], ['Leernos en voz alta', 'Dormirnos en llamada'], ['Un año viajando', 'Un año construyendo casa'], ['Discutir y resolver hoy', 'Dormir y hablar mañana'],
  ['Foto espontánea', 'Foto perfecta'], ['Un secreto compartido', 'Una promesa pública'],
]

export interface PlanStep { q: string; o: string[] }
export const idealDate: PlanStep[] = [
  { q: '¿Dónde empieza la cita?', o: ['Una librería con café', 'Un mirador al atardecer', 'Un mercado nocturno', 'Nuestra cocina'] },
  { q: '¿Cómo nos vestimos?', o: ['Elegantes de verdad', 'Cómodos, zapatillas y ya', 'A juego, sin vergüenza', 'Pijama premium'] },
  { q: '¿Qué comemos?', o: ['Pasta hecha por nosotros', 'Tacos o comida callejera', 'Sushi', 'Solo postres'] },
  { q: '¿Qué hacemos después?', o: ['Bailar', 'Caminar sin rumbo', 'Jugar en un arcade', 'Película bajo una manta'] },
  { q: '¿Qué suena de fondo?', o: ['Jazz suave', 'Boleros y clásicos', 'Indie tranquilo', 'Nuestra lista caótica'] },
  { q: '¿Qué detalle no puede faltar?', o: ['Una carta', 'Flores', 'Fotos instantáneas', 'Un regalo escondido'] },
  { q: '¿Cómo termina la noche?', o: ['Mirando las estrellas', 'Un beso largo en la puerta', 'Hablando hasta el amanecer', 'Dormidos a media película'] },
]
export const tripPlan: PlanStep[] = [
  { q: '¿A dónde vamos?', o: ['Japón', 'Italia', 'Patagonia', 'México'] },
  { q: '¿Cuántos días?', o: ['Fin de semana largo', 'Una semana', 'Dos semanas', 'Un mes'] },
  { q: '¿En qué época?', o: ['Primavera', 'Verano', 'Otoño', 'Invierno'] },
  { q: '¿Dónde dormimos?', o: ['Hotel con vistas', 'Casa alquilada', 'Hostal con encanto', 'Cabaña o camping'] },
  { q: '¿Cuál es el ritmo?', o: ['Todo planeado', 'Una cosa al día', 'Improvisar cada mañana', 'Descansar y punto'] },
  { q: '¿En qué gastamos sin culpa?', o: ['Comida', 'Experiencias', 'Alojamiento', 'Recuerdos y compras'] },
  { q: '¿Qué es imprescindible?', o: ['Un atardecer junto al mar', 'Un museo o monumento famoso', 'Una aventura con adrenalina', 'Un día sin teléfono'] },
  { q: '¿Quién hace qué?', o: ['Tú los vuelos, yo la comida', 'Yo los vuelos, tú la comida', 'Todo juntos en llamada', 'Lo sorteamos'] },
]
export const surprises = ['Cierren los ojos un minuto entero en llamada, en silencio, y luego digan la primera palabra que les venga.', 'Elijan una canción y escúchenla a la vez, sin hablar, hasta el final.', 'Cada uno tiene dos minutos para encontrar en su casa algo que represente al otro y enseñarlo.', 'Pongan una fecha tentativa para verse. Aunque cambie, hoy queda escrita.', 'Tómense una foto a la vez, mirando a la cámara, y guárdenla en Recuerdos.', 'Digan, por turnos, tres cosas que agradecen del otro esta semana.', 'Brinden con lo que tengan a mano y digan un deseo para los dos.', 'Inventen ahora mismo un saludo secreto que funcione por videollamada.']
