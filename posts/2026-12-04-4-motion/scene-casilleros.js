const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('casilleros', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    const xR = M.anX(A.reales);
    kit.stage.append(kit.h('<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:420px;width:840px;gap:6px">' +
      '<h2 class="line casilleros-a" style="font-size:76px">Si vende menos,</h2>' +
      '<h2 class="line line2 casilleros-b" style="font-size:76px">los anticipos siguen igual.</h2></div>' +
      M.anFila('casilleros') +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink-dark casilleros-c" style="stroke-width:5px" d="' + M.anCorchete() + '"/></svg>' +
      '<div class="words casilleros-real" style="left:' + (A.x0 - 4) + 'px;top:' + (A.y - 104) + 'px;width:560px"><p class="an-tag">Impuesto real</p></div>' +
      '<div class="words casilleros-tmas" style="left:' + xR + 'px;top:' + (A.y + A.w + 30) + 'px;width:360px"><p class="an-tag">De más</p></div>' +
      '</div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.035)';
    this.txt = [kit.stage.querySelector('.casilleros-a'), kit.stage.querySelector('.casilleros-b')];
    this.bx = [...kit.stage.querySelectorAll('.casilleros-bx')].map((e) => e.style);
    this.inn = [...kit.stage.querySelectorAll('.casilleros-in')].map((e) => e.style);
    this.mas = [...kit.stage.querySelectorAll('i.casilleros-mas')].map((e) => e.style);
    this.c = window.MDO.trazo(kit.stage.querySelector('.casilleros-c'));
    this.real = kit.stage.querySelector('.casilleros-real').style;
    this.tmas = kit.stage.querySelector('.casilleros-tmas').style;
  },
  render(t) {
    const A = window.MDO.AN;
    this.txt.forEach((el, i) => TextFx.fadeFromRight(el, t, -0.2 + i * 0.3, { stagger: 0.07, dur: 0.5, dx: 28 }));
    if (t > 5.35) this.txt.forEach((el, i) => TextFx.fadeOutLeft(el, t, 5.35 + i * 0.08));
    // Los casilleros aparecen y se llenan uno tras otro: los anticipos siguen saliendo.
    this.bx.forEach((s, i) => { s.opacity = eo(seg(t, 0.1 + i * 0.05, 0.5 + i * 0.05)).toFixed(3); });
    this.inn.forEach((s, i) => {
      const a = 0.7 + i * 0.27;
      s.transform = 'scaleY(' + eio(seg(t, a, a + 0.32)).toFixed(4) + ')';
      // Los que pasan el impuesto real se vuelven rayados: lo pagado de más.
      if (i >= A.reales) s.opacity = (1 - eio(seg(t, 3.95 + (i - A.reales) * 0.1, 4.45 + (i - A.reales) * 0.1))).toFixed(3);
    });
    this.mas.forEach((s, i) => { s.opacity = i < A.reales ? 0 : eio(seg(t, 3.95 + (i - A.reales) * 0.1, 4.45 + (i - A.reales) * 0.1)).toFixed(3); });
    this.c(eio(seg(t, 3.15, 3.8)));
    this.real.opacity = eo(seg(t, 3.45, 3.95)).toFixed(3);
    this.tmas.opacity = eo(seg(t, 4.3, 4.8)).toFixed(3);
  },
});
