const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('titulo', {
  init(kit) {
    const M = window.MDO;
    // La frase entera, en renglones fijos para que ninguno quede cortado de más.
    const fuerte = ['Si tu empresa', 'vende menos que', 'el año pasado,'];
    const suave = ['puede estar', 'pagando Ganancias', 'de más.'];
    let h = '<div class="ground claro">' + M.anIso(kit) + '<div class="words" style="left:110px;top:470px;width:860px;gap:0px">';
    fuerte.forEach((s) => { h += '<h1 class="line titulo-l" style="font-size:92px">' + s + '</h1>'; });
    suave.forEach((s) => { h += '<h2 class="line line2 titulo-l" style="font-size:92px">' + s + '</h2>'; });
    kit.stage.append(kit.h(h + '</div></div>'));
    this.els = [...kit.stage.querySelectorAll('.titulo-l')];
    this.iso = kit.stage.querySelector('.an-iso').style;
  },
  render(t) {
    // El titular ya se lee en el primer cuadro: entra desde antes de que empiece la escena.
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, -1.4 + i * 0.12, { stagger: 0.05, dur: 0.5, dx: 30 }));
    if (t > 3.45) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 3.45 + i * 0.05));
    this.iso.transform = 'scale(' + lerp(1, 1.03, eio(seg(t, 0, 4.2))).toFixed(4) + ')';
  },
});
