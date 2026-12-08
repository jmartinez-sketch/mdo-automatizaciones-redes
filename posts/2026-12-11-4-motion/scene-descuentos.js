const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('descuentos', {
  init(kit) {
    const M = window.MDO;
    kit.stage.append(kit.h('<div class="ground claro">' + M.auIso(kit) +
      M.auHead('descuentos-v', 'La misma factura,', 'pagada dos veces.') +
      M.auHead('descuentos-h', 'Nadie autorizó', 'este descuento.') +
      '<div class="words" style="left:120px;top:560px;width:840px"><p class="au-tag descuentos-t0">Pagos del mes</p></div>' +
      '<div class="words" style="left:120px;top:560px;width:840px"><p class="au-tag descuentos-t1">Descuentos</p></div>' +
      M.auGrid(kit, 'descuentos') + '</div>'));
    this.viejo = [...kit.stage.querySelectorAll('.descuentos-v')];
    this.nuevo = [...kit.stage.querySelectorAll('.descuentos-h')];
    this.t0 = kit.stage.querySelector('.descuentos-t0');
    this.t1 = kit.stage.querySelector('.descuentos-t1');
    this.cs = M.auCasillas(kit, 'descuentos');
  },
  render(t) {
    const M = window.MDO, A = M.AU;
    this.viejo.forEach((el, i) => TextFx.inOut(el, t, -5, i * 0.07));
    this.nuevo.forEach((el, i) => TextFx.fadeFromRight(el, t, 0.6 + i * 0.15, { stagger: 0.06, dur: 0.5, dx: 28 }));
    TextFx.inOut(this.t0, t, -5, 0);
    TextFx.fadeFromRight(this.t1, t, 0.45, { stagger: 0.08 });
    // La grilla pasa a ser los descuentos: las facturas vuelven a ser casilleros y cada uno lleva su tilde.
    const f = 1 - eio(seg(t, 0.15, 0.55));
    let k = 0;
    this.cs.forEach((c, i) => {
      const s = { lleno: 1, factura: A.dup.includes(i) ? f : 0 };
      if (i !== A.sin) { s.tilde = eo(seg(t, 0.9 + k * 0.07, 1.25 + k * 0.07)); k++; }
      M.auSet(c, s);
    });
    // Uno se vacía: nadie lo firmó.
    M.auSet(this.cs[A.sin], { lleno: 1 - eio(seg(t, 2.2, 2.7)), punteada: eio(seg(t, 2.4, 2.8)), rotulo: eo(seg(t, 2.7, 3.1)) });
  },
});
