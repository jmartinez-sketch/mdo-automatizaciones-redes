// Lo propio de este film (Reel del viernes 04/12/2026, «Anticipos de Ganancias»): la fila de
// anticipos que comparten «casilleros» y «saldo», el isotipo de fondo y el dibujo de íconos.
Object.assign(window.MDO, {
  // Ocho casilleros de 96 px; los cinco primeros cubren el impuesto real, los otros son de más.
  AN: { n: 8, w: 96, gap: 12, x0: 114, y: 1100, reales: 5 },
  anX(i) { const A = window.MDO.AN; return A.x0 + i * (A.w + A.gap); },
  anIso(kit) { return '<div class="an-iso">' + window.MDO.logo(kit, 'iso', true) + '</div>'; },
  // La fila de anticipos: cada casillero trae su relleno lleno y su relleno rayado («de más»).
  anFila(p) {
    const M = window.MDO, A = M.AN;
    let h = '';
    for (let i = 0; i < A.n; i++) {
      h += '<div class="box an-bx ' + p + '-bx" style="left:' + M.anX(i) + 'px;top:' + A.y + 'px;width:' + A.w + 'px;height:' + A.w + 'px">' +
        '<i class="an-in ' + p + '-in"></i><i class="an-in mas ' + p + '-mas"></i></div>';
    }
    return h;
  },
  // El corchete sobre los anticipos que alcanzan para el impuesto real, y su rótulo.
  anCorchete() {
    const M = window.MDO, A = M.AN, x1 = A.x0 - 4, x2 = M.anX(A.reales - 1) + A.w + 4, y = A.y - 34;
    return 'M' + x1 + ' ' + (y + 22) + ' L' + x1 + ' ' + y + ' L' + x2 + ' ' + y + ' L' + x2 + ' ' + (y + 22);
  },
  // Dibuja un ícono trazo por trazo: devuelve p => … (de 0 a 1).
  anDibujo(svg) {
    const els = [...svg.querySelectorAll('path,circle,rect,line')].map((e) => window.MDO.trazo(e));
    return (p) => els.forEach((f, i) => f(Math.max(0, Math.min(1, p * els.length - i))));
  },
});
