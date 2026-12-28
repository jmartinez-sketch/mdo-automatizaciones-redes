# MDO Consultores — Rutina semanal de posteos IG

Proyecto para automatizar los posteos de Instagram (y a futuro LinkedIn) del estudio **Martinez, De Orta & Gutierrez Taboada**.

## Quién es el usuario

- **Juan Martinez** — contador, dueño del estudio. NO es programador.
- Habla español rioplatense. **Cero jerga técnica sin explicar**.
- Cuando le ofrezcas opciones, **NO más de 3-4** y dale tu recomendación primero.

### Cómo contestarle (regla dura)

**Lo más corto posible.** Juan pidió expresamente respuestas mucho más concisas, siempre.

- Por defecto: **2 a 4 líneas**. Lo que hiciste y qué le toca a él. Nada más.
- ❌ Nada de recapitular el proceso, listar los archivos que tocaste, explicar cómo lo resolviste ni contar lo que probaste. Si anduvo, anduvo.
- ❌ Nada de encabezados, negritas decorativas ni listas si entra en una frase.
- ✅ Sí decir, en una línea, lo que **no** funcionó o lo que él tiene que hacer a mano.
- Se extiende **sólo** cuando pregunta algo que necesita explicación, cuando hay que elegir entre opciones, o cuando el reporte es el entregable (ej: el cierre de la rutina semanal).

## Fuente de diseño: el design system «MDO - Diseño» (regla dura)

**Desde el 17/09/2026, todo lo de marca se lee y se cambia en un solo lugar:** el design system **«MDO - Diseño»**, https://claude.ai/code/artifact/44406cc7-a5b6-4e92-8bc3-ba5e9090747b. Plantillas de redes, colores, tipografías, logos y, desde el 08/10/2026, la guía de voz viven ahí. Este repo **no es dueño del diseño**: guarda una copia sincronizada para poder renderizar las placas.

- **Qué archivo del design system alimenta qué archivo del repo:**
  - `project/templates/kit-redes-manual/KitRedesManual.dc.html` (kit 4.4, las 76 placas) → `mdo-templates/templates-kit-manual.jsx`
  - `project/ui_kits/redes/mdo-brand.css` (colores, tipografías) → `mdo-templates/mdo-brand.css`
  - `project/components/assets/logos/*.svg` (+ el asset `49b43af7d306c5f26383c300225b5816`, secundario en papel) → `mdo-templates/assets/logo-mdo-*.svg`
  - `project/components/src/components/iconos/Icon.jsx` (íconos) → `mdo-templates/iconos-mdo.json`
  - `project/GUIA-DE-VOZ.md` (la guía de voz) → `.claude/brand-voice-guidelines.md`
- **Cómo se sincroniza:** se bajan esos archivos con la herramienta `Artifact` (action `read`) y se corre `node scripts/sincronizar-diseno.js <carpeta bajada>`. La rutina semanal lo hace sola en su paso 0b. El detalle está en `mdo-templates/LEEME-kit-manual.md`.
- **Dónde leer la marca:** `project/README.md` (brand book), `project/GUIA-DE-VOZ.md` (cómo se escribe; la sección 2 del brand book desarrollada), `project/tokens.json` (tokens), `project/assets/manual/SALVEDADES.md` (decisiones del estudio que se apartan del manual; hoy la principal para redes: **no se usa la familia «MDO Explica»**, el contenido educativo va como Novedades o Servicios).
- ❌ **Nunca editar a mano** `templates-kit-manual.jsx`, `mdo-brand.css`, `iconos-mdo.json`, los SVG de `mdo-templates/assets/` ni `.claude/brand-voice-guidelines.md`: la próxima sincronización los pisa. Un cambio de diseño o de voz se pide **en el design system** y después se sincroniza.
- Fuentes anteriores que **ya no mandan**: el repo `jmartinez-sketch/mdo-brand` y el proyecto viejo de Claude Design (`cc21dedf-…`). El design system los absorbió.

## Setup en sesiones frescas

Antes de hacer cualquier render o ejecutar la rutina, correr:

```bash
bash scripts/setup.sh
```

Esto instala `node_modules` + Chromium (lleva ~30-60s la primera vez).

## Cómo se dispara la rutina

