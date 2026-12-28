#!/usr/bin/env node
// Arma el documento `paneles/publicaciones` de la base del artifact
// "Dirección MDO" a partir de posts/aprobacion-semana-NN.json. Es lo que lee
// el panel Marketing → Publicaciones para mostrar las placas de la semana con
// el botón "Aprobar y programar".
//
// Uso:
//   node scripts/aprobacion-doc.js posts/aprobacion-semana-37.json out/paneles-publicaciones.json
//
// Después, la rutina lo guarda con la herramienta Artifact:
//   action: write_db · db_op: set · collection: "paneles" · doc_id: "publicaciones"
//   url: <URL de Dirección MDO> · file_path: out/paneles-publicaciones.json
//
// Las placas van adentro del documento como JPEG chicos (540 px de ancho) en
// base64: la página no puede cargar imágenes de otros dominios, y un documento
// de la base no puede pasar de ~256 KB. Una semana con carrusel queda en ~230 KB.
//
// Desde el 28/12/2026 cada día de placa trae tres placas hechas (nueve o doce por semana), que no
// entran así. Con `--miniaturas <carpeta>` los JPEG se escriben en esa carpeta y el documento los
// nombra «pendiente:<archivo>»; se suben con upload_asset y se corre otra vez agregando
// `--assets <json>`, un { "<archivo>": "/_blob/<id>" }, que los pone en su lugar.

const fs = require('fs');
const os = require('os');
const path = require('path');
const puppeteer = require('puppeteer');
const { render } = require('./render');
const { linkedinDe } = require('./linkedin-cuadrada');

const args = process.argv.slice(2);
const opcion = (nombre) => {
  const i = args.indexOf(nombre);
  return i < 0 ? null : args.splice(i, 2)[1];
};
const dirMiniaturas = opcion('--miniaturas');
const rutaAssets = opcion('--assets');
const assets = rutaAssets ? JSON.parse(fs.readFileSync(rutaAssets, 'utf8')) : {};
const [inPath, outPath] = args;
if (!inPath || !outPath) {
  console.error('Uso: node scripts/aprobacion-doc.js <aprobacion-semana-NN.json> <salida.json> [--miniaturas <carpeta>] [--assets <json>]');
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));

const CAMPOS_INFO = ['draft', 'autoPublish', 'shortener', 'hasNotReadNotes', 'descendants',
  'smartLinkData', 'media', 'mediaAltText', 'providers', 'publicationDate', 'text',
  'firstCommentText', 'instagramData', 'linkedinData'];

function limpiarInfo(info) {
  const out = {};
  for (const k of CAMPOS_INFO) if (info[k] !== undefined) out[k] = info[k];
  out.descendants = out.descendants || [];
  out.smartLinkData = out.smartLinkData || { ids: [] };
  out.firstCommentText = out.firstCommentText || '';
  if (Array.isArray(out.providers)) out.providers = out.providers.map((p) => ({ network: p.network }));
  // Metricool devuelve al crear un bloque de datos por red aunque la red no
  // esté en el post (ej. instagramData vacío en un post solo de LinkedIn), y
  // después rechaza el update si se lo mandan de vuelta: "networkData contains
  // data for network 'instagram' not listed in providers". Se descartan.
  const redes = new Set((out.providers || []).map((p) => p.network));
  if (!redes.has('instagram')) delete out.instagramData;
  if (!redes.has('linkedin')) delete out.linkedinData;
  if (Array.isArray(out.mediaAltText)) out.mediaAltText = out.mediaAltText.map((t) => t || '');
  return out;
}

