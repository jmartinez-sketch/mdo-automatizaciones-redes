const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('este-anio', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    const fuerte = ['Este año la empresa', 'vende menos'];
    const suave = ['y el impuesto', 'es más chico.'];
    let h = '<div class="ground claro">' + M.anIso(kit) + '<div class="words" style="left:110px;top:300px;width:860px;gap:0px">';
    fuerte.forEach((s) => { h += '<h2 class="line este-anio-l" style="font-size:76px">' + s + '</h2>'; });
    suave.forEach((s) => { h += '<h2 class="line line2 este-anio-l" style="font-size:76px">' + s + '</h2>'; });
    const nivel = M.anNivel();
    h += '</div>' + M.anPila('este-anio-i', A.xi, A.ni, false) + M.anRotulo('este-anio-roti', A.xi, 'Anticipos pagados') +
      M.anPila('este-anio-d', A.xd, A.nd, true) + M.anRotulo('este-anio-rotd', A.xd, 'Impuesto de este año') +
      '<div class="an-nivel este-anio-n" style="left:' + (A.xi - 20) + 'px;top:' + nivel + 'px;width:' + (A.xd + A.w - A.xi + 40) + 'px"></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark este-anio-f" style="stroke-width:6px" d="' + M.anFlecha() + '"/></svg>' +
      '<div class="words este-anio-mas" style="left:' + (A.xd + 10) + 'px;top:' + (M.anTop(A.ni - 2) - 26) + 'px;width:300px;gap:0px">' +
      '<p class="an-rot" style="font-size:52px">Pagado</p><p class="an-rot" style="font-size:52px">de más</p></div></div>';
    kit.stage.append(kit.h(h));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.03)';
    this.els = [...kit.stage.querySelectorAll('.este-anio-l')];
    this.bd = [...kit.stage.querySelectorAll('.este-anio-d-bl')].map((e) => e.style);
    this.raya = [...kit.stage.querySelectorAll('.este-anio-i-raya')].map((e) => e.style);
    this.rotd = kit.stage.querySelector('.este-anio-rotd').style;
    this.n = kit.stage.querySelector('.este-anio-n').style;
    this.f = M.trazo(kit.stage.querySelector('.este-anio-f'));
    this.mas = kit.stage.querySelector('.este-anio-mas').style;
  },
  render(t) {
    const A = window.MDO.AN;
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, 0.05 + i * 0.15, { stagger: 0.05, dur: 0.5, dx: 28 }));
    if (t > 5.7) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 5.7 + i * 0.05));
    // La pila del impuesto de este año: más baja, de bloques huecos.
    this.bd.forEach((s, i) => {
      const p = eio(seg(t, 0.8 + i * 0.28, 1.15 + i * 0.28));
      s.opacity = p.toFixed(3);
      s.transform = 'translateY(' + lerp(-40, 0, p).toFixed(1) + 'px)';
    });
    this.rotd.opacity = eo(seg(t, 1.0, 1.5)).toFixed(3);
    // La línea punteada marca hasta dónde corresponde pagar; lo de arriba, a la izquierda, sobra.
    this.n.transform = 'scaleX(' + eio(seg(t, 2.5, 3.2)).toFixed(4) + ')';
    this.raya.forEach((s, i) => { s.opacity = i < A.nd ? 0 : eio(seg(t, 3.3 + (i - A.nd) * 0.12, 3.8 + (i - A.nd) * 0.12)).toFixed(3); });
    this.f(eio(seg(t, 4.0, 4.5)));
    this.mas.opacity = eo(seg(t, 4.2, 4.7)).toFixed(3);
  },
});
