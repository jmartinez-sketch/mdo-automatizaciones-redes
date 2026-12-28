---
name: mdo-rutina-semanal
model: opus
description: Rutina semanal de posteos MDO Consultores. Corre los lunes pero NO publica ese día. Lee el Gmail del usuario (label MDO/AUTOMATIZACIONES/Claude/Newsletter, últimos 7 días), elige la noticia más impactante, arma un post de gestión PyME, renderiza las imágenes con las placas del design system «MDO - Diseño» (kit 4.4) y carga 4 posts (Mié/Jue/Vie 9hs Argentina, + sábado 11hs en semanas pares) en el panel de aprobación de Dirección MDO, sin mandar nada a Metricool: el panel los crea en Metricool recién cuando Juan los aprueba: cada pieza va a Instagram en vertical y a LinkedIn en cuadrado (la placa con render.js --cuadrada, el video con video-cuadrado.js; el feed de LinkedIn recorta lo vertical), siempre y sin preguntarle a Juan, para la cuenta IG+LinkedIn @mdoconsultores. Rota plantillas usando posts/historial-plantillas.json para no repetir las de las últimas 4 semanas. Usar cuando el usuario diga "corré la rutina semanal", "armá los posts de la semana", "ejecutá rutina MDO", o cuando la rutina «MDO - Automatizaciones Redes» la dispare el lunes a las 7:50 (Argentina).
---

# Rutina semanal de posteos MDO Consultores

Corre **los lunes a las 7:50 hs Argentina (UTC-3)**, dentro de la rutina «MDO - Automatizaciones Redes», para armar los posteos de la semana y cargarlos en el panel de aprobación de Dirección MDO. Nada va a Metricool hasta que Juan aprueba (paso 6). La misma rutina pasa de lunes a viernes a las 7:50, 13:50 y 19:50: el lunes (o el martes, si el lunes no llegó a cargar el panel) arma la semana; en las demás pasadas arma el video con el texto que Juan eligió, hace otras tres placas si las pidió y repone lo que regeneró en el panel (paso 7c).

⚠️ **REGLA DURA — el lunes NO se publica nada.** El lunes es solo el día en que *corre* la rutina: lee el Gmail, arma el contenido y lo carga en el panel. El primer post de la semana sale el **miércoles**. ❌ Nunca un post con fecha de lunes.

## ⚠️ Kit de redes 4.4 — regla dura (desde el 08/09/2026)

**Las placas son las del kit 4.4 del design system «MDO - Diseño»** (https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b), archivo `project/templates/kit-redes-manual/KitRedesManual.dc.html`. Están copiadas tal cual a `mdo-templates/templates-kit-manual.jsx` por `scripts/sincronizar-diseno.js` (paso 0b): **ese archivo no se edita a mano**, se regenera. Pisan al catálogo viejo con el **mismo id**: `po-13d` sigue llamándose `po-13d`, pero es la placa del Manual 2026. No hay que elegir "versión nueva o vieja": la vieja ya no se renderiza.

**Los slots cambiaron.** Los nombres viejos (`CATEGORIA`, `TITULO`, `TITULAR`, `COPETE`, `FUENTE`, `HANDLE`, `CTA`, `BULLET_n`, `PREGUNTA`, `CLAIM`…) **ya no existen en ninguna placa**. Los vigentes son del tipo `FECHA`, `VOLANTA`, `TITULAR_1`/`TITULAR_2`(/`TITULAR_3`), `BAJADA`, `CIERRE`, `ITEM_n`, `OPCION_A`/`OPCION_B`. El titular va **partido en dos**: `TITULAR_1` en negrita y `TITULAR_2` en normal, y la placa los apila.

**Cómo saber los slots de una placa — única fuente válida:**

```bash
node scripts/render.js --template po-13d --list-slots
```

Eso lee la placa real y lista sus slots. **Hacerlo SIEMPRE antes de armar el `--slots` de cada placa.** Las columnas "Slots" de las tablas de este documento describen *qué contenido lleva* cada placa, no los nombres técnicos: los nombres técnicos salen solo de `--list-slots` (o de `mdo-templates/PLACEHOLDERS-kit.md`, que es lo mismo en tabla).

**`render.js` frena si el `--slots` está mal.** Un slot que la placa no tiene, o uno que falta, es error y no genera PNG. Si pasa, **no improvisar**: leer la lista que imprime el error y reintentar con esos nombres. No hay reemplazo silencioso ni placa "casi bien".

**Renderizar SIEMPRE de cero.** Cada corrida genera sus PNGs con `render.js` en ese momento. ❌ **Nunca** copiar, recuperar ni reutilizar un PNG de `main`, de otra rama o de una corrida anterior, aunque tenga el nombre exacto que hace falta: puede estar hecho con plantillas viejas. Si el archivo ya existe, se pisa. Un PNG que no salió de `render.js` en **esta** corrida no se publica.

> Esto pasó el 08/09/2026: la corrida manual encontró en `main` las 4 placas del lunes (renderizadas antes de que entrara el kit), las "recuperó" sin renderizar y las publicó con el diseño viejo.

**Las placas del kit no llevan lockup arriba, ni chip, ni pie con `@mdoconsultores`.** Es una regla del manual, no un error: la marca va en el logo centrado, el isotipo chico, el lockup secundario o la marca de agua. No intentar agregarlos.

## ⚠️ Marca 2026 — regla dura

El estudio **rebrandeó**. Todo lo que se publique tiene que salir con la marca nueva:

- **Nombre**: el logo dice **MDO CONSULTORES**. El lockup secundario es **MARTINEZ · DE ORTA · GUTIERREZ TABOADA**. ❌ "& Asociados" es el nombre **anterior** y no puede aparecer en nada publicado.
- **Color**: azul noche `#06162D`. ❌ Nunca el azul viejo `#1f4e79`.
- **Tipografías**: **Open Sans** en todo (títulos incluidos) y **Chivo** solo como acento en palabras o frases cortas. ❌ No hay monoespaciada: lo que antes iba en Geist Mono va en Chivo 700 con versalitas.
- **Nunca escribir hex a mano** en una plantilla: usar las variables de `mdo-brand.css`. Los nombres de variable no cambiaron, así que una plantilla bien escrita adopta la marca sola.

**La fuente de verdad de la marca es el design system «MDO - Diseño»** (https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b). Plantillas, colores, tipografías y logos **se leen de ahí y se cambian ahí**; este repo guarda una copia sincronizada (paso 0b) sólo para renderizar. Si hay una duda de marca, se resuelve leyendo `project/README.md` (el brand book), `project/tokens.json` (los tokens) y `project/assets/manual/SALVEDADES.md` (las decisiones del estudio que se apartan del manual a propósito) con la herramienta Artifact, no acá. El repo `mdo-brand` y el proyecto viejo de Claude Design ya no son fuente: el design system los absorbió.

⚠️ **Placas renderizadas antes del 19/08/2026 llevan la marca vieja.** Si hay que reprogramar un post viejo, re-renderizar la imagen primero.


### Familias de contenido del manual (regla de fondo por slot)

El Manual de Marca 2026 define cuatro familias para redes, pero **el estudio usa tres** (salvedad 1 de `project/assets/manual/SALVEDADES.md`, Juan, 03/09/2026: la familia «MDO Explica / contenido educativo» **no se produce**). Cada slot de la rutina cae en una:

| Slot de la rutina | Familia | Fondo que corresponde | Estructura |
|---|---|---|---|
| **Miércoles · noticia** | Novedades impositivas / ARCA | Navy con degradé diagonal | Fecha, título en dos tonos, filete, desarrollo y destacado |
| **Jueves · story/carrusel** | Institucional / Marca | Fotografía con velo navy | Mensaje breve de alto impacto, isotipo chico |
| **Viernes · gestión PyME** | Novedades (navy) o Servicios (claro) | Navy con degradé, o degradé claro con isotipo gigante | El contenido educativo va como Novedades o como Servicios, nunca como una cuarta familia |
| **Sábado · spotlight** | Servicios | Degradé claro con el isotipo a gran escala | Volanta, título en mayúsculas, filete corto, bajada. **Los servicios nunca van en navy** |

Al elegir plantilla dentro de cada pool, **preferir la variante cuyo fondo coincida con su familia**. Si el pool no tiene ninguna que encaje, es preferible repetir estructura con el fondo correcto que acertar la estructura con el fondo equivocado.

> Hasta el 17/09/2026 esta tabla pedía «fondo claro y aire» para el viernes (familia MDO Explica). Se corrigió al alinear el skill con el design system: por eso casi todo el pool del viernes en el kit 4.4 es navy, y está bien que lo sea.

**Voz de marca**: la **guía de voz** que aprobó Juan el 08/10/2026, **`.claude/brand-voice-guidelines.md`** (copia de `project/GUIA-DE-VOZ.md` del design system; la trae el paso 0b). Estratégico · claro · seguro · cercano (manual, p. 5), los cuatro juntos; lo que la hace reconocible es lo concreto. Cómo se usa al escribir: «Cómo escribir», en el paso 3.

**Datos de contacto correctos** (confirmados por Juan el 24/08/2026, y el manual los tiene MAL en la hoja membretada): la web y el mail van **con guion** → `mdo-consultores.com.ar` y `info@mdo-consultores.com.ar`. ❌ Nunca `mdoconsultores.com.ar` sin guion.

## Contexto del negocio

- **Estudio**: Martinez, De Orta & Gutierrez Taboada (MDO Consultores) — Argentina
- **Audiencia**: **empresas y PyMEs** (dueños y administradores). El estudio no atiende personas físicas: no se publica nada pensado para ellas.
- **Voz**: la de la guía de voz (`.claude/brand-voice-guidelines.md`): español rioplatense, voseo, lo concreto antes que la frase linda, sin jerga cerrada
- **Cuenta IG**: `@mdoconsultores` · mdo-consultores.com.ar

### 📣 Estrategia de contenido — leer `CONTEXTO-PUBLICIDAD.md` antes de elegir nada (regla dura)

[`CONTEXTO-PUBLICIDAD.md`](CONTEXTO-PUBLICIDAD.md), en esta carpeta, es **la estrategia de contenido de las redes**: el análisis de la pauta de Meta y Google (repo `mdo-publicidad`), de las páginas de servicio de la web (`mdo-web`) y de lo que rindió el orgánico en Metricool (pedido de Juan, 25/09/2026). Es contenido, no diseño. **Leerlo entero en cada armado** y actualizarlo como dice su encabezado. Lo esencial:

- **Para qué sirve el orgánico**: es la vidriera que mira el que llega desde un anuncio, la noticia del miércoles se vuelve nota de la web (SEO) y cualquier post puede terminar promocionado. Solo, no trae clientes (30 a 90 personas por post).
- **Rinde la obligación nueva que le cae a la empresa** contada con qué hacer (~60 de alcance); rinde menos el aviso que describe un servicio (~46, y los peores de septiembre fueron del sábado).
- **Todo para empresas**, con un problema de plata o de riesgo concreto en la primera línea, contado por el estudio que lo resuelve. Nunca tutoriales de "hacelo vos".
- **Nunca invitar a llamar** (WhatsApp, correo o web; ❌ 📞). Datos en condicional; Ingresos Brutos es "el fisco".
- **Cada post cierra con la página de su servicio** (tabla de la sección 5 del archivo).
- **Ejes, por peso comercial**: Ingresos Brutos · IVA/MiPyME/planificación · Sociedades · Auditoría de estados contables · Contabilidad y back office. **Empleadores (sueldos) quedó en pausa el 24/11/2026** (Juan: «disminuí las publicaciones sobre cosas vinculadas a sueldos… enfocate en los otros servicios»): sale de la rotación del viernes y una noticia laboral va sólo si es claramente la más importante (paso 2).
- **Más noticias** (Juan, 24/11/2026: «quiero que te enfoques más en noticias»): el jueves es siempre noticia (paso 3b).

⚠️ **REGLA DURA — ARCA, nunca AFIP**: el organismo recaudador hoy se llama **ARCA** (Agencia de Recaudación y Control Aduanero). Usar SIEMPRE "ARCA" en títulos, copys, imágenes y hashtags. ❌ Nunca escribir "AFIP", aunque la fuente lo diga — traducirlo a "ARCA".

## Output esperado

**4 posts por semana en el panel de aprobación** (hasta el 24/11/2026 eran 5 cuando la semana ISO caía en `%4==2`, que juntaba la historia del jueves con el sábado; desde entonces el jueves de esas semanas va en el feed), para la cuenta IG+LinkedIn de **MDO Consultores** (`blogId: 6267636`, timezone `America/Argentina/Buenos_Aires`).

**Cada post va a Instagram y LinkedIn** (menos el sábado, sólo Instagram): la placa, en vertical a Instagram y **en su versión cuadrada a LinkedIn** (desde el 10/12/2026); el video, como Reel 9:16 a Instagram y **en cuadrado a LinkedIn** (desde el 16/12/2026). Ver «Formatos correctos de imagen». En el panel es una sola tarjeta por día; al aprobar, el panel crea en Metricool el post de Instagram y su gemelo de LinkedIn. Ver la regla dura del paso 6.

`N` = el número que lleva el archivo PNG (ver paso 4). Va atado al día, no al orden: el `1` era el lunes y queda libre.

| N | Día/Hora (ARG) | Tipo | Plantilla Instagram | Plantilla LinkedIn | Fuente | 🎬 Video |
|---|---|---|---|---|---|---|
| ~~1~~ | **Lunes** | **NO se publica** — solo corre la rutina | — | — | — | — |
| 2 | Miércoles 9hs | Noticia de la semana | `po-13d` (ancla) | la misma placa, cuadrada | Gmail newsletter | nunca |
| 3 | Jueves 9hs    | **El video de la semana, todas las semanas** (desde el 08/12/2026): un Reel con el texto que Juan elige entre tres alternativas. Ver «El video del jueves» | placa de tapa según el tipo | el mismo video, en cuadrado (desde el 16/12/2026) | Noticias, servicios o soluciones | **siempre** |
| 4 | Viernes 9hs   | Gestión PyME (foco en un servicio); la primera semana del mes, el carrusel de calendario | mapa del kit (**) | la misma placa, cuadrada (el carrusel, como documento) | Generado por LLM | nunca (desde el 08/12/2026) |
| 5 | Sábado 11hs (***) | Spotlight de servicio (quincenal) | mapa del kit | — (solo IG) | Generado por LLM | nunca |

(*) **Jueves — ciclo de 4 semanas, siempre noticia** (desde el 24/11/2026), ver sección 3b: carrusel, historia en video (las semanas impares) y la segunda noticia en el feed (ciclo 2; del 18/10 al 24/11/2026 era una placa institucional). Desde el 07/10/2026 no hay encuesta ni cita.

(**) **Viernes — la placa la elige la IA** entre todas las del viernes en el mapa del kit (regla «Variedad visual»), **descartando las de las últimas 4 semanas** según el historial (paso 0).

(***) **Sábado — solo semanas pares** (`$(( $(date +%V) % 2 )) == 0`): post institucional de marca. **Solo Instagram, NO LinkedIn.** Ver sección 3c.

### 🚦 Regla dura — primero el propósito, después el tema (desde el 28/12/2026) — manda sobre toda rotación, turno o lista

Juan, 28/12/2026, sobre el viernes 01/01 («Plata entre empresas del mismo dueño»): «Siento que ya lo hablamos un montón de veces… este tipo de posteos son malísimos. No se entiende el servicio que prestamos, no se entiende la solución que damos. Es una problemática que la verdad las empresas no se hacen… cuando creas estos posteos realmente no estás pensando el propósito del contenido». Ya lo había dicho el 12/10, 13/10, 02/11, 30/11 y 08/12. Se repetía porque el tema salía de un turno por semana y de una lista de problemas, y cada corrección se volvía una regla de redacción.

**Antes de escribir cualquier pieza** (cada una de las tres alternativas de cada día) se contestan tres preguntas, en palabras del dueño de una empresa:

1. **Qué se pregunta la empresa** (`pregunta`): algo que nos preguntaría o nos pediría de verdad, y de dónde sale (`fuente`): una consulta que llegó, una pregunta de la web o un plazo que le cae a la empresa. Si hay que explicarle que tiene el problema, no es una pregunta suya: afuera.
2. **Qué servicio de MDO lo resuelve** (`servicio`), con el nombre que tiene en la web. No vale un trámite suelto que el estudio no toma sin abono.
3. **Qué se lleva la empresa** (`resultado`): qué queda hecho o qué consigue. «Revisamos», solo, no es un resultado.

- **Si falta una, el tema se descarta**, aunque le toque el turno, esté en el banco o sea la única noticia. La rotación sólo desempata entre temas que ya pasaron.
- **Las tres se tienen que leer en la placa** (o en las cuatro frases del video), sin abrir el posteo: el título dice la pregunta y los ítems o el cierre dicen lo que hace el estudio y lo que se lleva la empresa. ❌ Nunca una placa que enumere problemas o riesgos.
- **De dónde salen los temas**, en este orden:
  1. las consultas que llegan (`mdo-publicidad`, la rama de trabajo más nueva: `BITACORA.md`, `plan/analisis-estrategia-*.md` y `.claude/skills/consultas-whatsapp/criterios.md`). Las que más llegan son de sociedades nuevas y de empresas del exterior;
  2. las preguntas frecuentes de la web (`mdo-web/src/data/faqs.ts`), cuyas respuestas ya dicen lo que hace el estudio;
  3. el banco de temas (sección 6 de `CONTEXTO-PUBLICIDAD.md`), pasado por este filtro.
- **Se anota en cada post** de `posts/aprobacion-semana-NN.json`: `proposito: { pregunta, servicio, resultado, fuente }` (uno por alternativa). `aprobacion-doc.js` **frena** si falta, y el panel lo muestra en cada tarjeta. ❌ Ni las alternativas ni la nota llevan códigos de eje, de semana ni de plantilla: Juan la lee.
- Una pieza social (un logro del equipo, pedida por Juan) es la única sin servicio: `proposito: { social: true }`.

### 🗂️ Regla dura — cada día, tres placas para que Juan elija (desde el 28/12/2026) — manda sobre los pasos 2, 3, 3b y 3c

Juan, 28/12/2026: «de ahora en más, cada día, así como hiciste con el video, hacé con las publicaciones de cada día. Me ponés 3 alternativas cada día sobre 3 temas diferentes. Lo que vos digas que creas que pueden ser temas relevantes, ya sea una noticia, una solución de un servicio que provee la empresa u otras cosas. No te limites solo a lo que te digo yo».

Y ese mismo día, cuando le llegaron los tres temas en texto para armar la placa después: «Tirame los 3 temas con las 3 placas. Y yo lo elijo. Si no tengo que entrar 2 veces hasta que se genere la placa». **Entra una sola vez**: ve las tres placas, aprueba una y esa va a Metricool. Sólo el video del jueves se sigue eligiendo por texto.

**1. El armado del lunes deja las tres placas hechas.** Para cada día de placa (miércoles, viernes y, en semanas pares, sábado) arma **tres alternativas sobre tres temas distintos, cada una con su placa renderizada, su cuadrada de LinkedIn y su texto del posteo completo**, y las carga en el panel (paso 7b). Para el jueves escribe tres textos de video, sin renderizar nada. Las nueve o doce son todas distintas: ningún servicio se repite en la semana, ni un tema de los últimos 3 meses. `aprobacion-doc.js` frena si un día no trae tres, si se repite un servicio, si falta el propósito o si no hay una recomendada.

- **Todas pasan el filtro de propósito** (arriba). Una noticia lo pasa si dice qué le cambia a la empresa y qué hacemos nosotros.
- **Los temas los propone la rutina con criterio propio**, sin limitarse a los ejemplos de Juan ni al turno. Sirven: una noticia, un servicio, un problema resuelto, una consulta que llegó, un plazo que se viene, una decisión que toma una empresa en esa época del año (cerrar el ejercicio, presupuestar, abrir otra actividad, sumar un socio), el carrusel de calendario la primera semana del mes. Que las tres de un día no sean del mismo tipo.
- **El tipo del día ya no es fijo.** En el miércoles va por lo menos una noticia, si hay una que pase el filtro; en el viernes y el sábado puede ir cualquiera. Los números y las fechas van sólo si salen de la fuente de una noticia o de un plazo oficial; en lo demás sigue la regla del tip (sin montos, alícuotas ni fechas).
- **Una sola lleva `recomendada`**: por qué la elegiría la rutina, en una o dos frases para Juan (qué consulta contesta, por qué esa semana). Va primera.

Cada alternativa de placa: `{ tipo, titulo, guion, texto, proposito, recomendada, placa }`. `titulo` es el título de la placa; `guion`, los renglones que se leen en la placa; `texto`, cómo arranca el posteo; `placa` es la pieza terminada: `{ plantilla, slots: [{…}], imagenes: ["posts/AAAA-MM-DD-N.png"], info: { text, media: ["<URL con el sha del commit>"], mediaAltText } }`. `aprobacion-doc.js` frena si a una le falta algo. Las del jueves siguen como dice «El video del jueves» (cuatro frases, sin `placa`), también con `proposito` y una `recomendada`.

- **Archivos**: `AAAA-MM-DD-N.png`, `…-Nb.png` y `…-Nc.png`, los tres con `--cuadrada`. Las que Juan no elige quedan en el repo y no salen.
- **Las tres del día, con diseños distintos** (mapa del kit, sin las bloqueadas, las menos usadas) y que ninguna repita el fondo de la placa vecina: Juan compara tres placas, no tres textos sobre el mismo diseño. Mirar las tres y sus cuadradas, y releer cada una como cliente, antes de cargarlas.

**2. Juan aprueba una en el panel** («Aprobar esta y mandar a Metricool»): el panel pone esa placa en el post, crea los dos posts en Metricool (Instagram y el gemelo cuadrado de LinkedIn) y las otras dos no salen. Queda `eleccion: { indice, cuando, pedido }` y el `id` de Metricool. La rutina no tiene que armar nada.

**3. Si quiere cambiarle algo** («Cambiarle algo», o si aprueba con un cambio escrito): no se publica. Se abre Regenerar con esa placa, él acepta la versión nueva y la aprueba ahí mismo; la pasada siguiente la renderiza y la manda (paso 7c, `pendienteImagen`). Si pide otras tres (`indice: -1`), la pasada siguiente arma otras tres **con sus placas**.