// Achica cada PNG a JPEG de 540 px de ancho con el navegador (no hay otra
// herramienta de imagen en el entorno).
async function achicar(rutas, ancho) {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas id="c"></canvas>');
    const out = [];
    for (const rel of rutas) {
      const abs = path.isAbsolute(rel) ? rel : path.join(root, rel);
      const b64 = fs.readFileSync(abs).toString('base64');
      const jpeg = await page.evaluate(async (src, w) => {
        const img = new Image();
        await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = src; });
        const c = document.getElementById('c');
        const esc = w / img.naturalWidth;
        c.width = w; c.height = Math.round(img.naturalHeight * esc);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', 0.7);
      }, 'data:image/png;base64,' + b64, ancho);
      out.push(jpeg);
    }
    return out;
  } finally {
    await browser.close();
  }
}

// Lo que ve el panel de cada imagen: el JPEG adentro del documento o, con --miniaturas, el asset
// ya subido (o su nombre, si todavía falta subirlo).
async function miniaturas(rutas, ancho) {
  if (!dirMiniaturas) return achicar(rutas, ancho);
  const nombre = (rel) => path.basename(String(rel)).replace(/\.[a-z0-9]+$/i, '.jpg');
  const faltan = rutas.filter((rel) => !assets[nombre(rel)]);
  const jpegs = await achicar(faltan, ancho);
  if (faltan.length) fs.mkdirSync(dirMiniaturas, { recursive: true });
  faltan.forEach((rel, i) => fs.writeFileSync(path.join(dirMiniaturas, nombre(rel)), Buffer.from(jpegs[i].split(',')[1], 'base64')));
  return rutas.map((rel) => assets[nombre(rel)] || `pendiente:${nombre(rel)}`);
}

// Clave local de un post que todavía no está en Metricool: el nombre de su
// primera placa (posts/2026-09-30-2.png → 2026-09-30-2), que es único por semana.
function claveDe(p) {
  const f = (p.imagenes || [])[0] || (p.video && p.video.archivo) || '';
  return path.basename(String(f)).replace(/\.[a-z0-9]+$/i, '') || String(p.dia || 'post').replace(/\W+/g, '-');
}

// Qué plantilla corresponde a cada imagen del post. Un post normal tiene una
// sola; un carrusel tiene una por slide y las declara en `plantillas`.
function plantillasDe(p) {
  if (Array.isArray(p.plantillas) && p.plantillas.length) return p.plantillas;
  const ids = String(p.plantilla || '').split(/[\s,+]+/).filter(Boolean);
  const n = (p.imagenes || []).length || 1;
  if (!ids.length) return [];
  // Si faltan ids, se repite el último: un carrusel mal declarado no debería
  // frenar el documento entero.
  return Array.from({ length: n }, (_, i) => ids[Math.min(i, ids.length - 1)]);
}

// El HTML de cada placa, con los marcadores [SLOT] todavía puestos: es lo que
// le permite al panel volver a dibujarla en el navegador cuando Juan pide
// regenerar. Se pide una sola vez por plantilla y se cachea.
const cacheHtml = new Map();
async function placaDe(templateId) {
  if (cacheHtml.has(templateId)) return cacheHtml.get(templateId);
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mdo-placa-')), 'dump.json');
  let out = null;
  try {
    await render({ template: templateId, slots: {}, outPath: tmp + '.png', dumpHtml: tmp });
    const d = JSON.parse(fs.readFileSync(tmp, 'utf8'));
    out = { id: templateId, w: d.w, h: d.h, slots: d.slots, html: d.html };
  } catch (e) {
    console.error(`AVISO: no pude volcar el HTML de "${templateId}" (${e.message}). ` +
      'Ese post va a quedar sin botón de regenerar.');
  }
  cacheHtml.set(templateId, out);
  return out;
}

