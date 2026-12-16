#!/usr/bin/env node
// Prepara la reposición de las placas que Juan regeneró desde el panel.
//
// Cuando Juan acepta una versión nueva en Dirección MDO → Publicaciones, el panel
// anota en el documento `paneles/publicaciones` el campo `pendienteImagen` con los
// slots nuevos (y si el post ya estaba en Metricool, le cambia el texto y lo deja
// en pausa). Si Juan lo aprueba, queda `aprobado: true` esperando la placa.
// La imagen no puede viajar sola desde la página. Este script hace la parte local:
//
//   node scripts/reponer-placas.js <panel.json> <salida-plan.json>
//
// Para cada post con `pendienteImagen` que todavía no salió:
//   - renderiza el PNG nuevo (y el MP4 si el post era el video de la semana),
//     con un nombre nuevo para que Metricool no use la copia vieja de su caché.
//     El video de receta (formato del 07/10/2026) se graba con video-animado.js y
//     la receta nueva que mandó el panel (`pendienteImagen.video`); el de antes,
//     la placa animada, con video.js. El video de Motion (`video.motion`, desde el
//     02/11/2026) no se graba acá: el plan lo marca y la rutina rehace el film con
//     los textos nuevos y el pedido de Juan (paso 7c);
//   - arma la miniatura JPEG que muestra el panel;
//   - si el post lleva la versión cuadrada para LinkedIn (`linkedin`, desde el 10/12/2026),
//     la vuelve a sacar junto con cada placa nueva (…-cuadrada.png). Si el post es el video
//     (desde el 16/12/2026), LinkedIn recibe el video cuadrado (…-cuadrada.mp4, con su tapa
//     …-cuadrada-portada.png) que saca video-cuadrado.js: acá mismo para el video de receta;
//     el de Motion, la rutina después de grabarlo. El plan dice si el gemelo de LinkedIn ya
//     está en Metricool (`linkedin.id`) para actualizarlo también.
// Escribe un plan con lo que falta hacer afuera (push, Metricool, base del panel).
// Lo usa la rutina "MDO - Automatizaciones Redes" en cada pasada (paso 7c de la skill).
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { render, rutaCuadrada } = require('./render');

const [, , docPath, planPath] = process.argv;
if (!docPath || !planPath) {
  console.error('Uso: node scripts/reponer-placas.js <panel.json> <salida-plan.json>');
  process.exit(1);
}
const ROOT = path.resolve(__dirname, '..');
const doc = JSON.parse(fs.readFileSync(docPath, 'utf8'));
const ahora = Date.now();

async function miniatura(browser, abs, ancho) {
  const page = await browser.newPage();
  try {
    await page.setContent('<canvas id="c"></canvas>');
    const b64 = fs.readFileSync(abs).toString('base64');
    return await page.evaluate(async (src, w) => {
      const img = new Image();
      await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = src; });
      const c = document.getElementById('c');
      c.width = w; c.height = Math.round(img.naturalHeight * w / img.naturalWidth);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    }, 'data:image/png;base64,' + b64, ancho);
  } finally { await page.close(); }
}