**4. Si no eligió**: no sale nada. En la pasada de las 13:44 del día anterior (martes para el miércoles, jueves para el viernes, viernes para el sábado), recordárselo en una línea. El video del jueves no se arma sin elección.

**5. El historial y `temas_previos` se escriben cuando Juan aprobó una** (el post trae `id` y `eleccion.indice` 0, 1 o 2, y todavía no tiene su entrada), en la pasada siguiente, no el lunes: lo que no eligió no se usó y puede volver a ofrecerse a las 4 semanas. El `slot` dice lo que es la pieza, no el día: `noticia` sólo si eligió una noticia (la web publica como novedad lo que tiene ese slot); si no, `gestion` o `spotlight`. Anotar en `aprendizaje.json` qué eligió y entre qué (tipo y tema): con varias semanas se ve qué le gusta.

### ⚠️ Regla dura — cada placa se entiende sola, para un cliente que no es contador (desde el 22/12/2026)

Juan, 22/12/2026, sobre la placa de Ingresos Brutos de CABA (un «2.542,5 millones» grande con «el nuevo tope de la alícuota menor»): «No se entiende. Regenérame esa que no tiene nada que ver». El número era correcto, pero la placa no decía de qué era ni a quién le tocaba. Vale para todos los días, placas, textos de video y copys:

- **Una sola idea por placa**, dicha como la diría el dueño de una empresa, no un contador. Quien ve sólo la placa, sin leer el posteo, tiene que entender **qué cambia y a quién le toca**.
- **El número grande** (`nv-10`, `nv-17`, `sq-03`…) va sólo si la misma placa dice de qué es ese número y a quién se aplica. Si hacen falta dos números o una condición («hasta tanto, tal porcentaje»), va otra plantilla: `nv-19` (tres puntos), `nv-16` (antes y ahora), `nv-13` (escala).
- **Nada de términos del oficio sin traducir**: «alícuota», «tope», «conciliar», «extracto contra libros», «servicio web», «régimen». Se dice lo que es: «el porcentaje que paga», «si facturó hasta», «comparar el banco con la contabilidad», «el sistema de ARCA».
- **Datos completos, no a medias**: si una cifra vale sólo para algunas actividades, la placa dice cuáles; si hay otra cifra para otro grupo, se nombra o se aclara que es sólo para ese grupo. Cada dato, verificado contra la norma (no sólo contra la nota que la comenta).
- **El copy sigue la misma idea y en este orden**: qué cambia, a quién le toca y qué tiene que mirar la empresa. Después, lo que hace el estudio.
- **Control antes de cargar al panel**: releer cada placa como un cliente que la ve pasar en el celular. Si hay que leer el posteo para entenderla, se rehace.

### ⚠️ Regla dura — NO repetir contenido de los últimos 3 meses

Además de las plantillas (regla siguiente), **el CONTENIDO no se repite**. Antes de elegir la noticia, el ángulo del jueves, el tip del viernes o el spotlight:

1. Leer las **notas** de TODAS las entradas de `historial` y la lista `temas_previos` de `posts/historial-plantillas.json`.
2. Todo tema publicado en las **últimas 13 semanas (3 meses)** queda **descartado**: mismo hecho normativo, mismo organismo+tema, mismo consejo o el mismo texto de CTA. No alcanza con redactarlo distinto — si un seguidor diría "esto ya lo vi", está repetido.
3. Si la noticia más fuerte del newsletter ya se publicó (ej: una prórroga que vuelve a salir en los medios), elegir la siguiente. Si TODAS las candidatas están repetidas, profundizar un ángulo nuevo de una (qué cambió desde entonces) y decirlo explícitamente en la placa ("Actualización").
4. En el reporte final, indicar para cada post qué se descartó por repetido, si hubo.

Esto no es teórico — pasó de verdad (auditoría del 17/08/2026 sobre 3 meses de placas):
- La prórroga de balances de ARCA salió **2 veces** (29/06 y 08/07).
- IGJ digital salió **3 veces** (06/07, carrusel del 09/07 y 15/07).
- La story CTA "Ordená tu PyME con MDO" salió **4 veces con el mismo texto** (19/06, 16/07, 30/07 y 20/08) — la última el usuario la borró del planificador porque ya la había visto demasiado.

**Para que esta regla funcione mañana**: la `nota` de cada entrada nueva del historial (paso 8) DEBE describir el tema con precisión ("Moratoria Laboral ARCA empleadores"), no en genérico ("noticia impositiva").

⚠️ En las **stories CTA** (`st-09`) la regla aplica al TEXTO: los titulares y la bajada deben ser distintos de los de las últimas 13 semanas. La plantilla puede repetirse (el ciclo la trae cada 4 semanas), las palabras no.

### ⚠️ Regla dura — variedad de plantillas

La rutina tiene **88 ids de plantilla, que son 53 placas distintas** (79 y 44 hasta el 26/11/2026, cuando Juan sumó `nv-11` … `nv-15`; 84 y 49 hasta el 27/11/2026, cuando sumó `nv-16` … `nv-19`) (varios ids son el mismo diseño, ver el paso 0), y el riesgo real es caer siempre en las mismas 5-6. Por eso:

1. **Antes de elegir cualquier plantilla, leer `posts/historial-plantillas.json`** (paso 0). Lo usado en las últimas 4 semanas queda **descartado**, salvo la ancla `po-13d`.
2. **Al terminar, escribir el historial** (paso 8). Si no se escribe, la próxima corrida no tiene memoria y la variedad se rompe.
3. Si un pool se agotó (todas sus plantillas usadas en las últimas 4 semanas), reiniciar ese pool y elegir la **menos reciente**, no la primera de la lista.
4. **Nunca** elegir una plantilla "porque es la que siempre funciona". El catálogo existe para usarse.

### 🎨 Regla dura — variedad visual (desde el 05/10/2026)

Pedido de Juan: *"los diseños de las placas están siendo muy similares"*. Al 05/10/2026, **21 de las 44 placas distintas del kit nunca se usaron**, y casi todo lo publicado era texto sobre navy: la noticia del miércoles salió 11 veces con la misma placa. La regla de variedad de plantillas (la de arriba) evita repetir el mismo id, pero no alcanza para que la grilla cambie. Por eso, además:

1. **Cada semana, por lo menos una placa con foto o con número grande** (tabla de abajo).
2. **Nunca dos placas de texto sobre navy seguidas en la grilla del feed.** Se mira el orden de publicación, contando el último post de feed de la semana anterior. Las historias no cuentan: no aparecen en la grilla.
3. **Miércoles: si la noticia trae una fecha o un número propio, va con una placa de número grande** en lugar de `po-13d`. Puede ser un vencimiento o un plazo («15 días para…»), o una cantidad («3 jurisdicciones»). `po-13d` sigue siendo la placa por defecto cuando la noticia no tiene un número que la represente. El número tiene que estar en la fuente: no se inventa ni se redondea.
4. **La primera semana del mes (el jueves cae entre el 1 y el 7), el carrusel de calendario** (`ca-cover` + `ca-q1` + `ca-q2`) **va el viernes** de esa semana, en lugar de la placa de gestión (hasta el 08/12/2026 iba el jueves; desde entonces el jueves es el video), con los vencimientos del mes que le tocan a una empresa: IVA, Ganancias sociedades, F.931, Ingresos Brutos y Convenio Multilateral. **Cada fecha tiene que salir del calendario oficial** (ARCA, o el calendario mensual de Errepar). Si no se puede verificar cada fecha, ese mes no hay carrusel y el jueves sigue su ciclo normal.
5. **Todas las placas del kit están en juego** (mapa de abajo, desde el 18/10/2026): entre las que encajan con el contenido del día, gana **la menos usada** (`node scripts/grupos-kit.js --usos`).

#### 🗺️ Mapa del kit: todas las placas en juego (pedido de Juan, 18/10/2026)

Juan: *«empezame a usar todas… no necesariamente las que nunca salieron, pero que las empieces a incluir»*. Al 18/10/2026 se habían publicado 19 de las 44 placas distintas: cada día elegía dentro de las mismas 3 o 4. Desde ahora **cada día elige entre todas las placas que le corresponden según esta tabla**. No hay obligación de estrenar una por semana: entre las que encajan con el contenido de ese día gana **la menos usada** (`node scripts/grupos-kit.js --usos`), y así las que nunca salieron van entrando solas. Lo bloqueado por el historial (paso 0) sigue afuera. Los slots, siempre con `--list-slots`.

| Día | Placas (con `=`, la misma placa con otro id) | Cuándo encaja |
|---|---|---|
| **Miércoles · noticia** | `po-13d` (ancla, = `mn-02` = `nv-01`…`nv-05`, ver el paso 0) | La noticia sin un número que la represente |
| | `nv-10` (número + unidad), `nv-06` (vencimiento anual), `sq-01` (vencimiento con fecha grande), `sq-03` (cifra), `nv-17` (cifra sobre el claro, desde el 27/11/2026) | La noticia trae un plazo, una fecha o una cantidad de la fuente (regla 3) |
| | `nv-11` (noticia con foto), `nv-18` (foto completa, los mismos slots que `nv-11`) y `nv-15` (noticia en papel, los mismos slots que `po-13d`) | La noticia sin un número, cuando hace falta cortar el azul de la grilla (desde el 26/11/2026) |
| | `nv-12` (cronograma: tres fechas), `nv-13` (escala: tres cifras) y `nv-14` (provincias) | La noticia trae etapas con fecha, una escala de cifras de la fuente o alcanza a provincias determinadas (desde el 26/11/2026) |
| | `nv-16` (antes y ahora) y `nv-19` (tres puntos en gris azulado) | La noticia cambia una regla que ya existía, o trae tres consecuencias concretas para la empresa (desde el 27/11/2026) |
| | `sq-12b` (último momento) | Una prórroga o un cambio de último momento |
| | `nv-07` (= `nv-08`, cierre de ejercicio) | Noviembre y diciembre: cierre al 31/12, inventario, balances |
| | `po-34` (mito y realidad), `po-32` (comparativa), `po-24` (= `po-26` = `po-28` = `po-31` = `po-33`, lista), `po-35` (= `po-30`, errores) | La noticia corrige una creencia, compara dos caminos o trae pasos (paso 2b) |
| **Jueves** | carrusel `cb-cover` + `cb-tip1`…`cb-tip3` | Ciclo 0 (paso 3b, opción B) |
| | calendario `ca-cover` + `ca-q1` + `ca-q2` | Primera semana del mes (regla 4) |
| | historia en video, con placa de respaldo `st-08` | Semanas impares (paso 3b, opción C) |
| | **segunda noticia** en el feed, con una placa del pool del miércoles distinta de la de ese miércoles | Ciclo 2 (paso 3b, opción A), desde el 24/11/2026 |
| | **institucional** en el feed: `mn-01` y `mn-08` (sólo marca), `mn-03` (= `mn-05` = `sq-02` = `in-03` = `in-04`), `mn-07` e `in-02` (frase de marca), `sq-03` con un dato aprobado del estudio, `sv-07` (todo lo que hacemos); o como historia: `st-09` o `st-08` | Ciclo 2, sólo si no hay una segunda noticia (paso 3b, opción A) |
| | LinkedIn: `li-01` (noticia con fecha), `li-02` (frase), `li-03` (número) | Cuando el jueves es historia: la que encaje con lo que dice, la menos usada (paso 4b) |
| **Viernes · gestión** | `po-24` (lista), `po-22` (antes y después), `po-34` (mito y realidad), `po-32` (comparativa), `po-35` (errores), `po-23` (declaración), `po-25` (una idea), `po-04` (= `sv-05`, lista), `sq-03` y `nv-10` (sólo cantidades atemporales), `po-21` (= `nv-09`, pregunta) | Según el ángulo (paso 3). `po-21` sólo con un dilema real que la pieza responde (guía de voz) |
| **Sábado · servicios** | `sv-01` (= `po-16` = `mn-04` = `sv-04`), `sv-02`, `sv-05` (= `po-04`), `sv-06`, `sv-07`, `sv-08`, `po-04b`, `po-23`, `po-25` | Paso 3c. En las de lista (`sv-05`, `sv-06`, `sv-07`, `po-04b`), cada ítem es algo que el estudio resuelve y la empresa se lleva, no un problema suelto |
| **Sólo con contenido real** | `po-36` (testimonio de un cliente), `po-05` (= `sv-03`, novedad del estudio) | Sábado o jueves institucional, sólo con un testimonio o una novedad que haya pasado Juan. ❌ Nunca inventados |
| **Afuera** | `st-10` (encuesta) | Juan rechazó las encuestas el 06/10/2026 |

**Las cinco placas nuevas de Novedades** (Juan las aprobó el 26/11/2026: «me gustan las plantillas… agregalas»). Las pidió para que las noticias no se vean todas iguales en la grilla. Entran en el pool del miércoles y en el del jueves del ciclo 2:

- `nv-11` · **noticia con foto**: la foto arriba, tratada en azul, y el titular abajo (`FECHA`, `TITULAR_1`, `TITULAR_2`, `CIERRE`; no lleva bajada, el desarrollo va en el texto). Cuenta como placa con foto.
- `nv-12` · **cronograma**: tres fechas de una norma (`FECHA_n`, `HITO_n`, `DETALLE_n`). **La del medio es la fecha clave y va resaltada**: ordenar los tres hitos para que la que importa quede segunda. Las fechas, cortas («1 dic», «Mar 2027»).
- `nv-13` · **escala**: tres cifras de la fuente, de la más fuerte a la más débil (`NUMERO_n`, `UNIDAD_n`, `ITEM_n_TITULO`, `ITEM_n_DETALLE`). Números de hasta 3 caracteres y unidad corta («%», «cuotas»). Cuenta como placa de número grande. Sólo en noticias: nunca viernes ni sábado.
- `nv-14` · **provincias**: la grilla de las 24 jurisdicciones. El slot `PROVINCIAS` lleva los códigos de las que se encienden, separados por espacios y tal cual están en la placa: `BA CABA CAT CHA CHU CBA COR ER FOR JUJ LP LR MZA MIS NQN RN SAL SJ SL SC SF SE TDF TUC` (`CBA` es Córdoba y `COR`, Corrientes). `BAJADA` las nombra con todas las letras. Pensada para Ingresos Brutos.
- `nv-15` · **noticia en papel**: la noticia de siempre sobre el papel de la marca, con los mismos cinco slots que `po-13d`. Es la salvedad 4 del design system (el manual pide las novedades en navy). Cuenta como placa clara.

**Las cuatro placas con otros fondos** (27/11/2026). Juan pidió otras cinco en las que cambiara el fondo, aprobó cuatro y rechazó la quinta (la fecha en un bloque azul sobre papel, que no está en el kit). Van en los mismos pools que las cinco anteriores:

- `nv-16` · **antes y ahora**: la mitad de arriba en papel (lo que regía) y la de abajo en azul (lo que rige). Slots `VOLANTA`, `ROTULO_1` + `ANTES_1` + `ANTES_2`, `ROTULO_2` + `AHORA_1` + `AHORA_2` y `CIERRE`. Los rótulos suelen ser «Antes» y «Ahora», pero pueden ser otros cortos («Hasta noviembre» / «Desde diciembre»). Cada mitad entra en tres o cuatro líneas de titular; si se pasa, se pisa con la otra mitad. Cuenta como placa clara.
- `nv-17` · **cifra en claro**: el número grande sobre el degradé claro con el isotipo (`VOLANTA`, `NUMERO`, `UNIDAD`, `TITULAR_1`, `TITULAR_2`, `CIERRE`). Número de hasta 3 caracteres. Cuenta como placa de número grande y como clara. Sólo en noticias, igual que `nv-13`.
- `nv-18` · **foto completa**: la foto de la calle en toda la placa, con un velo azul y el titular abajo. Lleva los mismos slots que `nv-11` y cuenta como placa con foto.
- `nv-19` · **tres puntos en gris azulado**: qué cambia para la empresa en tres frases cortas (`VOLANTA`, `TITULAR_1`, `TITULAR_2`, `ITEM_1` … `ITEM_3`, `CIERRE`). La numeración 01/02/03 es fija.

Para la regla de la grilla: `nv-11` y `nv-18` (foto), `nv-13` y `nv-17` (número grande), y `nv-15`, `nv-16`, `nv-17` y `nv-19` (fondo que no es navy) cortan una seguidilla de texto sobre navy; `nv-12` y `nv-14` son navy y no la cortan. La ancla `po-13d` sigue siendo la placa por defecto; las de foto y las de otros fondos la reemplazan cuando la grilla lo pide, no todas las semanas.

Datos del estudio que pueden ir en las placas institucionales y de cifra: los aprobados en `CONTEXTO-PUBLICIDAD.md` («30 años», «Equipo de más de 25 profesionales», «Un socio en cada cuenta», «Para empresas y PyMEs»). Ninguna otra cifra del estudio sin que Juan la confirme.

> `nv-10` y `sq-03` traían el número fijo («10», «128») hasta el 05/10/2026: se agregó el slot `NUMERO` en `mdo-templates/kit-slots.json` (con `tras`, porque el número solo es ambiguo en el HTML).

### ⚠️ Formatos correctos de imagen (regla dura — Instagram 2026)

Instagram dejó de priorizar el cuadrado: **la grilla del perfil ahora muestra todo en vertical 3:4 y recorta los cuadrados**. Por eso TODOS los posts de feed van en **vertical**, nunca en cuadrado (1:1).

| Destino | Ratio | Píxeles | Templates |
|---|---|---|---|
| **Feed Instagram (post)** | **4:5 vertical** | **1080 × 1350** | `po-13d`, `po-04`, `po-16`, `po-2x`, `po-3x`, carrusel `cb-*` |
| **Historia Instagram (story)** | **9:16 vertical** | **1080 × 1920** | `st-08`, `st-09`, `st-10` |
| **Feed LinkedIn** | **1.91:1 horizontal** | **1200 × 628** | `li-01`, `li-02`, `li-03` |

- ❌ **NUNCA usar `sq-12` ni ningún template cuadrado (1080×1080) para el feed** — se recorta en la grilla.

⚠️ **REGLA DURA — LinkedIn recibe la versión CUADRADA de cada placa (desde el 10/12/2026).** El feed de LinkedIn en la computadora muestra las imágenes 4:5 **recortadas en cuadrado**: le come ~135 px arriba y abajo, y las placas salían con la volanta y el cierre cortados. Verificado el 10/12/2026 sobre las 70 publicaciones de la cuenta: LinkedIn guarda la imagen entera, pero el feed la recorta; los carruseles salían en mosaico, también recortados. Las horizontales `li-*` se ven enteras; los videos verticales, no (el Reel 9:16 del 11/12 salió recortado igual). Juan: «todas salieron cortadas en LinkedIn, además pésimo». (Hasta ese día esta skill decía que LinkedIn mostraba las verticales sin romperlas: era falso.) Juan eligió que LinkedIn reciba la misma placa ensanchada a cuadrado e Instagram siga igual. Así que:

- **Toda placa que va a LinkedIn se renderiza también en cuadrado**: `render.js --cuadrada` (paso 4) saca, junto con la vertical, `posts/YYYY-MM-DD-N-cuadrada.png` (1080×1080): la misma placa ensanchada, con el contenido reacomodado. Probado en las 70 placas 4:5 del kit. Si una placa no se puede ensanchar (una plantilla vieja), sale entera al centro con franjas de la misma placa desenfocada a los costados, y `render.js` lo avisa.
- **Miércoles y viernes**: vertical a Instagram, cuadrada a LinkedIn. **Carrusel** (el calendario `ca-*` del viernes o un `cb-*`): cada slide con su cuadrada, y a LinkedIn va como **documento** (PDF), que LinkedIn muestra página por página sin recortar.
- **Video** (el jueves, desde el 16/12/2026): el Reel 9:16 a Instagram y **el mismo video en cuadrado a LinkedIn**, con su tapa cuadrada. Lo saca `node scripts/video-cuadrado.js posts/YYYY-MM-DD-N.mp4` después de la revisión final (paso 4d): busca la franja del Reel donde está todo lo que queda quieto (textos, tarjetas, gráficos, la firma) y la lleva a 1080×1080 sin cortar nada (si no entra, la achica y completa los costados con el mismo fondo, desenfocado). Deja `…-cuadrada.mp4` y `…-cuadrada-portada.png` (la portada 9:16 llevada al cuadrado), y con `--hoja <jpg>` una tira de ocho cuadros para mirarlo. Lo que en el Reel entra o asoma desde el borde, en el cuadrado entra desde el borde, igual. Si avisa (`AVISO`), mirar la hoja: si algo quieto quedó cortado, rehacerlo con `--franja <desde>-<hasta>` (píxeles del Reel; `--franja 0-1920` lo achica entero, sin cortar nada). Probado el 16/12/2026 con los 16 videos de octubre a diciembre: ninguno cortado.
- **Regla de Juan (16/12/2026, molesto): cada pieza sale siempre en el formato de su red, cuadrada para LinkedIn y vertical para Instagram, sin preguntarle.** «Ya lo hablamos mil veces: el formato de salida tiene que ser el de LinkedIn para LinkedIn y el de Instagram para Instagram.» **Nunca volver a consultarle por formato**, ni mandarle la cuadrada para confirmar.
- **Sábado**: sólo Instagram, sin cuadrada.
- El panel crea los dos posts al aprobar (paso 6), también para el video. **Las cuadradas no se le muestran a Juan para confirmar** (Juan, 10/12/2026: «Las de LinkedIn no me las mandes para que te la confirme. Entiendo que si están ok, están ok»): las revisa la rutina, igual que la vertical (paso 4).
- **Zona segura**: logo, titular y CTA lejos de los bordes superior e inferior (la grilla 3:4 le recorta ~12% arriba/abajo a un post 4:5). Los templates ya traen padding generoso; si se edita uno, no bajar de ese margen.
- En las **historias**, además, dejar libre el ~15% superior e inferior (ahí Instagram superpone su UI). Renderizar con `?safe=1` para ver los overlays de zona segura.
- (Opción cero-recorte: 3:4 → 1080×1440, pero requiere rediseñar la altura de los templates. El 4:5 es el estándar y ya está validado en producción.)

