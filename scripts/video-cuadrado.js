#!/usr/bin/env node
// La versión cuadrada del video para LinkedIn (desde el 16/12/2026).
//
// Por qué: el feed de LinkedIn en la computadora muestra en cuadrado lo vertical. A las placas
// 4:5 les comía la volanta y el cierre (10/12/2026) y al Reel 9:16 del 11/12 le pasó lo mismo.
// Juan, 16/12/2026: «el formato de salida tiene que ser el de LinkedIn y el de Instagram de
// Instagram». Instagram sigue con el Reel vertical; LinkedIn recibe este cuadrado en un post
// aparte (scripts/linkedin-cuadrada.js arma los dos).
//
// Cómo: busca en todo el video la franja donde hay contenido (texto, íconos, gráficos, el logo
// del cierre), sin contar el fondo (el degradé, el isotipo de agua), y la lleva a 1080×1080 sin
// cortar nada:
//   - si la franja entra en 1080 px de alto, recorta un cuadrado de 1080×1080 a su alrededor:
//     el contenido queda del mismo tamaño que en el Reel;
//   - si no entra, achica la franja hasta 1080 de alto y completa los costados estirando el borde
//     del mismo video, desenfocado, para que el fondo siga de lado a lado.
// Cuenta lo que queda quieto en pantalla 0,4 s o más (o 2 s en el mismo lugar, aunque se mueva).
// No cuenta lo que sólo pasa (una cortina que barre, una tarjeta que sube) ni lo que en el Reel
// está pegado al borde de arriba o de abajo (una tarjeta que entra o asoma desde abajo, una foto
// a sangre): en el cuadrado entra desde el borde, igual que en el Reel.
// La portada (-portada.png, la tapa del Reel) se lleva con la misma franja, más lo que tenga
// ella fuera de esa franja, y va de tapa del video en LinkedIn.
//
//   node scripts/video-cuadrado.js posts/AAAA-MM-DD-N.mp4 [--portada <png>] [--out <mp4>]
//        [--hoja <jpg>] [--franja <desde>-<hasta>]
//
// Deja posts/AAAA-MM-DD-N-cuadrada.mp4 y, si existe posts/AAAA-MM-DD-N-portada.png,
// posts/AAAA-MM-DD-N-cuadrada-portada.png. Con --hoja guarda ocho cuadros del cuadrado en una
// tira, para mirarlo antes de subirlo. Avisa (AVISO) si en el cuadrado algo toca el borde de
// arriba o de abajo, o si algo pegado al borde del Reel quedó un buen rato fuera del cuadrado:
// en los dos casos hay que mirar la hoja. Si algo quedó cortado, --franja fija a mano la franja
// del Reel que tiene que entrar (en píxeles del Reel; --franja 0-1920 lo achica entero).
// VQ_DEBUG=1 muestra, cada 32 px del Reel, en cuántos cuadros hubo contenido quieto, suelto
// (quieto o de paso) y pegado al borde.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

let FFMPEG = 'ffmpeg';
try { FFMPEG = require('ffmpeg-static') || FFMPEG; } catch { /* el del sistema */ }

const LADO = 1080;          // el cuadrado de LinkedIn
const Q = 4;                // el análisis se hace a un cuarto del tamaño: alcanza para ver texto
const FPS_ANALISIS = 8;
const UMBRAL = 28;          // diferencia con el fondo desenfocado que ya es texto o un trazo
const MIN_PIXELES = 2;      // en una fila (a un cuarto), para contarla con contenido
const MIN_FUERTE = 6;       // y para que marque la franja: los dos cantos de una tarjeta no alcanzan
const MIN_SEGUNDOS = 0.4;   // lo que queda quieto menos que esto en una fila no marca la franja
const MARGEN = 72;          // aire arriba y abajo del contenido, en píxeles del Reel
const TOCA_SEGUNDOS = 0.75; // algo apoyado en el borde del cuadrado más que esto: puede estar cortado
const MOV_UMBRAL = 24;      // cambio de un píxel de un cuadro al siguiente que ya es movimiento
const MOV_FRACCION = 0.01;  // si cambia más del 1 % del cuadro, el cuadro se está moviendo
const LARGO_SEGUNDOS = 2;   // lo que está 2 s en la misma fila cuenta aunque se mueva (un titileo)

