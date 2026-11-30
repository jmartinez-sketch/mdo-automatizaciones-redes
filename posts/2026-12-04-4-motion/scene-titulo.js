const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('titulo', {
  init(kit) {
    const M = window.MDO;
    kit.stage.append(kit.h('<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:600px;width:840px;gap:4px">' +
      '<h1 class="line titulo-a" style="font-size:104px">Anticipos de Ganancias</h1>' +
      '<h2 class="line line2 titulo-b" style="font-size:104px">calculados sobre</h2><h2 class="line line2 titulo-c" style="font-size:104px">un año que ya</h2><h2 class="line line2 titulo-d" style="font-size:104px">no existe</h2></div></div>'));
    this.els = ['a', 'b', 'c', 'd'].map((k) => kit.stage.querySelector('.titulo-' + k));
    this.iso = kit.stage.querySelector('.an-iso').style;
  },
  render(t) {
    // El titular ya se lee en el primer cuadro: entra desde antes de que empiece la escena.
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, -1.3 + i * 0.18, { stagger: 0.06, dur: 0.55, dx: 30 }));
    if (t > 2.8) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 2.8 + i * 0.08));
    this.iso.transform = 'scale(' + lerp(1, 1.035, eio(seg(t, 0, 3.4))).toFixed(4) + ')';
  },
});
