// Lo propio de este film (Reel del viernes 04/12/2026, «Anticipos de Ganancias», segunda versión):
// las dos pilas de bloques que comparten «anticipos», «este-anio» y «saldo», con sus rótulos.
Object.assign(window.MDO, {
  // Bloques de 300 × 70 con 10 de luz. La pila de la izquierda (anticipos pagados) tiene 8;
  // la de la derecha (impuesto de este año), 5. Las dos apoyan en y = 1340.
  AN: { w: 300, h: 70, gap: 10, base: 1340, xi: 150, xd: 630, ni: 8, nd: 5 },
  anTop(i) { const A = window.MDO.AN; return A.base - (i + 1) * (A.h + A.gap) + A.gap; },
  anIso(kit) { return '<div class="an-iso">' + window.MDO.logo(kit, 'iso', true) + '</div>'; },
  // Una pila: n bloques en x, con clase de escena p. Cada bloque trae su relleno rayado («de más»).
  anPila(p, x, n, hueca) {
    const M = window.MDO, A = M.AN;
    let h = '';
    for (let i = 0; i < n; i++) {
      h += '<div class="an-bl' + (hueca ? ' hueca' : '') + ' ' + p + '-bl" style="left:' + x + 'px;top:' + M.anTop(i) + 'px;width:' + A.w + 'px;height:' + A.h + 'px">' +
        (hueca ? '' : '<i class="an-raya ' + p + '-raya"></i>') + '</div>';
    }
    return h;
  },
  // Rótulo debajo de cada pila.
  anRotulo(p, x, texto) {
    const A = window.MDO.AN;
    return '<div class="words ' + p + '" style="left:' + x + 'px;top:' + (A.base + 26) + 'px;width:' + A.w + 'px"><p class="an-rot">' + texto + '</p></div>';
  },
  // La línea punteada a la altura del impuesto de este año, y la flecha al rótulo «Pagado de más».
  anNivel() { const M = window.MDO, A = M.AN; return M.anTop(A.nd - 1) - 6; },
  anFlecha() {
    const M = window.MDO, A = M.AN, y = M.anTop(A.ni - 2) + A.h / 2;
    return 'M' + (A.xd - 20) + ' ' + y + ' L' + (A.xi + A.w + 22) + ' ' + y + ' M' + (A.xi + A.w + 46) + ' ' + (y - 22) + ' L' + (A.xi + A.w + 22) + ' ' + y + ' L' + (A.xi + A.w + 46) + ' ' + (y + 22);
  },
  anDibujo(svg) {
    const els = [...svg.querySelectorAll('path,circle,rect,line')].map((e) => window.MDO.trazo(e));
    return (p) => els.forEach((f, i) => f(Math.max(0, Math.min(1, p * els.length - i))));
  },
});