function ffmpeg(args, opciones = {}) {
  const r = spawnSync(FFMPEG, ['-hide_banner', ...args], { maxBuffer: 1 << 30, ...opciones });
  if (r.error) throw r.error;
  return r;
}

// Tamaño y duración, leídos de lo que imprime ffmpeg (ffmpeg-static no trae ffprobe).
function medir(archivo) {
  const r = ffmpeg(['-i', archivo]);
  const txt = String(r.stderr);
  const dim = txt.match(/Stream #\d+:\d+[^\n]*?: Video: [^\n]*?(\d{2,5})x(\d{2,5})/);
  const dur = txt.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!dim) throw new Error(`No pude leer el tamaño de ${archivo}`);
  const fps = txt.match(/Video: [^\n]*?([\d.]+) fps/);
  return {
    ancho: Number(dim[1]),
    alto: Number(dim[2]),
    segundos: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0,
    fps: fps ? Number(fps[1]) : 30,
    audio: /Stream #\d+:\d+[^\n]*: Audio:/.test(txt),
  };
}

// Filas con contenido: compara cada cuadro con su versión desenfocada. El degradé y el isotipo
// de agua casi no cambian al desenfocar; el texto y los trazos sí.
// Cada fila con contenido se anota de una de tres maneras en cada cuadro:
//   - pegado: el bloque de filas con contenido que arranca en el borde de arriba o en el de abajo
//     (algo que entra, asoma o va a sangre: en el cuadrado puede entrar desde el borde);
//   - quieto: el cuadro casi no cambió desde el anterior (con un píxel de tolerancia, para que un
//     acercamiento lento de cámara o un ícono que se dibuja sigan contando como quietos);
//   - de paso: el cuadro se está moviendo (una cortina que barre, una tarjeta que sube).
// Se mira el cuadro entero y no la fila: una tarjeta que sube deja iguales, fila por fila, sus
// costados.
function filasConContenido(archivo, { ancho, alto, esImagen }) {
  const w = Math.round(ancho / Q), h = Math.round(alto / Q);
  const W = 2 * w; // cada cuadro sale con el gris a la izquierda y la diferencia a la derecha
  const grafo = `[0:v]${esImagen ? '' : `fps=${FPS_ANALISIS},`}scale=${w}:${h}:flags=area,format=gray,split=3[a][b][g];` +
    '[b]gblur=sigma=6[c];[a][c]blend=all_mode=difference[d];[g][d]hstack=2';
  const r = ffmpeg(['-v', 'error', '-i', archivo, '-filter_complex', grafo, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']);
  if (r.status !== 0) throw new Error(`ffmpeg no pudo analizar ${archivo}: ${String(r.stderr).trim()}`);
  const buf = r.stdout;
  const cuadros = Math.floor(buf.length / (W * h));
  const quieto = new Uint32Array(h); // en cuántos cuadros tuvo contenido quieto cada fila
  const suelto = new Uint32Array(h); // contenido que no está pegado al borde, quieto o de paso
  const pegado = new Uint32Array(h);
  const tiene = new Uint8Array(h); // 0 nada, 1 algo (los cantos de una tarjeta), 2 contenido
  for (let c = 0; c < cuadros; c++) {
    const base = c * W * h;
    for (let y = 0; y < h; y++) {
      let n = 0;
      const fila = base + y * W + w;
      for (let x = 0; x < w; x++) if (buf[fila + x] > UMBRAL && ++n >= MIN_FUERTE) break;
      tiene[y] = n >= MIN_FUERTE ? 2 : n >= MIN_PIXELES ? 1 : 0;
    }
    let arriba = -1, abajo = h;
    if (tiene[0] || tiene[1]) { arriba = tiene[0] ? 0 : 1; while (arriba + 1 < h && tiene[arriba + 1]) arriba++; }
    if (tiene[h - 1] || tiene[h - 2]) { abajo = tiene[h - 1] ? h - 1 : h - 2; while (abajo > 0 && tiene[abajo - 1]) abajo--; }
    const quieta = c === 0 || cuadroQuieto(buf, base, base - W * h, w, W, h);
    for (let y = 0; y < h; y++) {
      if (!tiene[y]) continue;
      if (y <= arriba || y >= abajo) { pegado[y]++; continue; }
      if (tiene[y] < 2) continue;
      suelto[y]++;
      if (quieta) quieto[y]++;
    }
  }
  return { quieto, suelto, pegado, cuadros, h };
}

// ¿El cuadro está casi igual que el anterior? Cada píxel se compara con el más parecido de sus
// vecinos (±1) en el cuadro anterior, y se cuentan los que cambiaron.
function cuadroQuieto(buf, base, previo, w, W, h) {
  const tope = Math.round(w * h * MOV_FRACCION);
  let cambiados = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 1; x < w - 1; x++) {
      const v = buf[base + y * W + x];
      if (Math.abs(v - buf[previo + y * W + x]) <= MOV_UMBRAL) continue;
      let mejor = 255;
      for (let dy = -1; dy <= 1 && mejor > MOV_UMBRAL; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        const fila = previo + yy * W + x;
        for (let dx = -1; dx <= 1; dx++) {
          const d = Math.abs(v - buf[fila + dx]);
          if (d < mejor) mejor = d;
        }
      }
      if (mejor > MOV_UMBRAL && ++cambiados > tope) return false;
    }
  }
  return true;
}

