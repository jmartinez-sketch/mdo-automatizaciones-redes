const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('titulo', {
  init(kit) {
    const M = window.MDO;
    // El titular de la placa, con sus mismos cortes; ya se lee entero en el primer cuadro. Al final sube
    // y queda de encabezado (76 px, arriba) mientras aparecen los casilleros vacíos.
    kit.stage.append(kit.h('<div class="ground claro">' + M.auIso(kit) +
      '<div class="words" style="left:120px;top:820px;width:840px"><p class="au-vol titulo-vol">Auditoría de empresas</p></div>' +
      '<div class="words titulo-w" style="left:120px;top:890px;width:840px;gap:0px;transform-origin:0 0">' +
      '<h1 class="line titulo-l" style="font-size:84px">La misma factura,</h1>' +
      '<h2 class="line line2 titulo-l" style="font-size:84px">pagada dos veces.</h2></div>' +
      M.auGrid(kit, 'titulo') + '</div>'));
    this.els = [...kit.stage.querySelectorAll('.titulo-l')];
    this.vol = kit.stage.querySelector('.titulo-vol').style;
    this.w = kit.stage.querySelector('.titulo-w').style;
    this.cs = M.auCasillas(kit, 'titulo');
  },
  render(t) {
    const M = window.MDO;
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, -1.4 + i * 0.12, { stagger: 0.05, dur: 0.5, dx: 30 }));
    this.vol.opacity = (eo(seg(t, -1.2, -0.6)) * (1 - ei(seg(t, 2.0, 2.4)))).toFixed(3);
    // El titular sube a encabezado: de 84 px en y = 890 a 76 px en y = 330.
    const u = eio(seg(t, 2.2, 3.15));
    this.w.transform = 'translateY(' + lerp(0, M.AU.head - 890, u).toFixed(1) + 'px) scale(' + lerp(1, 76 / 84, u).toFixed(4) + ')';
    // Los casilleros vacíos, de a uno.
    this.cs.forEach((c, i) => M.auSet(c, { ver: eo(seg(t, 2.55 + i * 0.045, 2.9 + i * 0.045)) }));
  },
});
