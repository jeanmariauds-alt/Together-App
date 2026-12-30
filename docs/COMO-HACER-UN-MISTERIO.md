# Cómo hacer un misterio nuevo

Hay dos tipos de misterio en Together y se escriben distinto.

| | **Caso clásico** (`src/content/mysteries.ts`) | **Caso de teléfono** (`src/content/case-*.ts`) |
|---|---|---|
| Qué es | Escena del crimen, sospechosos, interrogatorios | Un teléfono y una copia del ordenador: se husmea |
| Duración | 25-30 min | 50-70 min |
| Forma | Bastante lineal: mirar pistas, preguntar, acusar | No lineal: todo abierto desde el principio |
| Cuesta escribir | Una tarde | Dos tardes |

Lo que sigue es para el segundo, que es el bueno.

---

## Las cinco reglas que hacen que funcione

**1. Repartir, no duplicar.** Cada participante registra una fuente distinta. Ninguna de las dos cuenta la historia entera. Si uno puede resolverlo solo, está mal escrito.

**2. Que el camino se bifurque.** Nada de «pista 1 lleva a pista 2 lleva a pista 3». Mejor: cuatro hilos abiertos desde el minuto uno, y que dos de ellos no lleven a ninguna parte.

**3. Callejones sin salida con corazón.** Un callejón bueno parece la prueba definitiva y tiene una explicación inocente **conmovedora**, no tonta. En el caso de Nico, los mensajes de «que no se entere» son una pedida de mano. Eso es un callejón bien hecho: duele descartarlo.

**4. Pistas que se muerden la cola.** La gracia está en que A solo significa algo si ya sabes B, y B solo lo encuentras si has visto C. Eso son los **cruces** (`links`). Mi regla: mínimo seis, y al menos dos que necesiten piezas de los dos lados.

**5. Una clave que está en la otra pantalla.** Los candados (`locks`) son lo que obliga a hablar. El PIN del álbum está en el calendario del otro. No hay forma de pasar sin preguntar.

---

## El formato

Todo vive en un solo archivo. Mira `src/content/case-nico.ts` como plantilla.

```
apps      Las aplicaciones. Cada una pertenece a un lado (1 o 2) y puede tener candado.
entries   Las piezas. Un chat, una nota, un cargo del banco, una foto.
            needs: fichas necesarias para que aparezca
            gives: fichas que entrega al leerla
            red:   si es callejón sin salida, la explicación que se revela al final
locks     Códigos. El hint debe apuntar al OTRO lado.
links     Cruces. needs (fichas) -> un párrafo que lo cambia todo -> gives
verdicts  Las preguntas finales. Responden los dos por separado.
closing   El último párrafo. Que duela un poco.
```

Las **fichas** son solo cadenas de texto (`'mintio_14'`, `'sabe_M'`). Son el pegamento: todo lo que aparece o se cruza depende de qué fichas tienen.

---

## Receta, en orden

1. **Escribe el final primero.** Una frase: quién, con quién, desde cuándo y qué lo delata.
2. **Inventa la mentira que no es.** Lo que el jugador va a creer durante los primeros veinte minutos. Dale tres piezas que la sostengan.
3. **Dibuja el giro.** Lo que convierte esa mentira en otra cosa. En Nico: dos habitaciones en vez de una.
4. **Reparte las fuentes.** Lado 1 el teléfono (mensajes, fotos, llamadas, banco, notas), lado 2 el ordenador (correo, calendario, ubicaciones, álbum, facturas). Cada hilo importante necesita una pieza de cada lado.
5. **Pon dos candados.** Uno pronto, uno al final. Las claves, siempre en el otro lado.
6. **Escribe seis o siete cruces.** Cada uno con un párrafo que se lea como un pequeño golpe.
7. **Siembra cuatro o cinco callejones.** Con su explicación para el repaso final.
8. **Cinco preguntas finales.** Que se puedan fallar por separado: así hay medias victorias.
9. **Pasa el validador.**

```bash
node tests/validar-caso.mjs
```

Te dice si alguna ficha no la entrega nadie, si una pieza nunca llega a verse, si un cruce es imposible, si un lado está vacío o si falta algún callejón sin salida.

---

## Medidas que funcionan

Para una hora de juego: **26-30 piezas** repartidas 15/13, **2 candados**, **6-7 cruces**, **4-5 callejones**, **5 preguntas**. Menos de 20 piezas se queda en media hora.

Textos: los chats de cinco o seis mensajes, las notas de tres párrafos como mucho. Se lee en un teléfono, de noche, en voz alta.

---

## Si lo escribes con una IA

Dale el archivo `src/content/case-nico.ts` entero como ejemplo y pídele **la historia primero**, no el código: el final, la mentira falsa, el giro, y quién sabe qué. Revisa que el giro aguante. Solo cuando la historia esté bien, pídele el archivo con el mismo formato. Después pasa el validador: una IA escribiendo este formato se deja fichas colgando casi siempre.

Para las fotos de las pruebas, el estilo que usamos está en el campo `pic` (dibujos) o en `public/ev/*.webp` (fotografías). Las fotos se piden con esta fórmula:

> *[lo que se ve]*. Moody forensic evidence photograph, dark desaturated teal and amber palette, single soft light source from the left, deep shadows, shallow depth of field, slightly grainy 35mm film look, object centred, plain dark blurred background, no people, no text, no watermark, cinematic, 16:10 landscape.