const minimo = (esImagen) => (esImagen ? 1 : Math.max(2, Math.round(MIN_SEGUNDOS * FPS_ANALISIS)));

function perfil(nombre, { quieto, suelto, pegado, h }) {
  const filas = [];
  for (let y = 0; y < h; y += 8) {
    let q = 0, v = 0, p = 0;
    for (let k = y; k < Math.min(h, y + 8); k++) {
      q = Math.max(q, quieto[k]); v = Math.max(v, suelto[k]); p = Math.max(p, pegado[k]);
    }
    filas.push(`${String(y * Q).padStart(4)}:${String(q).padStart(4)}/${String(v).padStart(4)}/${String(p).padStart(3)}`);
  }
  console.error(`[VQ] ${nombre}: cuadros con contenido quieto/suelto/pegado al borde, cada 32 px del Reel`);
  for (let i = 0; i < filas.length; i += 5) console.error('[VQ]  ' + filas.slice(i, i + 5).join('  '));
}

// La franja [y0, y1) del Reel donde está todo lo que queda en pantalla, con su margen.
function franja(archivo, med, esImagen) {
  const filas = filasConContenido(archivo, { ...med, esImagen });
  if (process.env.VQ_DEBUG) perfil(path.basename(archivo), filas);
  const { quieto, suelto, pegado, cuadros, h } = filas;
  const min = minimo(esImagen);
  const largo = esImagen ? 1 : Math.round(LARGO_SEGUNDOS * FPS_ANALISIS);
  let a = -1, b = -1;
  for (let y = 0; y < h; y++) if (quieto[y] >= min || suelto[y] >= largo) { if (a < 0) a = y; b = y; }
  if (a < 0) return { y0: 0, y1: med.alto, cuadros, pegado, vacio: true };
  return {
    y0: Math.max(0, a * Q - MARGEN),
    y1: Math.min(med.alto, (b + 1) * Q + MARGEN),
    cuadros,
    pegado,
  };
}

// Cuántos segundos quedó afuera del cuadrado algo pegado al borde del Reel (lo más largo).
function pegadoAfuera(fr, p) {
  if (!fr.pegado) return 0;
  const desde = p.modo === 'recorte' ? p.arriba : fr.y0;
  const hasta = p.modo === 'recorte' ? p.arriba + LADO : fr.y1;
  let max = 0;
  fr.pegado.forEach((n, y) => { if ((y + 1) * Q <= desde || y * Q >= hasta) max = Math.max(max, n); });
  return max / FPS_ANALISIS;
}