### 🎬 El video del jueves: tres textos para elegir (desde el 08/12/2026) — manda sobre las reglas de video de abajo

Juan, 08/12/2026: «tenemos que mejorar los videos que subimos, más que nada el contenido y el engagement de los mismos… viene siendo malo». «No quiero tampoco que sea algo fijo sino que vaya variando: puede ser un video de una noticia, un video de un servicio que prestamos nosotros, un video de una solución». «Los jueves, en vez de dejarme directamente el video, me ponés para elegir entre 3 alternativas de texto y con la que te confirme armás el video». Eligió que el video salga **siempre el jueves**. Y sobre los servicios: «no entiendo por qué no diversificás sobre toda la gama de servicios que tenemos».

Lo que lo motivó (Metricool, los seis Reels del 02/10 al 04/12/2026): entre el 58 y el 81 % de la gente los pasaba en los primeros 3 segundos, miraban de 4 a 7 segundos de videos de 28 y llegaban a 27–38 personas. La foto de Gonzalo (04/12) llegó a 709.

**Cómo queda la semana:**

| Día | Qué sale |
|---|---|
| Miércoles 9 hs | La noticia (placa), como siempre |
| **Jueves 9 hs** | **El video de la semana, todas las semanas**: un Reel 9:16 en el feed de Instagram y el mismo video en cuadrado en LinkedIn (desde el 16/12/2026) |
| Viernes 9 hs | Gestión: **siempre placa**, nunca video. La primera semana del mes va el carrusel de calendario (`ca-*`) en lugar de la placa de gestión |
| Sábado 11 hs (semanas pares) | Un servicio, sólo Instagram, rotando por **todos** los servicios de la web (paso 3c) |

Ya no hay historias de Instagram ni horizontales `li-*`. La segunda noticia del jueves, el carrusel `cb-*` y la historia salen de la grilla; cualquiera puede volver como alternativa del video.

**1. El armado del lunes no hace el video: escribe tres alternativas de texto**, cada una de un tipo distinto, y las deja en el post del jueves del panel (paso 7b). Las tres pasan el **filtro de propósito** (desde el 28/12/2026): si esa semana no hay una noticia que lo pase, no va ninguna y se ofrece otro servicio u otra solución. Entre los servicios, gana el que más se parece a una consulta que llegó, no el que hace más tiempo que no sale:

- **Noticia**: una novedad de la semana que no sea la del miércoles (o la del miércoles con otro ángulo, si no hay otra que valga), con la cuenta hecha si trae números. Ej.: «ARBA le reclama $20 millones a tu empresa: para discutirlo, primero hay que pagar $150.000». El ejemplo va en condicional y la cuenta sale de la cifra de la fuente.
- **Servicio**: uno de **todos** los servicios de la web (sección 5 de `CONTEXTO-PUBLICIDAD.md`), no sólo los cinco ejes: comercio exterior, impuestos internacionales, tasas municipales, asesoramiento estratégico y financiero, certificaciones, representación de empresas extranjeras… El que hace más tiempo que no sale (campo `servicio` del historial), distinto del eje del viernes y del sábado de esa semana. Un problema concreto de la empresa y el servicio que lo resuelve, sin números ni fechas.
- **Solución**: un problema de plata o de riesgo que el estudio resuelve, contado como caso típico (del banco de temas del viernes o uno nuevo con ese enfoque), sin números ni fechas.
- Otros tipos valen si suman variedad, siempre escritos como dice «Cómo se escribe cada texto» (abajo). Lo que importa: tres tipos distintos, ninguno con un tema de los últimos 3 meses, y la variedad también de semana a semana (si Juan eligió servicio, la semana siguiente la noticia o la solución van primero).

**Cómo se escribe cada texto** (Juan eligió el enfoque el 08/12/2026 entre cuatro, con ejemplos: «la 1, y la 4 cuando haya números»). Cuatro frases cortas, que salen de a una en pantalla, y nada más:

- **Directo**, el de siempre:
  1. el problema, en la primera frase y hablándole a la empresa: «Tu empresa exporta y el IVA de sus compras se le acumula.»
  2. qué se puede hacer: «Ese IVA se puede recuperar con un pedido ante ARCA.»
  3. lo que está en juego: «Mientras no se pide, es plata de la empresa parada.»
  4. lo que hace el estudio: «Armamos el pedido y lo seguimos hasta el final.»
- **La cuenta**, cuando la noticia trae números:
  1. un monto de ejemplo: «ARBA le reclama $20 millones a tu empresa.»
  2. el resultado, con la cifra de la fuente: «Para discutirlo en el Tribunal Fiscal, primero hay que pagar $150.000.»
  3. de dónde sale: «Es la tasa nueva del 0,75 %, de la Ley 15.713.»
  4. lo que haría el estudio: «Antes de apelar, hacemos la cuenta.»
- ❌ En los videos no se usan «Lo que encontramos» (lo que el estudio ve al revisar una empresa) ni «mito y realidad»: Juan no los eligió.
- Vale para las tres alternativas, sea noticia, servicio o solución, y para el film: en pantalla se leen esas frases, sin títulos ni rótulos agregados.

Cada alternativa es `{ tipo, titulo, guion, texto }`. El `guion` son esas cuatro frases tal como van en pantalla: sin segundos, sin «Logo» y sin describir lo que hace el video (Juan, 08/12/2026: «no me describas qué hace el video. El contenido nada más»). El video que se arma con ellas:

- de 12 a 15 segundos;
- el gancho en el primer segundo y con movimiento (el problema o la cifra, nunca un título que entra despacio);
- una sola idea;
- el cierre con lo que haría el estudio y el logo.

`texto` es la primera línea del posteo. Se pasan por `revisar-textos.js` (con `--semana` controla también las alternativas).

**2. Juan elige en el panel** (o pide otras tres, con un pedido opcional). La elección queda en el post: `eleccion: { indice, cuando, pedido }`, con `indice: -1` si pidió otras tres.

**3. La pasada siguiente arma el video** (paso 7c): si un post trae `eleccion` y no tiene `video.asset`:

- Con `indice` 0, 1 o 2: escribir el film en Motion con esa alternativa y el `pedido` (`motion/LEEME.md`), revisarlo como en el paso 4c, grabarlo y **pasarlo por la revisión final del paso 4d** antes de subirlo. Renderizar la placa de tapa: la del pool que corresponde al tipo (noticia → miércoles; servicio → sábado; solución → viernes), la menos usada. Sacar el **video cuadrado de LinkedIn**: `node scripts/video-cuadrado.js posts/YYYY-MM-DD-N.mp4 --hoja out/hoja-cuadrada.jpg` y mirar la hoja (ver «Formatos correctos de imagen»). Subir todo a `main` (el Reel, su portada, el cuadrado y su portada cuadrada, en el mismo commit) y el MP4 como asset del artifact. Dejar el post como cualquier video: `video.asset`, `video.motion.carpeta`, `info.media` con el MP4, `instagramData.type: REEL` con `videoThumbnailUrl` = la portada, `imagenes`, `placas`, `slots`, `info.text` completo (con la estructura del paso 7 según el tipo) y `plantilla`, y **`linkedin`** = lo que imprime `node scripts/linkedin-cuadrada.js --campo <documento> <uuid del post>` con el documento ya actualizado (`{ media: [el cuadrado], portada }`: el panel crea con eso el gemelo de LinkedIn al aprobar). Las `alternativas` y la `eleccion` quedan como registro.
- Con `indice: -1`: escribir tres alternativas nuevas teniendo en cuenta el pedido y borrar la `eleccion`.
- Contarle a Juan en dos líneas, más una con el resultado de la revisión (paso 4d, punto 7), y mandarle el video con `SendUserFile` (proactive). Anotar en el historial (`video`, `servicio`) y en el aprendizaje qué tipo eligió: con las elecciones de varias semanas se sabe qué le gusta.
- Si el miércoles a las 13:50 todavía no eligió, recordárselo en una línea: sin elección no hay video, y el jueves no sale nada (video o nada).

**4. Medir** una vez por mes, en Metricool (Reels: `IGRE30` saltos en los primeros 3 s, `IGRE24` tiempo medio de visualización, `IGRE11` alcance), y anotarlo en el aprendizaje. La meta: que menos de la mitad lo pase en los primeros 3 segundos y que lo miren más de 8 segundos.

Lo de abajo sobre el video (Motion, marca, recursos que cambian, sin sonido, sin encuestas, sin gente, la revisión de los pasos 4c y 4d) sigue valiendo en todo lo que no choque con esto. Lo que cambió: el día (siempre jueves), el formato (siempre Reel), el largo (12 a 15 s; antes, de 20 a 30) y que el texto lo elige Juan antes de que se haga.

### 🎬 Regla dura — un video por semana, alternando historia y feed (desde el 23/09/2026; formato nuevo desde el 07/10/2026)

Decisión de Juan: **todas las semanas sale un video**. Hasta el 08/12/2026 se alternaba dónde, así (desde entonces es siempre el del jueves: ver la sección de arriba):

| Semana ISO | Qué post va en video | Formato | Redes |
|---|---|---|---|
| **impar** (`$(( $(date +%V) % 2 )) == 1`) | **Jueves · historia** (en semanas impares el jueves siempre es la historia en video, ver 3b) | 9:16, 1080×1920 | Instagram historia. El draft de LinkedIn del jueves sigue con su imagen `li-02` |
| **par** | **Viernes · gestión PyME** | Reel 9:16, 1080×1920 | Instagram (sale como Reel) + LinkedIn, el mismo video (hasta el 16/12/2026; desde entonces LinkedIn recibe el video en cuadrado) |

**Qué video: un film de Motion** (desde el 02/11/2026). Antes era la escena de receta de `scripts/video-animado.js` (del 07/10 al 30/10/2026).

El 26/10/2026 Juan comparó el Reel laboral hecho con la receta y el mismo tema hecho en Motion, y eligió Motion («creo que me gusta más esta versión»). Lo que busca: **que se mantengan el manual de marca y el diseño, pero que las animaciones mejoren mucho y varíen mucho más**:

- cámara que recorre;
- objetos que se transforman;
- trazos que se dibujan;
- gráficos animados;
- documentos que se completan;
- fotos del banco;
- íconos que se dibujan.

Lo que no quiere: «que los videos de todas las semanas salgan con las mismas animaciones».

La rutina escribe el film (una escena por archivo, en `posts/YYYY-MM-DD-N-motion/`) y lo graba a MP4 con `scripts/motion-video.js`, que usa el reproductor del tipo Motion sin abrir su página. **El kit, las reglas y el menú de recursos están en `motion/LEEME.md`**: leerlo entero antes del video de cada semana. El ejemplo aprobado es `motion/ejemplos/reel-laboral/`.

- **Cada semana, otros recursos** (Juan, 13/10 y 26/10/2026).
  - Cada film usa 2 o 3 recursos del menú de `motion/LEEME.md`: `camara`, `transformacion`, `trazos`, `grafico`, `tipografia`, `papeles`, `ventana`, `casilleros`, `diagrama`, `foto`, `iconos`, `cortina`.
  - Ninguno puede repetir los de las últimas 4 semanas (campo `video` del historial, paso 8).
  - Cambian también el fondo (navy o claro) y la forma de pasar de una escena a otra.
  - Nada de repetir la estructura del video anterior con otros textos.
- **Marca**: los colores, las letras, los logos y los íconos del design system, que trae `motion/base` (los suma el script).
  - Un solo acento: el papel sobre navy o el navy sobre el degradé claro.
  - Nada de ámbar, verde ni ningún otro color, aunque esté en `mdo-brand.css`. Juan, 07/10/2026: «no meter muchos colores en un mismo video… siempre dentro de los colores del manual de marca, pero sí con las animaciones, las ventanas, flechitas, cuadritos, iconos».
- ❌ **Lo que el manual no lleva en redes, el video tampoco**:
  - cápsulas o chips;
  - pie con @handle o con la web;
  - lockup arriba;
  - tarjetas redondeadas (van esquinas rectas);
  - bordes de color de un solo lado;
  - cifras en negrita.
- **Íconos: sólo los del design system** (`MDO.icono`, de `mdo-templates/iconos-mdo.json`). ❌ **Nunca emojis**: los excluye la guía de voz, y Juan lo confirmó el 26/10/2026 (los íconos animados cumplen esa función).
- **Sin encuestas, sin gente y sin sonido.**
  - Las encuestas en video se rechazaron el 06/10/2026 («muy básico, muy inteligencia artificial, poco profesional»).
  - El sonido, el 28/09/2026: el MP4 lleva una pista muda, aunque Motion ofrezca música.
  - Las fotos del banco van sin personas.
  - Tampoco rebotes ni desenfoque.
- **Cuenta lo mismo que el post de ese día** (la placa y el texto), con otra forma. Ni otro tema ni otro dato.
- **La voz** es la de la guía de voz (`.claude/brand-voice-guidelines.md`). Juan, 06/10/2026: lo que suena a IA es el texto.
  - Afirmar en vez de preguntar.
  - Mostrar lo que sabe el estudio: la norma, el formulario, el área de la empresa, qué se revisaría.
  - Cerrar con lo que haría el estudio, en condicional.
  - Nada de preguntas al lector, signos de exclamación ni frases de manual («Elegí tu opción», «Dirigir no es hacer todo»).
  - No más de 60 palabras en pantalla en todo el video. Ver «Cómo escribir» en el paso 3.
- **Es la pieza de la semana que más se mira: va con esfuerzo de dirección de arte**, no como trámite (pedido de Juan, 25/09/2026). Ver el paso 4c.
- El miércoles (noticia, ancla `po-13d`) **no** va en video: es la placa que hace reconocible la grilla.
- **El PNG se renderiza igual** (paso 4).
  - Es la tapa del post en el panel y la que el panel deja regenerar (el video se rehace después, en la pasada de reposición, 7c). ⚠️ **Nunca se publica en lugar del video** (Juan, 02/11/2026: «sí o sí debe salir con video, es video o nada»): si Metricool no acepta el MP4, se corrige el video y se vuelve a mandar; el post no sale con la imagen.
  - La tapa del Reel en Instagram es otra: la **portada** 9:16 que deja `motion-video.js`, un cuadro con el titular entero.
- **Destacadas**: la historia en video puede quedar en Destacadas, pero **se agrega a mano desde la app de Instagram** después de que se publica. Ni Instagram ni Metricool permiten hacerlo por API. Recordárselo a Juan en el reporte final.
- **Si Motion falla** (no se puede bajar el reproductor, o el film no queda bien después de corregirlo): ese video se hace con la receta de `scripts/video-animado.js`, como hasta el 30/10/2026 (plan B del paso 4c), y se avisa en el reporte. `scripts/video.js` (la placa animada, del 23/09 al 06/10/2026) queda sólo para regenerar posts viejos que lo usaban.

## Paso a paso

### 0. Leer el historial de plantillas (SIEMPRE primero)

⚠️ **Si el historial ya tiene entradas de la semana ISO actual, o en `posts/` ya hay PNGs con las fechas de esta semana, es una re-corrida** (la anterior falló o se está probando a mano). En ese caso: **borrar esas entradas del historial y esos PNGs, y generar todo de nuevo.** No dar la semana por hecha, no reutilizar nada.

⚠️ **Ojo con de dónde se lee.** Cada corrida semanal trabaja en su propia rama efímera (`claude/*`) que **no se mergea a `main`**. Por eso el historial más nuevo puede estar en `main` **o** en la rama de una corrida anterior. Buscar el más completo de los dos:

```bash
git fetch origin --prune -q

# 1) el de main
git show origin/main:posts/historial-plantillas.json 2>/dev/null > /tmp/hist-main.json

# 2) el de la rama de la corrida más reciente que lo tenga
for b in $(git for-each-ref --sort=-committerdate --format='%(refname:short)' refs/remotes/origin | head -12); do
  if git cat-file -e "$b:posts/historial-plantillas.json" 2>/dev/null; then
    git show "$b:posts/historial-plantillas.json" > /tmp/hist-branch.json
    echo "historial encontrado en $b"
    break
  fi
done
```

Quedarse con el que tenga **más entradas en `historial`** y usar ese como base. Copiarlo a `posts/historial-plantillas.json` en la rama de trabajo antes de seguir.

Si ninguno de los dos existe o los dos están vacíos, no hay nada bloqueado: elegir libremente y crear el archivo en el paso 8.

Después, leer las entradas:

```bash
cat posts/historial-plantillas.json
```

Del array `historial`, quedarse con las entradas de las **últimas 4 semanas ISO** y armar la lista de plantillas **bloqueadas** para esta corrida.

```bash
SEMANA=$(date +%V)   # semana ISO actual
```

Reglas de bloqueo:

| Slot | Se bloquea lo usado en… | Excepción |
|---|---|---|
| `noticia` | últimas 4 semanas | `po-13d` es la **ancla**: nunca se bloquea (ver 2b) |
| `jueves` | lo define el ciclo, ver 3b | — |
| `gestion` | últimas 4 semanas | si el pool se agota, usar la **menos reciente** |
| `spotlight` | últimas 4 corridas quincenales | si el pool se agota, usar la **menos reciente** |

⚠️ **Se bloquea la PLACA, no el id** (desde el 25/09/2026). El kit 4.4 trae 76 ids pero sólo 51 placas distintas: varios ids son el mismo diseño con otro texto de ejemplo (ej. `po-24` = `po-26` = `po-28` = `po-31` = `po-33`, `po-30` = `po-35`, `po-16` = `sv-01` = `sv-04` = `mn-04`). Las 12 que eran copias idénticas de otra (`po-13e`, `st-09b`, `st-08b`…) salieron del design system el 09/12/2026: en el historial cuentan como la placa que queda (`mdo-templates/kit-retiradas.js`). Usar `po-31` una semana y `po-24` la siguiente es repetir. La lista de bloqueadas sale de:

```bash
node scripts/grupos-kit.js --bloqueadas      # lo usado en las 4 semanas anteriores + sus equivalentes
node scripts/grupos-kit.js --grupo po-31     # con qué ids es la misma placa
```

Esa lista **manda** sobre lo que se deduzca a mano del historial. Los grupos están en `mdo-templates/kit-grupos.json`, que regenera `sincronizar-diseno.js` en el paso 0b (no editarlo a mano). Las horizontales de LinkedIn (`li-*`) no se bloquean: rotan por `--usos` (paso 4b). Al anotar el historial (paso 8), poner el id que se usó de verdad; en la `nota`, si se descartó una placa por ser equivalente a otra, decirlo.

Si el archivo no existe o `historial` está vacío (primera corrida), no hay nada bloqueado: elegir libremente y crear el archivo en el paso 8.

⚠️ **No saltear este paso.** Sin leer el historial no hay forma de cumplir las reglas de variedad, y la rutina vuelve a repetir siempre las mismas plantillas.

### 0b. Sincronizar con el design system (SIEMPRE, después del historial)

La marca vive en el design system **«MDO - Diseño»** (https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b) y este repo sólo guarda una copia para renderizar. Antes de renderizar nada, traer la copia al día. Son dos pasos:

**1. Bajar los archivos con la herramienta `Artifact`** (`action: read`, `url` la de arriba, `path` cada uno de éstos). Se guardan solos en `<scratchpad>/artifact-files/44406cc7-a5b6-4e92-8bc3-ba5e9090747b/…`; no hace falta leerlos:

- `project/design-system.json` (el índice: trae la fecha y la nota del último cambio)
- `project/templates/kit-redes-manual/KitRedesManual.dc.html` (el kit 4.4, las placas)
- `project/ui_kits/redes/mdo-brand.css` (colores y tipografías de las placas)
- `project/components/assets/logos/isotipo-navy.svg`, `isotipo-paper.svg`, `logo-principal-navy.svg`, `logo-principal-paper.svg`, `logo-secundario-navy.svg`
- el logo secundario en papel, que es un asset suelto: `path: 49b43af7d306c5f26383c300225b5816`
- `project/components/src/components/iconos/Icon.jsx` (el set oficial de íconos, que usan los videos)
- `project/GUIA-DE-VOZ.md` (la guía de voz, con la que se escriben todos los textos)

**2. Correr el sincronizador** sobre esa carpeta:

```bash
node scripts/sincronizar-diseno.js <scratchpad>/artifact-files/44406cc7-a5b6-4e92-8bc3-ba5e9090747b
```

Compara y escribe **sólo lo que cambió** (`templates-kit-manual.jsx`, `mdo-brand.css`, los logos, `iconos-mdo.json`, `.claude/brand-voice-guidelines.md`) y lo lista. Si dice «El repo ya estaba al día», seguir. Si actualizó algo:

1. Renderizar una placa de prueba de cada cosa tocada (por ejemplo `po-13d` si cambió el kit o el CSS, `sv-01` o `mn-08` si cambiaron los logos), **mirarla** y confirmar que es el diseño del kit.
2. Commitear y pushear a `main` **antes** de renderizar las placas de la semana: `git commit -am "diseño: sincronizado con MDO - Diseño (<fecha del último cambio>)"`.
3. Si `--list-slots` de una placa cambió respecto de lo que dice este documento, mandan los slots reales (regla del kit, arriba).
4. Si cambiaron `mdo-brand.css`, `iconos-mdo.json` o los logos, **republicarlos en el panel de Dirección MDO** (ver «Video regenerado, animado en el panel» en Notas técnicas): el panel los usa para mostrar los videos, y si quedan viejos muestra otra cosa que lo que se graba.
5. Si cambió la guía de voz, **republicarla en el panel** como `guia-de-voz.md` (`files: {"guia-de-voz.md": ".claude/brand-voice-guidelines.md"}`): el botón Regenerar escribe con ella. No hay nada que renderizar.

⚠️ Si la herramienta `Artifact` no está disponible o la lectura falla, **no frenar la rutina**: renderizar con la copia que tiene el repo y **avisarlo en el reporte final** («no pude sincronizar con el design system; usé la copia del repo del <fecha del último commit de diseño>»).

