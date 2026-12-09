#!/usr/bin/env node
// Revisión final del video de la semana (desde el 09/12/2026). Juan, al aprobar el Reel del 11/12:
// «agregale un paso a la generación de video de revisión de animaciones, que sean más prolijas,
// revisión de errores». Va después de grabar con motion-video.js y antes de subir el video al panel.
//
// Mira el film cuadro por cuadro (30 por segundo) con el mismo reproductor que lo grabó, y el MP4 que
// salió. Separa lo que hay que corregir (ERROR) de lo que hay que mirar y decidir (AVISO):
//   ARCHIVO    largo, tamaño, cuadros por segundo, códec, pista muda, peso, que el MP4 sea la grabación
//              de ese film, lo que avisó el reproductor.
//   TEXTO      las frases que eligió Juan, tal cual; el gancho al arrancar; el tiempo para leer cada
//              frase; la voz del estudio (revisar-textos.js); tildes, números y siglas.
//   ANIMACIÓN  lo que aparece o desaparece de golpe, salta, parpadea, tiembla, se traba un cuadro o
//              frena en seco; textos que se pisan o se cruzan al cambiar de escena; textos que se dejan
//              de ver un momento porque toman el color del fondo; costuras y cortes secos entre escenas;
//              cuadros que el MP4 repite; quietudes largas; el final quieto con el logo.
//              Antes de informar un golpe o un salto lo confirma en el cuadro grabado: que eso se vea y
//              que la pantalla cambie de una vez más que el movimiento que ya había (golpeEnPantalla).
//   ORDEN      textos cortados, fuera de la zona segura o fuera de su caja; letra chica; letras o
//              colores que no son de la marca; más de tres tamaños de letra; cajas casi alineadas.
//   PORTADA    que agarre una frase entera, quieta y sin textos a medio aparecer; si no, sugiere un segundo.
// Además deja, para mirar con Read: la hoja de todo el video (un cuadro cada 0,5 s), la de cada cambio
// de escena (de a 0,1 s), la de los momentos marcados (cuadro por cuadro) y los textos en pantalla.
//
// Uso:
//   node scripts/revisar-video.js --film posts/AAAA-MM-DD-N-motion --mp4 posts/AAAA-MM-DD-N.mp4
//        [--guion '["frase 1", "frase 2", "frase 3", "frase 4"]' | --guion archivo.json]
//        [--portada posts/AAAA-MM-DD-N-portada.png | --portada-t 2.4] [--largo 12-15] [--dir out/revision]
// Sale con código 1 si hay algún ERROR. El informe completo queda en <dir>/informe.json.
// Con REV_DEBUG=1 muestra en stderr cada golpe o salto candidato y cómo se midió (para ajustar umbrales).
// Calibrado el 09/12/2026 con los videos del 27/11, 04/12 y 11/12 y con errores metidos a propósito.

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const FFMPEG = require('ffmpeg-static');
const mv = require('./motion-video.js');
const { revisar } = require('./revisar-textos.js');

const ROOT = path.resolve(__dirname, '..');
const FPS = 30;

// ---------------------------------------------------------------------------------------------
// Umbrales. Salen de las reglas de la skill (paso 4c) y de lo que Juan marcó en los videos.
const U = {
  zonaArriba: 250, zonaAbajo: 1500, zonaDerecha: 960,   // tabla del paso 4c, fila c
  letraMin: 40,                                           // fila b: nada por debajo de 40 px
  tamanosMax: 3,                                          // Juan, 30/11: «dos o tres tamaños de letra»
  casiAlineado: [3, 16],                                  // px: más que un error de redondeo, menos que una sangría
  ganchoEmpieza: 0.5, ganchoEntero: 1.5,                  // el gancho: arranca enseguida y se lee entero ya
  palabrasPorSegundo: 5,                                  // lectura rápida en el celular
  palabrasMax: 60,                                        // regla del video: no más de 60 palabras
  logoMin: 2.5, finalQuietoMin: 1.5,                      // la firma: el logo a la vista y quieto al final
  quietoMax: 4,                                           // fila f: nada quieto más de ~4 s
  contrasteNoSeVe: 1.35, contrasteSeVe: 2, contrasteFrase: 1.8, // letra contra fondo (1 = mismo color)
  // El MP4, en diferencia media entre cuadros (gris, 0 a 255): el ruido del códec entre dos cuadros iguales
  // da 0,01 a 0,05; un fundido entre escenas, de 2 a 8 por cuadro; un corte seco, 10 o más de una vez.
  mp4Quieto: 0.1, mp4Repetido: 0.05, mp4Movimiento: 0.4, corteBrusco: 8,
  golpeSeVe: 3, golpeCambia: 0.5,                         // un golpe en pantalla: se ve y la zona cambia de una vez
};

function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, '');
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    a[k] = v;
  }
  return a;
}

const fmt = (t) => (Math.round(t * 100) / 100).toFixed(2).replace('.', ',');
const seg = (t) => fmt(t) + ' s';
const rango = (a, b) => (b - a < 0.05 ? seg(a) : `${fmt(a)}–${fmt(b)} s`);
const norm = (s) => String(s == null ? '' : s).normalize('NFC').replace(/[    ]/g, ' ')
  .replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const palabras = (s) => norm(s).split(' ').filter((x) => /[\p{L}\p{N}]/u.test(x));