// Cómo pasar la franja al cuadrado: recorte (si entra) o franja achicada con costados.
function plan(med, fr) {
  if (med.ancho !== LADO) throw new Error(`El video tiene ${med.ancho} de ancho; espero ${LADO} (el Reel de la rutina).`);
  const alto = fr.y1 - fr.y0;
  if (alto <= LADO) {
    const centro = (fr.y0 + fr.y1) / 2;
    const arriba = Math.round(Math.min(Math.max(centro - LADO / 2, 0), med.alto - LADO));
    return { modo: 'recorte', arriba, escala: 1, grafo: `[0:v]crop=${LADO}:${LADO}:0:${arriba}` };
  }
  let ancho = Math.floor((LADO * LADO / alto) / 4) * 4; // múltiplo de 4: los costados quedan pares
  const x = (LADO - ancho) / 2;
  const grafo = `[0:v]crop=${LADO}:${alto}:0:${fr.y0},split=2[f][b];` +
    `[f]scale=${ancho}:${LADO}:flags=lanczos[fg];` +
    `[b]scale=${ancho}:${LADO}:flags=bilinear,pad=${LADO}:${LADO}:${x}:0,` +
    `fillborders=left=${x}:right=${x}:mode=smear,gblur=sigma=24[bg];` +
    `[bg][fg]overlay=${x}:0`;
  return { modo: 'achicado', escala: ancho / LADO, ancho, x, grafo };
}

function hacerVideo(entrada, salida, med, p) {
  const r = ffmpeg(['-v', 'error', '-y', '-i', entrada,
    '-filter_complex', `${p.grafo},format=yuv420p[v]`, '-map', '[v]', ...(med.audio ? ['-map', '0:a:0', '-c:a', 'copy'] : ['-an']),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '17', '-g', '60',
    '-movflags', '+faststart', salida]);
  if (r.status !== 0) throw new Error(`ffmpeg no pudo armar ${salida}: ${String(r.stderr).trim()}`);
}

function hacerImagen(entrada, salida, p) {
  const r = ffmpeg(['-v', 'error', '-y', '-i', entrada, '-filter_complex', `${p.grafo}[v]`, '-map', '[v]', '-frames:v', '1', salida]);
  if (r.status !== 0) throw new Error(`ffmpeg no pudo armar ${salida}: ${String(r.stderr).trim()}`);
}

// Ocho cuadros del cuadrado en una tira, del primero al último (la firma incluida).
function hoja(video, salida) {
  const med = medir(video);
  const ultimo = Math.max(7, Math.floor(med.segundos * med.fps) - 2);
  const cuadros = Array.from({ length: 8 }, (_, i) => Math.round(i * ultimo / 7));
  const elegir = cuadros.map((n) => `eq(n\\,${n})`).join('+');
  const r = ffmpeg(['-v', 'error', '-y', '-i', video, '-vf', `select='${elegir}',scale=270:270,tile=8x1`,
    '-frames:v', '1', '-q:v', '4', salida]);
  if (r.status !== 0) throw new Error(`ffmpeg no pudo armar la hoja: ${String(r.stderr).trim()}`);
}

// ¿Algo del cuadrado toca el borde de arriba o de abajo? Sería contenido cortado.
function tocaBorde(archivo, esImagen) {
  const med = medir(archivo);
  const { suelto, pegado, h } = filasConContenido(archivo, { ...med, esImagen });
  const min = esImagen ? 1 : Math.round(TOCA_SEGUNDOS * FPS_ANALISIS);
  const toca = (y) => suelto[y] + pegado[y] >= min; // las dos filas del borde (8 px)
  const arriba = [0, 1].some(toca);
  const abajo = [h - 2, h - 1].some(toca);
  return arriba || abajo ? (arriba && abajo ? 'arriba y abajo' : arriba ? 'arriba' : 'abajo') : null;
}

