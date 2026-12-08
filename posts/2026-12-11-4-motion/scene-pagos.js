const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('pagos', {
  init(kit) {
    const M = window.MDO, A = M.AU;
    const [x1, y1] = M.auPos(A.dup[0], 0);
    // Arranca como terminó «titulo»: el titular arriba y los casilleros vacíos.
    kit.stage.append(kit.h('<div class="ground claro">' + M.auIso(kit) +
      M.auHead('pagos-h', 'La misma factura,', 'pagada dos veces.') +
      '<div class="words" style="left:120px;top:560px;width:840px"><p class="au-tag pagos-tag">Pagos del mes</p></div>' +
      M.auGrid(kit, 'pagos') +
      // La copia de la factura, que cae en otro casillero.
      '<div class="au-box pagos-cp" style="left:' + x1 + 'px;top:' + y1 + 'px;width:' + A.w + 'px;height:' + A.w + 'px">' +
      M.auFactura(kit) + '</div></div>'));
    this.tag = kit.stage.querySelector('.pagos-tag');
    this.cs = M.auCasillas(kit, 'pagos');
    this.cp = kit.stage.querySelector('.pagos-cp');
    this.cpInv = this.cp.querySelector('.au-inv').style;
    // Se completan en orden, salvo el casillero donde va a caer la copia.
    this.orden = [...Array(12).keys()].filter((i) => i !== A.dup[1]);
  },
  render(t) {
    const M = window.MDO, A = M.AU;
    TextFx.fadeFromRight(this.tag, t, 0.1, { stagger: 0.08 });
    this.orden.forEach((i, k) => M.auSet(this.cs[i], { lleno: eo(seg(t, 0.25 + k * 0.11, 0.57 + k * 0.11)) }));
    // Uno de los pagos es una factura.
    M.auSet(this.cs[A.dup[0]], { factura: eio(seg(t, 1.75, 2.15)) });
    // Su copia se despega y cae en otro casillero: la misma factura, pagada otra vez.
    const [x0, y0] = M.auPos(A.dup[0], 0), [x1, y1] = M.auPos(A.dup[1], 0);
    const m = eio(seg(t, 2.4, 3.3)), llego = t >= 3.3;
    this.cpInv.opacity = (t >= 2.35 && !llego ? 1 : 0).toFixed(0);
    this.cp.style.left = lerp(x0, x1, m).toFixed(1) + 'px';
    this.cp.style.top = lerp(y0, y1, m).toFixed(1) + 'px';
    M.auSet(this.cs[A.dup[1]], { lleno: llego ? 1 : 0, factura: llego ? 1 : 0 });
  },
});
