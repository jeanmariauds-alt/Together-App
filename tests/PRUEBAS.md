# Pruebas

Estas pruebas no hacen falta para usar Together. Están aquí por si quieres seguir desarrollando.

Cada una abre **dos navegadores móviles a la vez** (dos teléfonos simulados, en zonas horarias distintas),
crea una sala, mete a los dos y juega de verdad: toca botones, escribe, dibuja, sube fotos y comprueba
que lo que hace uno aparece en la pantalla del otro.

## Qué comprueba cada archivo

| Archivo | Qué prueba |
|---|---|
| `smoke.mjs` | La seguridad en el servidor: que un extraño no ve la sala, que una tercera persona no entra, que las respuestas secretas están ocultas hasta que los dos contestan, que las cartas selladas no se pueden leer antes de tiempo, que los puntos no se duplican y que dos cambios a la vez no se pisan. |
| `t1.mjs` | Crear sala, entrar con el código, presencia, chat en tiempo real, un juego completo y las respuestas secretas. |
| `t2.mjs` | Misterio (pistas repartidas, interrogatorios, acusación de los dos), aventura por votación, memoria por turnos y el lienzo compartido. |
| `t3.mjs` | Trivia, cartas selladas, lista de sueños, Date Night con sus etapas, y perder y recuperar la conexión. |
| `t4.mjs` | Abre **todas** las actividades del catálogo en los dos teléfonos y comprueba que ninguna falla. |
| `t5.mjs` | Velocidad, observación, piedra-papel-tijera completo, puntos acumulados y los temas visuales. |
| `t6.mjs` | Subida de fotos (comprimidas en el teléfono), batalla de fotografías y el bloqueo de una tercera persona. |

## Para ejecutarlas

Necesitan un Supabase de mentira en local, porque las pruebas no deben tocar tu proyecto real:
PostgreSQL 16, PostgREST y `server.mjs` (que imita la autenticación anónima, el tiempo real y el almacén de fotos).

```bash
# 1. Base de datos con el esquema real
createdb together && psql -f ../supabase/schema.sql together
# (antes hay que crear los roles anon/authenticated y los esquemas auth/storage/realtime que Supabase trae de serie)

# 2. PostgREST con postgrest.conf  →  puerto 3000
# 3. node server.mjs               →  puerto 8787
# 4. La app compilada servida en el puerto 8080, con config.js apuntando a 8787

npm i playwright-core ws pg jsonwebtoken
node t1.mjs
```

Las capturas de pantalla quedan en `./shots`.
