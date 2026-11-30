const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('saldo', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    // Arranca como terminó «casilleros»: seis casilleros llenos, cuatro rayados, el corchete
    // y los dos rótulos. Los rayados bajan al papel del saldo a favor.
    kit.stage.append(kit.h('<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:420px;width:840px;gap:6px">' +
      '<h2 class="line saldo-a" style="font-size:76px">Plata que la empresa</h2>' +
      '<h2 class="line line2 saldo-b" style="font-size:76px">no puede usar.</h2></div>' +
      '<div class="paper an-saldo saldo-p"><p class="paper-hd saldo-hd">Saldo a favor</p></div>' +
      M.anFila('saldo') +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark saldo-c" style="stroke-width:5px" d="' + M.anCorchete() + '"/></svg>' +
      '<div class="words saldo-real" style="left:' + (A.x0 - 4) + 'px;top:' + (A.y - 104) + 'px;width:560px"><p class="an-tag">Impuesto real</p></div>' +
      '<div class="words saldo-tmas" style="left:' + M.anX(A.reales) + 'px;top:' + (A.y + A.w + 30) + 'px;width:340px"><p class="an-tag">De más</p></div>' +
      '</div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.035)';
    this.txt = [kit.stage.querySelector('.saldo-a'), kit.stage.querySelector('.saldo-b')];
    this.p = kit.stage.querySelector('.saldo-p').style;
    this.hd = kit.stage.querySelector('.saldo-hd').style;
    this.bx = [...kit.stage.querySelectorAll('.saldo-bx')].map((e) => e.style);
    const ins = [...kit.stage.querySelectorAll('.saldo-in')], mas = [...kit.stage.querySelectorAll('.saldo-mas')];
    ins.forEach((e, i) => { e.style.transform = 'scaleY(1)'; e.style.opacity = i < A.reales ? 1 : 0; });
    mas.forEach((e, i) => { e.style.opacity = i < A.reales ? 0 : 1; });
    this.c = kit.stage.querySelector('.saldo-c').style;
    window.MDO.trazo(kit.stage.querySelector('.saldo-c'))(1);
    this.real = kit.stage.querySelector('.saldo-real').style;
    this.tmas = kit.stage.querySelector('.saldo-tmas').style;
    // Adónde va cada casillero rayado: en fila, dentro del papel, debajo del rótulo.
    this.dest = [];
    for (let k = 0; k < A.n - A.reales; k++) this.dest.push({ dx: 190 + 52 + k * (A.w + A.gap) - M.anX(A.reales + k), dy: 1090 + 150 - A.y });
  },
  render(t) {
    const A = window.MDO.AN;
    const se = 1 - eio(seg(t, 0.05, 0.55));
    this.bx.forEach((s, i) => {
      if (i < A.reales) { s.opacity = se.toFixed(3); return; }
      const k = i - A.reales, d = this.dest[k], p = eio(seg(t, 0.55 + k * 0.08, 1.45 + k * 0.08));
      s.transform = 'translate(' + (d.dx * p).toFixed(1) + 'px,' + (d.dy * p).toFixed(1) + 'px)';
    });
    this.c.opacity = se.toFixed(3);
    this.real.opacity = se.toFixed(3);
    this.tmas.opacity = se.toFixed(3);
    const pp = eio(seg(t, 0.3, 1.0));
    this.p.opacity = eo(seg(t, 0.3, 0.8)).toFixed(3);
    this.p.transform = 'translateY(' + lerp(120, 0, pp).toFixed(1) + 'px)';
    this.txt.forEach((el, i) => TextFx.fadeFromRight(el, t, 1.2 + i * 0.3, { stagger: 0.07, dur: 0.5, dx: 28 }));
    const fuera = eio(seg(t, 3.8, 4.35));
    if (t > 3.75) this.txt.forEach((el, i) => TextFx.fadeOutLeft(el, t, 3.75 + i * 0.08));
    const op = (1 - fuera).toFixed(3);
    this.p.opacity = (eo(seg(t, 0.3, 0.8)) * (1 - fuera)).toFixed(3);
    this.bx.forEach((s, i) => { if (i >= A.reales) s.opacity = op; });
    // El rótulo aparece cuando los casilleros ya bajaron: nada pasa por encima del texto.
    this.hd.opacity = eo(seg(t, 1.55, 2.0)).toFixed(3);
  },
});
