#!/usr/bin/env node
// LinkedIn recibe la versión cuadrada de la pieza, en una publicación aparte: las placas desde
// el 10/12/2026 y los videos desde el 16/12/2026.
//
// Por qué: el feed de LinkedIn en la computadora muestra en cuadrado lo vertical. A las placas
// 4:5 les comía ~135 px arriba y abajo, y al Reel 9:16 del 11/12 le pasó lo mismo. Regla de
// Juan (16/12/2026): cada pieza sale siempre en el formato de su red, cuadrada para LinkedIn y
// vertical para Instagram, sin preguntarle. Un post de Metricool tiene una sola `media` para
// todas sus redes, así que al aprobar el panel crea dos: el de Instagram, con la vertical (o el
// Reel), y su gemelo de LinkedIn, con la cuadrada, el mismo texto y la misma hora. En el panel
// sigue siendo una sola tarjeta.
//
// El post del panel lleva `linkedin: { media, documento, titulo, portada }` y, una vez creado el
// gemelo, también su `id`, `mcUuid` y `plannerUrl`. Las placas cuadradas las saca
// `render.js --cuadrada` (…-cuadrada.png); el video cuadrado y su tapa, `video-cuadrado.js`
// (…-cuadrada.mp4 y …-cuadrada-portada.png, que va de `videoThumbnailUrl` en LinkedIn). Con más
// de una imagen (el carrusel) va como documento (PDF), que LinkedIn muestra página por página
// sin recortar. Los posts de una sola red no cambian.
//
// Como línea de comandos:
//
//   node scripts/linkedin-cuadrada.js <panel.json> <uuid del post>
//     arma lo que hay que mandarle a Metricool en la reposición (paso 7c de la skill), después
//     de poner las URLs nuevas en el documento. Imprime { instagram: {herramienta, args},
//     linkedin: {herramienta, args} } con herramienta = createScheduledPost |
//     updateScheduledPost | null (nada que hacer).
//
//   node scripts/linkedin-cuadrada.js --campo <panel.json> <uuid del post>
//     imprime el campo `linkedin` que le corresponde al post según su `info.media` (por ejemplo,
//     cuando la rutina sube el video del jueves): { media, documento, portada? }. Sale con error
//     si falta un archivo o no está en el commit de la URL.
//
// El panel (Dirección MDO) hace lo mismo en el navegador: si se cambia algo acá, cambiarlo
// también allá (función `infoLinkedin` del módulo de publicaciones).

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const REDES = (info) => new Set(((info && info.providers) || []).map((x) => x.network));
const esVideo = (u) => /\.(mp4|mov|m4v|webm)(\?|$)/i.test(String(u));

// ¿El post va a Instagram y LinkedIn con algo para mostrar (placas o el video)? Esos son los que
// llevan la cuadrada. Un post sólo de LinkedIn (las horizontales li-*) o sólo de Instagram, no.
function llevaCuadrada(p) {
  const redes = REDES(p && p.info);
  const media = (p && p.info && p.info.media) || [];
  return redes.has('instagram') && redes.has('linkedin') && media.length > 0;
}

// La cuadrada de cada archivo: x.png → x-cuadrada.png, x.mp4 → x-cuadrada.mp4.
const cuadradaDe = (u) => (esVideo(u)
  ? String(u).replace(/\.mp4(?=$|\?)/i, '-cuadrada.mp4')
  : String(u).replace(/\.png(?=$|\?)/i, '-cuadrada.png'));
// La tapa del video cuadrado: x-cuadrada.mp4 → x-cuadrada-portada.png.
const portadaDe = (u) => String(u).replace(/\.mp4(?=$|\?)/i, '-portada.png');

// El info del post de Instagram: el mismo, sin LinkedIn.
function infoInstagram(info) {
  const ig = JSON.parse(JSON.stringify(info || {}));
  ig.providers = (ig.providers || []).filter((x) => x.network !== 'linkedin');
  delete ig.linkedinData;
  return ig;
}

// El info del gemelo de LinkedIn: el mismo texto y la misma hora, con la cuadrada.
function infoLinkedin(info, linkedin) {
  const li = JSON.parse(JSON.stringify(info || {}));
  li.providers = [{ network: 'linkedin' }];
  delete li.instagramData;
  delete li.videoThumbnailUrl;
  delete li.videoCoverMilliseconds;
  li.media = (linkedin.media || []).slice();
  // El video lleva de tapa la portada cuadrada (la del Reel es 9:16).
  if (linkedin.portada) li.videoThumbnailUrl = String(linkedin.portada);
  // La cuadrada dice lo mismo que la vertical: el mismo texto alternativo.
  li.mediaAltText = li.media.map((_, i) => String(((info && info.mediaAltText) || [])[i] || ''));
  li.linkedinData = Object.assign({ type: 'post', previewIncluded: true },
    linkedin.documento ? { publishImagesAsPDF: true, documentTitle: String(linkedin.titulo || 'MDO Consultores').slice(0, 100) } : {});
  return li;
}

// Título del documento (sólo carruseles): el que mandó la rutina o la primera línea del texto.
function tituloDe(p) {
  if (p.linkedin && p.linkedin.titulo) return String(p.linkedin.titulo).slice(0, 100);
  const linea = String((p.info && p.info.text) || '').split('\n').map((s) => s.trim()).find(Boolean) || p.nota || 'MDO Consultores';
  if (linea.length <= 100) return linea;
  return linea.slice(0, 100).replace(/\s+\S*$/, '') + '…';
}