❌ Nunca editar a mano `templates-kit-manual.jsx`, `mdo-brand.css`, `iconos-mdo.json`, los SVG de `mdo-templates/assets/` ni `.claude/brand-voice-guidelines.md`: la próxima sincronización los pisa. Un cambio de diseño o de voz se hace **en el design system** y después se sincroniza.

### 0c. Aprender de lo que Juan aprueba y rechaza (SIEMPRE, desde el 07/10/2026)

Pedido de Juan: que la rutina aprenda de lo que él aprueba y de lo que no. La memoria es **`posts/aprendizaje.json`**:

- **`lecciones`**: reglas que salieron de sus decisiones. **Leerlas antes de elegir nada** y respetarlas como las reglas duras de esta skill. Si una lección choca con una regla vieja de acá, manda la lección (es más nueva y es de Juan).
- **`decisiones`**: el registro de cada pieza con lo que hizo Juan (`aprobado`, `regenerado` + el pedido, `rechazado`, `borrado en Metricool`) y por qué, si se sabe.

**Cómo se anota** (en el armado del lunes y en cada pasada de reposición, antes de terminar):

1. Comparar el documento del panel con lo que la rutina cargó: los posts que pasaron a `aprobado` → `aprobado`; los que trajeron `pendienteImagen` → `regenerado`, con el texto de `pendienteImagen.pedido` como motivo (es lo que Juan pidió cambiar); los que llegaron a su hora de publicación sin aprobar → `rechazado`.
2. El lunes, antes de armar la semana nueva, mirar en Metricool (`getScheduledPosts`) los posts de la semana anterior: si Juan borró alguno que estaba programado → `borrado en Metricool`.
3. Lo que Juan diga en el chat sobre una pieza («esto no me gusta», «muy básico», «así sí») también va, con sus palabras.
4. Si dos o más decisiones apuntan a lo mismo (el mismo tipo de placa rechazada, el mismo pedido al regenerar), escribir la **lección** en una línea concreta y accionable. Una sola decisión con un motivo claro de Juan también alcanza.
5. Commitear `posts/aprendizaje.json` junto con el historial. Sólo agregar al final: no reescribir decisiones viejas.
6. **Si la lección es de voz** (una palabra, un tipo de frase o de cierre que Juan no quiere, o un texto que aprobó y conviene tener de modelo), además de anotarla, **proponer el cambio a la guía de voz** en el cierre: qué sumar a «Lenguaje a evitar», a «Terminología» o a «Ejemplos». La guía se cambia en el design system (`project/GUIA-DE-VOZ.md`, con un `lastChange` nuevo en el índice) **recién con el ok de Juan**, y después se sincroniza. ❌ Nunca editar la copia del repo.

En el cierre de la rutina, si se agregó una lección nueva, contársela a Juan en una línea.

### 1. Leer Gmail

Usar la MCP de Gmail. Query — **usar exactamente esta forma**, con el nombre del label entre comillas:
```
label:"MDO/AUTOMATIZACIONES/Claude/Newsletter" newer_than:7d
```

⚠️ **Verificado el 11/08/2026**: la forma `label:Label_6047302680017632381` (el ID) y la forma en minúsculas con guiones (`label:mdo-automatizaciones-claude-newsletter`) **devuelven vacío** aunque el label existe y tiene mails. Solo funciona el nombre completo entre comillas. Si la búsqueda vuelve vacía, NO asumir que no hay newsletters: probar de nuevo con esta sintaxis antes de reportar Gmail vacío.

⚠️ **Los mails de Errepar hay que leerlos en HTML.** Pedir `messageFormat: FULL_CONTENT` y leer `htmlBody`: el `plaintextBody` trae solo un stub del tipo "tu software de correo no puede desplegar correos en formato HTML" y **no contiene ninguna noticia**. Con `PLAIN_TEXT` pasa lo mismo. Cada novedad viene en un bloque con `pSeccion` (la categoría), `pTitulo` (el titular) y `pSumario` (el resumen).

Ignorar los bloques que son publicidad de Errepar y no noticias: `CAPACITACIONES`, `ENTRENAMIENTOS`, `BENEFICIOS Y PROMOCIONES` y `CONTENIDO DESTACADO` cuando promociona un producto propio.

Levantar todos los threads y leer el primer mensaje de cada uno (asunto + cuerpo).

### 2. Elegir la noticia de la semana

> Desde el 28/12/2026 cada día lleva **tres alternativas** (regla «cada día, tres placas»). La noticia de este paso es una de ellas, y lo que dicen los pasos 2b, 3, 3b y 3c sobre plantillas y slots vale para cada una de las tres.

**Primero, el filtro de propósito** (regla dura de arriba): se descarta toda noticia que no le cambie nada concreto a la empresa hoy (un plan, un anuncio, un cronograma por salir) o en la que el estudio no tenga un servicio que ofrecer. La placa dice también qué hacemos nosotros con esa novedad.

Criterios de selección entre las que pasan (en orden de prioridad):

1. **Impacto normativo**: cambios ARCA, decretos, resoluciones nuevas
2. **Vencimientos próximos**: impuestos, presentaciones, prórrogas
3. **Macro/tributario**: tipo de cambio, blanqueo, regímenes especiales
4. **Análisis tributario relevante** para PyMEs

Reglas:

- Preferir noticias con fuente clara y verificable
- Evitar opinión política partidaria
- **Que sea noticia para el cliente, no para el contador** (Juan, 12/10/2026: «no es una noticia para mis clientes»). Lo que sólo cambia cómo presenta el estudio (un aplicativo o servicio web nuevo de ARCA, una versión de SIAP o SICORE) se descarta, aunque sea normativa de ARCA: la noticia tiene que tocar la plata, el riesgo, una obligación o un trámite de la empresa.
- **Sólo novedades que le cambian algo a una empresa** (ver `CONTEXTO-PUBLICIDAD.md`). Lo que es sólo de personas físicas (monotributo, Bienes Personales o Ganancias personales, jubilaciones) no se publica: se elige la siguiente. Entre dos de peso parecido, gana la que toca un eje de la estrategia (Ingresos Brutos, IVA/MiPyME, sociedades, auditoría, contabilidad). Las que mejor rindieron en orgánico son obligaciones nuevas para la empresa con qué hacer (rúbrica laboral, beneficiario final, facturación, domicilio electrónico IGJ)
- **Menos sueldos** (Juan, 24/11/2026: «disminuí las publicaciones sobre cosas vinculadas a sueldos… enfocate en los otros servicios»): una novedad laboral (sueldos, convenios, cargas sociales, despidos, FAL) va sólo si es claramente la más importante de la semana para una empresa, y como máximo una pieza laboral cada 4 semanas entre el miércoles y el jueves. Entre una laboral y otra de peso parecido, gana la otra. Esa semana, el 24/11, Juan cambió el carrusel laboral del jueves por una noticia de impuestos.

**Cuántas noticias elegir:**

- **Siempre 1** noticia principal → post del **miércoles**.
- **En semanas de carrusel** (ciclo jueves = `0`, ver 3b) elegir además una **segunda noticia temáticamente distinta** para desarrollar en el carrusel del jueves. Si el newsletter no trae una segunda noticia que valga, usar la principal y profundizarla en el carrusel.

Para cada noticia extraer (slots de `po-13d` en el kit 4.4 — confirmar con `--list-slots`):
- `FECHA` — fecha de la noticia, formato del kit `09.09.2026` (día.mes.año con puntos)
- `TITULAR_1` — primera parte del titular, en negrita: el hecho. Máx ~35 chars, ej: "Nuevo Salario Mínimo, Vital y Móvil"
- `TITULAR_2` — segunda parte, en normal: el complemento. Máx ~35 chars, ej: "vigente hasta abril de 2027". Las dos partes juntas forman UNA frase; máx 70 chars en total, redactado por nosotros (no copiar el del medio)
- `BAJADA` — 1-2 líneas (máx 180 chars) que expliquen la novedad concreta (en noticias SÍ se pueden mencionar datos/plazos reales — la regla dura de no-números aplica solo al tip del viernes y al spotlight del sábado)
- `CIERRE` — frase de cierre en negrita, qué hacer (máx ~90 chars), ej: "Revisá que la liquidación de septiembre tome los valores nuevos."

La **fuente** ya no va en la placa (el kit no tiene slot para eso): va en el texto del posteo (campo `text` de Metricool), ej: "Fuente: Errepar · Resolución CNEPSMVM".

### 2b. Elegir la plantilla de la noticia

**`po-13d` es la ancla.** Es la plantilla que hace que el feed sea reconocible: el seguidor ve la placa en la grilla y sabe de una que es una novedad normativa del estudio. Por eso **no rota como los otros slots** y no se bloquea nunca por historial.

**Sin alternancia de color desde el 09/12/2026.** La regla vieja alternaba `po-13d` con `po-13e` cada dos noticias, pero en el kit 4.4 `po-13e` era una copia idéntica de `po-13d` (las dos navy) y salió del design system con las otras 11 copias (decisión de Juan). En el historial, un `po-13e` cuenta como `po-13d`. Para cortar el azul de la grilla están `nv-15` (noticia en papel, los mismos slots que `po-13d`) y el resto del pool del miércoles. Si hace falta una versión papel de la ancla, se pide **en el design system**, no en el repo.

**Cuándo salirse de la ancla** (opcional, solo si el contenido lo pide con claridad): si la noticia de la semana encaja mucho mejor en otra forma, usar una de éstas en lugar de `po-13d`. Ojo: son la excepción, no la norma — como máximo **una vez cada 4 semanas**.

| Si la noticia… | Conviene | Slots |
|---|---|---|
| Corrige una creencia equivocada muy difundida | `po-34` mito vs. realidad | COPETE, TITULO, MITO, REALIDAD, CTA, HANDLE |
| Compara dos regímenes o dos caminos | `po-32` comparativa A/B | COPETE, TITULO, A_*, B_*, VEREDICTO, HANDLE |
| Trae pasos concretos a seguir | `po-31` explicador 3 pasos | COPETE, TITULO, PASO_N_TIT, PASO_N_TXT, CTA, HANDLE |
| Advierte sobre errores que se van a cometer | `po-35` errores + corrección | COPETE, TITULO, ERROR_N, FIX_N, CTA, HANDLE |

⚠️ En estos 4 casos **se pierden los slots `FUENTE` y `FECHA`**, así que la fuente tiene que ir en el texto del posteo (campo `text` de Metricool). Para noticias normativas duras, preferir siempre la ancla `po-13d`, que muestra la fuente en la placa.

### 3. Generar el post de Gestión PyME (viernes)

> Internamente lo llamamos "el tip", pero ⚠️ **la palabra "Tip" NUNCA aparece en la placa ni en el texto publicado** (ver regla del `COPETE` más abajo).

**3.1 — Elegir el tema (desde el 28/12/2026)**:

1. Juntar 3 a 5 candidatos de las consultas que llegan, las preguntas de la web y el banco, y pasarlos por el **filtro de propósito** (regla dura de arriba).
2. De los que pasan, sacar lo publicado en los últimos 3 meses.
3. Entre los que quedan, elegir el que más se parece a una consulta que llegó. **La rotación de abajo sólo desempata**: hasta el 28/12/2026 fijaba el eje, y así salió «Plata entre empresas del mismo dueño».

**Rotación (desempate).** El eje sale de la semana ISO. La rotación sigue los **ejes de la estrategia de contenido** (`CONTEXTO-PUBLICIDAD.md`). **Desde el 24/11/2026 el eje laboral no está en la rotación** (Juan: «disminuí las publicaciones sobre cosas vinculadas a sueldos… enfocate en los otros servicios»): quedan cinco ejes. El corrimiento `+ 4` deja la semana 48 en Societario y la 49 en IVA/MiPyME, como estaban.

```bash
SERVICIO_IDX=$(( ($(date +%V) + 4) % 5 ))
# 0 = Impuestos · Ingresos Brutos
# 1 = Contabilidad y back office
# 2 = Societario
# 3 = Impuestos · IVA, MiPyME y planificación
# 4 = Auditoría de estados contables
```

El banco de temas está en la sección 6 de `CONTEXTO-PUBLICIDAD.md`. Estar en el banco no alcanza: también pasa el filtro.

El post y el CTA giran en torno al servicio del tema elegido. El **ángulo y la redacción son libres** (ver la regla de creatividad), y el tema tiene que ser un servicio real de la web (tabla de la sección 5 de `CONTEXTO-PUBLICIDAD.md`).

| IDX | Eje | Ángulos que funcionan | CTA (cierre) y página |
|---|---|---|---|
| 0 | Ingresos Brutos | Retenciones y percepciones que superan el impuesto, saldo a favor que inmoviliza capital, jurisdicciones de más, Convenio Multilateral | "Revisamos cómo liquida Ingresos Brutos tu empresa. Escribinos." → `/servicios/analisis-ingresos-brutos` |
| 1 | Contabilidad y back office | Balance para decidir (no sólo para cumplir), back office tercerizado, conciliaciones, reporting | "Llevamos la contabilidad y el back office de tu empresa. Escribinos." → `/servicios/contabilidad-pymes` o `/servicios/outsourcing-administrativo` |
| 2 | Societario | Sociedad al día ante IGJ (actas, autoridades, balances), elegir SA/SRL/SAS, socios que entran o salen | "Ponemos al día tu sociedad. Escribinos." → `/servicios/societario-igj` |
| 3 | IVA, MiPyME y planificación | Diferir el IVA con el Certificado MiPyME, cheque a cuenta de Ganancias, anticipos sobre un año que ya no existe, decidir con el impacto fiscal a la vista | "Revisamos si tu empresa aprovecha los beneficios que le corresponden. Escribinos." → `/servicios/certificado-mipyme` o `/servicios/impuestos-nacionales` |
| 4 | Auditoría de estados contables | Desde lo que le abre o le cuida plata a la empresa, nunca desde el trabajo del auditor: la plata que se pierde sin control (pagos duplicados, descuentos sin autorizar, stock que no cierra), el crédito que espera al balance auditado. ❌ Ni compra-venta de empresas ni due diligence («no está en el core»), ni licitaciones o altas de proveedor («nunca tuve una consulta de ese tipo»), ni procedimientos del auditor como el recuento o la salvedad (Juan, 02/11/2026) | "Auditamos los estados contables de tu empresa. Escribinos." → `/servicios/auditoria-de-empresas` |

> Hasta el 25/09/2026 la rotación era `% 5` sobre Contabilidad, Tributario, Laboral, Societario y Auditoría. Del 25/09 al 24/11/2026 fue `(semana + 2) % 6`, con Laboral (empleadores) en el 4: «Liquidamos los sueldos de tu empresa. Escribinos.» → `/servicios/liquidacion-de-sueldos`.

**REGLAS DURAS — no negociables**:

1. ❌ **NO** mencionar números específicos: montos de monotributo, alícuotas, topes de facturación, importes mínimos no imponibles, etc. (cambian con la normativa)
2. ❌ **NO** mencionar fechas de vencimiento ni plazos específicos
3. ❌ **NO** dar consejos legales o de derecho tributario específicos
4. ✅ **SÍ**: tips genéricos atemporales sobre gestión PyME, hábitos contables, organización financiera

**REGLA DE CREATIVIDAD — obligatoria**:

Cada semana el post debe ser **distinto en ángulo y estructura**. Los viernes son el post de mayor potencial de guardados y comentarios, y lo que los genera es que el lector **aprenda algo que no sabía de su propia empresa**, no un gancho ingenioso. Ángulos que funcionan:

- ⚠️ Desde el 28/12/2026, sea cual sea el ángulo, la placa contesta las tres preguntas del filtro de propósito.
- **Situación concreta**: algo que le pasa a la empresa. Ej.: "Las retenciones de Ingresos Brutos pueden superar al impuesto del mes."
- **Decisión con su consecuencia**: qué se decide, qué arrastra. Ej.: "Elegiste cómo tributar cuando tu empresa era otra."
- **Lo que revisa el estudio**: el control que hace un contador cuando mira los números, contado como tal. Ej.: "Al cerrar el mes, conciliamos banco contra libros partida por partida."
- **Antes y después de un cambio**: una tarea que pasa de un lado a otro. Ej.: "Facturas que llegan al mail y se cargan a fin de mes: el IVA se computa tarde."
- **Comparación de dos caminos**, con el criterio para elegir. Ej.: "Sociedad anónima o SRL: lo que cambia es cómo entran y salen los socios."
- **Mito y realidad**, sólo si el mito está de verdad difundido.
- **Pasos concretos** antes de una decisión (contratar, abrir una sucursal, sumar un socio).

Rotar entre estos ángulos y **nunca repetir la misma estructura dos semanas seguidas**. Los ejemplos son de tono, NO para copiar.

❌ Ya no se usan (06/10/2026, Juan coincidió en que hacían sonar el contenido a IA): las preguntas al lector («¿Por qué el mes en que más vendiste…?»), los porcentajes sin fuente («el 80% de las PyMEs»), las promesas tipo «lo que tu contador ve en 5 minutos» y las frases de cuadrito («Tu contador no es un mal necesario, es un asesor»). Los vicios están en la tabla de abajo.

Si el tip generado contiene cualquier número específico o referencia normativa con fecha, **descartarlo y generar otro**.

**⚠️ REGLA DURA — nada de frases hechas de LinkedIn** (pedido explícito de Juan, 01/09/2026):

El viernes es el post que más se nota cuando suena a manual de autoayuda para emprendedores. Antes de dar por bueno un titular, pasarlo por este filtro. Si cae en cualquiera de estos vicios, **descartarlo y escribir otro**:

| Vicio | Cómo suena | Por qué está mal |
|---|---|---|
| **Aforismo de dos tiempos** | "X no es A. Es B." · "No se trata de A, sino de B." | Es la estructura más gastada de LinkedIn. Suena a frase de cuadrito, no a estudio contable. |
| **Consejo que nadie discute** | "Ordená tus números" · "Planificá con tiempo" · "Llevá la contabilidad al día" | Nadie va a decir que no. Si el lector no puede estar en desacuerdo, no dijiste nada. |
| **Verdad genérica de coach** | "El orden es rentabilidad" · "La información es poder" | Sirve para cualquier rubro. Si funcionaría igual para una panadería o una agencia de viajes, no es nuestro. |
| **Estadística inventada** | "El 80% de las PyMEs..." | No la podemos sostener. Además viola la regla de números. |
| **Miedo vago** | "No esperes a que sea tarde" · "Que no te agarre desprevenido" | Amenaza sin contenido. |

**Qué sí funciona** — que el titular describa una **situación concreta y reconocible**, no una moraleja. El lector tiene que pensar "esto me pasa a mí", no "qué linda frase".

- ✅ "Elegiste cómo tributar cuando tu empresa era otra." → describe una situación real y puntual
- ❌ "Planificar impuestos no es pagar menos. Es saber cuánto vas a pagar." → aforismo de dos tiempos, descartado el 01/09/2026 por este motivo

**Test rápido antes de renderizar**: leé el titular en voz alta e imaginá que lo dice un coach de negocios en un video motivacional. Si le queda cómodo, no sirve. Si en cambio suena a algo que un contador le diría a un cliente mirándolo a los ojos, va.

#### Cómo escribir (todos los días, placas, copys y videos — con la guía de voz desde el 08/10/2026)

La voz del estudio está en la **guía de voz** que aprobó Juan el 08/10/2026: **`.claude/brand-voice-guidelines.md`**, copia de `project/GUIA-DE-VOZ.md` del design system (la trae el paso 0b). **Leerla entera antes de escribir el primer texto de la semana.** Sigue el método del plugin brand-voice de Anthropic: la voz no cambia, el tono se ajusta según la pieza. Antes había llegado Juan al mismo diagnóstico (06/10/2026): lo que sonaba a inteligencia artificial era el texto, no el diseño.

Para cada texto (placa, copy, textos del video), antes de cargarlo en el panel:

1. **Tono**: ubicar la pieza en «Tono según el contexto» (miércoles noticia, jueves historia, viernes gestión, sábado servicio) y escribirla con esa formalidad, energía y profundidad técnica. La estructura, la de «Cómo se escribe cada pieza».
2. **Somos / No somos**: releer el texto contra la tabla. Si cruza un «No somos», reescribir ese pasaje; si le falta lo concreto (la norma, el formulario, qué revisaríamos), agregarlo.
3. **Terminología**: lo de «Se usa siempre» va; lo de «Se evita» se reemplaza; lo de «No se usa nunca», jamás.
4. **Lenguaje a evitar**: ninguno de los siete vicios. Para calibrar, «Lenguaje que funciona» y los «Ejemplos» aprobados y rechazados.
5. **Control automático**: `revisar-textos.js` (abajo).

Lo esencial, por si la guía no se pudiera leer: afirmar, no preguntar (una pregunta sólo si es un dilema real que la pieza responde, como «¿Certificado o auditado?»; nunca encuestas ni «¿Sabías que…?»); mostrar lo que sabe el estudio (la norma, el formulario, el impuesto o el área de la empresa, qué se revisaría y por qué); cerrar con lo que haría el estudio, en condicional («Lo que revisaríamos: …»), o con el CTA del servicio («… Escribinos.»), nunca invitar a llamar; «pyme» en minúscula (los hashtags quedan como están); nada de signos de exclamación, eslóganes, frases motivacionales, estadísticas sin fuente, cierres de manual («Elegí tu opción», «Dirigir no es hacer todo») ni aforismos de dos tiempos (salvo que la segunda parte nombre la plata concreta, una vez por pieza y nunca como cierre).

Antes de renderizar, pasar los textos por el control automático:

```bash
node scripts/revisar-textos.js --slots '<JSON de slots>' --texto '<copy del posteo>'
node scripts/revisar-textos.js --spec posts/YYYY-MM-DD-N-video.json
node scripts/revisar-textos.js --semana posts/aprobacion-semana-NN.json   # todo junto, antes del paso 7b
```

Un **ERROR** (AFIP, «& Asociados», «llamanos», «Tip», la web sin guion, «más de 30 años») frena: corregir. Un **AVISO** (pregunta, «X no es A, es B», porcentaje, signo de exclamación, frase de manual o de coach, «PyME» en mayúscula, términos de «Se evita» como emprendedor, monotributo, gratis, fácil o «tu negocio», «Consultanos», tercera persona corporativa) obliga a releer y justificar o reescribir.

