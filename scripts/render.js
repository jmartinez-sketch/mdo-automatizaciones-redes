#!/usr/bin/env node
// Renderea un template de mdo-templates/ a PNG.
//
// Uso:
//   node scripts/render.js --template po-13d --list-slots      ← qué slots tiene la placa
//   node scripts/render.js --template po-13d --dump-html out/po-13d.json
//                                                              ← el HTML de la placa con los [SLOT]
//   node scripts/render.js \
//     --template po-13d \
//     --out posts/2026-09-09-2.png \
//     --slots '{"FECHA":"09.09.2026","TITULAR_1":"...","TITULAR_2":"...","BAJADA":"...","CIERRE":"..."}'
//
//   --cuadrada   además de la placa, saca su versión cuadrada para LinkedIn
//                (posts/2026-09-09-2-cuadrada.png, 1080×1080). También acepta una ruta.
//
// Los slots se validan contra la placa: un slot que la placa no tiene, o uno
// que falta, frena el render con error. No hay reemplazo silencioso.
//
// La versión cuadrada (desde el 10/12/2026): el feed de LinkedIn en la computadora
// muestra las imágenes 4:5 recortadas en cuadrado (le come ~135 px arriba y abajo a
// la placa) y salían cortadas. LinkedIn recibe la misma placa ensanchada a 1350×1350
// (el contenido se reacomoda solo: la raíz de la placa y los bloques de 1080 px de
// ancho pasan al ancho nuevo) y achicada a 1080×1080. Si una placa no tiene esa
// estructura (una plantilla vieja), sale la vertical entera sobre una franja de
// fondo hecha con la misma placa desenfocada.

const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[k.slice(2)] = true;
      else out[k.slice(2)] = argv[++i];
    }
  }
  return out;
}

const SIZES = {
  square:   { w: 1080, h: 1080 },
  portrait: { w: 1080, h: 1350 },
  story:    { w: 1080, h: 1920 },
  linkedin: { w: 1200, h: 628 },
};

// Las placas del kit 4.4 traen su tamaño en templates-kit-manual.jsx (KIT_MANUAL_SIZE):
// vienen maquetadas a tamaño final y no siguen la convención por prefijo.
function kitSize(id) {
  try {
    const jsx = fs.readFileSync(path.resolve(__dirname, '..', 'mdo-templates', 'templates-kit-manual.jsx'), 'utf8');
    const m = jsx.match(/const KIT_MANUAL_SIZE = (\{[^;]*\});/);
    const sizes = m ? JSON.parse(m[1]) : {};
    return sizes[id] ? { w: sizes[id][0], h: sizes[id][1] } : null;
  } catch { return null; }
}

function sizeForTemplate(id) {
  const k = kitSize(id); if (k) return k;
  if (id.startsWith('st-') || id.startsWith('hl-')) return SIZES.story;
  if (id.startsWith('li-')) return SIZES.linkedin;
  // (sq-12d se retiró del catálogo: era idéntica a sq-12)
  if (id.startsWith('sq-')) return SIZES.square;
  // nv-/sv-/in- son las tres familias del kit 4.4: todas 4:5, como las del manual.
  if (id.startsWith('po-') || id.startsWith('cb-') || id.startsWith('mn-')
    || id.startsWith('nv-') || id.startsWith('sv-') || id.startsWith('in-')) return SIZES.portrait;
  return SIZES.square;
}

// Copias idénticas que salieron del kit el 09/12/2026: id retirado → la placa que queda.
const KIT_RETIRADAS = require(path.resolve(__dirname, '..', 'mdo-templates', 'kit-retiradas.js'));

// Ruta de la versión cuadrada de una placa: posts/x.png → posts/x-cuadrada.png
function rutaCuadrada(outPath) {
  return outPath.replace(/(\.png)?$/i, '-cuadrada.png');
}

// Arma la cuadrada a partir de la vertical ya guardada: la placa entera al centro y, a
// los costados, la misma placa ampliada, desenfocada y oscurecida. Es el plan B, para
// placas que no se pueden ensanchar (plantillas viejas, o una pieza armada aparte, como
// la felicitación a Gonzalo del 04/12/2026, que se volvió a subir así a LinkedIn).
async function cuadradaConFranjas(browser, verticalPath, outPath) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
    await page.setContent('<body style="margin:0"><canvas id="c" width="1080" height="1080"></canvas></body>');
    const b64 = fs.readFileSync(verticalPath).toString('base64');
    const png = await page.evaluate(async (src) => {
      const img = new Image();
      await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = src; });
      const c = document.getElementById('c'), ctx = c.getContext('2d');
      const L = 1080, w = img.naturalWidth, h = img.naturalHeight;
      const fondo = Math.max(L / w, L / h);
      ctx.filter = 'blur(70px) brightness(0.62)';
      ctx.drawImage(img, (L - w * fondo) / 2, (L - h * fondo) / 2, w * fondo, h * fondo);
      ctx.filter = 'none';
      const k = Math.min(L / w, L / h), dw = w * k, dh = h * k, dx = (L - dw) / 2, dy = (L - dh) / 2;
      // Una sombra suave separa la placa de las franjas.
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.fillStyle = '#000';
      ctx.fillRect(dx, dy, dw, dh); ctx.restore();
      ctx.drawImage(img, dx, dy, dw, dh);
      return c.toDataURL('image/png');
    }, 'data:image/png;base64,' + b64);
    fs.writeFileSync(outPath, Buffer.from(png.split(',')[1], 'base64'));
  } finally { await page.close(); }
}