const corto = (s, n = 40) => { const x = norm(s); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
const px = (n) => Math.round(n) + ' px';

// ---------------------------------------------------------------------------------------------
// Lo que corre adentro de la página del reproductor: para cada momento, lleva el film a ese segundo y
// anota cada cosa que se ve (posición en px del film, opacidad efectiva, escala) y cada texto.
// La caja de un texto es la de su tinta: sin el aire de arriba y de abajo que la letra trae de fábrica,
// para que dos renglones apretados no cuenten como textos que se pisan.
async function recolectar(tiempos, ancho) {
  const A = window.__animation;
  const ifr = document.querySelector('iframe[data-animation-film]');
  const R = window.__rev || (window.__rev = { ids: new WeakMap(), el: new Map(), n: 0, colores: new Set(), lineas: new Map() });
  const SALTEAR = new Set(['STYLE', 'SCRIPT', 'DEFS', 'LINEARGRADIENT', 'RADIALGRADIENT', 'STOP', 'CLIPPATH',
    'MASK', 'TITLE', 'DESC', 'FILTER', 'PATTERN', 'SYMBOL', 'METADATA', 'BR']);
  const FORMAS = new Set(['path', 'line', 'rect', 'circle', 'ellipse', 'polyline', 'polygon']);
  const alfa = (c) => {
    if (!c || c === 'transparent' || c === 'none') return 0;
    const m = c.match(/^(?:rgba?|color)\(([^)]*)\)/);
    if (!m) return 1;
    const p = m[1].replace(/^srgb\s+/, '').split(/[\s,/]+/).filter(Boolean);
    return p.length > 3 ? parseFloat(p[3]) : 1;
  };
  const r1 = (n) => Math.round(n * 10) / 10;
  const salida = [];
  for (const t of tiempos) {
    await A.seek(t);
    const d = ifr.contentDocument, w = ifr.contentWindow;
    const stage = d.getElementById('stage');
    const S = stage.getBoundingClientRect();
    const k = ancho / S.width;
    const est = new Map();
    const cs = (el) => { let c = est.get(el); if (!c) { c = w.getComputedStyle(el); est.set(el, c); } return c; };
    const ops = new Map();
    const opDe = (el) => {
      if (!el || el === stage) return 1;
      if (ops.has(el)) return ops.get(el);
      const c = cs(el);
      let o = c.display === 'none' || c.visibility === 'hidden' ? 0 : parseFloat(c.opacity);
      if (o > 0) o *= opDe(el.parentElement);
      ops.set(el, o);
      return o;
    };
    const caja = (r) => [r1((r.left - S.left) * k), r1((r.top - S.top) * k), r1(r.width * k), r1(r.height * k)];
    const grande = (r) => r.width * r.height >= 0.9 * S.width * S.height;
    const pintado = (el) => {
      const c = cs(el);
      return alfa(c.backgroundColor) > 0.01 || (c.backgroundImage && c.backgroundImage !== 'none') ||
        ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(c['border' + s + 'Width']) > 0 &&
          c['border' + s + 'Style'] !== 'none' && alfa(c['border' + s + 'Color']) > 0.01);
    };
    const clase = (el) => (el.getAttribute('class') || '').trim().replace(/\s+/g, ' ');
    const fr = { t, h: [], o: [], b: [], nuevos: [], colores: [], lineas: [] };
    const color = (c, id) => { if (c && c !== 'none' && !c.startsWith('url(') && alfa(c) > 0.02 && !R.colores.has(c)) { R.colores.add(c); fr.colores.push([c, id]); } };
    const colores = (el, id, kind) => {
      const c = cs(el);
      if (kind === 't' || kind === 'i') color(c.color, id);
      if (kind === 's' || kind === 'i') { color(c.stroke, id); color(c.fill, id); }
      if (kind === 'o' || kind === 'g' || (kind === 't' && pintado(el))) {
        color(c.backgroundColor, id);
        for (const x of (c.backgroundImage || '').match(/(?:rgba?|color)\([^()]*\)/g) || []) color(x, id);
        for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(c['border' + s + 'Width']) > 0) color(c['border' + s + 'Color'], id);
      }
    };
    const idDe = (el, alta) => {
      let id = R.ids.get(el);
      if (!id && alta) { id = ++R.n; R.ids.set(el, id); R.el.set(id, el); fr.nuevos.push([id, alta(id)]); }
      return id;
    };
    const propios = (el) => [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    const rg = d.createRange();
    const rectTexto = (nodos) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const n of nodos) {
        rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) {
          if (r.width < 0.5 || r.height < 0.5) continue;
          x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top + 0.2 * r.height);
          x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom - 0.1 * r.height);
        }
      }
      return x0 === Infinity ? null : { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
    };
    const bloqueDe = new Map();
    const bloque = (el) => {
      if (bloqueDe.has(el)) return bloqueDe.get(el);
      let b = el;
      while (b.parentElement && b.parentElement !== stage && cs(b).display.startsWith('inline')) b = b.parentElement;
      bloqueDe.set(el, b);
      return b;
    };
    const ancestro = (el, prueba) => {
      for (let a = el.parentElement; a && a !== stage; a = a.parentElement) if (prueba(a)) return a;
      return null;
    };
    const bloques = new Map();
    const puestos = new Set();
    for (const el of stage.querySelectorAll('*')) {
      const tag = el.tagName.toUpperCase();
      if (SALTEAR.has(tag)) continue;
      let kind;
      let raiz = null;
      if (el.ownerSVGElement) { raiz = el.ownerSVGElement; while (raiz.ownerSVGElement) raiz = raiz.ownerSVGElement; }
      if (raiz) {
        if (!(/\bart\b/.test(clase(raiz)) || grande(raiz.getBoundingClientRect())) || !FORMAS.has(el.tagName.toLowerCase())) continue;
        kind = 's';
      } else if (tag === 'SVG') {
        if (/\bart\b/.test(clase(el)) || grande(el.getBoundingClientRect())) continue;
        kind = /\blogo-svg\b/.test(clase(el)) ? 'l' : 'i';
      } else if (tag === 'IMG') kind = 'f';
      else if (propios(el).length) kind = 't';
      else if (pintado(el)) kind = grande(el.getBoundingClientRect()) ? 'g' : 'o';
      else continue;
      const op = opDe(el);
      const id = idDe(el, (nid) => {
        const c = cs(el);
        const info = { k: kind, tag: el.tagName.toLowerCase(), cls: clase(el).slice(0, 60) };
        if (kind === 't') {
          const fam = c.fontFamily.split(',')[0].replace(/["']/g, '').trim();
          info.texto = propios(el).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
          info.fam = fam;
          info.tam = parseFloat(c.fontSize);
          info.carga = d.fonts.check(`${c.fontSize} "${fam}"`);
          info.pint = pintado(el);
          const b = bloque(el);
          info.bloque = b === el ? nid : idDe(b, () => ({ k: 'b', tag: b.tagName.toLowerCase(), cls: clase(b).slice(0, 60) }));
          const cj = ancestro(el, (a) => pintado(a) && !grande(a.getBoundingClientRect()));
          info.caja = cj ? idDe(cj, () => ({ k: 'o', tag: cj.tagName.toLowerCase(), cls: clase(cj).slice(0, 60) })) : 0;
          const rc = ancestro(el, (a) => cs(a).overflowX !== 'visible' || cs(a).overflowY !== 'visible');
          info.recorte = rc ? idDe(rc, () => ({ k: 'c', tag: rc.tagName.toLowerCase(), cls: clase(rc).slice(0, 60) })) : 0;
        }
        if (kind === 'o' || kind === 'i' || kind === 'f' || kind === 'l') {
          const tx = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
          if (tx) info.texto = tx.slice(0, 40);
        }
        if (kind !== 't' && el.parentElement) info.pcls = clase(el.parentElement).split(' ')[0];
        return info;
      });
      if (op < 0.005) continue;
      colores(el, id, kind);
      if (kind === 'g') continue;
      const r = el.getBoundingClientRect();
      if (kind === 't') {
        const rt = rectTexto(propios(el));
        if (!rt) continue;
        const sc = el.offsetWidth > 0 ? r.width * k / el.offsetWidth : 1;
        fr.h.push([id, ...caja(rt), +op.toFixed(3), +sc.toFixed(4), propios(el).reduce((s2, nd) => s2 + nd.textContent.trim().length, 0)]);
        if (pintado(el)) { fr.o.push([id, ...caja(r), +op.toFixed(3)]); puestos.add(id); }
        const b = bloque(el);
        const bid = b === el ? id : R.ids.get(b);
        const u = bloques.get(b) || { bid, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
        if (op > 0.05) {
          u.x0 = Math.min(u.x0, rt.left); u.y0 = Math.min(u.y0, rt.top);
          u.x1 = Math.max(u.x1, rt.left + rt.width); u.y1 = Math.max(u.y1, rt.top + rt.height);
        }
        bloques.set(b, u);
        // Los recortes y las cajas de este texto también van al cuadro, para comparar.
        for (const anc of [ancestro(el, (a) => cs(a).overflowX !== 'visible' || cs(a).overflowY !== 'visible'),
          ancestro(el, (a) => pintado(a) && !grande(a.getBoundingClientRect()))]) {
          if (!anc) continue;
          const aid = R.ids.get(anc);
          if (aid && !puestos.has(aid)) { fr.o.push([aid, ...caja(anc.getBoundingClientRect()), +opDe(anc).toFixed(3)]); puestos.add(aid); }
        }
      } else if (!puestos.has(id)) {
        if (r.width < 0.5 && r.height < 0.5) continue;
        fr.o.push([id, ...caja(r), +op.toFixed(3)]);
        puestos.add(id);
      }
    }
    // Cada bloque de texto: lo que se lee con el 50 % y con el 90 % de opacidad, y sus renglones.
    for (const [b, u] of bloques) {
      const tw = d.createTreeWalker(b, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let t50 = '', t90 = '', todo = '', mn = 1, mx = 0;
      for (let nd = tw.nextNode(); nd; nd = tw.nextNode()) {
        if (nd.nodeType === 1) {
          if (nd.tagName.toUpperCase() === 'BR' || !cs(nd).display.startsWith('inline')) { t50 += ' '; t90 += ' '; todo += ' '; }
          continue;
        }
        if (bloque(nd.parentElement) !== b) continue;
        const txt = nd.textContent;
        todo += txt;
        if (!txt.trim()) { t50 += txt; t90 += txt; continue; }
        const o = opDe(nd.parentElement);
        mn = Math.min(mn, o); mx = Math.max(mx, o);
        t50 += o >= 0.5 ? txt : ' ';
        t90 += o >= 0.9 ? txt : ' ';
      }
      const sp = (s) => s.replace(/\s+/g, ' ').trim();
      const caj = u.x0 === Infinity ? [0, 0, 0, 0] : caja({ left: u.x0, top: u.y0, width: u.x1 - u.x0, height: u.y1 - u.y0 });
      fr.b.push([u.bid, ...caj, +mn.toFixed(3), +mx.toFixed(3), sp(t50), sp(t90), sp(todo)]);
      if (mn >= 0.9 && !R.lineas.has(u.bid)) {
        const tops = [];
        const tw2 = d.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        for (let nd = tw2.nextNode(); nd; nd = tw2.nextNode()) {
          if (!nd.textContent.trim() || bloque(nd.parentElement) !== b) continue;
          rg.selectNodeContents(nd);
          for (const r of rg.getClientRects()) if (r.width > 0.5) tops.push((r.top - S.top) * k);
        }
        tops.sort((a, c) => a - c);
        const fs = parseFloat(cs(b).fontSize) || 40;
        let n = tops.length ? 1 : 0;
        for (let i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] > 0.5 * fs) n++;
        R.lineas.set(u.bid, n);
        fr.lineas.push([u.bid, n]);
      }
    }
    salida.push(fr);
  }
  return salida;
}

// Contraste de cada texto contra lo que tiene atrás, medido en el cuadro grabado: la luminancia de los
// puntos más oscuros y más claros de su caja. 1 es que la letra y el fondo son del mismo color.
async function contrastes(pedidos, escala) {
  const A = window.__animation;
  const cv = document.createElement('canvas');
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const L = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const v = i / 255; L[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  const out = [];
  for (const [t, rects] of pedidos) {
    const url = await A.frame(t, { scale: escala });
    const im = new Image();
    await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
    if (cv.width !== im.width || cv.height !== im.height) { cv.width = im.width; cv.height = im.height; }
    cx.drawImage(im, 0, 0);
    const px = cx.getImageData(0, 0, cv.width, cv.height).data;
    const res = [];
    for (const [id, rx, ry, rw, rh] of rects) {
      const x0 = Math.max(0, Math.floor(rx * escala)), y0 = Math.max(0, Math.floor(ry * escala));
      const x1 = Math.min(cv.width, Math.ceil((rx + rw) * escala)), y1 = Math.min(cv.height, Math.ceil((ry + rh) * escala));
      if (x1 - x0 < 2 || y1 - y0 < 2) continue;
      const ls = [];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = (y * cv.width + x) * 4; ls.push(0.2126 * L[px[p]] + 0.7152 * L[px[p + 1]] + 0.0722 * L[px[p + 2]]); }
      ls.sort((a, b) => a - b);
      const lo = ls[Math.floor(ls.length * 0.05)], hi = ls[Math.min(ls.length - 1, Math.floor(ls.length * 0.95))];
      res.push([id, +((hi + 0.05) / (lo + 0.05)).toFixed(2)]);
    }
    out.push([t, res]);
  }
  return out;
}

// ¿Se ve de verdad? Graba el cuadro, oculta esas cosas, lo graba otra vez y compara la zona: si no cambia,
// lo que el control marcó está tapado o es del mismo color que el fondo, y no hace falta tocarlo.
// Se oculta con visibility en línea y !important: el reproductor copia el escenario para cada cuadro y no
// lleva hojas de estilo agregadas, y la opacidad la vuelve a poner la escena en cada cuadro.
async function seVe(pedidos, escala) {
  const A = window.__animation, R = window.__rev;
  const cv = document.createElement('canvas');
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const leer = async (t) => {
    const url = await A.frame(t, { scale: escala });
    const im = new Image();
    await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
    cv.width = im.width; cv.height = im.height; cx.drawImage(im, 0, 0);
    return cx.getImageData(0, 0, cv.width, cv.height).data;
  };
  const out = [];
  for (const [t, ids, x, y, w, h] of pedidos) {
    const els = ids.map((id) => R.el.get(id)).filter(Boolean);
    if (!els.length) { out.push(null); continue; }
    const a = await leer(t);
    const antes = els.map((el) => [el.style.getPropertyValue('visibility'), el.style.getPropertyPriority('visibility')]);
    els.forEach((el) => el.style.setProperty('visibility', 'hidden', 'important'));
    const b = await leer(t);
    els.forEach((el, k) => { if (antes[k][0]) el.style.setProperty('visibility', antes[k][0], antes[k][1]); else el.style.removeProperty('visibility'); });
    const x0 = Math.max(0, Math.floor(x * escala)), y0 = Math.max(0, Math.floor(y * escala));
    const x1 = Math.min(cv.width, Math.ceil((x + w) * escala)), y1 = Math.min(cv.height, Math.ceil((y + h) * escala));
    let s = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const p = (yy * cv.width + xx) * 4; s += Math.abs(a[p] - b[p]) + Math.abs(a[p + 1] - b[p + 1]) + Math.abs(a[p + 2] - b[p + 2]); n += 3; }
    out.push(n ? +(s / n).toFixed(2) : 0);
  }
  return out;
}

// ¿Se ve el golpe en pantalla? Para algo que aparece, desaparece o salta en el cuadro i mide, en su zona,
// cuánto se ve eso en el cuadro j donde está a la vista (el cuadro con y sin eso, como seVe) y cuánto
// cambia la pantalla de i-1 a i y en los cuadros vecinos. Si eso casi no se ve (tapado, del color del
// fondo) o el cambio de ese cuadro no sobresale del movimiento que ya había (se relevó por una copia
// igual, o lo tapa un movimiento grande de cámara), no hubo golpe.
async function golpeEnPantalla(pedidos, escala, fps, ultimo) { // → [se ve, cambio i-1→i, i-2→i-1, i→i+1]
  const A = window.__animation, R = window.__rev;
  const cv = document.createElement('canvas');
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const grabar = async (j) => {
    const url = await A.frame(Math.min(ultimo, Math.max(0, j)) / fps, { scale: escala });
    const im = new Image();
    await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
    cv.width = im.width; cv.height = im.height; cx.drawImage(im, 0, 0);
    return { px: cx.getImageData(0, 0, cv.width, cv.height).data, w: cv.width, h: cv.height };
  };
  const cache = new Map();
  const leer = async (j) => {
    if (cache.has(j)) return cache.get(j);
    const d = await grabar(j);
    cache.set(j, d);
    if (cache.size > 8) cache.delete(cache.keys().next().value);
    return d;
  };
  const dif = (a, b, x, y, w, h) => {
    const x0 = Math.max(0, Math.floor(x * escala)), y0 = Math.max(0, Math.floor(y * escala));
    const x1 = Math.min(a.w, Math.ceil((x + w) * escala)), y1 = Math.min(a.h, Math.ceil((y + h) * escala));
    let s = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const p = (yy * a.w + xx) * 4;
      s += Math.abs(a.px[p] - b.px[p]) + Math.abs(a.px[p + 1] - b.px[p + 1]) + Math.abs(a.px[p + 2] - b.px[p + 2]); n += 3;
    }
    return n ? +(s / n).toFixed(2) : 0;
  };
  const out = [];
  for (const [i, j, ids, x, y, w, h] of pedidos) {
    const els = ids.map((id) => R.el.get(id)).filter(Boolean);
    if (!els.length) { out.push(null); continue; }
    const f0 = await leer(i - 2), antes = await leer(i - 1), ahora = await leer(i), f3 = await leer(i + 1), vista = await leer(j);
    const prev = els.map((el) => [el.style.getPropertyValue('visibility'), el.style.getPropertyPriority('visibility')]);
    els.forEach((el) => el.style.setProperty('visibility', 'hidden', 'important'));
    const sin = await grabar(j);
    els.forEach((el, k) => { if (prev[k][0]) el.style.setProperty('visibility', prev[k][0], prev[k][1]); else el.style.removeProperty('visibility'); });
    out.push([dif(vista, sin, x, y, w, h), dif(antes, ahora, x, y, w, h), dif(f0, antes, x, y, w, h), dif(ahora, f3, x, y, w, h)]);
  }
  return out;
}