(async () => {
  const plan = { generado: new Date().toISOString(), reponer: [], saltados: [] };
  const pendientes = (doc.posts || []).filter((p) => p.pendienteImagen);
  if (!pendientes.length) {
    fs.writeFileSync(planPath, JSON.stringify(plan, null, 2));
    console.log('Nada para reponer.');
    return;
  }
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    for (const p of pendientes) {
      const f = p.info && p.info.publicationDate && p.info.publicationDate.dateTime;
      const sale = f ? new Date(f + '-03:00').getTime() : 0;
      if (sale && sale < ahora) {
        plan.saltados.push({ uuid: p.uuid, dia: p.dia, motivo: 'ya salió: Metricool no deja cambiar lo publicado' });
        continue;
      }
      const pi = p.pendienteImagen;
      const fecha = (f || '').slice(0, 10) || 'sin-fecha';
      const sello = new Date().toISOString().slice(5, 16).replace(/[-:T]/g, '');
      const archivos = [], miniaturas = [];
      const redes = (p.redes || []).join(' ').toLowerCase();
      const ancho = redes.includes('linkedin') && !redes.includes('instagram') ? 720 : 540;
      const conLinkedin = !!(p.linkedin && Array.isArray(p.linkedin.media) && p.linkedin.media.length);
      const esVideo = !!(p.video && p.video.asset);
      const cuadradas = [];
      let portadaCuadrada = null;
      for (let i = 0; i < (pi.plantillas || []).length; i++) {
        const rel = `posts/${fecha}-${pi.plantillas[i]}-regen-${sello}${pi.plantillas.length > 1 ? '-' + (i + 1) : ''}.png`;
        // En un post de video la placa es la tapa del panel: a LinkedIn va el video cuadrado.
        const relCuadrada = conLinkedin && !esVideo ? rutaCuadrada(rel) : null;
        await render({ template: pi.plantillas[i], slots: pi.slots[i], outPath: path.join(ROOT, rel),
          cuadrada: relCuadrada ? path.join(ROOT, relCuadrada) : null });
        archivos.push(rel);
        if (relCuadrada) cuadradas.push(relCuadrada);
        miniaturas.push(await miniatura(browser, path.join(ROOT, rel), ancho));
      }
      let video = null;
      if (p.video && p.video.asset && p.video.motion) {
        // Film de Motion: lo rehace la rutina (no hay receta que grabar). El plan lleva dónde
        // está el film, qué pidió Juan y dónde tiene que quedar el MP4 nuevo con su portada.
        const rel = archivos[0].replace(/\.png$/, '.mp4');
        video = { motion: true, carpeta: p.video.motion.carpeta || null, pedido: pi.pedido || '', archivo: rel,
          portada: rel.replace(/\.mp4$/, '-portada.png'), assetViejo: p.video.asset };
        if (conLinkedin) {
          // El video cuadrado de LinkedIn sale del film grabado: node scripts/video-cuadrado.js <archivo>.
          cuadradas.push(rel.replace(/\.mp4$/, '-cuadrada.mp4'));
          portadaCuadrada = rel.replace(/\.mp4$/, '-cuadrada-portada.png');
        }
        console.error(`MOTION: ${p.dia}: rehacer el film ${video.carpeta || '(sin carpeta: escribirlo de nuevo)'} con los textos ` +
          `nuevos${pi.pedido ? ` y el pedido «${pi.pedido}»` : ''}, y grabarlo en ${rel} (paso 7c)` +
          `${conLinkedin ? `; después, node scripts/video-cuadrado.js ${rel} (el cuadrado de LinkedIn)` : ''}.`);
      } else if (p.video && p.video.asset) {
        const rel = archivos[0].replace(/\.png$/, '.mp4');
        const receta = pi.video || p.video.spec || null;
        let r;
        if (receta) {
          // Si el panel no mandó receta nueva, se graba la que ya tenía: avisar, porque el texto
          // del post pudo cambiar y el video seguiría diciendo lo de antes.
          if (!pi.video) console.error(`AVISO: ${p.dia}: el panel no mandó una receta nueva para el video; se graba la anterior. Revisar que diga lo mismo que la placa nueva.`);
          const { videoAnimado } = require('./video-animado');
          r = await videoAnimado({ spec: receta, outPath: path.join(ROOT, rel) });
          for (const a of r.avisos || []) console.error(`AVISO: ${p.dia}: ${a}`);
        } else {
          const { video: grabar } = require('./video');
          r = await grabar({ template: pi.plantillas[0], slots: pi.slots[0], outPath: path.join(ROOT, rel) });
        }
        // La portada (el cuadro 9:16 completo) es la tapa del Reel: videoThumbnailUrl.
        video = { archivo: rel, portada: r.portada ? path.relative(ROOT, r.portada) : null, assetViejo: p.video.asset,
          ...(receta ? { spec: receta } : {}) };
        if (conLinkedin) {
          const { cuadrar } = require('./video-cuadrado');
          const c = cuadrar({ video: path.join(ROOT, rel), ...(r.portada ? { portada: r.portada } : {}) });
          for (const a of c.avisos) console.error(`AVISO: ${p.dia}: ${a}`);
          cuadradas.push(path.relative(ROOT, c.video));
          portadaCuadrada = c.portada ? path.relative(ROOT, c.portada) : null;
        }
      }
      plan.reponer.push({
        uuid: p.uuid, id: p.id, mcUuid: p.mcUuid || (p.id != null ? p.uuid : null),
        blogId: p.blogId, dia: p.dia, esStory: !!p.esStory,
        // Qué hacer en Metricool (paso 7c de la skill):
        //   enMetricool false + aprobado true  → createScheduledPost, ya programado
        //   enMetricool false + aprobado false → nada: sólo se actualiza el panel
        //   enMetricool true                   → updateScheduledPost con la media nueva,
        //                                        programado si aprobado, borrador si no
        enMetricool: p.id != null && p.id !== '',
        aprobado: !!(p.aprobado || pi.estabaAprobado),
        publicacion: f || null,
        archivos, miniaturas, video,
        // El gemelo de LinkedIn (versión cuadrada): `archivos` va a `linkedin.media` del post y,
        // si es video, `portada` a `linkedin.portada` (la tapa del video en LinkedIn).
        // Si ya está en Metricool (id), se actualiza con la cuadrada nueva igual que el de
        // Instagram; si no, se crea junto con él cuando el post está aprobado.
        ...(conLinkedin ? { linkedin: { archivos: cuadradas, ...(portadaCuadrada ? { portada: portadaCuadrada } : {}),
          id: p.linkedin.id != null ? p.linkedin.id : null,
          mcUuid: p.linkedin.mcUuid || null, enMetricool: p.linkedin.id != null && p.linkedin.id !== '' } } : {}),
      });
      console.log(`${p.dia} (${pi.plantillas.join(', ')}) → ${archivos.join(', ')}${cuadradas.length ? ' + ' + cuadradas.join(', ') : ''}` +
        `${video ? ' + ' + video.archivo + (video.portada ? ' + ' + video.portada : '') : ''}`);
    }
  } finally { await browser.close(); }
  fs.writeFileSync(planPath, JSON.stringify(plan, null, 2));
  console.log(`Plan → ${path.resolve(planPath)} · ${plan.reponer.length} para reponer, ${plan.saltados.length} ya salidos`);
})().catch((e) => { console.error('ERROR:', e.message || e); process.exit(1); });
