# Together

[English](README.md)

Una web privada para dos personas a distancia: juegos, preguntas, misterios, aventuras y citas.
Funciona en el navegador del teléfono (Safari en iPhone, Chrome en Android). No hay que instalar nada ni crear cuentas.

---

## Lo que necesitas

1. Una cuenta gratuita en **supabase.com** (la base de datos y la sincronización).
2. Un alojamiento gratuito para la página (**Netlify**, **Cloudflare** o **Vercel**).

Las dos cosas son gratis y no piden tarjeta.
Para generar la página hace falta Node 20 o superior: ejecuta `npm install` y `npm run build`, y aparecerá la carpeta `dist`.

---

## Paso 1 · La base de datos (10 minutos)

1. Entra en **supabase.com**, crea una cuenta y pulsa **New project**.
   - Ponle el nombre que quieras y elige la región más cercana a ustedes dos.
   - Guarda la contraseña de la base de datos (no la necesitarás para esto, pero no la pierdas).
   - Tarda un par de minutos en crearse.
2. En el menú de la izquierda, abre **SQL Editor** y pulsa **New query**.
3. Abre el archivo `supabase/schema.sql` de este proyecto, copia **todo** su contenido, pégalo y pulsa **Run**.
   Debe terminar sin errores en rojo. Si lo ejecutas dos veces no pasa nada.
4. Ve a **Authentication → Sign In / Providers** y activa **Allow anonymous sign-ins**.
   Es lo que permite entrar sin correo ni contraseña. Se aplica al instante.
5. Ve a **Project Settings → API Keys** y copia dos cosas:
   - **Project URL** (algo como `https://abcdefgh.supabase.co`)
   - La **clave pública**: `Publishable key` (empieza por `sb_publishable_`) o, si tu proyecto es antiguo, `anon public`.

> ⚠️ **Nunca** copies la clave que dice `secret` o `service_role`. Esa salta todas las protecciones.
> La app comprueba la clave y se niega a arrancar si pegas la equivocada.

---

## Paso 2 · Poner tus datos en la página

Abre el archivo **`dist/config.js`** con cualquier editor de texto (Bloc de notas, TextEdit…) y rellénalo:

```js
window.TOGETHER_CONFIG = {
  supabaseUrl: "https://abcdefgh.supabase.co",
  supabaseKey: "sb_publishable_xxxxxxxxxxxxxxxx",
};
```

Guarda el archivo. Eso es todo lo que hay que configurar.

---

## Paso 3 · Publicar la página (2 minutos)

**La forma más fácil: Netlify Drop**

1. Entra en `app.netlify.com/drop`.
2. Arrastra la carpeta **`dist`** entera a la zona de la página.
3. En unos segundos te da una dirección del estilo `https://algo-random.netlify.app`.
4. Crea una cuenta gratuita cuando te lo pida para que la dirección no caduque.
5. En *Site configuration → Change site name* puedes ponerle un nombre bonito.

**Alternativas, igual de válidas**

- **Cloudflare:** `cloudflare.com/drop`, arrastra la carpeta `dist`.
- **Vercel:** `vercel.com/drop`, lo mismo.

> Si cambias algo en `config.js` después de publicar, vuelve a arrastrar la carpeta.

---

## Paso 4 · Usarla entre los dos

1. Abre la dirección en tu teléfono, escribe tu nombre y pulsa **Crear nuestra sala**.
2. Ve a **Ajustes → Compartir** y mándale el enlace a tu pareja por WhatsApp o como quieras.
3. Tu pareja lo abre, escribe su nombre y entra. La sala tiene **solo dos lugares**: cuando entra, el código deja de funcionar para cualquier otra persona.
4. En Safari (iPhone): *Compartir → Añadir a pantalla de inicio* y queda como una app.
   En Chrome (Android): *menú ⋮ → Añadir a pantalla principal*.

**Si cambias de teléfono o borras los datos del navegador:**
en **Ajustes → Tu código de recuperación** hay un código de 16 letras. Guárdalo. Desde la pantalla de inicio, *"Cambié de teléfono o perdí mi sala"* te devuelve tu lugar sin ocupar el de tu pareja.

---

## Qué hay dentro

