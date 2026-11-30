const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('saldo', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    // Arranca como terminó «este-anio»: las dos pilas, la línea, lo rayado y el rótulo.
    const fuerte = ['Esa diferencia', 'queda a favor:'];
    const suave = ['plata que la empresa', 'no puede usar.'];
    let h = '<div class="ground claro">' + M.anIso(kit) + '<div class="words" style="left:110px;top:300px;width:860px;gap:0px">';
    fuerte.forEach((s) => { h += '<h2 class="line saldo-l" style="font-size:76px">' + s + '</h2>'; });
    suave.forEach((s) => { h += '<h2 class="line line2 saldo-l" style="font-size:76px">' + s + '</h2>'; });
    h += '</div><div class="saldo-todo" style="position:absolute;inset:0">' +
      M.anPila('saldo-i', A.xi, A.ni, false) + M.anRotulo('saldo-roti', A.xi, 'Anticipos pagados') +
      M.anPila('saldo-d', A.xd, A.nd, true) + M.anRotulo('saldo-rotd', A.xd, 'Impuesto de este año') +
      '<div class="an-nivel" style="left:' + (A.xi - 20) + 'px;top:' + M.anNivel() + 'px;width:' + (A.xd + A.w - A.xi + 40) + 'px"></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark saldo-f" style="stroke-width:6px" d="' + M.anFlecha() + '"/></svg>' +
      '<div class="words" style="left:' + (A.xd + 10) + 'px;top:' + (M.anTop(A.ni - 2) - 26) + 'px;width:300px;gap:0px">' +
      '<p class="an-rot" style="font-size:52px">Pagado</p><p class="an-rot" style="font-size:52px">de más</p></div></div></div>';
    kit.stage.append(kit.h(h));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.03)';
    this.els = [...kit.stage.querySelectorAll('.saldo-l')];
    [...kit.stage.querySelectorAll('.saldo-i-raya')].forEach((e, i) => { e.style.opacity = i < A.nd ? 0 : 1; });
    M.trazo(kit.stage.querySelector('.saldo-f'))(1);
    this.todo = kit.stage.querySelector('.saldo-todo').style;
  },
  render(t) {
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, 0.05 + i * 0.15, { stagger: 0.05, dur: 0.5, dx: 28 }));
    if (t > 4.0) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 4.0 + i * 0.05));
    this.todo.opacity = (1 - eio(seg(t, 4.0, 4.55))).toFixed(3);
  },
});
