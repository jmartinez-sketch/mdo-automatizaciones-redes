const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('revisar', {
  init(kit) {
    const M = window.MDO, A = M.AU;
    const xd = M.auPos(2, 1)[0];
    const fila = (i, s) => '<div class="words" style="left:344px;top:' + (A.col[i][1] + 62) + 'px;width:616px"><p class="au-fila revisar-f">' + s + '</p></div>';
    kit.stage.append(kit.h('<div class="ground claro">' + M.auIso(kit) +
      '<div class="revisar-todo" style="position:absolute;inset:0">' +
      M.auHead('revisar-v', 'El stock', 'no cierra.') +
      M.auHead('revisar-h', 'La empresa pierde', 'plata sin verla.') +
      M.auHead('revisar-r', 'Lo que revisaríamos') +
      '<div class="words" style="left:' + (A.x0 - A.abre) + 'px;top:560px;width:400px"><p class="au-tag revisar-t">Libros</p></div>' +
      '<div class="words" style="left:' + xd + 'px;top:560px;width:400px"><p class="au-tag revisar-t">Depósito</p></div>' +
      M.auGrid(kit, 'revisar') +
      fila(0, 'Descuentos y firmas') + fila(1, 'Pagos y facturas') + fila(2, 'Stock y libros') + '</div></div>'));
    const all = (s) => [...kit.stage.querySelectorAll('.revisar-' + s)];
    this.viejo = all('v');
    this.h = all('h');
    this.r = all('r');
    this.tags = all('t');
    this.filas = all('f');
    this.todo = kit.stage.querySelector('.revisar-todo').style;
    this.cs = M.auCasillas(kit, 'revisar');
    // Los tres casilleros con problema, en el orden de la columna: el descuento sin firma, la factura
    // repetida y el stock que falta (así ninguno se cruza con otro en el camino).
    this.tres = [A.sin, A.dup[1], A.falta];
  },
  render(t) {
    const M = window.MDO, A = M.AU;
    this.viejo.forEach((el, i) => TextFx.inOut(el, t, -5, i * 0.07));
    this.tags.forEach((el) => TextFx.inOut(el, t, -5, 0));
    this.h.forEach((el, i) => TextFx.inOut(el, t, 0.6 + i * 0.15, 2.7 + i * 0.07, { stagger: 0.06, dur: 0.5, dx: 28 }));
    this.r.forEach((el) => TextFx.fadeFromRight(el, t, 3.1, { stagger: 0.07, dur: 0.5, dx: 28 }));
    // Se van los demás casilleros.
    const otros = 1 - eio(seg(t, 0.3, 0.8));
    this.cs.forEach((c, i) => {
      if (this.tres.includes(i)) return;
      const [x, y] = M.auPos(i, 1);
      M.auSet(c, { x, y, lleno: 1, ver: otros });
    });
    // Cada problema se vuelve a ver: la factura repetida, el descuento sin firma, el stock que falta.
    const vuelve = eio(seg(t, 0.35, 0.75));
    const estado = [
      { lleno: 1 - vuelve, punteada: vuelve, rotulo: eo(seg(t, 0.55, 0.9)) },
      { factura: vuelve, lleno: 1, punteada: 0 },
      { lleno: 0, punteada: 1, rotulo: 1 },
    ];
    const viaje = [[0.8, 1.6], [1.0, 1.8], [1.7, 2.5]];
    // Se ordenan en una columna, de a uno, y cada uno se completa con su tilde: lo que revisaríamos.
    this.tres.forEach((i, k) => {
      const m = eio(seg(t, viaje[k][0], viaje[k][1]));
      const [x0, y0] = M.auPos(i, 1), [x1, y1] = A.col[k];
      const ok = eio(seg(t, 3.55 + k * 0.3, 3.95 + k * 0.3));
      const s = Object.assign({}, estado[k]);
      s.x = lerp(x0, x1, m);
      s.y = lerp(y0, y1, m);
      if (ok > 0) {
        // El rótulo y la factura se van en la primera mitad, antes de que el casillero se complete.
        const va = Math.min(1, ok * 2.2);
        s.factura = (s.factura != null ? s.factura : 0) * (1 - va);
        s.rotulo = (s.rotulo != null ? s.rotulo : 0) * (1 - va);
        s.lleno = Math.max(s.lleno || 0, ok);
        s.punteada = (s.punteada || 0) * (1 - ok);
      }
      s.tilde = eo(seg(t, 3.75 + k * 0.3, 4.1 + k * 0.3));
      M.auSet(this.cs[i], s);
      TextFx.fadeFromRight(this.filas[k], t, 3.5 + k * 0.3, { stagger: 0.07, dur: 0.45, dx: 26 });
    });
    this.todo.opacity = (1 - ei(seg(t, 5.85, 6.4))).toFixed(3);
  },
});