**Trigger automático**: una sola rutina, **«MDO - Automatizaciones Redes»** (Claude Code on the Web), que corre **de lunes a viernes a las 7:50, 13:50 y 19:50 hs Argentina** (desde el 21/10/2026, pedido de Juan: ese día regeneró el post del viernes un miércoles y no había pasada que lo subiera a Metricool; del 14/10 al 21/10 corría sólo los lunes, cada hora; del 05/10 al 13/10, cada hora de lunes a sábado, y antes 3 veces por día), y decide sola qué toca:

- **La primera pasada del lunes**: carga tres placas por día, de temas distintos, para que Juan apruebe una (si falla, la reintentan las pasadas siguientes, hasta el martes).
- **Las demás pasadas**: reponen las placas que Juan regeneró en el panel, mandan a Metricool las que ya aprobó, arman el video del jueves con el texto que Juan eligió y, si pidió otras tres placas para un día, las hacen (paso 7c de la skill). Si no hay nada, terminan en una línea.
- **Lo que Juan regenere después de las 19:50 del viernes** (el post del sábado, en semanas pares) no tiene pasada que lo reponga: hay que pedirlo a mano en la sesión («reponé lo que regeneré»).

Hasta el 25/09/2026 eran dos rutinas (la semanal y «MDO - Reponer placas regeneradas»); Juan pidió juntarlas.

⚠️ **El lunes la rutina corre pero NO publica nada, y tampoco manda nada a Metricool.** Lee el Gmail, arma el contenido y lo carga en el panel de Dirección MDO. Juan aprueba o regenera ahí, y **recién al aprobar** el post se crea en Metricool, programado (decisión de Juan, 24/09/2026). Los posts salen **miércoles, jueves, viernes** (y sábado en semanas pares). Nunca un post con fecha de lunes.

**Trigger manual**: cualquiera de estos prompts dispara la skill `mdo-rutina-semanal`:

- "Corré la rutina semanal MDO"
- "Armá los posts de la semana"
- "Ejecutá la rutina"

La skill vive en `.claude/skills/mdo-rutina-semanal/SKILL.md` y describe el flujo completo paso a paso.

## Estructura del repo