⚠️ Ojo con el ángulo, no solo con las palabras: **"planificación tributaria / que no te agarren de sorpresa" ya salió el 26/06 y el 31/07/2026**. Reformularlo con otras palabras sigue siendo repetirlo.

Mapear al contenido de la placa elegida (los nombres técnicos, con `--list-slots`; casi todas las del viernes usan éstos):
- `VOLANTA` — la etiqueta chica de arriba. ❌ **NUNCA decir "Tip" / "Tip semanal".** Usar el nombre del servicio de la semana o "Gestión pyme", ej: "Liquidación de sueldos", "Contabilidad", "Asesoramiento impositivo"
- `TITULAR_1` + `TITULAR_2` — el gancho, partido en dos: la primera parte en negrita, la segunda en normal. Juntas máx ~50 chars
- `BAJADA` (si la placa la tiene) — explicación breve (máx 150 chars)
- `ITEM_1`..`ITEM_n` (si la placa los tiene) — **siempre todos los que lista `--list-slots`**. Cada ítem de 1 línea (máx ~45 chars)
- `CIERRE` — frase de cierre que referencia un servicio real de MDO (tabla del 3.1). Ej: "Llevamos la contabilidad y el back office de tu empresa. Escribinos." — ❌ NO inventar servicios que MDO no presta

Ya no existen `COPETE`, `TITULO`, `BULLET_n`, `CTA` ni `HANDLE`: si los pasás, `render.js` frena.

#### Catálogo de templates del viernes (referencia — se pueden variar)

> **Desde el 18/10/2026 el pool del viernes son todas las placas del viernes en el mapa del kit** (regla «Variedad visual»): `po-24`, `po-22`, `po-34`, `po-32`, `po-35`, `po-23`, `po-25`, `po-04`, `sq-03` y `nv-10` (cantidades atemporales) y `po-21` (sólo un dilema real). Entre las que encajan con el ángulo, la menos usada (`node scripts/grupos-kit.js --usos`). Las tablas de abajo son del catálogo viejo: sirven como guía de ángulos.

El viernes NO está atado a `po-04`. Los 18 ids de abajo son del catálogo viejo, todos verticales 4:5 (1080×1350). **Son referencias y puntos de partida**: el pool vigente es el del mapa del kit (nota de arriba).

**Cómo se decide el template del viernes (NO es rotación ciega):**
- El **servicio** es el del tema que pasó el filtro de propósito (paso 3.1).
- **Descartar primero las plantillas bloqueadas por el historial** (paso 0): todo lo usado en slot `gestion` en las últimas 4 semanas queda fuera. Esto es obligatorio, no una sugerencia.
- Del pool que queda, el **template y el ángulo los elige la IA según el contenido de esa semana**: qué querés decir y cómo se comunica mejor. Elegir el template cuya estructura potencie el mensaje (ver guía abajo).
- Si el pool quedó vacío (las 18 usadas en 4 semanas — improbable), elegir la **menos reciente** del historial.
- Si ningún template existente encaja bien con el ángulo, **crear uno nuevo** usando estos como referencia de estilo (mismo sistema de marca).

⚠️ **Ojo: en el kit 4.4 estos 16 ids son sólo 11 placas distintas.** `po-24` = `po-26` = `po-28` = `po-31` = `po-33` y `po-30` = `po-35` (`po-27` y `po-29` eran copias idénticas de `po-21` y salieron del design system el 09/12/2026). Las descripciones y slots de las tablas de abajo son del catálogo viejo: sirven como idea de qué ángulo encaja, pero cómo se ve cada id hoy y qué slots tiene sale de `--list-slots` y de renderizarlo. Para bloquear, `node scripts/grupos-kit.js --bloqueadas` (paso 0).

⚠️ **Los templates del viernes son un pool real, no una lista decorativa.** Con 16 opciones y bloqueo de 4 semanas, cada viernes hay como mínimo 12 plantillas disponibles: no hay excusa para repetir. Si te encontrás eligiendo `po-04` por default, revisá el historial de nuevo.

**Texto-driven:**
| ID | Estilo | Slots |
|---|---|---|
| `po-04` | Guía/tip: título + 4 bullets (1 línea c/u) + CTA | COPETE, TITULO, BULLET_1..4, CTA, HANDLE |
| `po-21` | Pregunta hero (navy): gancho en pregunta serif | COPETE, PREGUNTA, RESPUESTA, CTA, HANDLE |
| `po-22` | Antes/Después (split papel→navy) | COPETE, SIN_LABEL, SIN_TEXTO, CON_LABEL, CON_TEXTO, CTA, HANDLE |
| `po-23` | Declaración/manifiesto (papel) + firma | COPETE, DECLARACION, APOYO, HANDLE |
| `po-24` | Checklist (blanco): 3 ítems tildados | COPETE, TITULO, ITEM_1..3, CTA, HANDLE |
| `po-25` | Foco/una idea (navy) minimal | COPETE, IDEA, DETALLE, CTA, HANDLE |

**Icon-forward (menos texto, más íconos SVG):**
| ID | Estilo | Slots |
|---|---|---|
| `po-26` | 3 íconos en fila (papel) | COPETE, TITULO, LABEL_1..3, CTA, HANDLE |
| `po-28` | Proceso en 3 pasos con íconos (papel) | COPETE, TITULO, PASO_1..3, CTA, HANDLE |
| `po-30` | Grid 2×2 de servicios (blanco), casi sin texto | COPETE, TITULO, LABEL_1..4, HANDLE |

**Contenido y engagement (paquete jul 2026):**
| ID | Estilo | Slots |
|---|---|---|
| `po-31` | Explicador en 3 pasos, cada uno con título **y** cuerpo (po-28 sólo tiene una línea por paso) | COPETE, TITULO, PASO_1_TIT, PASO_1_TXT, PASO_2_TIT, PASO_2_TXT, PASO_3_TIT, PASO_3_TXT, CTA, HANDLE |
| `po-32` | Comparativa A vs. B en dos columnas + veredicto | COPETE, TITULO, A_LABEL, A_TITULO, A_1..3, B_LABEL, B_TITULO, B_1..3, VEREDICTO, HANDLE |
| `po-33` | Elegí tu caso: pregunta + 3 opciones + CTA a comentar | COPETE, PREGUNTA, OPCION_1..3, CTA, HANDLE |
| `po-34` | Mito vs. realidad (el mito va tachado) | COPETE, TITULO, MITO, REALIDAD, CTA, HANDLE |
| `po-35` | 3 errores frecuentes con su corrección | COPETE, TITULO, ERROR_1, FIX_1, ERROR_2, FIX_2, ERROR_3, FIX_3, CTA, HANDLE |
| `po-36` | Testimonio de cliente (sin nombre propio: sector + tamaño) | COPETE, TESTIMONIO, CLIENTE_TIPO, CLIENTE_DETALLE, SERVICIO, HANDLE |

**Guía ángulo → template (orientativa, no obligatoria):**
| Si el mensaje es… | Conviene |
|---|---|
| Un gancho/pregunta que abre curiosidad | `po-21` |
| Mostrar el contraste problema vs. solución | `po-22` |
| Una postura o frase con autoridad | `po-23`, `po-25` |
| Un autodiagnóstico ("¿tenés esto resuelto?") | `po-24` |
| Enumerar beneficios concretos | `po-04`, `po-26` |
| Explicar cómo trabajamos / un proceso | `po-28` (una línea por paso) o `po-31` (título + cuerpo por paso) |
| Una sola idea fuerte y limpia | `po-25` |
| Mostrar la amplitud de servicios | `po-30` |
| Tip con varios puntos prácticos | `po-04` |
| Corregir una creencia equivocada del cliente | `po-34` |
| Advertir sobre errores que se cometen seguido | `po-35` |
| Comparar dos caminos (certificar vs. auditar, SRL vs. SAS, hacerlo en la empresa vs. tercerizar) | `po-32` |
| Buscar comentarios / conversación | `po-33` |
| Prueba social sin exponer al cliente | `po-36` |
| Los vencimientos del mes, para que los guarden | el carrusel de calendario: `ca-cover` + `ca-q1` + `ca-q2` |
| Un vencimiento puntual, con la fecha grande | `sq-01` |

→ Si nada encaja, **diseñar un template nuevo** inspirado en estos y registrarlo (ver "Dónde vive el código").

**Reglas que aplican a TODOS los templates del viernes:**
- `COPETE` NUNCA dice "Tip". Usar "Gestión PyME" o el nombre del servicio de la semana.
- **ARCA, nunca AFIP.**
- Anclar al servicio del tema elegido (paso 3.1).
- **Verificar siempre la imagen renderizada**: pie/footer visible, nada cortado, márgenes ok.

**Dónde vive el diseño (por si hay que crear una placa nueva o variar una):**
- **En el design system «MDO - Diseño»** (https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b), plantilla **4.4 · Kit de redes** (`project/templates/kit-redes-manual/KitRedesManual.dc.html`). Todas las placas que usa la rutina salen de ahí y llegan al repo por `scripts/sincronizar-diseno.js` como `mdo-templates/templates-kit-manual.jsx`.
- Los archivos viejos del repo (`templates-portrait.jsx`, `templates-friday.jsx`, `templates-friday-b.jsx`, …) quedaron **pisados** por el kit para todos los ids que la rutina usa: no se editan.
- Para una placa nueva o un cambio de diseño: **se hace en el design system** (misma gramática del kit: `mdo-brand.css`, Open Sans en todo, Chivo sólo acento, margen 130 px, sin lockup arriba ni pie con @handle) y después se sincroniza. Si la placa nueva lleva slots, agregarla a `mdo-templates/kit-slots.json` (texto de ejemplo → nombre del slot) para que el extractor la marque. ❌ No escribir placas a mano en el repo.

### 3b. Generar contenido del jueves

> ⚠️ **Desde el 08/12/2026 el jueves es siempre el video de la semana**, con tres alternativas de texto que elige Juan (sección «El video del jueves: tres textos para elegir», arriba). El ciclo de 4 de abajo, la segunda noticia, el carrusel `cb-*` y la historia quedan como referencia: cualquiera puede volver como alternativa del video.

**Ciclo de 4 semanas** (antes era un simple par/impar que dejaba el jueves siempre igual):

```bash
JUEVES_TIPO=$(( $(date +%V) % 4 ))
# 0 → Carrusel cb-*         (noticia profunda)    → opción B
# 1 → Historia en video     (video de Motion)    → opción C   ← semana impar: es el video de la semana
# 2 → Segunda noticia       (en el feed)          → opción A   ← desde el 24/11/2026; antes, placa institucional
# 3 → Historia en video     (video de Motion)    → opción C   ← semana impar: es el video de la semana
```

Hasta el 06/10/2026 el ciclo 1 era una encuesta (`st-10`) y el 3 una cita (`st-08*`). Ver la opción C. Hasta el 18/10/2026 el ciclo 2 era siempre la historia `st-09`; del 18/10 al 24/11/2026, una placa institucional. Desde el 24/11/2026 **el jueves es siempre noticia** (Juan: «quiero que te enfoques más en noticias»).

Las historias `st-09` y `st-08` ya no tienen variantes de color: `st-09b`, `st-08b` y `st-08c` eran copias idénticas y salieron del design system el 09/12/2026.

> Las historias de Instagram duran 24 h. Si en alguna semana querés que el contenido del jueves quede en el feed, la alternativa vertical es el carrusel de calendario (`ca-cover` + `ca-q1` + `ca-q2`), que se guarda y se comparte. Para un vencimiento puntual va `sq-01`, con la fecha grande.
>
> Antes acá iba `po-37` (vencimientos de la semana en el feed). El kit de redes del Manual de Marca 2026 no lleva vencimientos de la semana, así que esa plantilla se retiró junto con `st-07` y `st-07b`. Ver `mdo-templates/LEEME-kit-manual.md`.

**Opción A — Segunda noticia (ciclo = 2, desde el 24/11/2026)**

Juan, 24/11/2026: «quiero que te enfoques más en noticias». El jueves del ciclo 2 ya no lleva la placa institucional: va con **la segunda noticia de la semana** (paso 2), en el feed, a Instagram y, con la cuadrada, a LinkedIn (como el miércoles).

- **Placa**: del pool del miércoles en el mapa del kit (`po-13d` y sus iguales, las de número grande si la noticia trae una fecha o una cifra de la fuente, `sq-12b`, `nv-07`, `po-34`, `po-32`, `po-24`, `po-35`), **distinta de la del miércoles de esa semana**, sin las bloqueadas y respetando la grilla: si el miércoles es texto sobre navy, el jueves va con número grande, y al revés.
- **Texto**: con la estructura de la noticia (paso 7): la primera oración es el titular, qué cambió, qué implica en la práctica y el servicio. La regla «Menos sueldos» del paso 2 vale también acá.
- **Si no hay una segunda noticia que valga**: una actualización de una noticia anterior (qué cambió desde entonces) o un ángulo nuevo de la del miércoles. Recién si tampoco hay eso, la placa institucional de antes (abajo), y se avisa en el reporte.

**Último recurso, la placa institucional** (lo que era el ciclo 2 del 18/10 al 24/11/2026). Desde el 18/10/2026 (Juan: «empezame a usar todas»), el ciclo 2 iba con **una placa de marca del pool institucional del mapa del kit**: en el feed `mn-01`, `mn-08`, `mn-03`, `mn-07`, `in-02`, `sq-03` (con un dato aprobado del estudio) o `sv-07`; o como historia `st-09` o `st-08`. La que no esté bloqueada y, entre las que encajan con el mensaje, la menos usada (`node scripts/grupos-kit.js --usos`). En el feed va a Instagram y, con la cuadrada, a LinkedIn (paso 6); como historia, LinkedIn recibe una horizontal (paso 4b). El mensaje es del estudio (cómo trabaja, qué resuelve, sus datos aprobados), nunca una noticia, y el copy cierra con la página de la web que corresponda. `mn-01` y `mn-08` no llevan texto en la placa: el mensaje va entero en el copy. Las demás placas institucionales tienen sus slots en `--list-slots`; abajo, los de la historia `st-09`.

Slots en el kit 4.4 (confirmar con `--list-slots`):
- `VOLANTA` — frase de contexto, ej: "Estás pensando en armar tu empresa"
- `TITULAR_1` — beneficio clave, **máx 10 chars** (1 palabra o 2 muy cortas), ej: "Ordená", "Crecé", "Hablemos"
- `TITULAR_2` — segundo punto, **máx 10 chars**, ej: "tu PyME", "con MDO", "antes"
- `TITULAR_3` — remate, **máx 12 chars** con punto, ej: "con MDO.", "hoy mismo.", "de firmar."
- `BAJADA` — cierre breve, ej: "Contabilidad, impuestos y nómina. Un solo equipo."

Ya no hay slots de canales ni handle: el kit no los lleva.

⚠️ **CONSTRAINT CRÍTICO st-09**: El template usa 72px (TITULAR_1/3) y 92px (TITULAR_2) sobre un artboard de 480px (→ 400px útiles con padding). Frases largas DESBORDAN el borde derecho y se cortan. Usar SIEMPRE palabras sueltas o frases de máximo 2-3 palabras muy cortas. Verificar mentalmente: ~40px por carácter bold a 72px.

Contenido de la placa institucional (sólo como último recurso): institucional, NO atado a ninguna noticia puntual.

**Opción C — Historia en video (ciclos 1 y 3: las semanas impares)**

Desde el 07/10/2026 el jueves de semana impar es **el video de la semana**: un video de Motion (regla del video y paso 4c) que desarrolla **la segunda noticia de la semana** (la que no salió el miércoles, ver paso 2), o un ángulo nuevo de la del miércoles si el newsletter no trajo otra que valga. Es lo que salió el 08/10/2026 (Fondo de Asistencia Laboral, RG 5907) y Juan aprobó: su receta está en `mdo-templates/videos-ejemplo/fal-historia.json` y sirve de guion (desde el 02/11/2026 el video se hace en Motion).

- Como es una noticia, **sí** puede llevar el dato real (la resolución, el formulario, el plazo, la cifra), siempre de la fuente.
- **Placa de respaldo**: `st-08`, con el titular del video partido en `TITULAR_1`, `TITULAR_2` y `TITULAR_3` (máx ~110 caracteres en total). Es el PNG del post: el panel la muestra y la regenera (el video se rehace después, en la pasada de reposición). No se publica en lugar del video: el post en video sale con video o no sale (Juan, 02/11/2026).
- LinkedIn del jueves: una horizontal con la misma noticia (paso 4b): `li-01` con la fecha, `li-03` con el número, o `li-02` (una frase) si no hay fecha ni número; entre las que encajan, la menos usada.
- El tema tiene que ser algo que le toca a una empresa y que el estudio resuelve (servicios de la sección 5 de `CONTEXTO-PUBLICIDAD.md`). Esta regla vale para todos los días: el ángulo es libre, el tema no.
- ❌ **Ya no hay encuesta (`st-10`) ni cita como historia del jueves.** La encuesta la rechazó Juan el 06/10/2026 («muy básico, muy inteligencia artificial, poco profesional») y la cita en tres renglones empuja a las frases de cuadrito que la regla de voz prohíbe. `st-10` queda en el kit sin usar: no proponerla.
- Si la primera semana del mes cae en semana impar, el jueves va con el carrusel de calendario (regla «Variedad visual») y el video pasa al viernes.

**Opción B — Carrusel `cb-*` (ciclo = 0)**

Usar siempre `cb-cover` como tapa + tantos slides de contenido como necesite la noticia (mínimo 2, máximo 3: `cb-tip1`, `cb-tip2`, `cb-tip3`).

El contenido debe profundizar en la **segunda noticia de la semana** (la que no salió el miércoles — ver paso 2). Si el newsletter no trajo una segunda noticia que valga, profundizar la del miércoles desde otro ángulo, sin repetir el mismo titular.

Slots de `cb-cover`:
- `COPETE` — ej: "Impuestos · ARCA"
- `TITULO_SANS` — primera línea del título (sin serif)
- `TITULO_SERIF` — segunda línea en serif italic
- `BAJADA` — subtítulo breve
- `SWIPE_CTA` — ej: "Deslizá para entender el cambio"
- `CHROME_LABEL` — ej: "MDO Consultores"

Slots de cada slide de contenido (`cb-tip1`, `cb-tip2`, `cb-tip3`):
- `TITULAR` — punto o pregunta clave del slide
- `CUERPO` — explicación (2-3 líneas)
- `TAKEAWAY` — frase de cierre del slide, la idea que se lleva el lector
- `CHROME_LABEL` — ej: "MDO Consultores"

Renderizar cada slide por separado con su template ID correspondiente. Los archivos del carrusel llevan sufijo `-a`, `-b`, `-c`:
- `posts/YYYY-MM-DD-3-cover.png` → `cb-cover`
- `posts/YYYY-MM-DD-3-s1.png` → `cb-tip1`
- `posts/YYYY-MM-DD-3-s2.png` → `cb-tip2`
- (si hay 3er slide) `posts/YYYY-MM-DD-3-s3.png` → `cb-tip3`

En Metricool, el carrusel se crea como un único post con todas las imágenes en el array `media` en orden.

### 3c. Generar spotlight de servicio del sábado (SOLO semanas pares)

Este post es **quincenal**: solo se genera cuando la semana ISO es par (`$(( $(date +%V) % 2 )) == 0`). En semanas impares, **omitir este paso** (la rutina genera 3 posts, no 4).

Objetivo: un post de **Servicios** que funcione como un anuncio: **un problema concreto de la empresa + el servicio que lo resuelve**, en una línea. ❌ No describir el servicio con su lista de tareas: los avisos que describen servicios fueron los peores posts de septiembre (alcance 24 a 41, ver `CONTEXTO-PUBLICIDAD.md`). Mientras duren las campañas de Meta (hasta el 24/10/2026), preferir **Análisis integral de Ingresos Brutos** o **Certificado MiPyME** cuando el eje de la semana es de impuestos.

- **Día/hora**: sábado de esa semana, 11hs Argentina (`-03:00`)
- **Red**: **SOLO Instagram** (NO LinkedIn — es un post liviano de marca)
- **Primero, el filtro de propósito** (desde el 28/12/2026): si el servicio que hace más tiempo que no sale no responde una pregunta que nos haría una empresa, pasa el siguiente.
- **Servicio**: desde el 08/12/2026, **cualquiera de todos los servicios de la web** (sección 5 de `CONTEXTO-PUBLICIDAD.md`), con el nombre exacto que tiene en la web: el que hace más tiempo que no sale (campo `servicio` del historial), distinto del eje del viernes y de la alternativa de servicio del jueves de esa semana. Juan, 08/12/2026: «no entiendo por qué no diversificás sobre toda la gama de servicios que tenemos». Hasta esa fecha era uno del mismo eje que el viernes.

**Placa — todas las de servicios del mapa del kit (regla «Variedad visual»), descartando las bloqueadas** (slot `spotlight`): `sv-01` (= `po-16` = `mn-04` = `sv-04`), `sv-02`, `sv-05` (= `po-04`), `sv-06`, `sv-07`, `sv-08`, `po-04b`, `po-23` y `po-25`. Entre las que encajan con el servicio y el problema, la menos usada (`node scripts/grupos-kit.js --usos`). Hasta el 18/10/2026 el pool era de 6 placas del catálogo viejo.

Notas del pool:
- En las placas de lista (`sv-05`, `sv-06`, `sv-07`, `po-04b`), **cada ítem es algo que el estudio resuelve y la empresa se lleva** (desde el 28/12/2026; antes, un problema por ítem, y no se entendía la solución).
- `sv-07` (todo lo que hacemos) no se ancla a un solo servicio: muestra la amplitud del estudio. Como máximo **1 vez cada 2 meses**.
- `po-36` (testimonio) y `po-05` (novedad del estudio) sólo con contenido real que haya pasado Juan. ❌ Nunca inventar una cita atribuida a un cliente; el cliente se describe por sector y tamaño ("PyME textil, 12 empleados"), nunca por nombre.

