#!/usr/bin/env node
// LinkedIn recibe la versión cuadrada de la placa, en una publicación aparte (desde el 10/12/2026).
//
// Por qué: el feed de LinkedIn en la computadora muestra las imágenes 4:5 recortadas en
// cuadrado (le come ~135 px arriba y abajo a la placa) y las placas salían cortadas. Juan
// eligió que LinkedIn reciba la misma placa ensanchada a cuadrado; Instagram no cambia.
// Un post de Metricool tiene una sola `media` para todas sus redes, así que al aprobar el
// panel crea dos: el de Instagram, con la vertical, y su gemelo de LinkedIn, con la
// cuadrada, el mismo texto y la misma hora. En el panel sigue siendo una sola tarjeta.
//
// El post del panel lleva `linkedin: { media, documento, titulo }` (lo arma
// scripts/aprobacion-doc.js) y, una vez creado el gemelo, también su `id`, `mcUuid` y
// `plannerUrl`. Con más de una imagen (el carrusel) va como documento (PDF), que LinkedIn
// muestra página por página sin recortar. Los videos y los posts de una sola red no
// cambian: LinkedIn muestra los videos enteros.
//
// Como línea de comandos, arma lo que hay que mandarle a Metricool en la reposición
// (paso 7c de la skill), después de poner las URLs nuevas en el documento:
//
//   node scripts/linkedin-cuadrada.js <panel.json> <uuid del post>
//
// Imprime { instagram: {herramienta, args}, linkedin: {herramienta, args} } con
// herramienta = createScheduledPost | updateScheduledPost | null (nada que hacer).
// El panel (Dirección MDO) hace lo mismo en el navegador: si se cambia algo acá,
// cambiarlo también allá (función `infoLinkedin` del módulo de publicaciones).

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const REDES = (info) => new Set(((info && info.providers) || []).map((x) => x.network));
const esVideo = (u) => /\.(mp4|mov|m4v|webm)(\?|$)/i.test(String(u));

// ¿El post va a Instagram y LinkedIn con una placa (no un video)? Esos son los que llevan
// la cuadrada. Un post sólo de LinkedIn (las horizontales li-*) o sólo de Instagram, no.
function llevaCuadrada(p) {
  const redes = REDES(p && p.info);
  const media = (p && p.info && p.info.media) || [];
  return redes.has('instagram') && redes.has('linkedin') && media.length > 0 && !media.some(esVideo);
}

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
// Si falta un archivo, devuelve { error } con lo que hay que hacer.
function linkedinDe(p) {
  if (!llevaCuadrada(p)) return null;
  const media = p.info.media;
  const dada = p.linkedin && Array.isArray(p.linkedin.media) && p.linkedin.media.length ? p.linkedin.media : null;
  const lista = dada ? dada.slice() : media.map((u) => String(u).replace(/\.png(?=$|\?)/i, '-cuadrada.png'));
  const problemas = [];
  if (lista.length !== media.length) problemas.push(`trae ${lista.length} cuadradas para ${media.length} placas`);
  lista.forEach((u, i) => {
    if (u === media[i]) { problemas.push(`la imagen ${i + 1} no es PNG (${u})`); return; }
    const pt = partesDeUrl(u);
    if (!pt) return; // URL que no es del repo: se confía en ella
    if (!fs.existsSync(path.join(ROOT, pt.ruta))) { problemas.push(`falta ${pt.ruta}`); return; }
    if (/^[0-9a-f]{40}$/i.test(pt.ref) && enElCommit(pt.ref, pt.ruta) === false) {
      problemas.push(`${pt.ruta} no está en el commit ${pt.ref.slice(0, 7)} que usa la URL`);
    }
  });
  if (problemas.length) return { error: problemas.join('; ') };
  const documento = lista.length > 1;
  return Object.assign({ media: lista, documento }, documento ? { titulo: tituloDe(p) } : {});
}

module.exports = { llevaCuadrada, infoInstagram, infoLinkedin, linkedinDe, tituloDe };

if (require.main === module) {
  const [, , docPath, uuid] = process.argv;
  if (!docPath || !uuid) {
    console.error('Uso: node scripts/linkedin-cuadrada.js <panel.json> <uuid del post>');
    process.exit(1);
  }
  const doc = JSON.parse(fs.readFileSync(docPath, 'utf8'));
  const p = (doc.posts || []).find((x) => String(x.uuid) === String(uuid));
  if (!p) { console.error(`No hay un post con uuid ${uuid} en ${docPath}.`); process.exit(1); }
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
      : { herramienta: null, motivo: 'el post no lleva cuadrada (video, una sola red o un post viejo)' },
  };
  console.log(JSON.stringify(out, null, 2));
}