```
mdo-templates/          Copia sincronizada del diseño (la fuente es el design system, ver arriba)
  render.html           Punto de entrada para renderizar UN template a PNG
  templates-kit-manual.jsx  Las 76 placas del kit 4.4 — GENERADO por sincronizar-diseno.js, no editar
  mdo-brand.css         Colores y tipografías de las placas — copia del design system, no editar
  assets/               Logos MDO (SVG) y fotos — copia del design system, no editar
  kit-slots.json        Qué texto de ejemplo de cada placa es cada slot [NOMBRE]
  templates-*.jsx       Catálogo viejo (pisado por el kit para todo lo que usa la rutina)
  vendor/               React + Babel locales (CDN unpkg está bloqueado en cloud)
  PLACEHOLDERS-kit.md   Slots de cada placa del kit (la fuente viva es --list-slots)
  LEEME-kit-manual.md   Cómo se sincroniza el kit desde el design system
  iconos-mdo.json       Íconos oficiales (Icon.jsx) — GENERADO por sincronizar-diseno.js, no editar
  video-animado.js      Motor de los videos: arma la escena animada de una receta JSON
                        (lo usan scripts/video-animado.js y el panel, que lo publica a su lado)
  video-animado.html    Punto de entrada para grabarlo
  videos-ejemplo/       Recetas de ejemplo (la historia del FAL que aprobó Juan, …)

motion/                 Video semanal en Motion (desde el 02/11/2026)
  LEEME.md              Cómo se escribe un film, el menú de recursos y cómo se graba
  base/                 La marca de los films: base.css, shared.js (window.MDO) y las letras (OFL)
  ejemplos/             Films aprobados (reel-laboral: el Reel del 30/10/2026 hecho en Motion)

scripts/
  render.js             Renderiza cualquier template a PNG (--dump-html vuelca el HTML de la placa;
                        --cuadrada saca además la versión cuadrada para LinkedIn) via Puppeteer
  linkedin-cuadrada.js  La cuadrada de LinkedIn (placa o video): qué post la lleva, el campo
                        `linkedin` del panel (--campo) y las dos llamadas a Metricool (Instagram +
                        gemelo de LinkedIn) en la reposición
  sincronizar-diseno.js Trae kit, CSS y logos desde la bajada del design system
  extraer-kit-manual.js Corta las placas del kit y les pone los slots (lo llama el sincronizador)
  motion-video.js       Graba un film de Motion a MP4 sin abrir la página (el video semanal,
                        desde el 02/11/2026; --validar, --hoja, --cuadros, --out)
  revisar-video.js      Revisión final del video grabado, antes de subirlo (paso 4d, desde el
                        09/12/2026): animación, orden, las frases elegidas, archivo y portada
  video-cuadrado.js     El video cuadrado de LinkedIn y su tapa, sacados del Reel sin cortar nada
                        (desde el 16/12/2026; --hoja para mirarlo, --franja para fijarla a mano)
  video-animado.js      Graba la escena de una receta a MP4 (el video del 07/10 al 30/10/2026;
                        desde entonces, el plan B si Motion falla)
  video.js              Formato anterior: anima una placa del kit y la graba a MP4
                        (la animación está en mdo-templates/animacion-placa.js; queda para
                        regenerar los posts viejos que la usaban)
  revisar-textos.js     Control de la voz del estudio sobre placas, copys y recetas
  reponer-placas.js     Re-renderiza lo que Juan regeneró en el panel (paso 7c)
  grupos-kit.js         Qué ids del kit son la misma placa, qué queda bloqueado por el historial
                        y cuántas veces salió cada una (--usos)
  aprobacion-doc.js     Arma el documento del panel de aprobación (Dirección MDO),
                        con el HTML de cada placa para el botón "Regenerar"
  setup.sh              Instalación de deps + Chromium para sesiones frescas

posts/                  PNGs generados por la rutina (commiteados a git → URL pública)
  aprendizaje.json      Lo que Juan aprueba, regenera, rechaza o borra, y las
                        lecciones que deja. La rutina lo lee antes de elegir (paso 0c).
  historial-plantillas.json   Memoria de qué plantilla se usó cada semana.
                              La rutina lo lee para NO repetir plantillas de las
                              últimas 4 semanas. Si se borra, la variedad se rompe.
out/                    PNGs de prueba locales (en .gitignore)

.claude/
  brand-voice-guidelines.md   Guía de voz — copia del design system, no editar
  brand-voice.local.md        Ajustes del plugin brand-voice (Anthropic)
  skills/mdo-rutina-semanal/  Skill de la rutina automática
```

## MCPs disponibles (verificar al inicio de cada sesión)

- **Gmail** — para leer el label `MDO/AUTOMATIZACIONES/Claude/Newsletter`
- **Metricool** — para crear drafts en el planificador. Brand `Martinez, De Orta & Asociados`, `blogId: 6267636`, IG `@mdoconsultores`, timezone `America/Argentina/Buenos_Aires`. Tools clave: `createScheduledPost`, `getScheduledPosts`, `updateScheduledPost`.
- **GitHub** — para commitear PNGs (historial / auditoría). Metricool ya descarga la imagen a su propio CDN al crear el post, así que la URL pública del repo solo se usa como fuente, no como hosting permanente.
- **Canva** — disponible pero no se usa en esta rutina (descartado, ver brief)

## Decisiones cerradas (NO revisitar)

