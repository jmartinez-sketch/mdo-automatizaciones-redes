const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('saldo', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    // Arranca como terminó «este-anio». Se va todo lo de la derecha y, desde lo pagado de más,
    // dos flechas muestran dónde se usa después: contra el IVA y contra los próximos anticipos.
    const fuerte = ['Esa diferencia', 'queda a favor.'];
    const suave = ['Se recupera después,', 'pero hoy sale de la caja.'];
    let h = '<div class="ground claro">' + M.anIso(kit) + '<div class="words" style="left:110px;top:300px;width:860px;gap:0px">';
    fuerte.forEach((s) => { h += '<h2 class="line saldo-l" style="font-size:70px">' + s + '</h2>'; });
    suave.forEach((s) => { h += '<h2 class="line line2 saldo-l" style="font-size:70px">' + s + '</h2>'; });
    const yb = M.anTop(A.ni - 2) + A.h / 2, x0 = A.xi + A.w + 20, x1 = 560;
    const y1 = 748, y2 = 902;
    const flecha = (y) => 'M' + x0 + ' ' + yb + ' L' + x1 + ' ' + y + ' M' + (x1 - 26) + ' ' + (y - 18) + ' L' + x1 + ' ' + y + ' L' + (x1 - 30) + ' ' + (y + 12);
    h += '</div><div class="saldo-todo" style="position:absolute;inset:0">' +
      M.anPila('saldo-i', A.xi, A.ni, false) + M.anRotulo('saldo-roti', A.xi, 'Anticipos pagados') +
      '<div class="saldo-sale" style="position:absolute;inset:0">' +
      M.anPila('saldo-d', A.xd, A.nd, true) + M.anRotulo('saldo-rotd', A.xd, 'Impuesto de este año') +
      '<div class="an-nivel" style="left:' + (A.xi - 20) + 'px;top:' + M.anNivel() + 'px;width:' + (A.xd + A.w - A.xi + 40) + 'px"></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark saldo-f" style="stroke-width:6px" d="' + M.anFlecha() + '"/></svg>' +
      '<div class="words" style="left:' + (A.xd + 10) + 'px;top:' + (M.anTop(A.ni - 2) - 26) + 'px;width:300px;gap:0px">' +
      '<p class="an-rot" style="font-size:52px">Pagado</p><p class="an-rot" style="font-size:52px">de más</p></div></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark saldo-u" style="stroke-width:6px" d="' + flecha(y1) + '"/>' +
      '<path class="ink-dark saldo-u" style="stroke-width:6px" d="' + flecha(y2) + '"/></svg>' +
      '<div class="words saldo-a1" style="left:584px;top:' + (y1 - 30) + 'px;width:380px;gap:0px"><p class="an-rot" style="font-size:48px">Contra el IVA</p></div>' +
      '<div class="words saldo-a2" style="left:584px;top:' + (y2 - 30) + 'px;width:380px;gap:0px"><p class="an-rot" style="font-size:48px">Contra los</p>' +
      '<p class="an-rot" style="font-size:48px">anticipos del</p><p class="an-rot" style="font-size:48px">año que viene</p></div>' +
      '</div></div>';
    kit.stage.append(kit.h(h));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.03)';
    this.els = [...kit.stage.querySelectorAll('.saldo-l')];
    [...kit.stage.querySelectorAll('.saldo-i-raya')].forEach((e, i) => { e.style.opacity = i < A.nd ? 0 : 1; });
    M.trazo(kit.stage.querySelector('.saldo-f'))(1);
    this.sale = kit.stage.querySelector('.saldo-sale').style;
    this.u = [...kit.stage.querySelectorAll('.saldo-u')].map((e) => M.trazo(e));
    this.a1 = kit.stage.querySelector('.saldo-a1').style;
    this.a2 = kit.stage.querySelector('.saldo-a2').style;
    this.todo = kit.stage.querySelector('.saldo-todo').style;
  },
  render(t) {
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, 0.05 + i * 0.15, { stagger: 0.05, dur: 0.5, dx: 28 }));
    if (t > 4.85) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 4.85 + i * 0.05));
    this.sale.opacity = (1 - eio(seg(t, 0.15, 0.7))).toFixed(3);
    this.u[0](eio(seg(t, 1.0, 1.6)));
    this.a1.opacity = eo(seg(t, 1.35, 1.85)).toFixed(3);
    this.u[1](eio(seg(t, 1.9, 2.5)));
    this.a2.opacity = eo(seg(t, 2.25, 2.75)).toFixed(3);
    this.todo.opacity = (1 - eio(seg(t, 4.85, 5.4))).toFixed(3);
  },
});