// Primero el propósito (regla dura de la skill, 28/12/2026): cada pieza dice qué se pregunta la
// empresa, qué servicio lo resuelve y qué se lleva. Sin eso no se escribe el documento.
const PROPOSITO = ['pregunta', 'servicio', 'resultado', 'fuente'];
const faltaProposito = (x) => (x && x.social ? [] : PROPOSITO.filter((k) => !String((x && x[k]) || '').trim()));
const esDiaDeVideo = (p) => !!(p.info && p.info.instagramData && p.info.instagramData.type === 'REEL');
// Lo que le falta a una alternativa de placa para que Juan la apruebe de una (regla «cada día, tres
// placas»): la placa hecha, su texto y el alt. El video del jueves se sigue eligiendo por texto.
function faltaPlaca(a) {
  const x = a.placa || {}, info = x.info || {}, n = (x.imagenes || []).length;
  return [!x.plantilla && 'plantilla', !n && 'imagenes', !(x.slots && x.slots.length) && 'slots', !String(info.text || '').trim() && 'info.text',
    (!n || (info.media || []).length !== n) && 'info.media', (!n || (info.mediaAltText || []).length !== n) && 'info.mediaAltText'].filter(Boolean);
}
// El post como quedaría si Juan elige esa alternativa: con esto se arman la cuadrada y el documento.
const postDe = (p, a) => ({ ...p, ...a.placa, linkedin: undefined, info: { ...p.info, ...a.placa.info } });

function controlarProposito(p) {
  if (p.aprobado) return [];
  const alternativas = Array.isArray(p.alternativas) ? p.alternativas : [];
  if (p.proposito && p.proposito.social) return [];
  // Desde el 28/12/2026 todos los días llegan con tres temas para que Juan elija: las placas, ya
  // hechas; el video del jueves, por texto. Un post sin alternativas ya no entra al panel.
  if (!alternativas.length) return [`${p.dia}: faltan las tres alternativas`];
  const fallas = alternativas.flatMap((a, i) => faltaProposito(a.proposito).map((k) => `${p.dia}, texto ${i + 1}: proposito.${k}`));
  if (p.eleccion) return fallas;
  if (!esDiaDeVideo(p)) fallas.push(...alternativas.flatMap((a, i) => faltaPlaca(a).map((k) => `${p.dia}, placa ${i + 1}: placa.${k}`)));
  if (alternativas.length !== 3) fallas.push(`${p.dia}: hay ${alternativas.length} alternativas y tienen que ser tres`);
  if (alternativas.filter((a) => String(a.recomendada || '').trim()).length !== 1) {
    fallas.push(`${p.dia}: una sola alternativa lleva \`recomendada\` (por qué la recomendás)`);
  }
  return fallas;
}

// Tres temas distintos por día, y ninguno repetido en otro día de la semana. Se compara por
// servicio: dos alternativas del mismo servicio son el mismo tema para Juan. Los temas que ya
// eligió o aprobó cuentan; los que descartó, no.
function controlarTemas(posts) {
  const vistos = new Map(), repetidos = [];
  for (const p of posts) {
    const alts = Array.isArray(p.alternativas) ? p.alternativas : [];
    const elegida = p.eleccion && alts[p.eleccion.indice];
    const propositos = elegida ? [elegida.proposito] : alts.length ? alts.map((a) => a.proposito) : [p.proposito];
    for (const x of propositos) {
      const k = String((x && x.servicio) || '').trim().toLowerCase();
      if (!k) continue;
      if (vistos.has(k)) repetidos.push(`${p.dia}: «${x.servicio}» ya está en ${vistos.get(k)}`);
      else vistos.set(k, p.dia);
    }
  }
  return repetidos;
}

// La nota de la tarjeta la lee Juan: el propósito en palabras simples y, si hace falta, algo más.
function notaDe(p) {
  const x = p.proposito;
  if (!x || x.social || !x.pregunta) return p.nota || '';
  const punto = (s) => (/[?.]$/.test(String(s).trim()) ? String(s).trim() : `${String(s).trim()}.`);
  return [`Qué se pregunta la empresa: ${punto(x.pregunta)}`, `Qué servicio lo resuelve: ${punto(x.servicio)}`,
    `Qué se lleva: ${punto(x.resultado)}`, `De dónde sale: ${punto(x.fuente)}`, p.nota || ''].filter(Boolean).join(' ');
}