async function render({ template, slots, outPath, listSlots = false, dumpHtml = null, cuadrada = null }) {
  // Si alguien pide una copia retirada (un post viejo del panel, el historial), se renderiza la
  // placa que queda: era idéntica, así que el PNG sale igual.
  if (KIT_RETIRADAS[template]) {
    console.warn(`"${template}" salió del kit el 09/12/2026 (era idéntica a "${KIT_RETIRADAS[template]}"): se renderiza "${KIT_RETIRADAS[template]}".`);
    template = KIT_RETIRADAS[template];
  }
  const templatesDir = path.resolve(__dirname, '..', 'mdo-templates');
  const renderHtml = path.join(templatesDir, 'render.html');
  if (!fs.existsSync(renderHtml)) throw new Error(`No existe ${renderHtml}`);

  const { w, h } = sizeForTemplate(template);

  // La cuadrada es para las placas del feed (4:5, o cuadradas de origen). Las historias
  // y las horizontales li-* no van a LinkedIn como placa del feed: no tienen cuadrada.
  if (cuadrada === true) cuadrada = rutaCuadrada(outPath);
  if (cuadrada && !listSlots && !(w === 1080 && (h === 1350 || h === 1080))) {
    throw new Error(`"${template}" mide ${w}×${h}: la versión cuadrada es sólo para las placas del feed (1080×1350). ` +
      'Las historias no van a LinkedIn y las horizontales li-* ya se ven enteras.');
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--font-render-hinting=none',
      '--ignore-certificate-errors',
      '--disable-web-security',
      '--allow-file-access-from-files',
    ],
    ignoreHTTPSErrors: true,
    defaultViewport: { width: w, height: h, deviceScaleFactor: 1 },
  });

  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error('pageerror:', e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('console.error:', msg.text());
    });

    const url = `file://${renderHtml}#t=${encodeURIComponent(template)}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });

    await page.waitForFunction(() => window.__mdoReady === true, { timeout: 30000 });

    // render.html cae en sq-01 cuando el id no existe, para aguantar que un
    // host de preview le agregue su propio `t`. Acá eso no sirve: si la
    // plantilla no está, hay que frenar, no publicar la placa equivocada.
    const faltante = await page.evaluate(() => window.__mdoTemplateFaltante);
    if (faltante) {
      const ids = await page.evaluate(() => Object.keys(window.__mdoTemplates || {}));
      throw new Error(
        `La plantilla "${faltante}" no existe.` +
        (ids.length ? ` Hay ${ids.length} disponibles; ver mdo-templates/PLACEHOLDERS.md.` : '')
      );
    }

    await page.evaluate(() => document.fonts && document.fonts.ready);

    // Los slots son los marcadores [NOMBRE] que trae la placa renderizada con
    // sus valores por defecto. Se validan contra la placa REAL, no contra una
    // tabla: así da igual si el id viene del kit 4.4 o del catálogo viejo.
    const presentes = await page.evaluate(() => {
      const html = document.getElementById('stage').innerHTML;
      return [...new Set(html.match(/\[[A-Z][A-Z0-9_]*\]/g) || [])].map((m) => m.slice(1, -1));
    });

    if (listSlots) {
      console.log(`Slots de ${template} (${presentes.length}):`);
      presentes.forEach((k) => console.log('  ' + k));
      return { slots: presentes };
    }

    // --dump-html: el HTML de la placa YA renderizada, con los marcadores
    // [SLOT] todavía puestos. Es lo que le permite al panel "Dirección MDO"
    // volver a dibujar la placa dentro del navegador (reemplazo de texto y
    // listo), sin React ni Babel: el DOM es exactamente el que se fotografía
    // acá. Lo consume scripts/aprobacion-doc.js.
    if (dumpHtml) {
      const html = await page.evaluate(() => document.getElementById('stage').innerHTML);
      fs.mkdirSync(path.dirname(path.resolve(dumpHtml)), { recursive: true });
      fs.writeFileSync(dumpHtml, JSON.stringify({ template, w, h, slots: presentes, html }));
      console.log(`HTML de ${template} → ${path.resolve(dumpHtml)} (${Math.round(html.length / 1024)} KB)`);
      // Sin slots, --dump-html es una consulta como --list-slots: no hay PNG
      // que sacar y la validación de slots no corresponde.
      if (!Object.keys(slots || {}).length) return { slots: presentes };
    }

    const pasados = Object.keys(slots || {});
    const desconocidos = pasados.filter((k) => !presentes.includes(k));
    if (desconocidos.length) {
      throw new Error(
        `La plantilla "${template}" no tiene los slots: ${desconocidos.join(', ')}.\n` +
        `Slots válidos de esta placa: ${presentes.join(', ')}.\n` +
        `(Consultá siempre con: node scripts/render.js --template ${template} --list-slots)`
      );
    }
    const faltan = presentes.filter((k) => !pasados.includes(k));
    if (faltan.length) {
      throw new Error(
        `Faltan slots para "${template}": ${faltan.join(', ')}. ` +
        `Si no se llenan, la placa sale con el marcador [${faltan[0]}] impreso. ` +
        `Pasá los ${presentes.length} slots: ${presentes.join(', ')}.`
      );
    }

    if (pasados.length) {
      await page.evaluate((data) => {
        const stage = document.getElementById('stage');
        stage.innerHTML = Object.entries(data).reduce(
          (html, [k, v]) => html.replaceAll(`[${k}]`, v),
          stage.innerHTML
        );
      }, slots);
    }

    // Las fotos (<image-slot> del kit) se vuelven a crear al reemplazar los
    // slots: esperar a que carguen antes de la captura.
    await page.evaluate(() => Promise.all(
      Array.from(document.images).map((img) => img.complete ? null : new Promise((ok) => { img.onload = ok; img.onerror = ok; }))
    ));

    if (fs.existsSync(outPath)) console.log('(pisando el PNG anterior:', outPath + ')');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await page.screenshot({
      path: outPath,
      type: 'png',
      clip: { x: 0, y: 0, width: w, height: h },
      omitBackground: false,
    });

    if (cuadrada) {
      fs.mkdirSync(path.dirname(path.resolve(cuadrada)), { recursive: true });
      if (h === w) {
        // Ya es cuadrada: LinkedIn la muestra entera tal cual.
        fs.copyFileSync(outPath, cuadrada);
      } else {
        // Se ensancha la placa a 1350×1350 y se saca a 0,8 (1080×1080). La raíz es el
        // primer elemento que mide 1080×1350 sin escalar (las placas del kit 4.4; las
        // plantillas viejas están maquetadas a 540 y escaladas, y van al plan B). Dentro,
        // los bloques de 1080 px fijos (fotos, mitades de color) pasan al ancho nuevo.
        const ensanchada = await page.evaluate(() => {
          const stage = document.getElementById('stage');
          const wrap = stage.querySelector('.__scaled') || stage;
          if (wrap.offsetWidth !== 1080 || wrap.offsetHeight !== 1350) return false;
          const raiz = Array.from(wrap.querySelectorAll('*')).find((e) => e.offsetWidth === 1080 && e.offsetHeight === 1350);
          if (!raiz) return false;
          for (const e of [document.body, stage, wrap, raiz]) { e.style.width = '1350px'; e.style.height = '1350px'; }
          raiz.querySelectorAll('[style*="width:1080px"], [style*="width: 1080px"]').forEach((e) => { e.style.width = '100%'; });
          return true;
        });
        if (ensanchada) {
          await page.setViewport({ width: 1350, height: 1350, deviceScaleFactor: 0.8 });
          await page.evaluate(() => Promise.all(
            Array.from(document.images).map((img) => img.complete ? null : new Promise((ok) => { img.onload = ok; img.onerror = ok; }))
          ));
          await page.screenshot({ path: cuadrada, type: 'png', clip: { x: 0, y: 0, width: 1350, height: 1350 }, omitBackground: false });
        } else {
          console.warn(`AVISO: "${template}" no se puede ensanchar: la cuadrada sale con la placa entera y franjas a los costados.`);
          await cuadradaConFranjas(browser, outPath, cuadrada);
        }
      }
    }
    return { out: outPath, cuadrada: cuadrada || null };
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  const args = parseArgs(process.argv);
  if (!args.template) {
    console.error('Falta --template (ej: sq-12)');
    process.exit(1);
  }
  const listSlots = 'list-slots' in args;
  const slots = args.slots ? JSON.parse(args.slots) : {};
  const outPath = path.resolve(args.out || `out/${args.template}.png`);
  const dumpHtml = typeof args['dump-html'] === 'string' ? path.resolve(args['dump-html']) : null;
  const cuadrada = typeof args.cuadrada === 'string' ? path.resolve(args.cuadrada) : !!args.cuadrada;
  render({ template: args.template, slots, outPath, listSlots, dumpHtml, cuadrada })
    .then((r) => {
      if (!listSlots && Object.keys(slots).length) {
        console.log('OK →', outPath);
        if (r && r.cuadrada) console.log('OK →', r.cuadrada, '(cuadrada, para LinkedIn)');
      }
    })
    .catch((err) => { console.error('ERROR:', err.message || err); process.exit(1); });
}

module.exports = { render, rutaCuadrada, cuadradaConFranjas };