Slots de `po-16` en el kit 4.4 (confirmar con `--list-slots`):
- `VOLANTA` — siempre "Servicios"
- `TITULAR_1` — nombre del servicio como figura en la web (máx ~24 chars). Ej: "Análisis de Ingresos Brutos", "Certificado MiPyME", "Liquidación de sueldos"
- `BAJADA` — **UNA** línea con el problema que resuelve para la empresa (máx ~110 chars). NO listar tareas ni repetir el título.

Para el sábado también sirven las placas de Servicios del kit, `sv-01`…`sv-08` (degradé claro con el isotipo gigante, que es exactamente la familia "Servicios" del manual). `sv-05` es Laboral, `sv-06` Impositivo, `sv-01` Societario, `sv-02` Contabilidad.

Líneas de referencia (escribir una nueva en ese estilo, NO copiar literal):
- **Ingresos Brutos**: "Si las retenciones superan el impuesto, tu empresa está financiando al fisco."
- **IVA / MiPyME**: "Si tu empresa califica, puede diferir el pago del IVA sin costo."
- **Societario**: "Actas, autoridades y balances en regla antes de que un banco o la IGJ te los pidan."
- **Auditoría**: "Números auditados para cuando el banco, un socio o un comprador los piden."
- **Laboral**: "El costo real de cada empleado, liquidado bien desde el primer recibo."
- **Contabilidad**: "Un balance que te sirve para decidir, no sólo para presentar."

Nombre del archivo: `posts/YYYY-MM-DD-5.png` (fecha = sábado de publicación).

⚠️ Aplican las mismas reglas duras que el tip del viernes: NO números específicos, NO fechas/plazos, NO consejo legal puntual.

### 4. Renderizar las imágenes de Instagram

⚠️ **Siempre de cero, en esta corrida, con `render.js`.** Nunca reutilizar un PNG existente (ver la regla dura del kit al principio). Si el archivo ya existe, `render.js` lo pisa y lo avisa.

Para cada post, **primero** los slots de la placa, **después** el render:

```bash
node scripts/render.js --template po-13d --list-slots
# → FECHA, TITULAR_1, TITULAR_2, BAJADA, CIERRE

node scripts/render.js \
  --template po-13d \
  --out posts/YYYY-MM-DD-N.png \
  --cuadrada \
  --slots '{"FECHA":"09.09.2026","TITULAR_1":"...","TITULAR_2":"...","BAJADA":"...","CIERRE":"..."}'
# → posts/YYYY-MM-DD-N.png (Instagram) y posts/YYYY-MM-DD-N-cuadrada.png (LinkedIn)
```

**`--cuadrada` va en toda placa que sale también en LinkedIn**: la del miércoles, la del viernes, cada slide del carrusel y la segunda noticia del jueves si la hubiera. No en el sábado (sólo Instagram), ni en la tapa del video (a LinkedIn va el video en cuadrado, que saca `video-cuadrado.js` en el paso 4c), ni en las historias (`render.js` las rechaza). Sin la cuadrada, `aprobacion-doc.js` (paso 7b) no arma el panel: un post aprobado así saldría cortado en LinkedIn.

Si `render.js` devuelve `ERROR: La plantilla "..." no tiene los slots ...` o `Faltan slots ...`, corregir el JSON con los nombres que imprime y reintentar. **No hay PNG hasta que pase.**

**Verificación obligatoria después de cada render:** abrir el PNG (herramienta Read), y también la cuadrada, y mirar que (a) no quede ningún `[NOMBRE]` impreso, (b) el texto no se salga de la placa, y (c) el diseño sea el del kit: fondo navy con degradé y fecha en itálica para noticias, degradé claro con isotipo gigante para servicios; **sin** lockup arriba ni `@mdoconsultores` al pie. Si aparece un lockup arriba a la izquierda con un chip a la derecha, es la plantilla vieja: algo está mal en el repo, frenar y reportarlo.

Templates por día (todos verticales — ver "Formatos correctos de imagen"):

| Día | Template | Tamaño |
|---|---|---|
| ~~Lunes~~ | **no se publica** | — |
| Miércoles | `po-13d` (o excepción de 2b) | 1080×1350 |
| Jueves, ciclo 0 | `cb-cover` + `cb-tip1..3` (un render por slide) | 1080×1350 |
| Jueves, ciclos 1 y 3 (historia en video) | `st-08` (placa de respaldo) + el video del paso 4c | 1080×1920 |
| Jueves, ciclo 2 | la segunda noticia: una placa del pool del miércoles, distinta de la de ese día (la institucional `st-09`, 1080×1920, sólo como último recurso) | 1080×1350 |
| Viernes | la elegida del mapa del kit | 1080×1350 |
| Sábado (semanas pares) | la elegida del mapa del kit | 1080×1350 |

Nombrado: `posts/YYYY-MM-DD-N.png` donde:
- `YYYY-MM-DD` = fecha de publicación
- `N` = **2** (miércoles), **3** (jueves), **4** (viernes), **5** (sábado). El `1` queda libre: era el lunes, que ya no se publica. No renumerar — mantener el `N` atado al día evita confundir posts viejos con nuevos.
- Carrusel del jueves: `posts/YYYY-MM-DD-3-cover.png`, `posts/YYYY-MM-DD-3-s1.png`, etc.
- La cuadrada de LinkedIn: el mismo nombre con `-cuadrada` (`posts/YYYY-MM-DD-N-cuadrada.png`, `posts/YYYY-MM-DD-4-cover-cuadrada.png`). La pone `render.js --cuadrada`; no renombrarla: el panel la encuentra por ese nombre.

### 4b. Las imágenes de LinkedIn

**Desde el 10/12/2026 LinkedIn recibe la cuadrada de cada placa**, que sale en el paso 4 con `--cuadrada` (ver «Formatos correctos de imagen»). No hay que renderizar nada más:

| Post | LinkedIn |
|---|---|
| Miércoles (noticia) | `posts/YYYY-MM-DD-2-cuadrada.png` |
| Jueves (video) | El mismo video en cuadrado, con su tapa cuadrada (`video-cuadrado.js`, desde el 16/12/2026: el vertical también salía recortado) |
| Viernes (gestión) | `posts/YYYY-MM-DD-4-cuadrada.png`; el carrusel de calendario, la cuadrada de cada slide, como documento |
| Sábado (spotlight) | No va a LinkedIn |

Las horizontales `li-*` quedan para el caso de que el jueves vuelva a ser una historia de Instagram (hasta el 08/12/2026), que LinkedIn no tiene: ahí LinkedIn recibe una horizontal con el mismo mensaje, en otro post del panel.

Si el jueves es historia, desde el 18/10/2026 rotan las tres (mapa del kit): `li-01` (noticia, con la fecha), `li-03` (un número de la fuente o un dato aprobado del estudio) y `li-02` (una frase). Se elige la que encaje con lo que dice la historia y, entre las que encajan, la menos usada (`node scripts/grupos-kit.js --usos`). Hasta esa fecha la rutina usaba sólo `li-02`.

```bash
node scripts/render.js --template li-02 --list-slots
# → TITULAR_1, TITULAR_2

node scripts/render.js \
  --template li-02 \
  --out posts/YYYY-MM-DD-3-li.png \
  --slots '{"TITULAR_1":"Los sueldos de tu equipo,","TITULAR_2":"al día y sin sobresaltos."}'
```

Nombrado: **mismo nombre que la vertical + sufijo `-li`** → `posts/YYYY-MM-DD-3-li.png` (el `3` es el jueves, el único día que la usaría).

Slots de las horizontales en el kit 4.4 (confirmar con `--list-slots`):
- `li-01` (noticia): `FECHA`, `TITULAR_1`, `TITULAR_2`, `CIERRE`
- `li-02` (claim institucional): `TITULAR_1`, `TITULAR_2` — **solo dos**: es una frase en dos renglones, la primera en negrita. Máx ~30 chars cada uno
- `li-03` (dato clave): `NUMERO`, `BAJADA`, `TITULAR_1`, `TITULAR_2`, `CIERRE`

⚠️ `li-03` lleva un **número**. Si el post es el de gestión PyME del viernes, aplica la regla dura: el número **no puede** ser un monto, alícuota o tope normativo. Solo sirve para cantidades atemporales (ej: "3 hábitos", "12 meses"). Si no hay un número legítimo, usar `li-02`.

⚠️ Los `li-*` son **horizontales y más chicos**: el titular entra en menos líneas que en la vertical. Si `TITULAR` es largo, acortarlo para LinkedIn — no hace falta que sea idéntico al de Instagram.

⚠️ **VERIFICACIÓN VISUAL OBLIGATORIA — antes de crear cualquier draft**:

Después de renderizar, **abrir cada PNG y mirarlo** (tool Read sobre el archivo). NO crear el draft en Metricool sin haber visto la imagen. Chequear:
- El texto NO se sale ni se corta en ningún borde.
- El titular entra completo (en `st-09` los titulares son cortísimos, ver constraint).
- Hay margen de seguridad amplio en los 4 bordes → **Instagram recorta los bordes en la grilla del feed**, así que el contenido pegado al margen se ve cortado en el perfil aunque el PNG esté bien. Los templates ya usan padding generoso (`sq-12`=72, `po-04`=68, `po-16`=64 sobre base 540); si se toca un template, mantener ese margen o más.

Si una imagen tiene texto cortado o pegado al borde, **NO crear el draft**: acortar el texto o ajustar el template y volver a renderizar. Un post mal renderizado que ya se publicó NO se puede corregir.

### 4c. Hacer el video de la semana en Motion (OBLIGATORIO, ver la regla del video)

Es la pieza que más se mira de la semana: **hacerla con esfuerzo de dirección de arte**. Nada de grabar y subir sin mirar. Desde el 08/12/2026 es siempre el video del jueves, con las cuatro frases que eligió Juan (ver «El video del jueves»): no lo arma el lunes, lo arma la pasada siguiente a la elección (paso 7c). Después de grabar, **siempre la revisión final del paso 4d**.

**1. Leer `motion/LEEME.md` entero** (el kit, las reglas, el menú de recursos y cómo se graba) y el ejemplo `motion/ejemplos/reel-laboral/`.

**2. Elegir los recursos y pensar el film.**

- Mirar el campo `video` de las últimas 4 semanas en el historial y elegir 2 o 3 recursos del menú que no estén ahí.
- Elegir también el fondo (navy o claro) y cómo se pasa de una escena a otra.
- Antes del código, pensar el film:
  - qué objeto o sujeto cuenta el tema;
  - qué le pasa;
  - cómo se ve el riesgo o el dato;
  - qué haría el estudio.
- Largo: de 12 a 15 s (desde el 08/12/2026; antes, de 20 a 30), una escena por frase más la firma.

**3. Escribir el film** en `posts/YYYY-MM-DD-N-motion/` (mismo `N` que el post): `scenes.json` y una `scene-<id>.js` por escena, más `shared.js`, `film.css` o `assets/` si hacen falta. Pasar los textos por `node scripts/revisar-textos.js --texto "…"`.

**4. El reproductor**: si no está `out/motion-player/`, bajarlo e instalarlo (`motion/LEEME.md`, «Grabar y revisar»).

**5. Validar y mirar** (tarda segundos):

```bash
node scripts/motion-video.js --film posts/YYYY-MM-DD-N-motion --validar
node scripts/motion-video.js --film posts/YYYY-MM-DD-N-motion --hoja out/motion-hoja.png
node scripts/motion-video.js --film posts/YYYY-MM-DD-N-motion --cuadros 2.5,9.8
```

- `--validar` carga el film, pasa por cada escena y lista los errores. Un ERROR frena: hay que corregir la escena.
- `--hoja` deja un cuadro por segundo; con `--cada 0.5`, dos.
- `--cuadros` deja cuadros sueltos a tamaño real en `out/`.

**Mirar todo con Read** y chequear:

| | Qué tiene que pasar | Si no |
|---|---|---|
| a | **Gancho**: la primera frase (el problema o la cifra) empieza a verse antes del medio segundo, con movimiento, y se lee entera antes del segundo y medio | que la frase entre desde un t negativo |
| b | **Lectura en el celular**: en la hoja, a 270 px de ancho, los textos se leen; ninguno queda por debajo de 40 px en pantalla | agrandar el texto o acercar la cámara |
| c | **Zona segura**: nada que leer arriba de y = 250, abajo de y = 1500 ni a la derecha de x = 960 | mover o achicar el encuadre |
| d | **Nada montado ni cortado**: los textos no se pisan con objetos, las palabras están enteras y cada `.words` tiene `width` | corregir posiciones |
| e | **Marca**: sólo navy, papel y grises, letras de la marca, íconos del set, esquinas rectas, sin emojis | sacar lo que no es del manual |
| f | **Ritmo**: de 12 a 15 s; cada frase a la vista el tiempo de leerla (5 palabras por segundo); algo nuevo cada 2 a 4 s; después de un movimiento grande, de 0,6 a 1 s para ubicarse; nada quieto más de ~4 s; ningún flash | re-tiempar las escenas |
| g | **Exactitud**: lo mismo que la placa y el copy; ARCA, nunca AFIP; ningún dato inventado; el viernes, sin números | corregir el texto |
| h | **Firma**: el logo principal y una línea, a la vista 2,5 s o más y quieto al final (1,5 s o más) | — |

**Puntaje (con la hoja).** Mirar como un director de arte exigente, no como el autor. De 1 a 10 en:

- gancho;
- lectura en el celular;
- movimiento (nada lineal, nada a los saltos);
- ritmo;
- composición;
- variedad (contra los videos de las últimas semanas);
- exactitud.

Anotar los **3 peores problemas con su segundo** (ej. «9,4 s: la ficha tapa el rótulo»), corregirlos y volver a mirar. **Se sigue hasta que todo tenga 8 o más.**

**6. Grabar** (tarda de 3 a 5 minutos):

```bash
node scripts/motion-video.js --film posts/YYYY-MM-DD-N-motion --out posts/YYYY-MM-DD-N.mp4 --portada <segundo>
```

Deja `posts/YYYY-MM-DD-N.mp4` (1080×1920, 30 fps, H.264 en BT.709, con pista muda) y **`posts/YYYY-MM-DD-N-portada.png`**. La portada es el cuadro del segundo que se pasa en `--portada` (elegir uno con la frase entera y quieta: ni a medio entrar ni a medio irse; el paso 4d lo controla) y va de tapa del Reel. Si el script avisa `AVISO: salto a los N s`, mirarlo con `--cuadros` y corregirlo antes de subir. En medio de un movimiento grande puede ser el movimiento mismo: ver «Grabar y revisar» en `motion/LEEME.md`.

- El MP4 lleva el mismo nombre que el PNG del post, con `.mp4`.
- La carpeta del film se commitea junto: con ella, la pasada de reposición lo rehace si Juan lo regenera (paso 7c).
- **El cuadrado de LinkedIn** (desde el 16/12/2026), después de la revisión final del paso 4d: `node scripts/video-cuadrado.js posts/YYYY-MM-DD-N.mp4 --hoja out/hoja-cuadrada.jpg`. Deja `posts/YYYY-MM-DD-N-cuadrada.mp4` y `posts/YYYY-MM-DD-N-cuadrada-portada.png`; mirar la hoja (ver «Formatos correctos de imagen») y commitearlos junto con el Reel. Va siempre, sin preguntarle a Juan.
- ❌ Las horizontales `li-*` no van en video: el LinkedIn del jueves lleva el video en cuadrado.
- **Sin sonido**: va la pista muda (Juan, 28/09/2026). No agregar música aunque Motion la ofrezca.

**Plan B.** Si Motion falla (no se puede bajar el reproductor, o el film no queda bien después de corregirlo), hacer el video con la receta, como hasta el 30/10/2026:

1. Escribir la receta en `posts/YYYY-MM-DD-N-video.json`. La guía de bloques la imprime `node -e 'const m=require("./mdo-templates/video-animado.js");console.log(m.guiaReceta(Object.keys(require("./mdo-templates/iconos-mdo.json").iconos)))'`, y hay ejemplos en `mdo-templates/videos-ejemplo/`.
2. Probarla con `node scripts/video-animado.js --spec <receta> --tira out/video-tira.png --solo-tira`.
3. Grabarla con `node scripts/video-animado.js --spec <receta> --out posts/YYYY-MM-DD-N.mp4`.
4. Avisarlo en el reporte.

Si tampoco sale, **no frenar la rutina con los demás posts**, pero ese post **no se carga con el PNG**: es video o nada (Juan, 02/11/2026). Se avisa en el reporte y se rehace el video en la pasada siguiente.

### 4d. Revisión final del video (OBLIGATORIA, desde el 09/12/2026)

Juan, 09/12/2026, al aprobar el Reel del 11/12: «agregale un paso a la generación de video de revisión de animaciones, que sean más prolijas, revisión de errores». Va **después de grabar y antes de subir el video al panel**, cada vez que se graba uno: el del jueves con el texto que eligió Juan y el que se rehace porque Juan lo regeneró (los dos, en el paso 7c). El texto ya lo eligió Juan: la revisión no lo cambia, controla que salga tal cual y prolijo.

**1. El control automático** (1 a 2 minutos):

```bash
node scripts/revisar-video.js --film posts/YYYY-MM-DD-N-motion --mp4 posts/YYYY-MM-DD-N.mp4 \
  --guion '["frase 1", "frase 2", "frase 3", "frase 4"]' --dir out/revision
```

`--guion` son las cuatro frases de la alternativa elegida, tal cual. Mira el film cuadro por cuadro (30 por segundo), con el mismo reproductor que lo grabó, y el MP4. Separa **ERROR** (hay que corregir) de **AVISO** (hay que mirar y decidir):

- **Animación**: lo que aparece, desaparece o salta de golpe; lo que parpadea, tiembla, se traba un cuadro o frena en seco; textos que se pisan o se cruzan al cambiar de frase; textos que se dejan de ver un momento; costuras y cortes secos entre escenas; cuadros repetidos en el MP4; el final quieto con el logo.
- **Orden**: textos cortados, fuera de la zona segura, fuera de su caja o con letra de menos de 40 px; letras o colores que no son de la marca; más de tres tamaños de letra; cajas casi alineadas con el margen de los textos.
- **Texto**: las cuatro frases tal cual y en orden; el gancho; el tiempo para leer cada frase; la voz del estudio (`revisar-textos.js`); tildes, números, siglas, ARCA y no AFIP; 60 palabras como mucho.
- **Archivo**: de 12 a 15 s, 1080×1920, 30 cuadros por segundo, H.264, pista muda, y que el MP4 sea la grabación de ese film.
- **Portada**: que agarre una frase entera y quieta. Si no, dice con qué segundo rehacerla.

Deja en `out/revision/` el `informe.json`, los textos en pantalla (`textos.txt`) y tres hojas para mirar: `hoja.png` (un cuadro cada 0,5 s), `transiciones.png` (cada cambio de escena, de a 0,1 s) y `momentos.png` (lo marcado, cuadro por cuadro).

**2. Corregir cada ERROR** en el film, volver a grabar (paso 4c, punto 6) y volver a correr el control, hasta que no quede ninguno. Si falla la portada, regrabar con el `--portada` que sugiere.

**3. Decidir cada AVISO mirando las hojas con Read**: corregirlo, o dejarlo si es a propósito (ej.: una caja que se separa del margen adrede), con una línea de por qué en el archivo del punto 6. Si marca algo que en las hojas no se ve, es un falso aviso: anotarlo en `posts/aprendizaje.json` con el video y el segundo, para ajustar el control.

**4. Leer `textos.txt` entero** contra la alternativa elegida, la placa y el copy: las mismas frases, los mismos números, nada de más.

**5. La segunda mirada**: un revisor que no armó el video. Lanzar un `Agent` (`general-purpose`) con **sólo** las rutas de las tres hojas y de `textos.txt`, las cuatro frases elegidas y este pedido —sin el código ni lo que se pensó al armarlo—:

> Sos director de arte de un estudio contable. Mirá con Read estas hojas de un Reel de 12 a 15 s (cada hoja dice qué segundos muestra) y leé los textos. Puntuá de 1 a 10: gancho (la primera frase se lee en el primer segundo), lectura en el celular, prolijidad de las animaciones (nada de golpe, a los saltos, encimado ni cortado), orden (márgenes, tamaños, alineación), marca (sólo azul noche, papel y grises; Open Sans y Chivo; esquinas rectas; sin emojis), exactitud (las frases son exactamente estas: …; ARCA, nunca AFIP) y ritmo. Devolvé los puntajes y los 3 peores problemas con su segundo. Sé exigente: un 8 es un video que publicarías sin tocar.

Si algún puntaje queda por debajo de 8: corregir, regrabar y repetir desde el punto 1, **hasta 3 vueltas**. Si a la tercera sigue abajo, el video va igual al panel, con una línea en el `nota` del post que diga qué quedó flojo, para que Juan lo vea antes de aprobar.

**6. Guardar la revisión** en `posts/YYYY-MM-DD-N-revision.json` y commitearla con el video: errores y avisos del control, los avisos que quedaron y por qué, los puntajes de la segunda mirada y cuántas vueltas hizo. ⚠️ Nunca dentro de la carpeta del film: el reproductor carga todo `.json` que haya ahí.

**7. Al contarle a Juan**, una línea con el resultado. Ej.: «Revisión: sin errores; segunda mirada 8,5; corregí la portada y un texto que entraba encima de otro».

El control se calibró el 09/12/2026 con los videos del 27/11, del 04/12 y los dos del 11/12, y con errores metidos a propósito en una copia (un salto, algo que aparece de golpe, un cuadro trabado, un cuadro repetido en el MP4 y un corte seco): los encontró todos. En el Reel aprobado del 11/12 marcó la portada (agarra «exporta», «el» e «IVA» a medio aparecer) y dos cajas a 6 y 10 px del margen.

### 5. Commitear y pushear los PNGs a GitHub

Antes de cargar el panel, los PNGs, **el MP4 de la semana y su portada** (`-portada.png`) deben estar en GitHub: cuando Juan aprueba, Metricool los descarga de ahí y los copia a su CDN (`git add posts/` los incluye a todos):

```bash
git add posts/
git commit -m "posts: rutina semanal $(date +%Y-%m-%d)"
git push origin <branch>
```

