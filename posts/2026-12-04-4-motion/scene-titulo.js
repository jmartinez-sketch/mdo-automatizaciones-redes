const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('titulo', {
  init(kit) {
    // El titular de la placa, con sus mismos cortes; ya se lee entero en el primer cuadro.
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words titulo-w" style="left:110px;top:700px;width:860px;gap:0px">' +
      '<p class="fecha titulo-vol" style="margin-bottom:30px">Impuestos · Ganancias</p>' +
      '<h1 class="line titulo-l" style="font-size:76px">Anticipos de Ganancias</h1>' +
      '<h2 class="line line2 titulo-l" style="font-size:76px">calculados sobre</h2>' +
      '<h2 class="line line2 titulo-l" style="font-size:76px">un año que ya no existe.</h2></div>' +
      '<div class="paper titulo-p" style="left:98px;top:1700px;width:884px;height:676px"></div></div>'));
    this.els = [...kit.stage.querySelectorAll('.titulo-l')];
    this.vol = kit.stage.querySelector('.titulo-vol').style;
    this.w = kit.stage.querySelector('.titulo-w').style;
    this.p = kit.stage.querySelector('.titulo-p').style;
  },
  render(t) {
    this.els.forEach((el, i) => TextFx.inOut(el, t, -1.4 + i * 0.12, 2.7 + i * 0.06, { stagger: 0.05, dur: 0.5, dx: 30 }));
    this.vol.opacity = (eo(seg(t, -1.2, -0.6)) * (1 - ei(seg(t, 2.65, 3.05)))).toFixed(3);
    this.w.transform = 'translateY(' + lerp(0, -14, seg(t, 0, 2.7)).toFixed(2) + 'px)';
    // Al final asoma, desde abajo, el papel de la escena siguiente.
    this.p.transform = 'translateY(' + lerp(260, 0, eio(seg(t, 2.85, 3.6))).toFixed(1) + 'px)';
  },
});