// Busca en qué segundo del film está la portada: compara la imagen con cuadros chicos del film.
async function buscarPortada(png64, duracion) {
  const A = window.__animation;
  const W = 108, H = 192;
  const datos = (src) => new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H); ok(x.getImageData(0, 0, W, H).data); };
    im.onerror = ko;
    im.src = src;
  });
  const ref = await datos('data:image/png;base64,' + png64);
  const dif = async (t) => {
    const d = await datos(await A.frame(t, { scale: 0.1 }));
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - ref[i]) + Math.abs(d[i + 1] - ref[i + 1]) + Math.abs(d[i + 2] - ref[i + 2]);
    return s / (W * H * 3);
  };
  let mejor = { t: 0, d: Infinity };
  for (let t = 0; t < duracion; t += 0.1) { const v = await dif(t); if (v < mejor.d) mejor = { t, d: v }; }
  const base = mejor.t;
  for (let t = Math.max(0, base - 0.1); t <= Math.min(duracion - 0.01, base + 0.1); t += 1 / 30) {
    const v = await dif(t); if (v < mejor.d) mejor = { t, d: v };
  }
  return mejor;
}

// ---------------------------------------------------------------------------------------------
// El MP4: lo que dice ffmpeg del archivo, el volumen y cuánto cambia cada cuadro.
function correr(args) {
  return new Promise((ok) => {
    const p = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => ok({ code, out, err }));
  });
}