URL pública de cada imagen:
```
https://raw.githubusercontent.com/jmartinez-sketch/mdo-automatizaciones-redes/main/posts/YYYY-MM-DD-N.png
https://raw.githubusercontent.com/jmartinez-sketch/mdo-automatizaciones-redes/main/posts/YYYY-MM-DD-3-li.png
```

⚠️ Verificar que **cada imagen que se va a referenciar** esté commiteada y responda 200 **antes** de crear los drafts. Normalmente son 3 o 4 verticales más la `-li` del jueves cuando toca story. Si una URL da 404, el draft se crea sin imagen.

> **Cache busting**: si se **actualiza** un PNG ya referenciado en un draft (ej: corregir márgenes), Metricool tiene cacheada la versión vieja en su CDN. Al llamar `updateScheduledPost`, agregar un query param a la URL (`...-N.png?v=2`) para forzar que Metricool re-descargue la imagen nueva. `raw.githubusercontent.com` ignora el query param y sirve el archivo igual.

### 6. Armar los posts para Metricool — SIN mandarlos (4 por semana, 5 si el jueves es story)

⚠️ **REGLA DURA — la rutina NO llama a `createScheduledPost` (desde el 24/09/2026).** Decisión de Juan: *"las publicaciones se aprueban y regeneran en el artifact, y RECIÉN confirmadas en el artifact se mandan a Metricool, no antes"*. La rutina arma el `info` completo de cada post (la estructura de abajo, con la URL pública de la placa o del video) y lo deja en el panel (paso 7b). Cuando Juan toca **Aprobar** en Dirección MDO, la página crea el post en Metricool con su propio conector, ya programado con autopublicación. Lo que no aprueba nunca llega a Metricool.

Motivo: el 24/09/2026 Juan regeneró los dos posts del jueves en el panel, pero como ya estaban en Metricool con la imagen vieja, salieron con la imagen vieja. Si nada está en Metricool antes de aprobar, no hay versión vieja que pueda salir.

Todo lo que sigue sobre cuántos posts por día y cómo se arma el `info` sigue valiendo; donde dice "draft" léase "post del panel".

⚠️ **REGLA DURA — un post del panel por día, con las dos redes. NO duplicar tarjetas.**

**Decisión del usuario (11/08/2026, sigue valiendo para el panel):** Juan revisa **una sola tarjeta por día** con Instagram y LinkedIn juntos. Se probó una semana con drafts separados por red y lo rechazó: le duplicaba las tarjetas a revisar y le parecían posts repetidos.

**Desde el 10/12/2026 (decisión de Juan) LinkedIn recibe la cuadrada** (ver «Formatos correctos de imagen»). Un post de Metricool tiene **un solo array `media` y un solo `text`** para todas sus redes, así que **el panel crea dos posts en Metricool al aprobar**: el de Instagram con la vertical y su gemelo de LinkedIn con la cuadrada, el mismo texto y la misma hora. Todo lo que Juan hace en la tarjeta (aprobar, volver a borrador, regenerar) se le aplica a los dos. La rutina no arma nada distinto: deja el `info` con las dos redes y la vertical, como siempre, y `scripts/aprobacion-doc.js` le agrega al post el campo `linkedin` con la cuadrada (paso 7b). La lógica vive en `scripts/linkedin-cuadrada.js` y en el panel.

**El video del jueves** (desde el 16/12/2026) también va en dos posts: el Reel 9:16 a Instagram y su gemelo de LinkedIn con el video cuadrado y la tapa cuadrada (`linkedin.media` y `linkedin.portada`, que el gemelo manda como `videoThumbnailUrl`). Hasta ese día iba en un solo post con las dos redes, y LinkedIn lo recortaba en cuadrado. Si el jueves volviera a ser una **story** (9:16, sin caption), LinkedIn no tiene stories: iría en otro post del panel con una horizontal `li-*` (paso 4b).

**Cuántos posts por semana:**

| Día | Tarjetas en el panel | Posts en Metricool al aprobar |
|---|---|---|
| Miércoles (noticia) | **1** | 2: Instagram (vertical) + LinkedIn (cuadrada) |
| Jueves (video) | **1** | 2: Instagram (Reel 9:16) + LinkedIn (el video en cuadrado) |
| Viernes (gestión o carrusel de calendario) | **1** | 2: Instagram (vertical) + LinkedIn (cuadrada; el carrusel, como documento) |
| Sábado (semanas pares) | **1** | 1: sólo Instagram |

→ **4 tarjetas por semana** en el panel.

**Hashtags del texto compartido**: como el texto va a las dos redes (el gemelo de LinkedIn lleva el mismo), usar **5 hashtags** — suficiente para Instagram y no spammeado para LinkedIn. (La tabla de diferencias del paso 7 aplica sólo a un post de LinkedIn con texto propio, como el de una historia.)

> **Recordatorio de stories**: en el draft de IG Story, `instagramData.type` va como `STORY` y el campo `text` queda **vacío** (Instagram no admite caption en stories). El texto va solo en el draft de LinkedIn de ese día.

> **🎬 El post que va en video** (ver la regla del video) cambia sólo esto respecto del JSON de abajo:
> - `media`: la URL del **`.mp4`** en lugar del `.png`.
> - Historia (semana impar): `instagramData.type: "STORY"`, igual que siempre. **No** mandar `videoThumbnailUrl`: en historias Metricool rechaza el pedido entero (`VIDEO_THUMBNAIL_NOT_APPLICABLE`).
> - Feed (semana par): `instagramData.type: "REEL"` con `showReelOnFeed: true`, y **`videoThumbnailUrl`** con la URL de la **portada** (`posts/YYYY-MM-DD-N-portada.png`, 9:16), para que la grilla muestre la placa y no un cuadro cualquiera. No usar el PNG 4:5 de tapa: no tiene la proporción del video. LinkedIn va en su gemelo, con el video cuadrado y `videoThumbnailUrl` = la portada cuadrada (lo arma el panel con el campo `linkedin` del post).
> - Si al aprobar Metricool rechaza el video, el panel le muestra a Juan el mensaje exacto. ❌ **No cambiar la `media` al PNG** (Juan, 02/11/2026: «es video o nada»). La próxima pasada lee el mensaje, corrige el MP4 (formato, peso, duración o la URL de la portada), lo vuelve a subir con un nombre nuevo, actualiza la `media` del post con el video nuevo y Juan lo vuelve a aprobar. No reintentar a ciegas el mismo archivo: Metricool avisa que sus errores son definitivos.

> ⚠️ **Metricool no tiene herramienta para borrar posts.** Si una corrida crea un draft de más, NO se puede eliminar desde acá: hay que avisarle al usuario cuál borrar a mano y pasarle el link (`plannerUrl` de la respuesta). Mejor no crearlo.

Para cada post:

```jsonc
{
  "blogId": "6267636",
  "date": "<ISO con offset ART, ej: 2026-05-25T09:00:00-03:00>",
  "info": {
    "text": "<texto plano del posteo, ver sección 7>",
    "draft": true,
    "autoPublish": false,
    "providers": [{"network": "instagram"}, {"network": "linkedin"}],
    "publicationDate": {
      "dateTime": "<YYYY-MM-DDTHH:mm:ss, ej: 2026-05-25T09:00:00>",
      "timezone": "America/Argentina/Buenos_Aires"
    },
    "media": ["https://raw.githubusercontent.com/jmartinez-sketch/mdo-automatizaciones-redes/main/posts/YYYY-MM-DD-N.png"],
    "mediaAltText": [""],
    "shortener": false,
    "smartLinkData": {"ids": []},
    "firstCommentText": "",
    "hasNotReadNotes": false,
    "descendants": [],
    "instagramData": {"type": "POST", "showReelOnFeed": true, "collaborators": []},
    "linkedinData": {"type": "post", "previewIncluded": true}
  }
}
```

Notas:
- ⚠️ **REGLA DURA — `draft: true` y `autoPublish: false` van SIEMPRE, explícitos, en cada draft.** Los defaults de la API de Metricool son **los contrarios** (`draft: false`, `autoPublish: true`): si se omiten, el post queda programado para **publicarse solo, sin aprobación del usuario**. Pasó el 17/08/2026 — la corrida los omitió y los 4 posts de la semana quedaron con publicación automática; hubo que corregirlos a mano. Nunca confiar en los defaults.
- `draft: true` deja el post como borrador → el usuario lo aprueba a mano desde Metricool antes de que salga
- `autoPublish: false` es red de seguridad extra (no publica solo aunque la fecha llegue)
- Metricool descarga la imagen del repo y la copia a su CDN al crear el post, así que aunque el repo se vuelva privado después, la imagen ya queda hospedada por Metricool
- ⚠️ Los `draft`/`autoPublish` del `info` quedan en `true`/`false` como red de seguridad: el panel los pone en `false`/`true` recién al crear el post aprobado.
- No hay `id` ni `uuid` de Metricool: el post todavía no existe allá. El panel los guarda cuando lo crea.
- El `info` lleva la vertical y las dos redes aunque LinkedIn vaya con la cuadrada: **no armar un `info` aparte para LinkedIn**. Al aprobar, el panel saca a LinkedIn de este `info` para el post de Instagram y arma el del gemelo con la cuadrada (`linkedin.media`), con más de una imagen como documento (`linkedinData.publishImagesAsPDF` y `documentTitle`).

### 7. Texto del posteo (campo `text` de Metricool)

Instagram NO soporta HTML — usar texto plano con saltos de línea (`\n` reales en el JSON, o `\n\n` para párrafo).

⚠️ **El texto de la noticia del miércoles se publica solo como nota en la web** (rutina «MDO - Novedades web»): la **primera oración es el título de la nota**, el párrafo siguiente es el resumen y los hashtags son los temas. Por eso la primera línea es un titular claro con el tema (sin emoji, hasta ~90 caracteres), el cuerpo se sostiene solo como nota corta, y el cierre lleva la página del servicio (es la regla de SEO de publicidad: cada novedad enlazada a su servicio).

Las estructuras salen de la guía de voz («Cómo se escribe cada pieza») y de los textos que Juan aprobó en la semana 41.

Estructura para noticias (miércoles 07/10/2026, aprobada):

```
Titular claro con el tema, en una oración (es el título de la nota de la web)

Qué cambió, a quién le toca y desde cuándo, con la norma: «Con la RG 5907, ARCA…» (2-3 líneas).

Qué significa para tu empresa: lo que cambia en la caja, en el riesgo o en lo que hay que presentar.

—

<El servicio en una frase>. Escribinos: mdo-consultores.com.ar/servicios/<la página del tema>

Fuente: <medio> · <norma>

#MDOConsultores #ARCA #<tema> #<servicio>
```

Estructura para el post de gestión del viernes (09/10/2026, aprobada):

```
<Titular: una situación concreta que la empresa reconoce>

<El mecanismo: cuando…, … y qué pasa en la caja o en el riesgo (2-3 líneas)>

Lo que revisaríamos: <dos o tres controles concretos del estudio>.

—

<CTA del eje, tabla del 3.1>: mdo-consultores.com.ar/servicios/<la página del servicio>

#MDOConsultores #GestiónPyME #<servicio>
```

Reglas de texto:

- Largo total: entre 600-1200 caracteres
- La voz, la de la guía (paso 3, «Cómo escribir»): español rioplatense, "vos" no "tú", «pyme» en minúscula
- Sin emojis. ❌ Nunca 📞 ni "llamanos": el contacto es por WhatsApp, correo o la web (decisión de Juan, 25/09/2026)
- El CTA cierra con **la página del servicio** del post (tabla de `CONTEXTO-PUBLICIDAD.md`), no con la home, salvo que el tema no tenga página
- Hashtags al final, máximo 8
- Siempre incluir `#MDOConsultores`
- ❌ **Nunca el hashtag `#AFIP`** — solo `#ARCA` (aplica la regla dura de arriba también a los hashtags)

**Diferencias entre el texto de Instagram y el de LinkedIn** (sólo para un post de LinkedIn con texto propio, como el de una historia; el gemelo de la cuadrada lleva el mismo texto que Instagram):

| | Instagram | LinkedIn |
|---|---|---|
| Hashtags | hasta 8, al final | **máximo 3** — en LinkedIn más de 3 se ve spam |
| Tono | directo, cercano | un punto más formal, sin perder el "vos" |
| Largo | 600-1200 chars | puede ir más largo; LinkedIn premia el desarrollo |
| Emojis | ninguno (❌ 📞) | ninguno |
| Story de IG | `text` **vacío** (Instagram no admite caption en stories) | acá va el texto completo |

### 7b. Cargar los posts en el panel de aprobación (OBLIGATORIO)

El usuario **no entra a Metricool a aprobar**: aprueba desde **Dirección MDO → Marketing → Publicaciones**, un panel con las placas y un botón por post. Al aprobar, el panel **crea** el post en Metricool con su conector (`createScheduledPost`), programado con autopublicación. Lo que no aprueba no llega a Metricool. Ver la regla dura del paso 6.

El panel **no se republica**: lee el documento `paneles/publicaciones` de la base del artifact **Dirección MDO** (`https://claude.ai/code/artifact/5c6970b0-11fd-4148-a1b6-abf5eabf6790`). La rutina escribe ese documento cada semana y listo.

**1. Escribir `posts/aprobacion-semana-NN.json`** con una entrada por post armado en el paso 6 (`NN` = semana ISO). El campo `info` es el objeto que armó el paso 6, tal cual: el generador se queda con lo que Metricool necesita y tira el resto.

```json
{
  "semana": 37,
  "rango": "9 al 13 de septiembre de 2026",
  "blogId": "6267636",
  "posts": [
    {
      "dia": "Miércoles 09/09", "hora": "9:00", "redes": ["Instagram", "LinkedIn"],
      "plantilla": "po-13d", "imagenes": ["posts/2026-09-09-2.png"],
      "slots": [{ "CATEGORIA": "...", "TITULAR": "...", "...": "los slots con los que se renderizó" }],
      "info": { "...": "el info que armó el paso 6, el mismo que antes se mandaba a createScheduledPost" }
    }
  ]
}
```

- `imagenes`: las placas de ese post, en orden (el carrusel lleva las 4; la story del jueves lleva la vertical, y el draft de LinkedIn del jueves es otra entrada con la `-li`).
- `slots` (**obligatorio**): un objeto **por imagen**, en el mismo orden, con los slots exactos que se le pasaron a `scripts/render.js`. Es lo que hace andar el botón **Regenerar** del panel (ver 7c): sin esto, Juan ve la placa pero no puede pedir otra versión.
- `video` (sólo el post que salió en video): `{ "archivo": "posts/YYYY-MM-DD-N.mp4", "asset": "<id>", "motion": { "carpeta": "posts/YYYY-MM-DD-N-motion" } }` para el video de Motion (desde el 02/11/2026), o con `"spec": <la receta, el objeto>` en vez de `motion` si salió con el plan B del paso 4c. Con `motion`, el botón Regenerar del panel rehace la placa y el texto, y el video lo rehace la pasada de reposición (7c); con `spec`, el panel muestra y regenera la receta. El `asset` sale de subir el MP4 al artifact **antes** de generar el documento, con la herramienta `Artifact`: `action: publish` · `url: https://claude.ai/code/artifact/5c6970b0-11fd-4148-a1b6-abf5eabf6790` · `file_path: posts/YYYY-MM-DD-N.mp4` · `asset: true`. La respuesta trae el id (32 caracteres). Con eso el panel muestra el video para aprobar, con el PNG de tapa. Si la subida falla, reintentarla; si no sale, el post queda en el panel con el MP4 en `info.media` (Metricool lo baja de GitHub igual) y se avisa en el reporte. Nunca cambiar la `media` al PNG: es video o nada.
- `plantillas`: sólo para carruseles, la lista de ids en el orden de las imágenes (`["cb-cover","cb-tip1","cb-tip2","cb-tip3"]`). Para un post de una sola placa alcanza con `plantilla`.
- `linkedin` (desde el 10/12/2026): **no hace falta escribirlo**. `aprobacion-doc.js` lo arma solo para cada post que va a Instagram y LinkedIn: toma cada URL de `info.media`, le pone `-cuadrada` (`…/posts/YYYY-MM-DD-N-cuadrada.png`, o `-cuadrada.mp4` con su `-cuadrada-portada.png` si es el video) y controla que el archivo exista y esté en el mismo commit de la URL. Si falta, **frena** y muestra el comando de `render.js --cuadrada` con los slots del post (o el de `video-cuadrado.js`, si es el video): correrlo, commitear y pushear, poner en `info.media` la URL del commit nuevo y volver a correr. Sólo para un carrusel se puede escribir `"linkedin": {"titulo": "..."}`: el título del documento en LinkedIn (si no, la primera línea del texto).
- `proposito` (**obligatorio** desde el 28/12/2026): `{ pregunta, servicio, resultado, fuente }`, las respuestas del filtro de propósito; va uno dentro de cada alternativa. Si falta, `aprobacion-doc.js` frena. `nota` queda sólo para algo más que Juan tenga que saber, en palabras simples.
- `info`: el objeto completo que armó el paso 6 (el que antes se mandaba a `createScheduledPost`), con `publicationDate`, `media` apuntando a la URL pública ya pusheada, `providers` y los `...Data` de cada red.
- **Los posts del lunes** llevan `uuid` (`YYYY-MM-DD-N`), `alternativas` (tres, una con `recomendada`), `eleccion: null`, `imagenes: []`, `slots: []`, `plantilla: ''`, `nota: ''` e `info` con la fecha y la hora del día, `media: []` y `text: ''`. La placa, el texto y la `media` de cada opción van dentro de su `placa` (regla «cada día, tres placas»). `instagramData.type` es `'REEL'` en el jueves (así el panel sabe que es el video, que va sin `placa`) y `'POST'` en los demás. Ejemplo completo: el viernes de `posts/aprobacion-semana-53.json`.
- **Sin** `id`, `uuid` ni `plannerUrl`: el post todavía no está en Metricool. `scripts/aprobacion-doc.js` le pone como clave local el nombre de la placa, y el panel guarda el id y el uuid de Metricool cuando Juan lo aprueba.

**2. Generar el documento del panel** (achica las placas a JPEG chicos y arma el JSON que lee el panel):

```bash
node scripts/aprobacion-doc.js posts/aprobacion-semana-NN.json out/paneles-publicaciones.json --miniaturas out/mini
```

Con tres placas por día las miniaturas no entran en el documento (el límite es de 256 KB), así que van como assets: el comando las deja en `out/mini` y dice cuáles faltan subir. Subirlas con `upload_asset` a Dirección MDO (`shared_live: "users"`), escribir `out/assets.json` con `{ "<archivo>.jpg": "/_blob/<id>" }` y volver a correrlo agregando `--assets out/assets.json`. No tiene que quedar ningún `pendiente:` en el documento.

**3. Guardarlo en la base de Dirección MDO con la herramienta `Artifact`, en dos llamadas:**

⚠️ El documento ya existe (lo escribió la semana anterior), y la base **rechaza un `set` que no traiga la versión actual** (`version_mismatch`, no escribe nada). Pasó el 14/09/2026. Por eso primero se lee, después se escribe:

1. Leer la versión actual — `action`: `read_db` · `db_op`: `get` · `collection`: `paneles` · `doc_id`: `publicaciones` · `url`: `https://claude.ai/code/artifact/5c6970b0-11fd-4148-a1b6-abf5eabf6790` · `out_dir`: una carpeta del scratchpad (el documento pesa ~150 KB; con `out_dir` se guarda en un archivo en vez de volcarse en el chat). El resultado dice `version N`.
2. Escribir — `action`: `write_db` · `db_op`: `set` · misma `url`, `collection` y `doc_id` · `file_path`: `out/paneles-publicaciones.json` · **`if_version`: N** (el número que devolvió la lectura).

⚠️ **Límite de tamaño**: la base rechaza documentos de más de ~256 KB con un `invalid-argument` que no dice por qué (pasó el 28/09/2026 con el carrusel de 4 placas). `aprobacion-doc.js` avisa si pasa de 240 KB: en ese caso, bajar la calidad de los JPEG antes de escribir.

Si el `set` vuelve a fallar por versión, es que alguien tocó el panel entre las dos llamadas (por ejemplo, el usuario aprobó un post): repetir la lectura y el `set` con la versión nueva. Si el documento no existe (primera vez), el `set` va sin `if_version`.

`set` **reemplaza** el documento: la semana nueva pisa a la anterior, que es lo que se quiere (el panel muestra siempre la semana en curso). No hace falta publicar nada ni tocar el HTML del artifact.

**4. Commitear el JSON** de `posts/aprobacion-semana-NN.json` junto con el historial en el paso 8.

⚠️ Si la herramienta `Artifact` no está disponible o `write_db` falla, **no frenar la rutina**: los drafts ya existen. Reportar el problema y decirle al usuario que esa semana aprueba directo en Metricool (`https://app.metricool.com/planner`).

> `scripts/pagina-aprobacion.js` genera la misma vista como página suelta. Ya no es el camino normal; sirve para una muestra o si el panel de Dirección MDO no está disponible.

### 7c. Reponer las placas que Juan regeneró desde el panel

Esto lo hace la rutina **«MDO - Automatizaciones Redes»** en cada pasada (de lunes a viernes a las 7:50, 13:50 y 19:50; en la primera del lunes, antes de armar la semana nueva). Desde el 21/10/2026 pasa tres veces por día de lunes a viernes, para que lo que Juan regenere cualquier día llegue solo a Metricool (del 14/10 al 21/10 pasaba sólo los lunes, y el post del viernes 23/10, regenerado un miércoles, no se subió hasta que se repuso a mano; del 05/10 al 13/10 pasaba cada hora de lunes a sábado). Lo que regenere después de la última pasada del viernes se repone cuando lo pida en la sesión. Es el único puente entre lo que Juan regenera en el panel y Metricool. Hasta el 25/09/2026 lo hacía una rutina aparte («MDO - Reponer placas regeneradas»); Juan pidió que todo quede en una sola.

