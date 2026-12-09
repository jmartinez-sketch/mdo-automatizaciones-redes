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
// Los slots se validan contra la placa: un slot que la placa no tiene, o uno
// que falta, frena el render con error. No hay reemplazo silencioso.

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

async function render({ template, slots, outPath, listSlots = false, dumpHtml = null }) {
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
  render({ template: args.template, slots, outPath, listSlots, dumpHtml })
    .then(() => { if (!listSlots && Object.keys(slots).length) console.log('OK →', outPath); })
    .catch((err) => { console.error('ERROR:', err.message || err); process.exit(1); });
}

module.exports = { render };