// raw.githubusercontent.com/<dueño>/<repo>/<ref>/<ruta> → { ref, ruta }
function partesDeUrl(u) {
  const m = String(u).match(/^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/([^/]+)\/([^?#]+)/);
  return m ? { ref: m[1], ruta: decodeURIComponent(m[2]) } : null;
}

function enElCommit(sha, ruta) {
  try { execFileSync('git', ['-C', ROOT, 'cat-file', '-e', sha], { stdio: 'ignore' }); } catch { return null; } // commit desconocido acá
  try { execFileSync('git', ['-C', ROOT, 'cat-file', '-e', `${sha}:${ruta}`], { stdio: 'ignore' }); return true; } catch { return false; }
}

// Lo que va en el campo `linkedin` del post del panel, o null si el post no lleva cuadrada.
// Si falta un archivo, devuelve { error } con lo que hay que hacer. Con { derivar: true } no usa
// el `linkedin.media` que ya tenga el post: lo saca de nuevo de `info.media` (la reposición).
function linkedinDe(p, { derivar = false } = {}) {
  if (!llevaCuadrada(p)) return null;
  const media = p.info.media;
  const video = media.some(esVideo);
  const dada = !derivar && p.linkedin && Array.isArray(p.linkedin.media) && p.linkedin.media.length ? p.linkedin.media : null;
  const lista = dada ? dada.slice() : media.map(cuadradaDe);
  const problemas = [];
  const revisar = (u, que) => {
    const pt = partesDeUrl(u);
    if (!pt) return; // URL que no es del repo: se confía en ella
    if (!fs.existsSync(path.join(ROOT, pt.ruta))) { problemas.push(`falta ${pt.ruta}`); return; }
    if (/^[0-9a-f]{40}$/i.test(pt.ref) && enElCommit(pt.ref, pt.ruta) === false) {
      problemas.push(`${pt.ruta} no está en el commit ${pt.ref.slice(0, 7)} que usa la URL${que ? ` (${que})` : ''}`);
    }
  };
  if (lista.length !== media.length) problemas.push(`trae ${lista.length} cuadradas para ${media.length} archivos`);
  lista.forEach((u, i) => {
    if (u === media[i]) { problemas.push(`el archivo ${i + 1} no es PNG ni MP4 (${u})`); return; }
    revisar(u);
  });
  // La tapa: si el Reel lleva portada, el video cuadrado lleva la suya.
  let portada = null;
  if (video) {
    const tapaReel = (p.info.instagramData && p.info.instagramData.videoThumbnailUrl) || p.info.videoThumbnailUrl;
    portada = (!derivar && p.linkedin && p.linkedin.portada) || (tapaReel ? portadaDe(lista[0]) : null);
    if (portada) revisar(portada, 'la tapa');
  }
  if (problemas.length) return { error: problemas.join('; '), video };
  const documento = !video && lista.length > 1;
  return Object.assign({ media: lista, documento }, documento ? { titulo: tituloDe(p) } : {}, portada ? { portada } : {});
}

module.exports = { llevaCuadrada, infoInstagram, infoLinkedin, linkedinDe, tituloDe, cuadradaDe, portadaDe };

if (require.main === module) {
  const args = process.argv.slice(2);
  const campo = args[0] === '--campo';
  if (campo) args.shift();
  const [docPath, uuid] = args;
  if (!docPath || !uuid) {
    console.error('Uso: node scripts/linkedin-cuadrada.js [--campo] <panel.json> <uuid del post>');
    process.exit(1);
  }
  const doc = JSON.parse(fs.readFileSync(docPath, 'utf8'));
  const p = (doc.posts || []).find((x) => String(x.uuid) === String(uuid));
  if (!p) { console.error(`No hay un post con uuid ${uuid} en ${docPath}.`); process.exit(1); }
  if (campo) {
    const li = linkedinDe(p, { derivar: true });
    if (!li) { console.error('Este post no lleva cuadrada (va a una sola red o no tiene media).'); process.exit(1); }
    if (li.error) {
      console.error(`ERROR: ${li.error}.`);
      console.error(li.video
        ? 'Sacá el video cuadrado con node scripts/video-cuadrado.js <el MP4>, commitealo y pushealo, y poné en info.media la URL de ese commit.'
        : 'Renderizá la cuadrada con render.js --cuadrada (mismos slots), commiteala y pusheala, y poné en info.media la URL de ese commit.');
      process.exit(1);
    }
    console.log(JSON.stringify(li, null, 2));
    process.exit(0);
  }
  const blogId = String(p.blogId || doc.blogId);
  const fecha = p.info && p.info.publicationDate && p.info.publicationDate.dateTime;
  const aprobado = !!p.aprobado;
  const estado = (info) => {
    info.draft = !aprobado; info.autoPublish = aprobado;
    if (info.instagramData) info.instagramData.autoPublish = aprobado;
    return info;
  };
  const accion = (id, mcUuid, info) => id != null && id !== ''
    ? { herramienta: 'updateScheduledPost', args: { blogId, id: String(id), uuid: String(mcUuid), info: estado(info) } }
    : aprobado ? { herramienta: 'createScheduledPost', args: { blogId, date: fecha + '-03:00', info: estado(info) } }
    : { herramienta: null, motivo: 'sin aprobar y todavía no está en Metricool: queda en el panel' };
  const conGemelo = !!(p.linkedin && Array.isArray(p.linkedin.media) && p.linkedin.media.length);
  const out = {
    instagram: accion(p.id, p.mcUuid || p.uuid, conGemelo ? infoInstagram(p.info) : JSON.parse(JSON.stringify(p.info))),
    linkedin: conGemelo ? accion(p.linkedin.id, p.linkedin.mcUuid, infoLinkedin(p.info, p.linkedin))
      : { herramienta: null, motivo: 'el post no lleva cuadrada (una sola red o un post viejo)' },
  };
  console.log(JSON.stringify(out, null, 2));
}