Cuando Juan acepta una versión regenerada, el panel deja en el post el campo **`pendienteImagen`** (`{cuando, pedido, plantillas, slots}`, y en un post con video de receta también `video`, la receta nueva, que ya pasó a `video.spec`) y, si Juan lo aprueba, **`aprobado: true`**. En un post con video de Motion (`video.motion`, desde el 02/11/2026) el panel regenera la placa y el texto, y el video lo rehace esta pasada (punto 3). La placa nueva no puede viajar sola: Metricool sólo acepta URLs públicas y una página publicada no puede publicar una. Si el post ya estaba en Metricool (posts de antes del 24/09/2026, o uno que Juan aprobó y después regeneró), el panel le cambia el texto allá y lo deja **en pausa** (borrador) hasta que llegue la placa.

**Antes que nada, el video elegido** (desde el 08/12/2026): si un post trae `eleccion` y no tiene `video.asset`, armar el video con esa alternativa (o escribir tres nuevas si `indice` es -1), como dice el punto 3 de «El video del jueves», con la revisión final del paso 4d antes de subirlo. Si no hay ni eso, ni nada de «La placa elegida», ni `pendienteImagen`, terminar en una línea.

**La placa elegida** (desde el 28/12/2026): los posts con `alternativas` que no son el del jueves llegan con las tres placas hechas, y es el panel el que manda la que Juan aprueba. A esta pasada le queda:

- **Trae `id` y `eleccion.indice` 0, 1 o 2, y no está en el historial**: anotar historial, `temas_previos` y aprendizaje (regla «cada día, tres placas», punto 5). No hay que renderizar ni tocar Metricool.
- **Trae `id` y `linkedin.media`, pero no `linkedin.id`**: mirar en Metricool (`getScheduledPosts`) si el gemelo de LinkedIn ya existe, con la misma fecha y el mismo texto. Si existe, anotar en el documento `linkedin.id`, `linkedin.mcUuid` y `linkedin.plannerUrl`, sin crear nada: si no, la tarjeta sigue ofreciendo «Mandar el de LinkedIn» y saldría dos veces (pasó con el viernes 01/01/2027: el post se creó y el panel no llegó a guardarlo). Si no existe, avisarle a Juan que toque ese botón.
- **`eleccion.indice: -1`**: armar otras tres (ninguna de las anteriores) con el `pedido`, con sus placas, cuadradas y textos como el lunes; pasar **sólo ese post** al documento vivo, con `eleccion: null`, y avisarle en una línea con las tres placas adjuntas.
- **`pendienteImagen`** (le cambió algo): el procedimiento de abajo, como cualquier placa regenerada.
- **Sin elegir**: nada, salvo el recordatorio de las 13:44 del día anterior (punto 4).

Procedimiento:

1. Leer el documento: `ArtifactData` · `get` · `collection: paneles` · `doc_id: publicaciones` · `url: https://claude.ai/code/artifact/5c6970b0-11fd-4148-a1b6-abf5eabf6790` · `out_dir` en el scratchpad. Anotar la `version`.
2. Si ningún post trae `pendienteImagen`: **terminar ahí, en una línea**. Es lo normal.
3. `node scripts/reponer-placas.js <el json bajado> out/plan-reponer.json` — renderiza el PNG nuevo (y el MP4 si era el video de la semana y es de receta: con `video-animado.js` y la receta nueva; con `video.js` si es uno viejo) con un nombre nuevo, y arma las miniaturas. Si el post lleva la cuadrada de LinkedIn (`linkedin`, desde el 10/12/2026), saca también la cuadrada de cada placa nueva (en el plan, `linkedin.archivos`); mirala como la vertical. Si el post es el video, `linkedin.archivos` es el video cuadrado y `linkedin.portada` su tapa: el de receta los saca el script; el de Motion, la rutina, con `node scripts/video-cuadrado.js <video.archivo> --hoja out/hoja-cuadrada.jpg` después de grabar el film y de la revisión del paso 4d (mirar la hoja). Los posts que ya salieron quedan en `saltados`: no se tocan. Si avisa que el panel no mandó receta nueva, mirar que el video siga diciendo lo mismo que la placa; si no, escribir la receta nueva a mano (plan B del paso 4c), grabarla y usar esa.
   - **Video de Motion** (aviso `MOTION:` en la salida; en el plan, `video.motion: true` con la `carpeta` del film y el `pedido` de Juan): el script no lo graba. Rehacer el film en esa carpeta para que cuente lo que dice la placa nueva y lo que pidió Juan: los textos siempre; las escenas, si el pedido lo pide o si el texto nuevo ya no entra. Revisarlo con `--validar` y `--hoja` como en el paso 4c, grabarlo con `node scripts/motion-video.js --film <carpeta> --out <video.archivo del plan> --portada <segundo>` (deja también `video.portada`), pasarlo por la revisión final del paso 4d, sacar el cuadrado de LinkedIn si el plan trae `linkedin` (`node scripts/video-cuadrado.js <video.archivo> --hoja out/hoja-cuadrada.jpg`: deja `linkedin.archivos` y `linkedin.portada`; mirar la hoja) y seguir con el punto 4 como con cualquier video.
4. Commitear y pushear los archivos nuevos (`git add posts/ && git commit && git push`). URL pública: `https://raw.githubusercontent.com/jmartinez-sketch/mdo-automatizaciones-redes/<sha del commit>/<archivo>` (con el sha, no con el nombre de la rama: así no hay caché vieja). Verificar que responda 200.
5. Para cada post del plan, en el documento: `info.media` = la URL nueva (para video: el MP4, y si es Reel `instagramData.videoThumbnailUrl` = la URL de `video.portada` del plan), `imagenes` = las `miniaturas`, borrar `pendienteImagen`. Si el plan trae `linkedin`, `linkedin.media` = las URLs de `linkedin.archivos` (mismo commit) y, si trae `linkedin.portada`, `linkedin.portada` = su URL (mismo commit). Si había video, subir el MP4 nuevo como asset (`Artifact` · `publish` · `asset: true`), poner el id en `video.asset` y borrar el asset viejo.
6. Metricool, según el plan:
   - `enMetricool: false` y `aprobado: true` → `createScheduledPost` con `date` = `info.publicationDate.dateTime` + `-03:00` e `info` con `draft: false`, `autoPublish: true` (y `instagramData.autoPublish: true`). Guardar en el post `id`, `mcUuid` (el uuid que devuelve) y `plannerUrl`.
   - `enMetricool: false` y `aprobado: false` → nada: queda listo en el panel para que Juan lo apruebe cuando quiera.
   - `enMetricool: true` → `updateScheduledPost` con `id`, `uuid` = `mcUuid`, y el `info` con la media nueva; `draft: false` / `autoPublish: true` si `aprobado`, si no `draft: true` / `autoPublish: false`. Guardar el `id` nuevo que devuelve.
   - **Post con la cuadrada de LinkedIn** (trae `linkedin`): son dos posts de Metricool, el de Instagram y su gemelo. No armar los `info` a mano: con el documento ya actualizado (paso 5) en un archivo, `node scripts/linkedin-cuadrada.js <documento> <uuid del post>` imprime las dos llamadas (`instagram` y `linkedin`, cada una con `herramienta` y `args`, o `null` si no hay nada que hacer), con las reglas de arriba. Hacer las dos, pasando `info` como JSON. Guardar del de Instagram lo de siempre; del gemelo, `linkedin.id` (el nuevo, si fue un update) y, si se creó, también `linkedin.mcUuid` y `linkedin.plannerUrl`. Si falla sólo el gemelo, seguir y avisarlo en el reporte: en la tarjeta aparece el botón «Mandar el de LinkedIn».
   - Si la hora de publicación ya pasó o falta menos de 15 minutos, no mandarlo: dejarlo en el panel y avisar.
7. Escribir el documento con `ArtifactData` · `set` · `if_version` de la lectura. Si choca la versión, re-leer y rehacer sólo el paso 5 sobre el documento nuevo.
8. Reportar en una o dos líneas qué se repuso y qué se mandó a Metricool.

⚠️ El botón Regenerar sólo aparece si el post trae `placas` y `slots` en el documento. `scripts/aprobacion-doc.js` arma `placas` solo (vuelca el HTML de cada plantilla con `render.js --dump-html`); los `slots` los tiene que anotar la rutina en el paso 1 de 7b.

### 8. Escribir el historial de plantillas (OBLIGATORIO)

Una vez creados todos los drafts, **agregar una entrada al array `historial` de `posts/historial-plantillas.json` por cada post** (no por cada draft: el post del miércoles es una sola entrada aunque haya generado 2 drafts).

```jsonc
{
  "fecha": "2026-08-05",        // fecha de publicación
  "semana_iso": 32,             // date +%V de la corrida
  "slot": "noticia",            // noticia | jueves | gestion | spotlight
  "template": "po-13d",         // plantilla de Instagram
  "linkedin": "li-01",          // horizontal de LinkedIn (li-*), o null: la cuadrada es la misma placa, va null
  "formato": "imagen",          // imagen | video | carrusel
  "video": null,                // sólo el post en video: "motion · " y sus recursos, ej. "motion · camara+trazos+casilleros"
  "servicio": null,             // desde el 08/12/2026: la página del servicio que trata (ej. "comercio-exterior"), para rotar por todos
  "nota": "Percepción IVA · régimen unificado"
}
```

El campo `video` es lo que permite no repetir recursos de una semana a otra (paso 4c). Desde el 02/11/2026 lleva `motion · ` y los recursos del film, con los nombres del menú de `motion/LEEME.md` (ej. `motion · camara+trazos+casilleros`). Las entradas anteriores tienen el estilo y los bloques de la receta (`cortina · flujo+texto+linea+cierre`; antes del 13/10/2026, todas `armado`), y un video del plan B se anota igual que antes.

Después commitear el archivo junto con los PNGs en la rama de trabajo:

```bash
git add posts/
git commit -m "posts: rutina semanal $(date +%Y-%m-%d)"
git push -u origin <branch>
```

#### ⚠️ Y ADEMÁS: llevar el historial a `main`

**Esto es obligatorio y es distinto de lo anterior.** La rama de trabajo semanal nunca se mergea, así que un historial que quede solo ahí **se pierde**: la corrida siguiente arranca de `main`, encuentra el archivo viejo y la rotación de plantillas deja de funcionar — sin dar ningún error.

Los PNGs pueden quedarse en la rama efímera (a Metricool le alcanza con que la URL responda al momento de crear el post, porque copia la imagen a su propio CDN). **El historial, no**: es el único archivo que tiene que sobrevivir a la corrida.

```bash
# commit de un solo archivo, directo sobre main
git fetch origin main -q
git checkout -B hist-sync origin/main
cp posts/historial-plantillas.json /tmp/hist-nuevo.json   # el recién escrito
git checkout origin/main -- . 2>/dev/null || true
cp /tmp/hist-nuevo.json posts/historial-plantillas.json
git add posts/historial-plantillas.json
git commit -m "historial: plantillas usadas semana $(date +%V)"
git push origin HEAD:main
```

Es un archivo con un solo escritor (esta rutina), así que no hay riesgo de conflicto.

**Si el push a `main` falla** (permisos, protección de rama): **NO seguir como si nada.** Dejar el historial commiteado en la rama de trabajo y **avisarlo explícitamente en el reporte final**, con esta frase: *"No pude guardar el historial en main — la rotación de plantillas de la semana que viene puede repetir. Hay que mergear la rama a mano."* El paso 0 tiene un plan B que busca el historial en las ramas recientes, pero es más frágil que tenerlo en `main`.

⚠️ **Si este paso se saltea, la rutina de la semana que viene arranca sin memoria y vuelve a elegir las mismas plantillas.** Es el paso que sostiene toda la variedad: no omitirlo aunque los drafts ya estén creados.

Para que el archivo no crezca sin control, si `historial` pasa de **80 entradas**, borrar las más viejas hasta dejar 80 — pero **nunca borrar entradas de menos de 14 semanas**, porque la regla de contenido necesita 13 semanas de memoria. Lo mismo para `temas_previos`: se pueden podar las entradas de más de 14 semanas (el historial nuevo ya las cubre con sus notas).

## Servicios de MDO Consultores

La lista de servicios, con la página de la web de cada uno, está en la **sección 5 de `CONTEXTO-PUBLICIDAD.md`** (fuente: `src/data/services.ts` de `mdo-web`). ❌ No nombrar servicios fuera de esa lista, ni servicios para personas físicas (monotributo, Bienes Personales personal, jubilaciones). Los CTAs por eje están en la tabla del paso 3.1: siempre "Escribinos" y la página del servicio, nunca "llamanos".

### 9. Verificación final (OBLIGATORIA)

1. **El panel tiene todos los posts de la semana**: releer `paneles/publicaciones` y contar contra la tabla del paso 6. El lunes, cada uno con sus tres alternativas y una recomendada (las de placa, con la imagen de cada una a la vista); toda `info.media`, también la de cada alternativa, apuntando a una URL que responde 200, `placas` y `slots`.
2. **Nada nuevo en Metricool**: `getScheduledPosts` de miércoles a sábado no tiene que traer posts de esta semana creados por la rutina. Si aparece alguno, es un error (la rutina no crea posts desde el 24/09/2026): avisarle a Juan cuál borrar, con su `plannerUrl`, porque no hay herramienta para borrar.
3. **Ningún post con fecha de lunes.**

## Tareas de cierre

Cuando todos los drafts estén creados y el historial escrito:

1. Reportar al usuario en chat (si la sesión es interactiva) o por log:
   - **Aclarar primero que el lunes no se publica nada** — solo corrió la rutina.
   - Los tres temas de cada día, **uno por renglón y en palabras simples**, con el recomendado marcado, las placas adjuntas y hasta cuándo puede elegir (el miércoles, hasta el martes a la noche). Sin códigos de plantilla.
   - **Nada está en Metricool todavía**: se manda recién cuando Juan aprueba en el panel.
   - **El video de la semana**: qué post fue y si quedó listo como video. Si algo falló, qué y cómo se corrige: el post en video no sale con el PNG (Juan, 02/11/2026: «es video o nada»). Si fue una historia, recordarle que **si la quiere en Destacadas la agrega a mano desde la app** después de que se publique.
   - **Dónde aprobar**: "Los posts están en Dirección MDO → Marketing → Publicaciones (https://claude.ai/code/artifact/5c6970b0-11fd-4148-a1b6-abf5eabf6790#publicaciones). Tocá Aprobar en los que quieras que salgan: recién ahí se mandan a Metricool, programados. Lo que no apruebes no se publica."
   - Si el documento no se pudo escribir: decirlo, y que esa semana apruebe en https://app.metricool.com/planner.
2. Si algo falló (Gmail vacío, render falló, Metricool rechazó), reportar específicamente qué y NO crear drafts a medias.

### Chequeo final de variedad

Antes de cerrar, comparar las plantillas de esta corrida contra las 4 semanas anteriores del historial:

- ¿Alguna plantilla se repite respecto de las últimas 4 semanas (fuera de la ancla `po-13d`)? → **es un error**: volver a elegir y re-renderizar. Se compara por placa, no por id: si `node scripts/grupos-kit.js --grupo <id>` muestra que la elegida es equivalente a una bloqueada, también es repetición.
- ¿Los posts de la semana se ven distintos entre sí en la grilla (modo de color, composición)? Si los 3-4 quedaron todos en navy o todos en papel, cambiar uno.
- ¿Cada día eligió mirando **todas** sus placas del mapa del kit, y entre las que encajaban la menos usada (`node scripts/grupos-kit.js --usos`)? Si se eligió una muy usada habiendo otra que servía igual, cambiarla.

## Notas técnicas

- **Setup**: si la sesión es fresca, correr primero `bash scripts/setup.sh` para instalar Node modules + Chromium.
- **Video de Motion** (desde el 02/11/2026): `scripts/motion-video.js` arma el film (la carpeta `posts/…-motion` + `motion/base` + los logos y los íconos del design system) y lo dibuja con el reproductor del tipo Motion, sin abrir su página: `out/motion-player/`, que se baja con `Artifact` de https://claude.ai/artifact/DPA8ejHSTpJWs8geFXifKY y no se commitea (es código del tipo Motion). Corre en el Chromium del entorno (`/opt/pw-browsers/chromium`). ⚠️ Sin el flag `--allow-file-access-from-files`: con él, el reproductor no termina de cargar el film en los Chrome nuevos («did not finish loading within 20 s», 02/11/2026, Chrome 153); es lo que el 26/10 parecía un problema del Chrome 148. Sin red; cada cuadro se dibuja a 2× en tres páginas a la vez y ffmpeg pega los tramos con la pista muda (unos 3 a 5 minutos un film de 27 s). Las letras son archivos (`motion/base/fuentes`: Open Sans y Chivo de Fontsource, licencia OFL); la página de Motion, en cambio, las baja de Google Fonts. El kit y las reglas están en `motion/LEEME.md`.
- **Video de receta (plan B)**: `scripts/video-animado.js` abre `mdo-templates/video-animado.html`, arma la escena de la receta con `mdo-templates/video-animado.js` (Web Animations API), la recorre cuadro por cuadro con Puppeteer y arma el MP4 (H.264, 30 fps) con el ffmpeg que trae el paquete `ffmpeg-static` (se instala con `npm install`; en la sesión cloud no hay ffmpeg del sistema). Las tipografías se cargan antes de armar porque el motor mide los textos para que entren. `--validar` revisa la receta sin abrir el navegador. El formato anterior, `scripts/video.js`, usa el mismo `render.html` que las placas y anima la placa real: el texto se parte en palabras sólo si el armado queda idéntico al PNG; el tono (placa clara u oscura) se mide sobre la imagen real, no sobre el CSS. `--tira` + `--solo-tira` sirven para probar en segundos; `--cuadros 9000,15000` saca cuadros sueltos a tamaño real. El panel muestra el video desde el asset store del artifact Dirección MDO, que declara la capacidad `assets`: si alguien lo republica con `capabilities`, tiene que incluirla junto con `db`, `downloads`, `sample` y `mcp`.
- **Branch**: la rutina automática corre sobre `main` (default branch). Las sesiones manuales pueden trabajar sobre branches `claude/*` efímeras, pero al final todo se mergea a `main`.
- **Timezone**: Argentina = UTC-3. Sin DST. La rutina pasa de lunes a viernes a las 7:50, 13:50 y 19:50 ARG (desde el 21/10/2026; el cron está escrito con `CRON_TZ=America/Argentina/Buenos_Aires 50 7,13,19 * * 1-5`). El armado de la semana es la pasada del lunes a las 7:50: la de las 7:50 llega antes de los posts de las 9.
- **Diseño**: la fuente es el design system «MDO - Diseño» (https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b); el repo se sincroniza cada corrida (paso 0b) con `scripts/sincronizar-diseno.js`. El detalle de qué archivo del design system alimenta qué archivo del repo está en `mdo-templates/LEEME-kit-manual.md`.
- **Templates disponibles**: las **76 placas del kit 4.4** (`mdo-templates/templates-kit-manual.jsx`, slots en `PLACEHOLDERS-kit.md` y con `--list-slots`). `PLACEHOLDERS.md` es el catálogo viejo: sirve para saber qué id existe, no para los nombres de slots.
- **Historial de plantillas**: `posts/historial-plantillas.json`. Es lo que le da memoria a la rutina entre semanas. Se lee en el paso 0 y se escribe en el paso 8.
- **Metricool**: la autenticación viene del MCP, no hardcodear nada. brand `blogId: 6267636`.
- **Botón Regenerar**: el panel le pide el texto nuevo a Claude (capacidad `sample` del artifact) y vuelve a dibujar la placa en el navegador con el HTML que `scripts/render.js --dump-html` dejó en el documento. La vista previa es fiel porque es el mismo DOM que se fotografía en el render de verdad; el PNG para bajar lo arma html2canvas dentro de un iframe. Ver 7c.
- **Video regenerado, animado en el panel** (05/10/2026, receta desde el 07/10/2026): si el post tiene `video`, la versión regenerada se ve en movimiento en el panel (en la tarjeta y en la comparación «Ahora / Propuesta»), con el **mismo código** que graba el MP4. Si el post tiene `video.spec`, el botón Regenerar le pide a Claude también la receta nueva, con la guía del motor (`guiaReceta`), la valida con `validarSpec` (si no sirve, vuelve a pedirla una vez con los errores) y muestra la escena; al usarla, la guarda en `video.spec` y en `pendienteImagen.video`. Los archivos que el panel toma del artifact de Dirección MDO: `video-animado.js`, `mdo-brand.css`, `iconos-mdo.json` y `assets/*.svg` para los videos de receta, `animacion-placa.js` para los viejos, y `guia-de-voz.md` (la copia de `.claude/brand-voice-guidelines.md`) para escribir los textos con la voz del estudio. ⚠️ **Si se cambia cualquiera de esos archivos en el repo (también por el paso 0b), volver a publicarlo en el artifact** (`Artifact` · `publish` con la `url` del panel, `file_path` = el `index.html` leído del artifact, y `files: {"video-animado.js": …, "mdo-brand.css": …, "iconos-mdo.json": …}`), si no el panel muestra otra cosa que lo que se graba. El MP4 final lo graba la pasada de reposición (7c). Los videos de Motion (`video.motion`, desde el 02/11/2026) no se dibujan en el panel: Regenerar rehace la placa y el texto, y el video lo rehace la pasada (7c).
- **Panel de aprobación**: vive en el artifact Dirección MDO (Marketing → Publicaciones) y lee el documento `paneles/publicaciones` de su base. `scripts/aprobacion-doc.js` arma ese documento; la rutina lo guarda con `Artifact` → `write_db`. El botón "Aprobar" corre con las credenciales del que abre el panel (el usuario), no con las de la rutina. La rutina automática necesita tener permitida la herramienta `Artifact`; si el permiso no está, ver la salida de emergencia del paso 7b. El artifact declara `capabilities.mcp` para `Metricool` / `updateScheduledPost` (además de lo que ya usaba); si alguien lo republica, tiene que restatear eso o los botones dejan de andar.
- **Repo público**: las URLs `raw.githubusercontent.com/...` deben responder 200 al momento de crear el post (Metricool descarga la imagen una vez y la copia a su CDN). Si el repo es privado, el paso 6 falla.
