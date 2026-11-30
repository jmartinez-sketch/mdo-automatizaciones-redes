// Lo propio de este film: el papel «Ganancias», que arman las tres escenas del medio siempre en el
// mismo lugar (así cada una arranca donde terminó la anterior), y los dos encuadres de la cámara.
// Medidas del papel en px, relativas a su esquina: tres renglones de 130 (rótulo arriba, barra abajo).
Object.assign(window.MDO, {
  DJ: { x: 110, y: 710, w: 850, h: 650, bx: 48, bh: 28, ly: [246, 376, 506], by: [308, 438, 568],
    ventas: [720, 480], imp: [600, 400] },
  // «anio-pasado»: el papel solo, centrado en la zona segura y apenas más cerca.
  CAM0: { cx: 535, cy: 1116.7, z: 1.04 },
  // Desde «este-anio»: plano general, con lugar arriba para el texto.
  CAM1: { cx: 540, cy: 960, z: 1 },
  // Cuánto baja el papel en «anio-pasado» para empezar donde lo dejó el titular (arriba en y = 1700).
  DJ_ABAJO: 1118.3,
  dj(kit, p) {
    const D = this.DJ, x0 = D.bx, gy = D.by[1] + D.bh, gh = D.by[2] - gy;
    const barra = (s, y, w, l) => '<div class="dj-barra ' + p + '-' + s + '" style="left:' + (l || x0) + 'px;top:' + y + 'px;width:' + w + 'px"></div>';
    let h = '<div class="paper ' + p + '-papel" style="left:' + D.x + 'px;top:' + D.y + 'px;width:' + D.w + 'px;height:' + D.h + 'px;padding:0">' +
      '<p class="paper-hd dj-hd ' + p + '-hd">Ganancias</p>' +
      '<div class="dj-anios"><p class="dj-anio ' + p + '-a0">Año pasado</p><p class="dj-anio ' + p + '-a1">Este año</p></div>' +
      '<div class="dj-div ' + p + '-div"></div>';
    ['Ventas', 'Impuesto', 'Anticipos'].forEach((s, i) => { h += '<p class="dj-rot ' + p + '-r' + i + '" style="top:' + D.ly[i] + 'px">' + s + '</p>'; });
    // Los fantasmas (lo que medían el año pasado) van debajo de las barras.
    h += '<div class="dj-fantasma ' + p + '-f0" style="left:' + x0 + 'px;top:' + D.by[0] + 'px;width:' + D.ventas[0] + 'px"></div>' +
      '<div class="dj-fantasma ' + p + '-f1" style="left:' + x0 + 'px;top:' + D.by[1] + 'px;width:' + D.imp[0] + 'px"></div>';
    h += barra('b0', D.by[0], D.ventas[0]) + barra('b1', D.by[1], D.imp[0]) +
      // Los anticipos: una sola barra, y encima, en gris, lo que sobra (aparece en «este-anio»).
      barra('b2', D.by[2], D.imp[0]) + barra('b3 dj-sobra', D.by[2], D.imp[0] - D.imp[1], x0 + D.imp[1]) +
      // La copia del impuesto que baja a los anticipos.
      barra('copia', D.by[1], D.imp[0]);
    // La guía une el final del impuesto del año pasado con el final de los anticipos.
    h += '<div class="dj-guia ' + p + '-g0" style="left:' + (x0 + D.imp[0] - 1.5) + 'px;top:' + gy + 'px;height:' + gh + 'px"></div>';
    // «De más» va en el renglón de los anticipos, justo arriba de lo que sobra.
    const a = x0 + D.imp[1], b = x0 + D.imp[0];
    h += '<p class="dj-demas ' + p + '-m" style="left:' + ((a + b) / 2 - 77) + 'px;top:' + D.ly[2] + 'px">De más</p>' +
      '<div class="' + p + '-ok" style="position:absolute;left:' + (a + 30) + 'px;top:' + (D.by[2] + D.bh / 2 - 44) + 'px;width:88px;height:88px">' +
      this.icono(kit, 'tilde', 88).replace('class="icono"', 'class="icono ' + p + '-oki"') + '</div>';
    return h + '</div>';
  },
});