- **Juegos de pareja:** quién es más probable, qué tanto nos conocemos, verdad o reto, nunca nunca, adivina mi respuesta, dos verdades y una mentira, esto o aquello.
- **Preguntas:** profundas, románticas, divertidas, atrevidas, sobre el futuro, noche de confesiones y las que escriban ustedes. Tres niveles de intensidad.
- **Misterios:** tres casos completos con fotografías. Cada uno ve la mitad de las pistas y la mitad de los interrogatorios: hay que hablar para resolverlo, y acusar los dos.
- **Lo que guarda un teléfono:** un caso largo, de una hora. Uno registra el teléfono y el otro el ordenador. No es lineal: hay cuatro hilos abiertos, pistas que solo significan algo junto a las del otro, dos candados cuya clave está en la otra pantalla y cinco pistas falsas que parecen la prueba definitiva. Al final cada uno responde cinco preguntas por separado.
- **Aventuras:** cuatro historias donde la trama avanza solo cuando los dos votan.
- **Romance:** diseñar la cita ideal, planear un viaje, lista de sueños, cartas que se abren en una fecha, cápsula del tiempo, recuerdos con foto y fechas especiales con cuenta atrás.
- **Retos:** piedra-papel-tijera, trivia, cultura general, velocidad, adivinanzas, memoria, observación y juego de palabras.
- **Creatividad:** dibujar y adivinar (lienzo compartido en vivo), colorear juntos (dibujos originales; se pinta a la vez en las dos pantallas), canciones y películas por pistas, adivinar personajes, adivinar lugares con Google Maps, historia a dos manos, batalla de fotos y de búsquedas.
- **Arcade:** tres juegos cooperativos. *La bomba* (uno ve el artefacto, el otro el manual, con reloj); *Dos salidas* (un laberinto donde cada uno abre las puertas del otro); *Encuentra la diferencia* (la misma escena con cinco cambios).
- **Distancia:** si los dos quieren, la pantalla de inicio dice cuánto hay entre ustedes en pasitos de hormiga, abrazos, canciones caminando o elefantes en fila. Se activa y se quita cuando quieran, y la ubicación se guarda redondeada a un kilómetro.
- **Date Night:** una cita de 15 a 90 minutos que encadena bienvenida, juego, actividad, preguntas, algo romántico y una sorpresa.
- **Además:** chat privado, reacciones, temporizador compartido, puntos, historial, favoritos, cuatro temas, modo claro y oscuro.

---

## Cómo está hecho

React + TypeScript + Tailwind, compilado con Vite. Supabase para datos y tiempo real.

```
src/lib        conexión, sala, sincronización
src/ui         componentes e ilustraciones (SVG propios, sin imágenes pesadas)
src/screens    inicio, panel, chat, ajustes
src/activities motores de juego
src/content    preguntas, misterios, aventuras
supabase/      schema.sql
dist/          la página compilada (la crea `npm run build`)
```

**Seguridad.** La clave pública no da acceso a nada por sí sola: todo está protegido por políticas RLS en Postgres.
- Solo los dos miembros de una sala pueden leerla; un extraño con el código no ve nada si la sala está llena.
- Las respuestas secretas no se pueden leer hasta que los dos han contestado (lo decide la base de datos, no la página).
- Las cartas y la cápsula no se pueden abrir antes de su fecha, ni siquiera mirando los datos.
- Nadie puede escribir en el chat haciéndose pasar por la otra persona.
- Las fotos van a un bucket privado, con enlaces firmados que caducan.
- Hay un límite de intentos para que nadie pruebe códigos a lo bruto.

**Sin servicios de pago.** Google Maps, YouTube y Spotify se usan como enlaces normales. No hay ninguna clave de API aparte de Supabase.

---

## Si quieres tocar el código

Con Node 20 o superior:

```bash
npm install
npm run dev      # servidor local en http://localhost:5173
npm run build    # vuelve a generar dist/
```

Para no tener que editar `dist/config.js` en cada compilación, puedes crear un archivo `.env` con:

```
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
```

Para añadir preguntas basta con editar `src/content/prompts.ts`; la trivia y las adivinanzas están en `src/content/challenges.ts`. Los misterios y las aventuras están en sus propios archivos, con la misma estructura: copiar uno y cambiarle el texto es suficiente.

Para escribir un caso nuevo del tipo «teléfono» hay una guía con la receta completa en **`docs/COMO-HACER-UN-MISTERIO.md`**, y un comprobador que avisa si el caso quedó sin salida:

```bash
node tests/validar-caso.mjs
```

---

## Dos cosas que conviene saber

- **El plan gratuito de Supabase pausa los proyectos tras una semana sin actividad.** Si pasa, entra en el panel de Supabase y pulsa *Resume project*: vuelve con todos los datos. Si la usan cada pocos días, no ocurre nunca.
- **Supabase limita los registros anónimos a 30 por hora desde una misma red.** Para dos personas sobra; solo importaría si compartieran el enlace con mucha gente.

---

## Si algo no funciona

| Qué ves | Qué pasa |
|---|---|
| "Falta conectar la base de datos" | `config.js` está vacío o mal escrito. Revisa las comillas. |
| "Falta activar Anonymous sign-ins" | Paso 1.4. |
| "Falta ejecutar schema.sql" | Paso 1.3: el SQL no llegó a ejecutarse entero. |
| "No encontramos esa sala" | El código está mal copiado, o la sala se creó en otro proyecto de Supabase. |
| "Esa sala ya tiene a sus dos personas" | Ya hay dos. Usa tu código de recuperación, o libera un lugar desde Ajustes. |
| Se queda en "Reconectando" | Sin internet. Vuelve solo al recuperar la señal. |

---

## Licencia

MIT. Ver [LICENSE](LICENSE). Las ilustraciones y fotografías de `public/caso`, `public/ev` y `public/color` se generaron con IA.
