// Lo propio de este film: la grilla de doce casilleros (los pagos, los descuentos y el stock del mes),
// que todas las escenas del medio arman en el mismo lugar para que cada una arranque donde terminó la
// anterior, y el encabezado donde queda el titular.
Object.assign(window.MDO, {
  AU: {
    x0: 120, y0: 640, w: 184, g: 24, cols: 4,
    abre: 18,          // cuánto se separa cada mitad cuando la grilla se parte en libros y depósito
    dup: [1, 10],      // la factura y su copia
    sin: 6,            // el descuento sin firma
    falta: 11,         // el casillero que falta en el depósito
    col: [[120, 640], [120, 848], [120, 1056]],   // la columna final de «revisar»
    head: 330,         // el encabezado: el titular de 84 px, achicado a 76 px
  },
  auPos(i, abre) {
    const A = this.AU, c = i % A.cols, r = Math.floor(i / A.cols);
    return [A.x0 + c * (A.w + A.g) + (c < 2 ? -1 : 1) * A.abre * (abre || 0), A.y0 + r * (A.w + A.g)];
  },
  auIso(kit) {
    return '<div class="au-iso">' + this.logo(kit, 'iso', true) + '</div>';
  },
  // Una columna de rótulos centrada dentro de un casillero (o del panel de la factura, `ancho` 176).
  auWords(top, lineas, ancho) {
    return '<div class="words" style="left:0px;top:' + top + 'px;width:' + (ancho || 184) + 'px;gap:0px;align-items:center">' +
      lineas.map((l) => '<p class="au-lbl">' + l + '</p>').join('') + '</div>';
  },
  // El panel claro de la factura, con su ícono de documento.
  auFactura(kit) {
    return '<div class="au-inv">' + this.icono(kit, 'documento', 64) + this.auWords(99, ['Factura'], 176) + '</div>';
  },
  // Las doce casillas. Cada una: borde lleno o punteado, relleno navy, panel de la factura, tilde y rótulo.
  auGrid(kit, p) {
    const A = this.AU;
    let h = '';
    for (let i = 0; i < 12; i++) {
      const [x, y] = this.auPos(i, 0);
      h += '<div class="au-box ' + p + '-bx" style="left:' + x + 'px;top:' + y + 'px;width:' + A.w + 'px;height:' + A.w + 'px">' +
        '<div class="au-sol"></div><div class="au-dash"></div><div class="au-fill"></div>' + this.auFactura(kit) +
        '<div class="au-tick">' + this.icono(kit, 'tilde', 92) + '</div>' +
        (i === A.sin ? '<div class="au-rot">' + this.auWords(46, ['Sin', 'firma']) + '</div>' : '') +
        (i === A.falta ? '<div class="au-rot">' + this.auWords(69, ['Falta']) + '</div>' : '') + '</div>';
    }
    return h;
  },
  auCasillas(kit, p) {
    return [...kit.stage.querySelectorAll('.' + p + '-bx')].map((b) => {
      const q = (s) => b.querySelector(s);
      const rot = q('.au-rot');
      return { b: b.style, so: q('.au-sol').style, da: q('.au-dash').style, fl: q('.au-fill').style,
        inv: q('.au-inv').style, tk: q('.au-tick').style, rot: rot ? rot.style : null };
    });
  },
  // Estado de una casilla, todo de 0 a 1: lleno, factura, tilde, punteada, rotulo; y x, y si se mueve.
  auSet(c, s) {
    if (s.lleno != null) c.fl.transform = 'scaleY(' + (+s.lleno).toFixed(4) + ')';
    if (s.factura != null) c.inv.opacity = (+s.factura).toFixed(3);
    if (s.tilde != null) {
      c.tk.opacity = (+s.tilde).toFixed(3);
      c.tk.transform = 'scale(' + (0.82 + 0.18 * s.tilde).toFixed(4) + ')';
    }
    if (s.punteada != null) { c.da.opacity = (+s.punteada).toFixed(3); c.so.opacity = (1 - s.punteada).toFixed(3); }
    if (s.rotulo != null && c.rot) c.rot.opacity = (+s.rotulo).toFixed(3);
    if (s.ver != null) c.b.opacity = (+s.ver).toFixed(3);
    if (s.x != null) { c.b.left = s.x.toFixed(1) + 'px'; c.b.top = s.y.toFixed(1) + 'px'; }
  },
  // El encabezado de las escenas del medio: dos renglones a 76 px, arriba.
  auHead(p, a, b) {
    return '<div class="words" style="left:120px;top:' + this.AU.head + 'px;width:840px;gap:0px">' +
      '<h2 class="line ' + p + '" style="font-size:76px">' + a + '</h2>' +
      (b ? '<h2 class="line line2 ' + p + '" style="font-size:76px">' + b + '</h2>' : '') + '</div>';
  },
});