async function analizarMp4(mp4) {
  const info = await correr(['-hide_banner', '-i', mp4]);
  const e = info.err;
  const m = (re) => (e.match(re) || [])[1];
  const dur = m(/Duration: (\d+:\d+:[\d.]+)/);
  const s = dur ? dur.split(':').reduce((a, x) => a * 60 + parseFloat(x), 0) : null;
  const linV = (e.match(/Stream #\d+:\d+[^:]*: Video: [^\n]*/) || [''])[0];
  const linA = (e.match(/Stream #\d+:\d+[^:]*: Audio: [^\n]*/) || [''])[0];
  const tam = linV.match(/, (\d{2,5})x(\d{2,5})/);
  const fps = linV.match(/([\d.]+) fps/);
  const vol = await correr(['-hide_banner', '-i', mp4, '-vn', '-af', 'volumedetect', '-f', 'null', '-']);
  const maxVol = (vol.err.match(/max_volume: (-?[\d.]+|-inf) dB/) || [])[1];
  // Cuánto cambia cada cuadro contra el anterior: diferencia media en gris, de 0 a 255, sobre una copia
  // chica (135×240). No se usa el scene_score de ffmpeg: resta el cambio del cuadro anterior, así que en
  // un movimiento parejo da casi 0 y parece un cuadro repetido.
  const W = 135, Hh = 240, N = W * Hh;
  const crudo = await new Promise((ok) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', mp4, '-an', '-vf', `scale=${W}:${Hh},format=gray`,
      '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
    const partes = [];
    p.stdout.on('data', (d) => partes.push(d));
    p.on('close', () => ok(Buffer.concat(partes)));
  });
  const cambios = [0];
  for (let k = 1; (k + 1) * N <= crudo.length; k++) {
    let s2 = 0;
    for (let j = 0; j < N; j++) s2 += Math.abs(crudo[k * N + j] - crudo[(k - 1) * N + j]);
    cambios.push(s2 / N);
  }
  const cabeza = fs.readFileSync(mp4).subarray(0, 1 << 20).toString('latin1');
  const moov = cabeza.indexOf('moov'), mdat = cabeza.indexOf('mdat');
  return {
    segundos: s, ancho: tam ? +tam[1] : null, alto: tam ? +tam[2] : null, fps: fps ? +fps[1] : null,
    codec: (linV.match(/Video: (\w+)/) || [])[1] || null, pix: (linV.match(/(yuv\w+|rgb\w+)/) || [])[1] || null,
    audio: linA ? (linA.match(/Audio: (\w+)/) || [])[1] : null, volumen: maxVol == null ? null : maxVol,
    mb: fs.statSync(mp4).size / 1048576, inicioRapido: moov >= 0 && (mdat < 0 || moov < mdat), cambios,
  };
}

// ---------------------------------------------------------------------------------------------
// Controles de texto que no están en revisar-textos.js: tildes, eñes, números, siglas y espacios.
const TILDES = {
  tambien: 'también', ademas: 'además', despues: 'después', segun: 'según', ultimo: 'último', ultima: 'última',
  ultimos: 'últimos', ultimas: 'últimas', numero: 'número', numeros: 'números', credito: 'crédito',
  creditos: 'créditos', debito: 'débito', debitos: 'débitos', tramites: 'trámites',
  economico: 'económico', economica: 'económica', automatico: 'automático', automatica: 'automática',
  unico: 'único', unica: 'única', tecnico: 'técnico', tecnica: 'técnica', juridico: 'jurídico',
  juridica: 'jurídica', basico: 'básico', basica: 'básica', rapido: 'rápido', rapida: 'rápida', facil: 'fácil',
  dificil: 'difícil', alicuota: 'alícuota', alicuotas: 'alícuotas', auditoria: 'auditoría',
  auditorias: 'auditorías', asesoria: 'asesoría', garantia: 'garantía', dias: 'días', codigo: 'código',
  regimen: 'régimen', minimo: 'mínimo', maximo: 'máximo', publico: 'público',
  analisis: 'análisis', electronico: 'electrónico', electronica: 'electrónica', dolar: 'dólar',
  dolares: 'dólares', periodico: 'periódico', deposito: 'depósito', interes: 'interés', ingles: 'inglés',
  exito: 'éxito', practico: 'práctico', proximo: 'próximo', proxima: 'próxima', valido: 'válido',
  especifico: 'específico',
  ano: 'año', anos: 'años', compania: 'compañía', pequena: 'pequeña', pequenas: 'pequeñas', pequeno: 'pequeño',
  pequenos: 'pequeños', espanol: 'español', diseno: 'diseño', senal: 'señal', manana: 'mañana', dueno: 'dueño',
  duenos: 'dueños',
};
// Fuera del diccionario a propósito, porque sin tilde también son verbos que se usan en las notas:
// publica, valida, especifica, practica, liquido, perdida (participio), limite, tramite.
function revisarEscritura(texto) {
  const out = [];
  const t = norm(texto);
  const aviso = (msg) => out.push(msg);
  for (const w of t.match(/[\p{L}]+/gu) || []) {
    const lw = w.toLowerCase();
    if (/^[\p{L}]+[csx]ion$/u.test(lw)) aviso(`falta la tilde: «${w}» → «${w.slice(0, -2)}ón»`);
    if (TILDES[lw]) aviso(`¿falta la tilde o la eñe? «${w}» → «${TILDES[lw]}»`);
  }
  if (/\d{1,3}(,\d{3})+(?!\d)/.test(t)) aviso('usa coma para los miles: en castellano va el punto ($150.000)');
  if (/\d\.\d{1,2}\s?%/.test(t)) aviso('decimal con punto: va con coma (0,75 %)');
  if (/\$\s+\d/.test(t)) aviso('monto con espacio: el estudio escribe «$150.000», pegado');
  for (const s of ['Arca', 'Arba', 'Iva', 'Agip', 'Igj', 'Cuit', 'Afip']) if (new RegExp(`\\b${s}\\b`).test(t)) aviso(`«${s}» va en mayúsculas`);
  const rep = t.match(/(?<![\p{L}])([\p{L}]+)\s+\1(?![\p{L}])/iu);
  if (rep && !/^(que|no)$/i.test(rep[1])) aviso(`palabra repetida: «${rep[0]}»`);
  if (/\s[,.;:]/.test(t)) aviso('espacio antes de la puntuación');
  if (/[,;:](?=[\p{L}])/u.test(t)) aviso('falta el espacio después de la coma');
  const ab = (t.match(/"/g) || []).length;
  if (ab % 2) aviso('comillas sin cerrar');
  return out;
}

// La frase más parecida a una que falta, para mostrar qué dice en pantalla.
function parecida(frase, candidatos) {
  const f = palabras(frase).map((x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
  let mejor = { r: 0, txt: '' };
  for (const c of candidatos) {
    const ws = norm(c).split(' ');
    for (let i = 0; i < ws.length; i++) {
      for (let L = Math.max(1, f.length - 3); L <= f.length + 3 && i + L <= ws.length; L++) {
        const v = ws.slice(i, i + L);
        const lv = v.map((x) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
        const dp = Array.from({ length: f.length + 1 }, () => new Array(lv.length + 1).fill(0));
        for (let a = 1; a <= f.length; a++) for (let b = 1; b <= lv.length; b++) dp[a][b] = f[a - 1] === lv[b - 1] ? dp[a - 1][b - 1] + 1 : Math.max(dp[a - 1][b], dp[a][b - 1]);
        const r = dp[f.length][lv.length] / Math.max(f.length, lv.length);
        if (r > mejor.r) mejor = { r, txt: v.join(' ') };
      }
    }
  }
  return mejor;
}

// Colores: la marca es el azul noche, el papel y los grises (azulados o neutros). Un color con tinte
// (chroma) que no esté en la familia del azul es de otro lado: ámbar, verde, rojo.
function parseColor(c) {
  const m = c.match(/^(rgba?|color)\(([^)]*)\)/);
  if (!m) return null;
  const p = m[2].replace(/^srgb\s+/, '').split(/[\s,/]+/).filter(Boolean).map(parseFloat);
  const esSrgb = m[1] === 'color';
  const [r, g, b] = esSrgb ? p.slice(0, 3) : p.slice(0, 3).map((x) => x / 255);
  return { r, g, b, a: p.length > 3 ? p[3] : 1 };
}
function deLaMarca(c) {
  const x = parseColor(c);
  if (!x) return true;
  const mx = Math.max(x.r, x.g, x.b), mn = Math.min(x.r, x.g, x.b), ch = mx - mn;
  if (ch < 0.08) return true;
  let h;
  if (mx === x.r) h = 60 * (((x.g - x.b) / ch) % 6);
  else if (mx === x.g) h = 60 * ((x.b - x.r) / ch + 2);
  else h = 60 * ((x.r - x.g) / ch + 4);
  if (h < 0) h += 360;
  return h >= 195 && h <= 240;
}

// Junta lo que se repite cuadro a cuadro en tramos: [[i, clave, msg]] → [{ini, fin, msg, n}].
// Si el mismo mensaje sale para varias cosas a la vez (tres etiquetas «IVA»), queda uno solo con n.
function agrupar(lista) {
  const porClave = new Map();
  const cerrados = [];
  for (const [i, clave, msg] of lista) {
    const g = porClave.get(clave);
    if (g && i - g.fin <= 2) g.fin = i;
    else { if (g) cerrados.push(g); porClave.set(clave, { ini: i, fin: i, msg, n: 1 }); }
  }
  const todos = cerrados.concat([...porClave.values()]).sort((p, q) => p.ini - q.ini);
  const out = [];
  for (const g of todos) {
    const igual = out.find((o) => o.msg === g.msg && g.ini <= o.fin + 2 && g.fin >= o.ini - 2);
    if (igual) { igual.ini = Math.min(igual.ini, g.ini); igual.fin = Math.max(igual.fin, g.fin); igual.n++; } else out.push({ ...g });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
async function revisarVideo(a) {
  const film = path.resolve(a.film);
  const mp4 = path.resolve(a.mp4);
  if (!fs.existsSync(mp4)) throw new Error(`no existe ${a.mp4}`);
  const dir = path.resolve(a.dir || path.join(ROOT, 'out', 'revision'));
  fs.mkdirSync(dir, { recursive: true });
  const [largoMin, largoMax] = String(a.largo || '12-15').split('-').map(Number);
  let guion = null;
  if (a.guion) {
    const g = /^\s*\[/.test(a.guion) ? a.guion : fs.readFileSync(path.resolve(a.guion), 'utf8');
    guion = JSON.parse(g).map((x) => norm(String(x).replace(/^\d+(,\d+)? s · /, '')));
  }
  const I = { ARCHIVO: [], TEXTO: [], ANIMACIÓN: [], ORDEN: [], PORTADA: [] };
  const error = (sec, msg, t) => I[sec].push({ nivel: 'ERROR', msg, t });
  const aviso = (sec, msg, t) => I[sec].push({ nivel: 'AVISO', msg, t });

  // --- El archivo ---
  const arch = await analizarMp4(mp4);
  if (arch.segundos == null) error('ARCHIVO', 'ffmpeg no puede leer el MP4');
  else if (arch.segundos < largoMin - 0.05 || arch.segundos > largoMax + 0.25) error('ARCHIVO', `dura ${seg(arch.segundos)}: tiene que durar de ${largoMin} a ${largoMax} s`);
  if (arch.ancho !== 1080 || arch.alto !== 1920) error('ARCHIVO', `mide ${arch.ancho}×${arch.alto}: tiene que ser 1080×1920 (vertical)`);
  if (arch.fps && Math.abs(arch.fps - 30) > 0.5) aviso('ARCHIVO', `va a ${arch.fps} cuadros por segundo (se graba a 30)`);
  if (arch.codec !== 'h264') error('ARCHIVO', `códec ${arch.codec}: Instagram y LinkedIn piden H.264`);
  if (arch.pix && arch.pix !== 'yuv420p') error('ARCHIVO', `formato de color ${arch.pix}: tiene que ser yuv420p`);
  if (!arch.audio) aviso('ARCHIVO', 'no tiene pista de audio: los videos llevan una pista muda');
  else if (arch.volumen !== '-inf' && parseFloat(arch.volumen) > -60) error('ARCHIVO', `tiene sonido (pico de ${arch.volumen} dB): los videos van sin sonido`);
  if (arch.mb > 100) aviso('ARCHIVO', `pesa ${arch.mb.toFixed(0)} MB: muy pesado para subir`);
  if (!arch.inicioRapido) aviso('ARCHIVO', 'no está preparado para reproducirse mientras baja (+faststart)');

  // --- El film, cuadro por cuadro ---
  const player = path.resolve(a.player || process.env.MOTION_PLAYER || mv.PLAYER_DEF);
  const falta = mv.PLAYER_FILES.filter((f) => !fs.existsSync(path.join(player, f)));
  if (falta.length) throw new Error('falta el reproductor de Motion: instalarlo como dice motion/LEEME.md («Grabar y revisar»)');
  const { files } = mv.armarFilm(film);
  const browser = await mv.lanzar();
  try {
    const { page, meta, errores } = await mv.abrir(browser, player, files);
    const dur = meta.duration;
    const ancho = meta.width || 1080, alto = meta.height || 1920;
    if (arch.segundos != null && Math.abs(arch.segundos - dur) > 0.2) error('ARCHIVO', `el MP4 dura ${seg(arch.segundos)} y el film ${seg(dur)}: no es la grabación de este film`);
    const cortes = (meta.chapters || []).map((c) => c.t).filter((t) => t > 0.01 && t < dur - 0.01);
    const nombreEscena = (t) => { let n = (meta.chapters || [])[0]; for (const c of meta.chapters || []) if (c.t <= t + 1e-6) n = c; return n ? n.label : ''; };
    await page.evaluate(() => window.__animation.seek(0));
    const n = Math.round(dur * FPS);
    const tiempos = Array.from({ length: n }, (_, i) => +(i / FPS).toFixed(4));
    const F = [];
    for (let i = 0; i < tiempos.length; i += 90) F.push(...await page.evaluate(recolectar, tiempos.slice(i, i + 90), ancho));
    const prob = (await mv.problemas(page, errores)).filter((x) => !/is not in use: it is fetched/.test(x));
    for (const p of prob) error('ARCHIVO', 'el reproductor avisó: ' + p);

    // Índices: info de cada cosa y su historia cuadro por cuadro.
    const info = {};
    for (const f of F) for (const [id, x] of f.nuevos) info[id] = x;
    const lineas = {};
    for (const f of F) for (const [id, nl] of f.lineas) lineas[id] = nl;
    const esCorte = (i) => cortes.some((c) => Math.abs(i / FPS - c) < 1.5 / FPS);
    const H = F.map((f) => new Map(f.h.map((x) => [x[0], { x: x[1], y: x[2], w: x[3], h: x[4], op: x[5], sc: x[6], len: x[7] }])));
    const O = F.map((f) => new Map(f.o.map((x) => [x[0], { x: x[1], y: x[2], w: x[3], h: x[4], op: x[5] }])));
    const B = F.map((f) => new Map(f.b.map((x) => [x[0], { x: x[1], y: x[2], w: x[3], h: x[4], mn: x[5], mx: x[6], t50: x[7], t90: x[8], todo: x[9] }])));
    const desc = (id) => {
      const x = info[id] || {};
      if (x.k === 't' || x.k === 'b') {
        const tx = x.k === 'b' || x.bloque === id ? (B.map((m) => m.get(id)).find(Boolean) || {}).todo || x.texto : x.texto;
        return `«${corto(tx || '')}»`;
      }
      const que = { o: 'la caja', i: 'el ícono', l: 'el logo', s: 'el trazo', f: 'la foto', c: 'el recorte' }[x.k] || 'el elemento';
      const donde = !x.texto && x.pcls && x.pcls !== (x.cls || '').split(' ')[0] ? ` de .${x.pcls}` : '';
      return `${que}${x.texto ? ' «' + corto(x.texto, 24) + '»' : x.cls ? ' .' + x.cls.split(' ')[0] : ''}${donde}`;
    };
    const momentos = [];
    const marcar = (t) => { if (!momentos.some((m) => Math.abs(m.t - t) < 0.3)) momentos.push({ t }); };
    const lista3 = (l) => { const u = [...new Set(l)]; return u.slice(0, 3).join(', ') + (u.length > 3 ? ` y ${u.length - 3} más` : ''); };
    const veces = (g) => (g.n > 1 ? ` (${g.n} veces a la vez)` : '');
    const area = (r) => Math.max(0, r.w) * Math.max(0, r.h);
    const enPantalla = (r) => { const a2 = area(r); if (!a2) return 0; return Math.max(0, Math.min(r.x + r.w, ancho) - Math.max(r.x, 0)) * Math.max(0, Math.min(r.y + r.h, alto) - Math.max(r.y, 0)) / a2; };
    const inter = (p, q) => Math.max(0, Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y));
    const dentro = (p, q, tol = 2) => p.x >= q.x - tol && p.y >= q.y - tol && p.x + p.w <= q.x + q.w + tol && p.y + p.h <= q.y + q.h + tol;
    // Dos cosas quietas una respecto de la otra entre el cuadro anterior y éste (aunque la cámara se mueva).
    const juntos = (ma, ia, mb, ib, i) => {
      const a0 = ma[i - 1] && ma[i - 1].get(ia), a1 = ma[i].get(ia), b0 = mb[i - 1] && mb[i - 1].get(ib), b1 = mb[i].get(ib);
      return !!(a0 && a1 && b0 && b1) && Math.abs((a1.x - b1.x) - (a0.x - b0.x)) < 0.6 && Math.abs((a1.y - b1.y) - (a0.y - b0.y)) < 0.6 &&
        Math.abs(a1.w - a0.w) < 0.6 && Math.abs(b1.w - b0.w) < 0.6;
    };
    // Cuánto se movió algo desde el cuadro anterior (para separar lo que está entrando de lo que ya se lee).
    const corrida = (m, id, i) => { const p = m[i - 1] && m[i - 1].get(id), q = m[i].get(id); return p && q ? Math.hypot(q.x - p.x, q.y - p.y) + Math.abs(q.w - p.w) : Infinity; };

    // Lo que se escribe letra por letra (efecto máquina de escribir) y el cursor que titila: aparecen de golpe
    // a propósito. No cuentan para golpes, saltos ni parpadeos.
    const tipeado = new Set();
    {
      const subas = new Map();
      for (let i = 1; i < F.length; i++) for (const [id, h] of H[i]) { const p = H[i - 1].get(id); if (p && h.len > p.len) subas.set(id, (subas.get(id) || 0) + 1); }
      for (const [id, n2] of subas) if (n2 >= 3) tipeado.add(id);
    }
    const cursor = (id) => /(caret|cursor)/i.test((info[id] || {}).cls || '');
    const cambiaTexto = (id, i) => { const p = H[i - 1] && H[i - 1].get(id), q = H[i].get(id); return !!(p && q && p.len !== q.len); };
    // ¿Se ve? (ver seVe): [[t, [ids], x, y, w, h]] → diferencia media en la zona, 0 a 255.
    const verificar = async (lista) => {
      const out = [];
      for (let k = 0; k < lista.length; k += 20) out.push(...await page.evaluate(seVe, lista.slice(k, k + 20), 0.5));
      return out.map((d) => d == null || d >= 1.5);
    };
    const rectEn = (id, i) => H[i] && (H[i].get(id) || O[i].get(id) || B[i].get(id));
    const firmaDe = (id) => { const x = info[id] || {}; return `${x.k}|${x.cls}|${x.texto || ''}`; };

    // --- ANIMACIÓN: golpes, saltos, parpadeos, temblores y frenadas ---
    const golpes = new Map(); // i → [[id, signo]]
    const saltos = [], frenadas = new Map(), arranques = new Map(), parpadeos = new Map(), temblores = new Map(), trabas = new Map();
    const ids = new Set();
    for (const f of F) { for (const x of f.h) ids.add(x[0]); for (const x of f.o) ids.add(x[0]); }
    for (const id of ids) {
      const x = info[id] || {};
      if (x.k === 's' || x.k === 'c' || x.k === 'b' || cursor(id)) continue;
      const serie = F.map((f, i) => H[i].get(id) || O[i].get(id) || null);
      const op = serie.map((s) => (s ? s.op : 0));
      const primero = serie.findIndex(Boolean);
      // Aparece o desaparece de golpe (de menos de 0,1 a más de 0,6 en un cuadro).
      for (let i = Math.max(1, primero); i < F.length; i++) {
        if (esCorte(i)) continue;
        const d0 = op[i - 1], d1 = op[i];
        if (((d0 < 0.1 && d1 > 0.6) || (d0 > 0.6 && d1 < 0.1)) && !tipeado.has(id)) {
          const l = golpes.get(i) || [];
          l.push([id, d1 > d0 ? '+' : '-']);
          golpes.set(i, l);
        }
      }
      // Movimiento: centro y tamaño cuadro a cuadro.
      const dsp = new Array(F.length).fill(null);
      for (let i = 1; i < F.length; i++) {
        const p = serie[i - 1], q = serie[i];
        if (!p || !q || esCorte(i) || cambiaTexto(id, i)) continue;
        dsp[i] = Math.hypot(q.x + q.w / 2 - p.x - p.w / 2, q.y + q.h / 2 - p.y - p.h / 2) + Math.abs(q.w - p.w) / 2 + Math.abs(q.h - p.h) / 2;
      }
      for (let i = 2; i < F.length - 1; i++) {
        const d = dsp[i];
        if (d == null || op[i] < 0.3 || op[i - 1] < 0.3) continue;
        const vec = Math.max(dsp[i - 1] || 0, dsp[i + 1] || 0, 1);
        if (d > 30 && d > 6 * vec && !tipeado.has(id)) saltos.push({ i, id, d });
      }
      // Se traba: viene moviéndose, se queda quieto un cuadro y sigue.
      for (let i = 2; i < F.length - 1; i++) {
        const d0 = dsp[i - 1], d1 = dsp[i], d2 = dsp[i + 1];
        if (d0 == null || d1 == null || d2 == null || op[i] < 0.5 || tipeado.has(id)) continue;
        if (d1 < 0.3 && d0 > 3 && d2 > 3) { const l = trabas.get(i) || []; l.push(id); trabas.set(i, l); }
      }
      // Tramos de movimiento: ¿frena en seco o arranca de golpe? Lo que entra creciendo desde cero o se va
      // achicándose no cuenta: eso arranca rápido y frena suave a propósito.
      const tam = (s) => (s ? s.w * s.h : 0);
      let ini = -1;
      for (let i = 1; i <= F.length; i++) {
        const mov = i < F.length && dsp[i] != null && dsp[i] > 0.4;
        if (mov && ini < 0) ini = i;
        if (!mov && ini >= 0) {
          const tramo = dsp.slice(ini, i);
          const pico = Math.max(...tramo);
          if (tramo.length >= 4 && pico >= 6) {
            const ult = tramo[tramo.length - 1], pri = tramo[0];
            const visible = Math.min(...op.slice(ini - 1, i)) >= 0.9;
            const mayor = Math.max(...serie.slice(ini - 1, i).map(tam));
            const sigue = i < F.length && serie[i] && op[i] >= 0.9;
            if (visible && sigue && ult >= 0.5 * pico && tam(serie[i - 1]) >= 0.25 * mayor && !esCorte(i)) { const l = frenadas.get(i - 1) || []; l.push(id); frenadas.set(i - 1, l); }
            if (visible && pri >= 0.5 * pico && ini > 1 && tam(serie[ini - 1]) >= 0.25 * mayor && !esCorte(ini)) { const l = arranques.get(ini) || []; l.push(id); arranques.set(ini, l); }
          }
          ini = -1;
        }
      }
      // Parpadea: sube y baja (o baja y sube) dos veces en menos de 8 cuadros.
      const giros = [];
      let dir = 0, ext = op[0], extI = 0;
      for (let i = 1; i < F.length; i++) {
        if (esCorte(i)) { dir = 0; ext = op[i]; extI = i; continue; }
        const dd = op[i] - ext;
        if (dir >= 0 && dd < -0.25) { if (dir > 0) giros.push(extI); dir = -1; ext = op[i]; extI = i; } else if (dir <= 0 && dd > 0.25) { if (dir < 0) giros.push(extI); dir = 1; ext = op[i]; extI = i; } else if ((dir > 0 && op[i] > ext) || (dir < 0 && op[i] < ext)) { ext = op[i]; extI = i; }
      }
      for (let g = 1; g < giros.length; g++) if (giros[g] - giros[g - 1] <= 8 && !tipeado.has(id)) { const l = parpadeos.get(giros[g - 1]) || []; l.push(id); parpadeos.set(giros[g - 1], l); }
      // Tiembla: va y viene de a poco (de 0,2 a 3 px) cuatro veces en 10 cuadros.
      if (x.k === 't' || x.k === 'o' || x.k === 'i' || x.k === 'l') {
        for (const eje of ['x', 'y']) {
          const dv = serie.map((s, i) => (i && s && serie[i - 1] && !esCorte(i) ? s[eje] - serie[i - 1][eje] : 0));
          for (let i = 10; i < F.length; i++) {
            let cambios = 0, prev = 0;
            for (let j = i - 9; j <= i; j++) {
              const v = dv[j];
              if (Math.abs(v) < 0.2 || Math.abs(v) > 3) continue;
              const sg = Math.sign(v);
              if (prev && sg !== prev) cambios++;
              prev = sg;
            }
            if (cambios >= 4 && op[i] > 0.5) { const l = temblores.get(i) || []; if (!l.includes(desc(id))) l.push(desc(id)); temblores.set(i, l); i += 10; }
          }
        }
      }
    }
    // Una cosa que se va en el mismo cuadro y en el mismo lugar donde aparece otra del mismo tipo es un
    // relevo (una copia que reemplaza a otra, un número que cambia), no un golpe.
    for (const [i, l] of golpes) {
      const fuera2 = new Set();
      for (const [e, se] of l) for (const [s3, ss] of l) {
        if (se !== '+' || ss !== '-' || fuera2.has(e) || fuera2.has(s3) || (info[e] || {}).k !== (info[s3] || {}).k) continue;
        const re = rectEn(e, i), rs = rectEn(s3, i - 1);
        if (re && rs && inter(re, rs) >= 0.8 * (area(re) + area(rs) - inter(re, rs))) { fuera2.add(e); fuera2.add(s3); }
      }
      if (fuera2.size) golpes.set(i, l.filter(([id]) => !fuera2.has(id)));
    }
    // Antes de informar, se confirma en el cuadro grabado. Golpes y saltos: que eso se vea y que la pantalla
    // cambie de una vez en la medida en que se ve (golpeEnPantalla). Lo demás: que eso se vea (seVe).
    const candidatos = [], deGolpe = [];
    const pedir = (j, id, que) => { const r0 = rectEn(id, j); if (r0) candidatos.push({ ped: [j / FPS, [id], r0.x, r0.y, r0.w, r0.h], que }); };
    const union = (p, q) => { if (!p) return q; if (!q) return p; const x0 = Math.min(p.x, q.x), y0 = Math.min(p.y, q.y); return { x: x0, y: y0, w: Math.max(p.x + p.w, q.x + q.w) - x0, h: Math.max(p.y + p.h, q.y + q.h) - y0 }; };
    // Una tira de pocos px en el borde del cuadro (algo que recién empieza a entrar) no cuenta.
    const visibleEn = (r) => Math.min(Math.min(r.x + r.w, ancho) - Math.max(r.x, 0), Math.min(r.y + r.h, alto) - Math.max(r.y, 0));
    const pedirGolpe = (i, j, id, r0, que) => { if (r0 && r0.w > 0 && r0.h > 0 && visibleEn(r0) >= 8) deGolpe.push({ ped: [i, j, [id], r0.x, r0.y, r0.w, r0.h], que }); };
    for (const [i, l] of golpes) for (const [id, sg] of l) { const j = sg === '+' ? i : i - 1; pedirGolpe(i, j, id, rectEn(id, j), ['golpe', i, id, sg]); }
    for (const s2 of saltos) pedirGolpe(s2.i, s2.i, s2.id, union(rectEn(s2.id, s2.i - 1), rectEn(s2.id, s2.i)), ['salto', s2.i, s2.id, s2.d]);
    for (const [i, l] of parpadeos) for (const id of l) pedir(i, id, ['parpadeo', i, id]);
    for (const [i, l] of frenadas) for (const id of l) pedir(i, id, ['frenada', i, id]);
    for (const [i, l] of arranques) for (const id of l) if (!(trabas.get(i - 1) || []).includes(id)) pedir(i, id, ['arranque', i, id]);
    for (const [i, l] of trabas) for (const id of l) pedir(i, id, ['traba', i, id]);
    const vistos = await verificar(candidatos.map((c) => c.ped));
    const ok = candidatos.filter((c, k) => vistos[k]).map((c) => c.que);
    deGolpe.sort((p, q) => p.ped[0] - q.ped[0]);
    for (let k = 0; k < deGolpe.length; k += 20) {
      const res = await page.evaluate(golpeEnPantalla, deGolpe.slice(k, k + 20).map((c) => c.ped), 0.5, FPS, F.length - 1);
      res.forEach((r, m) => {
        const c = deGolpe[k + m];
        if (process.env.REV_DEBUG) console.error('golpe', JSON.stringify(c.que), desc(c.que[2]), c.ped.slice(3).map(Math.round), r);
        // Se ve, y el cambio de ese cuadro supera al de los vecinos (el movimiento que ya había) en la medida
        // de lo que eso se ve.
        if (r && r[0] >= U.golpeSeVe && r[1] - (r[2] + r[3]) / 2 >= U.golpeCambia * r[0]) ok.push(c.que);
      });
    }
    // Lo que se mueve junto se informa una vez: la caja más grande «con lo que tiene adentro»; más de cinco
    // cosas a la vez es la cámara.
    const resumir = (lista, i) => {
      const u = [...new Set(lista)];
      const rs = u.map((id) => [id, rectEn(id, i)]).filter(([, r]) => r).sort((p, q) => area(q[1]) - area(p[1]));
      const tops = [];
      let adentro = 0;
      for (const [id, r] of rs) { if (tops.some(([, t]) => dentro(r, t, 2))) adentro++; else tops.push([id, r]); }
      if (tops.length > 5) return `todo el cuadro (${u.length} elementos: la cámara)`;
      return lista3(tops.map(([id]) => desc(id))) + (adentro ? ' (con lo que tiene adentro)' : '');
    };
    const porI = (tipo, sg) => { const m = new Map(); for (const q of ok) if (q[0] === tipo && (sg == null || q[3] === sg)) { const l = m.get(q[1]) || []; l.push(q[2]); m.set(q[1], l); } return m; };
    for (const [i, l] of porI('golpe', '+')) { aviso('ANIMACIÓN', `${seg(i / FPS)} · aparece de golpe, sin entrar: ${resumir(l, i)}`, i / FPS); marcar(i / FPS); }
    for (const [i, l] of porI('golpe', '-')) { aviso('ANIMACIÓN', `${seg(i / FPS)} · desaparece de golpe, sin salir: ${resumir(l, i - 1)}`, i / FPS); marcar(i / FPS); }
    {
      const porSalto = new Map();
      for (const q of ok) if (q[0] === 'salto') { const v = porSalto.get(q[1]) || { l: [], d: 0 }; v.l.push(q[2]); v.d = Math.max(v.d, q[3]); porSalto.set(q[1], v); }
      for (const [i, v] of porSalto) { error('ANIMACIÓN', `${seg(i / FPS)} · salta ${px(v.d)} en un cuadro: ${resumir(v.l, i)}`, i / FPS); marcar(i / FPS); }
    }
    for (const [i, l] of porI('frenada')) { aviso('ANIMACIÓN', `${seg(i / FPS)} · frena en seco (el movimiento no se suaviza al final): ${resumir(l, i)}`, i / FPS); marcar(i / FPS); }
    for (const [i, l] of porI('arranque')) { aviso('ANIMACIÓN', `${seg(i / FPS)} · arranca de golpe (sin suavizar el arranque): ${resumir(l, i)}`, i / FPS); marcar(i / FPS); }
    for (const [i, l] of porI('traba')) { aviso('ANIMACIÓN', `${seg(i / FPS)} · se traba un cuadro en medio del movimiento (se queda quieto un cuadro y sigue): ${resumir(l, i)}`, i / FPS); marcar(i / FPS); }
    for (const [i, l] of porI('parpadeo')) { error('ANIMACIÓN', `${seg(i / FPS)} · parpadea (aparece y se apaga en menos de un cuarto de segundo): ${resumir(l, i)}`, i / FPS); marcar(i / FPS); }
    for (const [i, l] of temblores) { aviso('ANIMACIÓN', `${seg((i - 5) / FPS)} · tiembla (va y viene de a 1 o 2 px): ${lista3(l)}`, (i - 5) / FPS); marcar((i - 5) / FPS); }

    // Textos que quedan apoyados uno sobre otro, o sobre el borde de una caja, un ícono o un trazo. Sólo
    // cuenta si están quietos entre sí: un bloque que viaja y pasa por encima de otro es parte del armado.
    const pisadas = [];
    const cajasDe = (bid) => { const s = new Set(); for (const [id, x] of Object.entries(info)) if (x.k === 't' && x.bloque === bid) { if (x.caja) s.add(x.caja); if (x.pint) s.add(+id); } return s; };
    const cajasBloque = {};
    for (let i = 1; i < F.length; i++) {
      const bs = [...B[i].entries()].filter(([, b]) => b.mx > 0.35 && b.w > 0);
      for (let p = 0; p < bs.length; p++) {
        const [ib, rb] = bs[p];
        for (let q = p + 1; q < bs.length; q++) {
          const [ia, ra] = bs[q];
          if (inter(ra, rb) > 0.15 * Math.min(area(ra), area(rb)) && juntos(B, ia, B, ib, i)) pisadas.push([i, `${ib}-${ia}`, `se pisan ${desc(ib)} y ${desc(ia)}`, ia, ib]);
        }
        if (!(ib in cajasBloque)) cajasBloque[ib] = cajasDe(ib);
        for (const [oid, ro] of O[i]) {
          const x = info[oid] || {};
          if (ro.op < 0.35 || cajasBloque[ib].has(oid) || x.k === 'c' || x.k === 'b' || (x.k === 't' && x.bloque === ib)) continue;
          const it = inter(rb, ro);
          if (!it || !juntos(B, ib, O, oid, i)) continue;
          if (x.k === 'o' || x.k === 'f' || (x.k === 't' && x.pint)) {
            if (it > 0.1 * area(rb) && !dentro(rb, ro)) pisadas.push([i, `${ib}-${oid}`, `${desc(ib)} queda montado sobre el borde de ${desc(oid)}`, oid, ib]);
          } else if (it > 0.2 * area(rb) && !(area(ro) > 6 * area(rb) && dentro(rb, ro))) pisadas.push([i, `${ib}-${oid}`, `${desc(oid)} queda encima de ${desc(ib)}`, oid, ib]);
        }
      }
    }
    {
      const quien = new Map(); // clave → [tapa, tapado]
      for (const x of pisadas) if (!quien.has(x[1])) quien.set(x[1], [x[3], x[4]]);
      const grupos2 = agrupar(pisadas).filter((g) => g.fin - g.ini + 1 >= 6);
      // La clave del grupo no viaja en agrupar: se busca el primer registro de ese tramo con el mismo mensaje.
      const ped = grupos2.map((g) => {
        const m = Math.round((g.ini + g.fin) / 2);
        const x = pisadas.find((p2) => p2[2] === g.msg && p2[0] >= g.ini && p2[0] <= g.fin);
        const [tapa, tapado] = x ? quien.get(x[1]) : [null, null];
        const ra = rectEn(tapa, m), rb = rectEn(tapado, m);
        if (!ra || !rb) return [m / FPS, [], 0, 0, 0, 0];
        const x0 = Math.max(ra.x, rb.x), y0 = Math.max(ra.y, rb.y);
        return [m / FPS, [tapa], x0, y0, Math.max(1, Math.min(ra.x + ra.w, rb.x + rb.w) - x0), Math.max(1, Math.min(ra.y + ra.h, rb.y + rb.h) - y0)];
      });
      const vis = await verificar(ped);
      grupos2.forEach((g, k) => {
        if (!vis[k]) return;
        aviso('ANIMACIÓN', `${rango(g.ini / FPS, g.fin / FPS)} · ${g.msg}${veces(g)}`, g.ini / FPS);
        marcar((g.ini + g.fin) / 2 / FPS);
      });
    }

    // Textos que se cruzan: uno entra en el mismo lugar donde otro todavía se está yendo, y por un
    // momento se leen encimados (pasa en los fundidos entre escenas).
    const cruces = [];
    const mismaLinea = (p, q) => {
      const v = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (v < 0.5 * Math.min(p.h, q.h)) return false;
      return Math.max(p.x, q.x) - Math.min(p.x + p.w, q.x + q.w) < 0.6 * Math.max(p.h, q.h);
    };
    for (let i = 2; i < F.length; i++) {
      const entran = [], salen = [];
      for (const [id, h] of H[i]) {
        if (h.op < 0.12) continue;
        const p = H[i - 2].get(id);
        const d = h.op - (p ? p.op : 0);
        if (d > 0.03) entran.push([id, h]); else if (d < -0.03) salen.push([id, h]);
      }
      for (const [e, re] of entran) {
        for (const [s, rs] of salen) {
          const be = (info[e] || {}).bloque, bs2 = (info[s] || {}).bloque;
          if (be === bs2 || re.op < 0.2 || rs.op < 0.2) continue;
          if (inter(re, rs) > 0.15 * Math.min(area(re), area(rs))) cruces.push([i, `${be}-${bs2}`, `se cruzan textos: ${desc(be)} entra encima de ${desc(bs2)}, que todavía se está yendo`]);
          else if (mismaLinea(re, rs)) cruces.push([i, `${be}-${bs2}`, `se mezclan textos: ${desc(be)} entra en el mismo renglón que ${desc(bs2)}, que todavía se está yendo, y por un momento se leen pegados («${corto((info[e] || {}).texto || '', 14)}» + «${corto((info[s] || {}).texto || '', 14)}»)`]);
        }
      }
    }
    for (const g of agrupar(cruces)) {
      if (g.fin - g.ini + 1 < 2) continue;
      aviso('ANIMACIÓN', `${rango(g.ini / FPS, g.fin / FPS)} · ${g.msg}`, g.ini / FPS);
      marcar((g.ini + g.fin) / 2 / FPS);
    }

    // Costuras: lo que sigue de una escena a la otra tiene que quedar en el mismo lugar.
    for (const c of cortes) {
      const i = Math.round(c * FPS);
      if (i < 2 || i >= F.length) continue;
      const antes = new Map(), despues = new Map();
      for (const [mapa, j] of [[antes, i - 1], [despues, i]]) {
        for (const [id, r] of [...H[j], ...O[j]]) {
          const x = info[id] || {};
          if (x.k === 'c' || x.k === 's' || r.op < 0.3) continue;
          const k = firmaDe(id);
          if (!mapa.has(k)) mapa.set(k, []);
          mapa.get(k).push({ id, r });
        }
      }
      const vel = (id, j) => { const p = H[j - 1].get(id) || O[j - 1].get(id), q = H[j].get(id) || O[j].get(id); return p && q ? Math.hypot(q.x - p.x, q.y - p.y) : 0; };
      const costuras = [];
      for (const [k, la] of antes) {
        const ld = despues.get(k);
        if (!ld) continue;
        for (let m = 0; m < Math.min(la.length, ld.length); m++) {
          const p = la[m].r, q = ld[m].r;
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          const esperado = vel(la[m].id, i - 1);
          if (d - esperado > 6 || Math.abs(q.w - p.w) > 6) costuras.push(`${desc(la[m].id)} se corre ${px(d)}`);
          else if (Math.abs(q.op - p.op) > 0.35) costuras.push(`${desc(la[m].id)} cambia de golpe de ${Math.round(p.op * 100)} % a ${Math.round(q.op * 100)} % de opacidad`);
        }
      }
      if (costuras.length) { aviso('ANIMACIÓN', `${seg(c)} · costura en el cambio de escena: ${lista3(costuras)}`, c); marcar(c); }
    }

    // Contraste en el cuadro grabado, cada dos cuadros: el texto que se deja de ver un momento (toma el
    // color de lo que tiene atrás, o algo lo tapa) y las frases que se leen con poco contraste.
    const pedidos = [];
    for (let i = 0; i < F.length; i += 2) {
      const rs = [...H[i]].filter(([, h]) => h.op >= 0.5 && h.w > 4 && h.h > 4).map(([id, h]) => [id, h.x, h.y, h.w, h.h]);
      if (rs.length) pedidos.push([i / FPS, rs]);
    }
    const C = new Map(); // id → [[i, contraste]]
    for (let k = 0; k < pedidos.length; k += 30) {
      for (const [t, res] of await page.evaluate(contrastes, pedidos.slice(k, k + 30), 0.5)) {
        const i = Math.round(t * FPS);
        for (const [id, c] of res) { if (!C.has(id)) C.set(id, []); C.get(id).push([i, c]); }
      }
    }
    const apagones = [];
    for (const [id, serie] of C) {
      for (let k = 0; k < serie.length; k++) {
        const [i, c] = serie[k];
        const h = H[i].get(id);
        if (c >= U.contrasteNoSeVe || !h || h.op < 0.6) continue;
        const antes = serie.some(([j, cj]) => j < i && i - j <= 36 && cj >= U.contrasteSeVe);
        const despues = serie.some(([j, cj]) => j > i && j - i <= 36 && cj >= U.contrasteSeVe);
        if (antes && despues) apagones.push([i, id, `${desc(id)} se deja de ver un momento (la letra toma el color de lo que tiene atrás, o algo la tapa)`]);
      }
    }
    for (const g of agrupar(apagones.sort((p, q) => p[0] - q[0]))) { aviso('ANIMACIÓN', `${rango(g.ini / FPS, g.fin / FPS)} · ${g.msg}${veces(g)}`, g.ini / FPS); marcar((g.ini + g.fin) / 2 / FPS); }
    const contraste = {};
    {
      const porB = new Map();
      for (const [id, serie] of C) { const bid = (info[id] || {}).bloque; if (!bid) continue; for (const [i, c] of serie) if ((H[i].get(id) || {}).op >= 0.9) { if (!porB.has(bid)) porB.set(bid, []); porB.get(bid).push(c); } }
      for (const [bid, v] of porB) { v.sort((p, q) => p - q); contraste[desc(bid)] = [v[Math.floor(v.length * 0.1)], v[Math.floor(v.length / 2)]]; }
    }
    // Frases (bloques de 3 palabras o más) que se leen con poco contraste, medio segundo o más.
    const flojas = [];
    const porBloque = new Map();
    for (const [id, serie] of C) {
      const bid = (info[id] || {}).bloque;
      if (!bid) continue;
      for (const [i, c] of serie) { if (!((H[i].get(id) || {}).op >= 0.9)) continue; const k = `${bid}|${i}`; if (!porBloque.has(k)) porBloque.set(k, []); porBloque.get(k).push(c); }
    }
    for (const [k, cs2] of porBloque) {
      const [bid, i] = k.split('|').map(Number);
      const b = B[i].get(bid);
      if (!cs2.length || !b || palabras(b.todo).length < 3) continue;
      const med = [...cs2].sort((p, q) => p - q)[Math.floor(cs2.length / 2)];
      if (med < U.contrasteFrase) flojas.push([i, bid, `${desc(bid)} se lee con poco contraste (${med.toFixed(1).replace('.', ',')} a 1): oscurecer la letra o aclarar el fondo`]);
    }
    for (const g of agrupar(flojas.sort((p, q) => p[0] - q[0]))) {
      if (g.fin - g.ini + 1 < 15) continue;
      aviso('ORDEN', `${rango(g.ini / FPS, g.fin / FPS)} · ${g.msg}`, g.ini / FPS);
      marcar(g.ini / FPS);
    }

    // El MP4: cortes bruscos, cuadros repetidos, quietudes largas y el final.
    const ch = arch.cambios;
    // ¿Se movió algo en el film entre el cuadro anterior y éste? (para separar un cuadro que el MP4 repite
    // de una pausa que la animación hace a propósito)
    const seMovio = (i) => {
      if (!H[i] || !H[i - 1]) return false;
      for (const [m0, m1] of [[H[i - 1], H[i]], [O[i - 1], O[i]]]) {
        for (const [id, q] of m1) {
          const p = m0.get(id);
          if (!p || Math.max(p.op, q.op) < 0.2 || q.w * q.h < 16) continue;
          if (Math.abs(q.x - p.x) + Math.abs(q.y - p.y) + Math.abs(q.w - p.w) > 1 || Math.abs(q.op - p.op) > 0.03) return true;
        }
      }
      return false;
    };
    for (let i = 2; i < ch.length - 2; i++) {
      const t = i / FPS;
      const enCorte = cortes.find((c) => Math.abs(c - t) < 2 / FPS);
      const vec = (ch[i - 2] + ch[i - 1] + ch[i + 1] + ch[i + 2]) / 4;
      if (enCorte != null && ch[i] >= U.corteBrusco && ch[i] >= 3 * vec) {
        aviso('ANIMACIÓN', `${seg(t)} · corte brusco entre escenas: el cuadro cambia de una vez, sin transición`, t); marcar(t);
      } else if (enCorte == null && ch[i] < U.mp4Repetido && Math.min(ch[i - 1], ch[i + 1]) > U.mp4Movimiento && seMovio(i)) {
        aviso('ANIMACIÓN', `${seg(t)} · el MP4 repite un cuadro en medio de un movimiento (en el film ese cuadro cambia): grabarlo de nuevo`, t); marcar(t);
      }
    }
    const quieto = ch.map((v) => v < U.mp4Quieto);
    let finQuieto = 0;
    for (let i = quieto.length - 1; i >= 0 && quieto[i]; i--) finQuieto++;
    let run = 0;
    for (let i = 0; i < quieto.length - finQuieto; i++) {
      run = quieto[i] ? run + 1 : 0;
      if (run === Math.round(U.quietoMax * FPS)) aviso('ANIMACIÓN', `${seg((i - run + 1) / FPS)} · más de ${U.quietoMax} s sin que nada se mueva`, (i - run + 1) / FPS);
    }
    // La firma: el logo a la vista hasta el final, y quieto.
    let logoDesde = null;
    for (let i = F.length - 1; i >= 0; i--) {
      const hay = [...O[i]].some(([id, r]) => (info[id] || {}).k === 'l' && r.op >= 0.9 && r.w * r.h > 0.01 * ancho * alto);
      if (!hay) break;
      logoDesde = i;
    }
    if (logoDesde == null) error('ANIMACIÓN', 'no termina con el logo: la firma es el logo principal y una línea');
    else if ((F.length - logoDesde) / FPS < U.logoMin) aviso('ANIMACIÓN', `el logo se ve sólo ${seg((F.length - logoDesde) / FPS)} al final (conviene ${U.logoMin} s o más)`, logoDesde / FPS);
    if (ch.length && finQuieto / FPS < U.finalQuietoMin) aviso('ANIMACIÓN', `el final queda quieto sólo ${seg(finQuieto / FPS)} (la firma pide ${U.finalQuietoMin} s quieta o más)`, dur - finQuieto / FPS);

    // --- ORDEN: cortes, zona segura, cajas, letra, marca, tamaños y márgenes ---
    // Sólo lo que ya se está leyendo: lo que entra o sale deslizándose puede cruzar el borde.
    const quietoEn = (id, i) => { const p = (H[i - 1] || new Map()).get(id) || (O[i - 1] || new Map()).get(id), q = H[i].get(id) || O[i].get(id); return p && q && Math.abs(q.x - p.x) < 0.6 && Math.abs(q.y - p.y) < 0.6 && Math.abs(q.w - p.w) < 0.6; };
    const fuera = [], zona = [], afuera = [], recortes = [], chicas = [];
    for (let i = 1; i < F.length; i++) {
      for (const [bid, b] of B[i]) {
        if (b.mx < 0.5 || !b.w || corrida(B, bid, i) > 3) continue;
        if (b.x < -1 || b.y < -1 || b.x + b.w > ancho + 1 || b.y + b.h > alto + 1) fuera.push([i, bid, `${desc(bid)} queda cortado por el borde del cuadro`]);
        else if (b.y < U.zonaArriba || b.y + b.h > U.zonaAbajo || b.x + b.w > U.zonaDerecha) {
          const donde = b.y < U.zonaArriba ? `arriba de y = ${U.zonaArriba}` : b.y + b.h > U.zonaAbajo ? `abajo de y = ${U.zonaAbajo}` : `a la derecha de x = ${U.zonaDerecha}`;
          zona.push([i, bid, `${desc(bid)} se sale de la zona segura (${donde}): ahí lo tapan los botones de Instagram`]);
        }
      }
      for (const [id, h] of H[i]) {
        const x = info[id] || {};
        if (h.op < 0.5) continue;
        if (x.caja) { const c = O[i].get(x.caja); if (c && c.op > 0.3 && !dentro(h, c, 1) && quietoEn(id, i) && quietoEn(x.caja, i)) afuera.push([i, id, `${desc(id)} se sale de su caja ${desc(x.caja)}`]); }
        if (x.pint) { const c = O[i].get(id); if (c && !dentro(h, c, 1) && quietoEn(id, i)) afuera.push([i, id, `${desc(id)} no entra en su caja`]); }
        if (x.recorte) { const c = O[i].get(x.recorte); if (c && !dentro(h, c, 1) && quietoEn(id, i) && quietoEn(x.recorte, i)) recortes.push([i, id, `${desc(id)} queda recortado por ${desc(x.recorte)}`]); }
        if (h.op >= 0.8 && quietoEn(id, i) && x.tam && x.tam * h.sc < U.letraMin - 0.5) chicas.push([i, id, `${desc(id)} se ve a ${px(x.tam * h.sc)} de letra (mínimo ${U.letraMin} px para leerse en el celular)`]);
      }
    }
    for (const [lista4, minimo] of [[fuera, 3], [zona, 6], [afuera, 9], [recortes, 9], [chicas, 9]]) {
      for (const g of agrupar(lista4)) {
        if (g.fin - g.ini + 1 < minimo) continue;
        error('ORDEN', `${rango(g.ini / FPS, g.fin / FPS)} · ${g.msg}${veces(g)}`, g.ini / FPS);
        marcar(g.ini / FPS);
      }
    }
    // Letras de la marca, cargadas.
    const fams = new Map();
    for (const [id, x] of Object.entries(info)) if (x.k === 't' && !fams.has(x.fam)) fams.set(x.fam, { carga: x.carga, id });
    for (const [fam, { carga, id }] of fams) {
      if (!/^(OpenSans|Chivo)-/.test(fam)) error('ORDEN', `letra «${fam}» en ${desc(+id)}: sólo van Open Sans y Chivo de la marca (motion/base/fuentes)`);
      else if (!carga) error('ORDEN', `la letra «${fam}» no cargó: ${desc(+id)} sale con otra letra`);
    }
    // Tamaños de letra (los de diseño, en px del film).
    const tams = new Map();
    for (let i = 0; i < F.length; i++) for (const [id, h] of H[i]) { const x = info[id] || {}; if (h.op >= 0.8 && x.tam) { const k = Math.round(x.tam); if (!tams.has(k)) tams.set(k, desc(id)); } }
    const grupos = [];
    for (const k of [...tams.keys()].sort((p, q) => q - p)) { const g = grupos.find((v) => Math.abs(v.k - k) <= 2); if (!g) grupos.push({ k, ej: tams.get(k) }); }
    if (grupos.length > U.tamanosMax) aviso('ORDEN', `usa ${grupos.length} tamaños de letra (${grupos.map((g) => `${g.k} px ${g.ej}`).join(', ')}): Juan pidió dos o tres`);
    // Márgenes: los textos sueltos (fuera de cajas) arman el margen; una caja o un texto que arranca a
    // pocos px de ese margen, sin coincidir, se ve descuidado. Se informa una vez por cosa.
    const margen = new Map(); // x redondeado → {n, ej}
    const otros = new Map(); // desc → {x, i}
    const contenedores = new Set();
    for (let i = 1; i < F.length; i++) {
      const sueltos = [];
      for (const [bid, b] of B[i]) {
        if (b.mn < 0.8 || !b.w || corrida(B, bid, i) > 0.6 || enPantalla(b) < 0.9) continue;
        if (!(bid in cajasBloque)) cajasBloque[bid] = cajasDe(bid);
        if (cajasBloque[bid].size) continue;
        sueltos.push(b);
        const k = Math.round(b.x);
        const m = margen.get(k) || { n: 0, ej: new Set() };
        m.n++; m.ej.add(desc(bid)); margen.set(k, m);
        if (!otros.has(desc(bid))) otros.set(desc(bid), { x: b.x, i });
      }
      for (const [id, o] of O[i]) {
        const x = info[id] || {};
        if (o.op < 0.8 || !(x.k === 'o' || x.k === 'f' || (x.k === 't' && x.pint)) || !quietoEn(id, i) || enPantalla(o) < 0.5) continue;
        const dd = `${x.k === 't' ? 'la caja de ' : ''}${desc(id)}`;
        if (sueltos.some((b) => dentro(b, o, 0))) contenedores.add(dd);
        if (!otros.has(dd)) otros.set(dd, { x: o.x, i });
      }
    }
    for (const dd of contenedores) otros.delete(dd);
    const margenes = [...margen.entries()].filter(([, m]) => m.n >= 15).sort((p, q) => q[1].n - p[1].n);
    const casi = [];
    for (const [dd, o] of otros) {
      const m = margenes.find(([x]) => Math.abs(o.x - x) >= U.casiAlineado[0] && Math.abs(o.x - x) <= U.casiAlineado[1]);
      if (!m || margenes.some(([x]) => Math.abs(o.x - x) < U.casiAlineado[0])) continue;
      casi.push({ i: o.i, msg: `${dd} arranca en x = ${Math.round(o.x)} y el margen de los textos está en x = ${m[0]} (${[...m[1].ej].slice(0, 2).join(', ')}): ${Math.round(Math.abs(o.x - m[0]))} px de diferencia. Alinear con el margen, o separar a propósito` });
    }
    for (const c of casi.slice(0, 4)) { aviso('ORDEN', `${seg(c.i / FPS)} · ${c.msg}`, c.i / FPS); marcar(c.i / FPS); }
    if (casi.length > 4) aviso('ORDEN', `y ${casi.length - 4} cosas más casi alineadas con el margen`);
    // Colores fuera de la marca.
    const malos = new Map();
    for (const f of F) for (const [c, id] of f.colores) if (!deLaMarca(c) && !malos.has(c)) malos.set(c, { id, t: f.t });
    for (const [c, { id, t }] of malos) error('ORDEN', `${seg(t)} · color fuera de la marca (${c}) en ${desc(id)}: sólo azul noche, papel y grises`, t);
    // Renglones: cada palabra en su renglón (al .words le falta width) o una frase de más de 3 renglones.
    for (const [bid, nl] of Object.entries(lineas)) {
      const b = B.map((m) => m.get(+bid)).find(Boolean);
      const np = b ? palabras(b.todo).length : 0;
      if (np >= 3 && nl >= np) error('ORDEN', `${desc(+bid)} pone cada palabra en un renglón: al .words le falta width`);
      else if (nl > 3) aviso('ORDEN', `${desc(+bid)} ocupa ${nl} renglones: cortar la frase o achicar la letra`);
    }

    // --- TEXTO ---
    // Los textos en pantalla, en el orden en que aparecen (y de arriba abajo).
    const primeraVez = new Map();
    for (let i = 0; i < F.length; i++) for (const [bid, b] of B[i]) if (b.mx >= 0.5 && b.todo && !primeraVez.has(b.todo)) primeraVez.set(b.todo, { t: i / FPS, y: b.y, bid });
    // Un bloque que se escribe letra por letra pasa por «S», «Si», «Sin»…: queda sólo el texto entero.
    const porBid = new Map();
    for (const [tx, v] of primeraVez) { if (!porBid.has(v.bid)) porBid.set(v.bid, []); porBid.get(v.bid).push([tx, v]); }
    for (const l of porBid.values()) {
      l.sort((p, q) => p[1].t - q[1].t);
      for (let k = 0; k + 1 < l.length; k++) if (l[k + 1][0].startsWith(l[k][0])) { l[k + 1][1].t = Math.min(l[k + 1][1].t, l[k][1].t); primeraVez.delete(l[k][0]); }
    }
    const textos = [...primeraVez.entries()].sort((p, q) => p[1].t - q[1].t || p[1].y - q[1].y).map(([tx, v]) => ({ t: v.t, texto: tx, escena: nombreEscena(v.t) }));
    fs.writeFileSync(path.join(dir, 'textos.txt'), textos.map((x) => `${seg(x.t).padStart(8)} · ${x.escena} · ${x.texto}`).join('\n') + '\n');
    const r = revisar(textos.map((x) => ({ donde: seg(x.t), texto: x.texto })));
    for (const e of r.errores) error('TEXTO', e);
    for (const e of r.avisos) aviso('TEXTO', e);
    const escritura = new Set();
    for (const x of textos) for (const m of revisarEscritura(x.texto)) if (!escritura.has(m)) { escritura.add(m); aviso('TEXTO', `${seg(x.t)} · ${m}`, x.t); }
    const juntosTx = textos.map((x) => x.texto).join(' · ');
    if (/\d%/.test(juntosTx) && /\d %/.test(juntosTx)) aviso('TEXTO', 'mezcla «50%» y «50 %»: usar una sola forma en todo el video');
    const totalPalabras = textos.reduce((s, x) => s + palabras(x.texto).length, 0);
    if (totalPalabras > U.palabrasMax) aviso('TEXTO', `${totalPalabras} palabras en pantalla en todo el video (la regla es no más de ${U.palabrasMax})`);
    // Lo que se lee en cada cuadro, de arriba abajo.
    const leido = (i, cual) => [...B[i].values()].filter((b) => b[cual]).sort((p, q) => (Math.round(p.y / 10) - Math.round(q.y / 10)) || p.x - q.x).map((b) => b[cual]).join(' ');
    const L50 = F.map((_, i) => norm(leido(i, 't50'))), L90 = F.map((_, i) => norm(leido(i, 't90')));
    const frases = [];
    if (guion) {
      let antes = -1;
      guion.forEach((fr, k) => {
        const i50 = L50.findIndex((x) => x.includes(fr));
        const i90 = L90.findIndex((x) => x.includes(fr));
        if (i50 < 0) {
          const p = parecida(fr, [...new Set(L50)]);
          error('TEXTO', `la frase ${k + 1} que eligió Juan no está tal cual en pantalla: «${fr}»` + (p.r > 0.5 ? `. Lo más parecido dice «${p.txt}»` : ''));
          frases.push({ frase: fr, ok: false });
          return;
        }
        let fin = i50;
        while (fin + 1 < F.length && L50[fin + 1].includes(fr)) fin++;
        // Se empieza a leer cuando asoma la primera palabra de sus bloques, no cuando ya está entera.
        const suyos = [...B[i50]].filter(([, b]) => b.todo && fr.includes(norm(b.todo))).map(([bid]) => bid);
        let ini = i50;
        while (ini > 0 && suyos.some((bid) => { const b = B[ini - 1].get(bid); return b && b.mx >= 0.5; })) ini--;
        const lee = (fin - ini + 1) / FPS;
        const hace = palabras(fr).length / U.palabrasPorSegundo + 0.2;
        if (lee + 1e-6 < hace) aviso('TEXTO', `${rango(ini / FPS, fin / FPS)} · la frase ${k + 1} está en pantalla ${seg(lee)}: para ${palabras(fr).length} palabras conviene ${seg(hace)} o más`, ini / FPS);
        if (i50 < antes) aviso('TEXTO', `la frase ${k + 1} aparece antes que la ${k}: van en el orden que eligió Juan`);
        antes = i50;
        frases.push({ frase: fr, ok: true, asoma: ini / FPS, entera: i50 / FPS, hasta: fin / FPS, entera90: i90 >= 0 ? i90 / FPS : null });
      });
      const g = frases[0];
      if (g && g.ok) {
        if (g.asoma > U.ganchoEmpieza) error('TEXTO', `el gancho llega tarde: la primera frase recién asoma a los ${seg(g.asoma)} (tiene que estar desde el arranque)`, g.asoma);
        else if (g.entera > U.ganchoEntero) aviso('TEXTO', `la primera frase recién se lee entera a los ${seg(g.entera)} (el gancho conviene entero antes de ${seg(U.ganchoEntero)})`, g.entera);
      }
    } else {
      aviso('TEXTO', 'sin --guion: no se controló que las frases sean las que eligió Juan');
      const i0 = L50.findIndex((x) => x.length > 0);
      if (i0 / FPS > U.ganchoEmpieza) error('TEXTO', `el primer texto se lee recién a los ${seg(i0 / FPS)} (el gancho va desde el arranque)`, i0 / FPS);
    }

    // --- PORTADA ---
    // Un buen cuadro de tapa: una frase entera (la primera, si se puede), sin textos a medio aparecer y
    // con todo quieto. Se calcula siempre, para sugerirlo si la portada no sirve.
    const aMedias = (i) => [...H[i]].filter(([, h]) => h.op > 0.08 && h.op < 0.85).map(([id]) => id);
    const todoQuieto = (i) => i > 0 && [...H[i].keys()].every((id) => quietoEn(id, i));
    const buenas = (fr) => F.map((_, i) => L90[i].includes(fr) && !aMedias(i).length && todoQuieto(i));
    const contenido = (i) => [...H[i].values()].filter((h) => h.op >= 0.85).length + [...O[i].values()].filter((o) => o.op >= 0.85).length;
    let sugerida = null;
    for (const fr of guion || []) {
      const ok = buenas(fr);
      let mejor = null;
      for (let i = 0, ini = -1; i <= F.length; i++) {
        if (i < F.length && ok[i]) { if (ini < 0) ini = i; continue; }
        if (ini >= 0 && i - ini >= 5) {
          const medio = Math.floor((ini + i - 1) / 2), c = contenido(medio);
          if (!mejor || c > mejor.c || (c === mejor.c && i - ini > mejor.n)) mejor = { medio, c, n: i - ini };
        }
        ini = -1;
      }
      if (mejor) { sugerida = +(mejor.medio / FPS).toFixed(2); break; }
    }
    let tPortada = a['portada-t'] != null && a['portada-t'] !== true ? +a['portada-t'] : null;
    let difPortada = null;
    const pngPortada = path.resolve(a.portada && a.portada !== true ? a.portada : mp4.replace(/\.mp4$/i, '') + '-portada.png');
    if (fs.existsSync(pngPortada)) {
      const buf = fs.readFileSync(pngPortada);
      const pw = buf.readUInt32BE(16), ph = buf.readUInt32BE(20);
      if (pw !== 1080 || ph !== 1920) error('PORTADA', `mide ${pw}×${ph}: tiene que ser 1080×1920`);
      if (tPortada == null) {
        const m = await page.evaluate(buscarPortada, buf.toString('base64'), dur);
        tPortada = +m.t.toFixed(3);
        difPortada = +m.d.toFixed(1);
        if (m.d > 12) aviso('PORTADA', `no coincide con ningún cuadro del film (diferencia ${m.d.toFixed(0)}): ¿es de otra versión?`);
      }
    } else if (tPortada == null) error('PORTADA', `no está ${path.relative(ROOT, pngPortada)}: --out de motion-video.js la deja junto al MP4`);
    const rehacer = sugerida != null ? `. Rehacerla con --portada ${sugerida} (frase entera y quieta)` : '';
    if (tPortada != null) {
      const i = Math.min(F.length - 1, Math.max(0, Math.round(tPortada * FPS)));
      const medio = aMedias(i).map((id) => desc(id));
      const sinFrase = guion && !guion.some((fr) => L90[i].includes(fr));
      if (medio.length) error('PORTADA', `la tapa (el cuadro de los ${seg(tPortada)}) agarra textos a medio aparecer o a medio irse: ${lista3(medio)}${rehacer}`, tPortada);
      else if (sinFrase) error('PORTADA', `en la tapa (${seg(tPortada)}) no se lee ninguna frase entera${rehacer}`, tPortada);
      if (medio.length || sinFrase) momentos.push({ t: tPortada, fija: true });
    }

    // --- Las hojas para mirar ---
    const hoja = async (ruta, filas, ancho2) => {
      const cols = Math.max(...filas.map((f) => f.length));
      const { ff, fin } = mv.ffmpeg(['-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf',
        `scale=${ancho2}:${Math.round(ancho2 * alto / ancho)},tile=${cols}x${filas.length}:padding=6:color=white`, '-frames:v', '1', ruta]);
      for (const f of filas) for (let c = 0; c < cols; c++) await mv.escribir(ff, await mv.cuadro(page, Math.max(0, Math.min(dur - 0.001, f[Math.min(c, f.length - 1)])), 0.25));
      ff.stdin.end();
      await fin;
      return ruta;
    };
    const hojas = {};
    const todo = [];
    for (let t = 0; t < dur - 0.01; t += 0.5) todo.push(+t.toFixed(2));
    todo.push(+(dur - 0.04).toFixed(2));
    const filasTodo = [];
    for (let i = 0; i < todo.length; i += 8) filasTodo.push(todo.slice(i, i + 8));
    hojas.video = { ruta: await hoja(path.join(dir, 'hoja.png'), filasTodo, 216), cada: 0.5, filas: filasTodo.map((f) => `${fmt(f[0])}–${fmt(f[f.length - 1])} s`) };
    if (cortes.length) {
      const filas = cortes.map((c) => Array.from({ length: 9 }, (_, k) => +(c - 0.4 + k * 0.1).toFixed(3)));
      hojas.transiciones = { ruta: await hoja(path.join(dir, 'transiciones.png'), filas, 216), filas: cortes.map((c) => `${fmt(c - 0.4)}–${fmt(c + 0.4)} s (cambio de escena a los ${seg(c)})`) };
    }
    const marcados = momentos.filter((m) => m.fija).concat(momentos.filter((m) => !m.fija)).slice(0, 8).map((m) => m.t).sort((p, q) => p - q);
    if (marcados.length) {
      const filas = marcados.map((t) => Array.from({ length: 9 }, (_, k) => +Math.max(0, t + (k - 4) / FPS).toFixed(4)));
      hojas.momentos = { ruta: await hoja(path.join(dir, 'momentos.png'), filas, 216), filas: marcados.map((t) => `${fmt(Math.max(0, t - 4 / FPS))}–${fmt(t + 4 / FPS)} s, cuadro por cuadro`) };
    }

    const informe = {
      film: path.relative(ROOT, film), mp4: path.relative(ROOT, mp4), duracion: dur, cortes, archivo: { ...arch, cambios: undefined },
      portada: tPortada, portadaDiferencia: difPortada, portadaSugerida: sugerida, frases, textos, contraste, hojas, secciones: I,
      errores: Object.values(I).flat().filter((x) => x.nivel === 'ERROR').length,
      avisos: Object.values(I).flat().filter((x) => x.nivel === 'AVISO').length,
    };
    fs.writeFileSync(path.join(dir, 'informe.json'), JSON.stringify(informe, null, 1));
    return informe;
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  const a = parseArgs(process.argv);
  if (!a.film || !a.mp4) {
    console.error("Uso: node scripts/revisar-video.js --film posts/AAAA-MM-DD-N-motion --mp4 posts/AAAA-MM-DD-N.mp4 " +
      "[--guion '[\"frase 1\", …]' | --guion archivo.json] [--portada <png> | --portada-t <s>] [--largo 12-15] [--dir out/revision]");
    process.exit(1);
  }
  const inicio = Date.now();
  revisarVideo(a).then((r) => {
    const rel = (p) => path.relative(process.cwd(), p);
    console.log(`Revisión de ${r.mp4} · ${seg(r.duracion)} · ${r.archivo.ancho}×${r.archivo.alto} · ${r.archivo.fps} fps · ${r.archivo.mb.toFixed(1)} MB` +
      (r.portada != null ? ` · portada en ${seg(r.portada)}` : ''));
    for (const [sec, l] of Object.entries(r.secciones)) {
      const e = l.filter((x) => x.nivel === 'ERROR').length, v = l.length - e;
      console.log(`\n${sec.padEnd(10)} ${l.length ? `${e} error${e === 1 ? '' : 'es'} · ${v} aviso${v === 1 ? '' : 's'}` : 'bien'}`);
      for (const x of l.sort((p, q) => (p.nivel === q.nivel ? 0 : p.nivel === 'ERROR' ? -1 : 1))) console.log(`  ${x.nivel} ${x.msg}`);
    }
    console.log('\nPara mirar con Read:');
    for (const [k, h] of Object.entries(r.hojas)) {
      console.log(`  ${rel(h.ruta)}  (${k === 'video' ? 'un cuadro cada 0,5 s' : k === 'transiciones' ? 'cada cambio de escena, de a 0,1 s' : 'los momentos marcados, cuadro por cuadro'})`);
      h.filas.forEach((f, i) => console.log(`      fila ${i + 1}: ${f}`));
    }
    console.log(`  ${rel(path.join(path.dirname(r.hojas.video.ruta), 'textos.txt'))}  (los textos en pantalla: leerlos enteros)`);
    console.log(`\nResultado: ${r.errores} error${r.errores === 1 ? '' : 'es'} · ${r.avisos} aviso${r.avisos === 1 ? '' : 's'} · ${((Date.now() - inicio) / 1000).toFixed(0)} s`);
    process.exit(r.errores ? 1 : 0);
  }).catch((e) => { console.error('ERROR:', e.message || e); process.exit(1); });
}

module.exports = { revisarVideo, revisarEscritura, deLaMarca };