- ❌ Postiz descartado (los posts quedaban trabados en DRAFT y nunca pasaban a SCHEDULED — bug conocido issue #818 gitroomhq/postiz-app, y el MCP no permite leer/actualizar/borrar posts existentes)
- ❌ Canva-IA descartado para diseño (no respeta hex codes ni edita colores en free)
- ❌ Vercel descartado (el render corre dentro de la sesión cloud)
- ✅ Render local en sesión cloud con Puppeteer + render.html (anduvo, ver `scripts/render.js`)
- ✅ El diseño vive en el design system «MDO - Diseño» (artifact); el repo sólo sincroniza (decisión de Juan, 17/09/2026). Antes: templates HTML+JSX de Claude Design copiados a mano.
- ✅ Metricool como planificador (validado 22/05/2026 — `createScheduledPost` deja el post como SCHEDULED de verdad, no se traba)
- ✅ Botón "Regenerar" en el panel Publicaciones de Dirección MDO (22/09/2026). **La imagen no puede viajar sola** desde el panel (Metricool sólo acepta URLs públicas y una página publicada no puede publicar una): la placa nueva la publica la rutina de reposición leyendo `pendienteImagen`. Ver el paso 7c de la skill.
- ✅ Aprobar primero, Metricool después (24/09/2026): la rutina no crea posts en Metricool; los crea el panel al aprobar. El 24/09 dos posts regenerados salieron con la imagen vieja porque ya estaban en Metricool: esto lo evita.
- ✅ LinkedIn recibe la versión cuadrada de cada placa (decisión de Juan, 10/12/2026). El feed de LinkedIn en la computadora muestra las imágenes 4:5 recortadas en cuadrado (~135 px arriba y abajo) y las placas salían cortadas desde julio (Juan: «todas salieron cortadas en LinkedIn, además pésimo»; las publicadas quedan como están). `render.js --cuadrada` saca la misma placa ensanchada a 1080×1080; `aprobacion-doc.js` la pone en el campo `linkedin` del post y el panel, al aprobar, crea dos posts en Metricool: Instagram con la vertical y el gemelo de LinkedIn con la cuadrada (los carruseles, como documento PDF). Una sola tarjeta por día en el panel; las cuadradas no se le muestran a Juan para confirmar («si están ok, están ok»). Lógica compartida en `scripts/linkedin-cuadrada.js`.
- ✅ El video también va en cuadrado a LinkedIn (16/12/2026). El Reel 9:16 del 11/12 también salió recortado en LinkedIn (Juan, 15/12: «error gravísimo»), y el 16/12 Juan fijó la regla: **cada pieza, placa o video, sale siempre en el formato de su red, cuadrada para LinkedIn y vertical para Instagram, sin preguntarle** («ya lo hablamos mil veces»). `scripts/video-cuadrado.js` saca del Reel el video 1080×1080 y su tapa cuadrada sin cortar nada (busca la franja donde está lo que queda quieto y, si no entra, la achica y completa los costados con el mismo fondo); el post del jueves lleva `linkedin: { media, portada }` y el panel crea el Reel en Instagram y el gemelo de LinkedIn con el cuadrado y `videoThumbnailUrl` = la tapa cuadrada. Probado con los 16 videos de octubre a diciembre.
- ✅ La única excepción (confirmada por Juan el 11/11/2026): un post que Juan **ya aprobó** y regeneró lo programa la pasada de reposición, sin preguntar (paso 7c). `.claude/settings.json` ya permite `createScheduledPost` y `updateScheduledPost`. Igual, el 10 y el 11/11 la pasada se frenó a pedir permiso: el post del sábado 14/11 quedó sin programar hasta que Juan lo aprobó a mano desde el panel. Si vuelve a pedir permiso, esas dos herramientas tienen que estar en «Permitir siempre» en el conector de Metricool de claude.ai (https://claude.ai/customize/connectors); Juan las dejó así el 11/11/2026.
- ✅ El video del jueves se elige entre tres textos (decisión de Juan, 08/12/2026): el panel muestra tres alternativas de tipos distintos en el post del jueves, Juan elige una (o pide otras tres) y recién ahí se arma el video. Sale siempre el jueves, como Reel. Los textos van directos (el problema, qué se puede hacer, lo que está en juego y lo que hace el estudio) y, si la noticia trae números, con la cuenta hecha (Juan, 08/12/2026: «la 1, y la 4 cuando haya números»).
- ✅ Kit 4.4 sin copias (decisión de Juan, 09/12/2026: «eliminá lo idéntico»): salieron del design system las 12 placas que eran idénticas a otra con distinto id (`sq-01b`, `sq-03b`, `sq-03c`, `po-13e`, `po-27`, `po-29`, `sq-12c`, `po-05b`, `st-09b`, `sq-02c`, `st-08b`, `st-08c`). Las que repiten el diseño con otro texto de ejemplo quedan. A qué placa equivale cada una está en `mdo-templates/kit-retiradas.js`. Una placa nueva del design system tiene que entrar en `mdo-templates/kit-slots.json` y una que sale, salir de ahí **antes** de publicar el cambio en el design system: el sincronizador aborta si falta un id de esa lista.
- ✅ Video semanal en Motion (decisión de Juan, 26/10/2026): un film por escenas que la rutina escribe y graba sin abrir la página de Motion, con el reproductor del propio tipo (`scripts/motion-video.js`). Marca del design system, recursos que cambian cada semana, íconos y nunca emojis. La escena de receta queda de plan B.

## Video semanal (desde el 23/09/2026; en Motion desde el 02/11/2026)

**Desde el 08/12/2026 el video sale siempre el jueves**, como Reel en el feed de Instagram y en LinkedIn (a LinkedIn en cuadrado desde el 16/12/2026, con `scripts/video-cuadrado.js`), y **Juan elige el texto antes de que se haga**: el armado del lunes deja en el panel tres alternativas de tipos distintos (una noticia, un servicio de toda la lista de la web, una solución…); con la que elige, la pasada siguiente arma el video (12 a 15 s, el gancho en el primer segundo) y vuelve al panel para aprobar. El viernes va siempre placa. Juan, 08/12/2026: «tenemos que mejorar los videos… el contenido y el engagement… viene siendo malo» y «no quiero que sea algo fijo sino que vaya variando». Detalle en la sección «El video del jueves: tres textos para elegir» de la skill.

Hasta el 08/12/2026 salía un video por semana alternando: semana ISO **impar** → la historia del jueves; semana **par** → el post del viernes en el feed (Reel 9:16 + LinkedIn).

**Desde el 02/11/2026 el video se hace en Motion** (decisión de Juan, 26/10/2026). Ese día comparó el mismo Reel hecho con la receta y hecho en Motion, y eligió Motion: «creo que me gusta más esta versión».

- **Qué es**: un film por escenas, con cámara que recorre, objetos que se transforman, trazos, gráficos, documentos, fotos del banco e íconos que se dibujan.
- **La regla**: **la marca del design system no cambia; los recursos de animación cambian cada semana** («que no salgan todas las semanas con las mismas animaciones»). Íconos del design system, nunca emojis. Sin sonido, sin encuestas y sin gente, como antes.
- **Cómo se graba**: la rutina escribe el film en `posts/AAAA-MM-DD-N-motion/` y lo graba a MP4 con `scripts/motion-video.js`, sin abrir la página de Motion. Usa el reproductor del tipo Motion, que se baja con la herramienta Artifact y no se commitea, y el Chromium del entorno.
- **Dónde está todo**: la guía es `motion/LEEME.md`; el ejemplo aprobado, `motion/ejemplos/reel-laboral/`.
- **Regenerar**: en el panel, Regenerar rehace la placa y el texto. El film lo rehace la pasada de reposición siguiente.
- **Revisión final** (desde el 09/12/2026; Juan: «agregale un paso a la generación de video de revisión de animaciones, que sean más prolijas, revisión de errores»): todo video grabado pasa, antes de subirse al panel, por `scripts/revisar-video.js` (cuadro por cuadro: golpes, saltos, trabas, textos encimados o cortados, marca, las frases tal cual, largo y portada) y por una segunda mirada con puntaje de un revisor que no lo armó. Paso 4d de la skill.
- **Plan B**: si Motion falla, el video se hace con la escena de receta que se describe abajo.

Del 07/10 al 30/10/2026 el video fue **una escena animada de una sola pantalla** que arma `scripts/video-animado.js` a partir de una receta JSON (`posts/…-video.json`), con la gramática de la plantilla **«4.5 · Historias de redes» del design system** (rehecha así el 08/10/2026, cuando Juan marcó que la primera versión «parecía del manual anterior»): familia **novedades** (navy, fecha en Chivo itálica, titular en dos tonos, filete vertical) o **servicios** (degradé claro con el isotipo gigante), gráficos que explican el tema con el mismo trazo fino (fichas con flechas, ventanas, listas, casilleros, cifras en peso 300), sólo los íconos del design system y la firma con el logo centrado. Sin cápsulas, sin web, sin tarjetas redondeadas. Es el estilo que Juan aprobó el 07/10/2026 («me gusta mucho más el último video», «ese mismo criterio para las próximas generaciones de video»; «no meter muchos colores… pero sí con las animaciones, las ventanas, flechitas, cuadritos, iconos»). Desde el 13/10/2026 **cada semana cambia el estilo** (Juan: «que los videos varíen en diseño cada semana… que no sean siempre las mismas animaciones»): `armado`, `cortina`, `foco` o `trazo`, cada uno con otra historia del design system y otra forma de armarse; nunca el mismo que la semana anterior. Pasa por el panel de aprobación como el resto, y el botón Regenerar rehace también la receta. Las historias se agregan a **Destacadas a mano** desde la app (no hay API para eso). Detalle en la regla del video de la skill.

Juan pidió **esfuerzo de dirección de arte** en los videos (25/09/2026): antes del render final se revisan las hojas de cuadros (la tira, la de contacto y la de celular) con la tabla y el puntaje del paso 4c, y se corrige lo que falle (hasta 8 o más en todo). El Reel lleva de tapa la portada 9:16 que arma el script (`-portada.png`). El script avisa si algo salta en el MP4. Los videos van **sin sonido** (28/09/2026), **sin encuestas** (06/10/2026: «muy básico, muy inteligencia artificial, poco profesional») y **sin gente**. Se evaluaron dos guías de motion: `onetake` (feitangyuan/onetake, licencia no comercial: sólo ideas) y `claude-motion-design` (howseen-ai, MIT); de ahí salen la revisión con puntaje, el control de saltos y el color BT.709. No se usan su desenfoque, sus resortes con rebote ni su sonido: el manual y Juan los descartan.

**La voz** (06/10/2026): Juan coincidió en que lo que suena a IA es el texto, no el diseño. Afirmar en vez de preguntar, mostrar lo que sabe el estudio (la norma, el formulario, qué se revisaría) y cerrar con lo que haría el estudio. `scripts/revisar-textos.js` atrapa lo mecánico (AFIP, «llamanos», preguntas, aforismos, frases de manual) antes de renderizar.

**Guía de voz** (08/10/2026): con el plugin brand-voice de Anthropic se armó la guía de voz del estudio (somos / no somos, tono por día, terminología, lenguaje a evitar, ejemplos aprobados y rechazados) y Juan la aprobó con cuatro decisiones: afirmar (una pregunta sólo si es un dilema real que la pieza responde), la guía vive en el design system, «no es… es» sólo con plata concreta y «pyme» en minúscula. La rutina (paso 3, «Cómo escribir») y el botón Regenerar del panel escriben con ella; `revisar-textos.js` controla sus términos. Versión 1.1 (11/11/2026, con el ok de Juan): lenguaje llano en placas y primeras líneas («la empresa factura una cosa y está inscripta en otra», no frases que haya que leer dos veces).

## Estrategia de contenido (desde el 25/09/2026)

La estrategia de las redes vive en `.claude/skills/mdo-rutina-semanal/CONTEXTO-PUBLICIDAD.md` y la rutina la lee en cada armado. Sale del análisis de la pauta de Meta y Google (`jmartinez-sketch/mdo-publicidad`), de las páginas de servicio de la web (`jmartinez-sketch/mdo-web`) y del rendimiento orgánico en Metricool.

- El estudio trabaja **sólo para empresas**.
- **Tres placas por día para elegir** (28/12/2026, Juan: «me ponés 3 alternativas cada día… sobre 3 temas diferentes… no te limites solo a lo que te digo yo» y «tirame los 3 temas con las 3 placas… si no tengo que entrar 2 veces»): el lunes el panel recibe, para cada día, tres placas terminadas de temas distintos, con su texto y una recomendada. Juan aprueba una y va directo a Metricool; las otras dos no salen. Si le cambia algo, no se publica hasta que apruebe la versión nueva. Ningún tema se repite en la semana. Si no elige, no sale nada. El video del jueves se sigue eligiendo por texto. Reglas en la skill («cada día, tres placas») y control en `aprobacion-doc.js`.
- **Primero el propósito, después el tema** (28/12/2026, Juan: «no se entiende el servicio que prestamos, no se entiende la solución que damos… es una problemática que la verdad las empresas no se hacen»): ninguna pieza se escribe sin contestar qué se pregunta la empresa, qué servicio de MDO lo resuelve y qué se lleva, y las tres se leen en la placa. Si falta una, el tema se descarta aunque le toque el turno o sea la única noticia. Los temas salen de las consultas que llegan y de las preguntas de la web. `aprobacion-doc.js` frena si un post no trae `proposito`.
- El orgánico es la vidriera para quien llega desde un anuncio, y la noticia del miércoles se publica como nota en la web.
- Ejes por peso comercial: Ingresos Brutos, IVA/MiPyME, sociedades, auditoría, contabilidad. **Empleadores (sueldos) en pausa desde el 24/11/2026** (Juan: «disminuí las publicaciones sobre cosas vinculadas a sueldos… enfocate en los otros servicios»): salió de la rotación del viernes, y una noticia laboral va sólo si es claramente la más importante de la semana.
- **Más noticias** (24/11/2026, Juan: «quiero que te enfoques más en noticias»): del 24/11 al 08/12/2026 el jueves fue siempre noticia. Desde el 08/12/2026 el jueves es el video, y una de sus tres alternativas es una noticia, si esa semana hay una que pase el filtro de propósito (28/12/2026).
- **Todos los servicios** (08/12/2026, Juan: «no entiendo por qué no diversificás sobre toda la gama de servicios que tenemos»): el servicio del sábado y el de la alternativa del video rotan por toda la lista de la web, no sólo por los cinco ejes; el que hace más tiempo que no sale.
- Cada post cierra con la página de su servicio. Nunca se invita a llamar.
- Es contenido; el diseño sigue siendo el del design system.
- **Placas nuevas** (26/11/2026, Juan: «me gustan las plantillas… agregalas»): el kit sumó cinco placas de Novedades para que las noticias no se vean todas iguales: `nv-11` con foto, `nv-12` cronograma, `nv-13` escala de cifras, `nv-14` provincias y `nv-15` en papel. El 27/11/2026 pidió otras cinco con fondos distintos y aprobó cuatro (rechazó la de la fecha en un bloque azul): `nv-16` antes y ahora (mitad papel, mitad azul), `nv-17` cifra sobre el claro, `nv-18` foto completa y `nv-19` tres puntos en gris azulado. Cómo se usan, en el mapa del kit de la skill.
- **Variedad visual** (05/10/2026): cada semana al menos una placa con foto o número grande, nunca dos de texto sobre navy seguidas en la grilla, el miércoles con número grande si la noticia lo trae, y carrusel de calendario la primera semana del mes. Detalle en la regla «Variedad visual» de la skill.
- **Todo el kit en juego** (18/10/2026, Juan: «empezame a usar todas… no necesariamente las que nunca salieron, pero que las empieces a incluir»): cada día elige entre todas las placas que le corresponden (mapa del kit, en la regla «Variedad visual» de la skill) y, entre las que encajan, la menos usada (`node scripts/grupos-kit.js --usos`). Cuando el jueves es historia, LinkedIn rota `li-01` / `li-02` / `li-03`; la placa institucional del ciclo 2 queda sólo como último recurso, si no hay una segunda noticia. La encuesta sigue afuera; el testimonio y la novedad del estudio, sólo con contenido real que pase Juan.

## Regla dura sobre el tip PyME (viernes)

El tip lo genera la IA. Para evitar imprecisiones técnicas:

- ❌ NUNCA mencionar números específicos (montos monotributo, alícuotas, topes)
- ❌ NUNCA mencionar fechas/plazos de vencimientos
- ❌ NUNCA dar consejos legales específicos
- ✅ SOLO tips genéricos atemporales sobre gestión y hábitos contables

Si el draft generado contiene cualquier dato específico, descartarlo y regenerar.

## Regla dura: ARCA, nunca AFIP

El organismo recaudador **ya no se llama AFIP**: es **ARCA** (Agencia de Recaudación y Control Aduanero). En TODO el contenido (títulos, copys, imágenes, hashtags) usar siempre **ARCA**. ❌ Nunca escribir "AFIP". Si una fuente/newsletter dice "AFIP", traducirlo a "ARCA" al redactar.

## Branch de trabajo

La rama activa para este proyecto: ver `git branch --show-current`. Las imágenes commiteadas a esa rama son accesibles vía:

```
https://raw.githubusercontent.com/jmartinez-sketch/mdo-automatizaciones-redes/main/posts/<archivo>.png
```