const PEGADO_AVISO = 1.5; // segundos: más que esto afuera del cuadrado ya no es algo que pasa

function cuadrar({ video, portada, out, hojaOut, franjaFija }) {
  const med = medir(video);
  if (med.alto <= med.ancho) throw new Error(`${video} no es vertical (${med.ancho}×${med.alto}).`);
  if (franjaFija && !(franjaFija.y0 >= 0 && franjaFija.y1 <= med.alto && franjaFija.y1 > franjaFija.y0)) {
    throw new Error(`La franja ${franjaFija.y0}-${franjaFija.y1} no entra en el Reel (0-${med.alto}).`);
  }
  const fr = franjaFija || franja(video, med, false);
  const p = plan(med, fr);
  const salida = out || video.replace(/\.mp4$/i, '') + '-cuadrada.mp4';
  hacerVideo(video, salida, med, p);
  const res = { video: salida, franja: [fr.y0, fr.y1], modo: p.modo, escala: Number(p.escala.toFixed(3)), avisos: [] };
  const borde = tocaBorde(salida, false);
  if (borde) res.avisos.push(`en el video cuadrado algo toca el borde de ${borde}: mirá la hoja`);
  const afuera = pegadoAfuera(fr, p);
  if (afuera >= PEGADO_AVISO) {
    res.avisos.push(`algo pegado al borde del Reel (una foto a sangre, una tarjeta que asoma) quedó ${afuera.toFixed(1)} s ` +
      'fuera del cuadrado: mirá la hoja');
  }
  if (fr.vacio) res.avisos.push('no encontré contenido en el video: quedó el cuadro entero achicado');

  const tapa = portada || video.replace(/\.mp4$/i, '') + '-portada.png';
  if (fs.existsSync(tapa)) {
    const mt = medir(tapa);
    let unida = fr;
    if (!franjaFija) {
      const ft = franja(tapa, mt, true);
      if (!ft.vacio) unida = { y0: Math.min(fr.y0, ft.y0), y1: Math.max(fr.y1, ft.y1) };
    }
    const pt = plan(mt, unida);
    const salidaTapa = salida.replace(/\.mp4$/i, '') + '-portada.png';
    hacerImagen(tapa, salidaTapa, pt);
    res.portada = salidaTapa;
    const bt = tocaBorde(salidaTapa, true);
    if (bt) res.avisos.push(`en la portada cuadrada algo toca el borde de ${bt}`);
  } else if (portada) {
    throw new Error(`No existe la portada ${portada}.`);
  }
  if (hojaOut) { hoja(salida, hojaOut); res.hoja = hojaOut; }
  return res;
}

module.exports = { cuadrar, franja, plan, medir, hoja };

if (require.main === module) {
  const args = process.argv.slice(2);
  const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const portada = opcion('--portada');
  const out = opcion('--out');
  const hojaOut = opcion('--hoja');
  const fija = opcion('--franja');
  const [video] = args;
  const m = fija && fija.match(/^(\d+)-(\d+)$/);
  if (!video || !/\.mp4$/i.test(video) || (fija && !m)) {
    console.error('Uso: node scripts/video-cuadrado.js posts/AAAA-MM-DD-N.mp4 [--portada <png>] [--out <mp4>] ' +
      '[--hoja <jpg>] [--franja <desde>-<hasta>]');
    process.exit(1);
  }
  try {
    const franjaFija = m ? { y0: Number(m[1]), y1: Number(m[2]) } : undefined;
    const res = cuadrar({ video, portada, out, hojaOut, franjaFija });
    console.log(`OK → ${res.video} (${res.modo}, franja ${res.franja[0]}–${res.franja[1]} del Reel, escala ${res.escala})`);
    if (res.portada) console.log(`OK → ${res.portada} (tapa del video en LinkedIn)`);
    if (res.hoja) console.log(`Hoja: ${res.hoja}`);
    for (const a of res.avisos) console.log(`AVISO: ${a}`);
  } catch (e) {
    console.error(`ERROR: ${e.message}`);
    process.exit(1);
  }
}
