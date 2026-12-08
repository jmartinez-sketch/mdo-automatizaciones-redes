const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('stock', {
  init(kit) {
    const M = window.MDO, A = M.AU;
    const xd = M.auPos(2, 1)[0];
    kit.stage.append(kit.h('<div class="ground claro">' + M.auIso(kit) +
      M.auHead('stock-v', 'Nadie autorizó', 'este descuento.') +
      M.auHead('stock-h', 'El stock', 'no cierra.') +
      '<div class="words" style="left:120px;top:560px;width:840px"><p class="au-tag stock-t0">Descuentos</p></div>' +
      '<div class="words" style="left:' + (A.x0 - A.abre) + 'px;top:560px;width:400px"><p class="au-tag stock-t1">Libros</p></div>' +
      '<div class="words" style="left:' + xd + 'px;top:560px;width:400px"><p class="au-tag stock-t2">Depósito</p></div>' +
      M.auGrid(kit, 'stock') + '</div>'));
    const q = (s) => kit.stage.querySelector('.stock-' + s);
    this.viejo = [...kit.stage.querySelectorAll('.stock-v')];
    this.nuevo = [...kit.stage.querySelectorAll('.stock-h')];
    this.tags = ['t0', 't1', 't2'].map(q);
    this.cs = M.auCasillas(kit, 'stock');
  },
  render(t) {
    const M = window.MDO, A = M.AU;
    this.viejo.forEach((el, i) => TextFx.inOut(el, t, -5, i * 0.07));
    this.nuevo.forEach((el, i) => TextFx.fadeFromRight(el, t, 0.6 + i * 0.15, { stagger: 0.06, dur: 0.5, dx: 28 }));
    TextFx.inOut(this.tags[0], t, -5, 0);
    // Se van los tildes y el casillero sin firma vuelve a estar completo.
    const fuera = 1 - ei(seg(t, 0.1, 0.45)), a = eio(seg(t, 0.7, 1.5));
    this.cs.forEach((c, i) => {
      const [x, y] = M.auPos(i, a);
      M.auSet(c, { x, y, lleno: 1, tilde: i === A.sin ? 0 : fuera });
    });
    M.auSet(this.cs[A.sin], { rotulo: 1 - ei(seg(t, 0, 0.3)), lleno: eio(seg(t, 0.25, 0.65)), punteada: 1 - eio(seg(t, 0.25, 0.6)) });
    // La grilla se parte en dos: lo que dicen los libros y lo que hay en el depósito.
    TextFx.fadeFromRight(this.tags[1], t, 1.35, { stagger: 0.08 });
    TextFx.fadeFromRight(this.tags[2], t, 1.5, { stagger: 0.08 });
    // En el depósito falta uno.
    M.auSet(this.cs[A.falta], { lleno: 1 - eio(seg(t, 2.2, 2.7)), punteada: eio(seg(t, 2.4, 2.8)), rotulo: eo(seg(t, 2.7, 3.1)) });
  },
});