(async () => {
  const sinProposito = spec.posts.flatMap(controlarProposito);
  if (sinProposito.length) {
    throw new Error('Reglas «primero el propósito» y «cada día, tres placas» de la skill:\n- ' + sinProposito.join('\n- ') +
      '\nSi un tema no contesta las tres preguntas, no va: elegir otro.');
  }
  const repetidos = controlarTemas(spec.posts);
  if (repetidos.length) throw new Error('Temas repetidos en la semana (tienen que ser todos distintos):\n- ' + repetidos.join('\n- '));
  const posts = [];
  // LinkedIn recibe la versión cuadrada de cada placa (desde el 10/12/2026) y de cada video
  // (desde el 16/12/2026), ver scripts/linkedin-cuadrada.js. Si falta alguna, no se escribe el
  // documento: un post aprobado sin cuadrada saldría cortado en LinkedIn, que es lo que se
  // quiso arreglar.
  const sinCuadrada = [];
  const conAlternativas = spec.posts.flatMap((p) => [p, ...(p.alternativas || []).filter((a) => a.placa && !p.eleccion).map((a) => postDe(p, a))]);
  for (const p of conAlternativas) {
    const li = linkedinDe(p);
    if (li && li.error && li.video) {
      const mp4 = (p.video && p.video.archivo) || '<posts/AAAA-MM-DD-N.mp4>';
      sinCuadrada.push(`- ${p.dia}: ${li.error}.\n  node scripts/video-cuadrado.js ${mp4}`);
    } else if (li && li.error) {
      const ids = plantillasDe(p), slots = Array.isArray(p.slots) ? p.slots : (p.slots ? [p.slots] : []);
      const comandos = (p.imagenes || []).map((img, i) => `  node scripts/render.js --template ${ids[i] || '<plantilla>'} --out ${img} --cuadrada ` +
        `--slots '${JSON.stringify(slots[i] || {}).replace(/'/g, "'\\''")}'`);
      sinCuadrada.push(`- ${p.dia}: ${li.error}.\n${comandos.join('\n')}`);
    }
  }
  if (sinCuadrada.length) {
    throw new Error('Falta la versión cuadrada de LinkedIn (paso 4):\n' + sinCuadrada.join('\n') +
      '\nPlacas: renderizalas con los mismos slots (el comando de arriba rehace la vertical igual y le agrega la cuadrada). ' +
      'Video: el comando de arriba saca el video cuadrado y su tapa. ' +
      'Commitealas y pushealas, poné en info.media la URL del commit nuevo y volvé a correr esto.');
  }
  for (const p of spec.posts) {
    const esHorizontal = (p.redes || []).join(' ').toLowerCase().includes('linkedin')
      && !(p.redes || []).join(' ').toLowerCase().includes('instagram');
    const imagenes = await miniaturas(p.imagenes || [], esHorizontal ? 720 : 540);
    const ids = plantillasDe(p);
    // Una entrada por imagen, en el mismo orden: si una falla va `null` y el
    // panel esconde el botón de esa placa, sin correr las demás de lugar.
    const placas = [];
    for (const id of ids) placas.push(await placaDe(id));
    // Los slots con los que se renderizó cada placa: el panel se los pasa a
    // Claude como punto de partida cuando Juan pide regenerar. Si la rutina no
    // los anotó, el panel regenera igual, con el copy del posteo como contexto.
    const slots = Array.isArray(p.slots) ? p.slots : (p.slots ? [p.slots] : []);
    // Las tres placas del día, cada una con todo lo que necesita el panel para aprobarla sola.
    const alternativas = [];
    for (const a of p.alternativas || []) {
      const { placa, ...resto } = a;
      if (!placa) { alternativas.push(resto); continue; }
      const x = postDe(p, a), dibujos = [], cuadrada = p.eleccion ? null : linkedinDe(x);
      for (const id of plantillasDe(x)) dibujos.push(await placaDe(id));
      alternativas.push({ ...resto, armada: {
        plantilla: x.plantilla, slots: x.slots, placas: dibujos, imagenes: await miniaturas(x.imagenes, 720),
        info: { text: x.info.text, media: x.info.media, mediaAltText: x.info.mediaAltText },
        ...(cuadrada ? { linkedin: cuadrada } : {}),
      } });
    }
    posts.push({
      dia: p.dia, hora: p.hora, redes: p.redes || [], plantilla: p.plantilla || '',
      nota: notaDe(p), esStory: !!p.esStory,
      // Desde el 24/09/2026 la rutina no crea nada en Metricool: el post llega sin
      // id y el panel lo crea recién cuando Juan lo aprueba. `uuid` queda como
      // clave local (el nombre de la placa); el uuid de Metricool se guarda en
      // `mcUuid` al crearlo. Los posts viejos traen id y uuid de Metricool.
      id: p.id != null ? p.id : null,
      uuid: String(p.uuid || claveDe(p)),
      plannerUrl: p.plannerUrl || '',
      aprobado: !!p.aprobado,
      blogId: String(p.blogId || spec.blogId),
      info: limpiarInfo(p.info || {}),
      imagenes,
      placas,
      slots,
      // Semana con video: el MP4 va como asset del artifact (la página no puede cargar
      // archivos de otros dominios). `imagenes` sigue siendo la placa fija: es la tapa
      // del video en el panel y el respaldo si Metricool no acepta el video. `spec` es la
      // receta del video animado (video-animado.js): con ella el panel lo muestra y lo
      // regenera, y la reposición lo vuelve a grabar. `motion` (desde el 02/11/2026) es el
      // film de Motion ({ carpeta }): el panel regenera la placa y el texto, y el video lo
      // rehace la reposición (paso 7c).
      ...(p.video && p.video.asset ? { video: { asset: String(p.video.asset), archivo: p.video.archivo || '',
        ...(p.video.spec ? { spec: p.video.spec } : {}),
        ...(p.video.motion ? { motion: { carpeta: String(p.video.motion.carpeta || '') } } : {}) } } : {}),
      // Cada día llega con tres temas para que Juan elija en el panel: el video del jueves, por
      // texto ({ tipo, titulo, guion, texto, proposito, recomendada }), y las placas ya hechas
      // (`placa` en el JSON de la semana, `armada` en el documento). Elegir una placa la aprueba.
      // La elección queda en `eleccion`.
      ...(alternativas.length ? { alternativas, eleccion: p.eleccion || null } : {}),
      // La cuadrada para LinkedIn ({ media, documento, titulo, portada }): al aprobar, el panel
      // crea el post de Instagram con la vertical (o el Reel) y su gemelo de LinkedIn con esto.
      ...(linkedinDe(p) ? { linkedin: linkedinDe(p) } : {}),
    });
  }
  const doc = {
    semana: spec.semana,
    rango: spec.rango || '',
    blogId: String(spec.blogId),
    generado: new Date().toISOString(),
    posts,
  };
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(doc));
  const kb = Math.round(Buffer.byteLength(JSON.stringify(doc)) / 1024);
  console.log(`OK → ${path.resolve(outPath)} (${posts.length} posts, ${kb} KB)`);
  const porSubir = [...new Set(JSON.stringify(doc).match(/pendiente:[^"]+/g) || [])].map((x) => x.slice(10));
  if (porSubir.length) {
    console.log(`Falta subir ${porSubir.length} miniaturas de ${dirMiniaturas} con upload_asset y volver a correr con --assets: ${porSubir.join(', ')}`);
  }
  // La base del artifact rechaza documentos de más de ~256 KB con un "invalid-argument" que no dice
  // por qué (pasó el 28/09/2026 con un carrusel de 4 placas: 255 KB a calidad 0,82).
  if (kb > 240) console.error('⚠️ El documento pasa los 240 KB y la base lo puede rechazar: bajar la calidad o el ancho de las placas.');
})().catch((e) => { console.error('ERROR:', e.message || e); process.exit(1); });
