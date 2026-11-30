const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('este-anio', {
  init(kit) {
    const M = window.MDO;
    // Tres frases cortas que se suman: las dos primeras en el segundo tono, la última fuerte.
    kit.stage.append(kit.h('<div class="ground"><div class="cam este-anio-cam">' + M.dj(kit, 'este-anio') + '</div>' +
      '<div class="words" style="left:110px;top:400px;width:860px;gap:0px">' +
      '<h2 class="line line2 este-anio-l" style="font-size:80px">Las ventas bajan.</h2>' +
      '<h2 class="line line2 este-anio-l" style="font-size:80px">El impuesto baja.</h2>' +
      '<h2 class="line este-anio-l" style="font-size:80px">Los anticipos, no.</h2></div></div>'));
    const q = (s) => kit.stage.querySelector('.este-anio-' + s);
    this.cam = q('cam');
    this.a0 = q('a0').style;
    this.a1 = q('a1').style;
    this.b0 = q('b0').style;
    this.b1 = q('b1').style;
    this.b3 = q('b3').style;
    this.f0 = q('f0').style;
    this.f1 = q('f1').style;
    this.m = q('m').style;
    this.els = [...kit.stage.querySelectorAll('.este-anio-l')];
    ['copia', 'ok', 'b3'].forEach((s) => { q(s).style.opacity = 0; });
    this.K = [Object.assign({ t: 0 }, M.CAM0), Object.assign({ t: 1.1 }, M.CAM1)];
  },
  render(t) {
    const M = window.MDO, D = M.DJ;
    // La cámara se aleja y deja lugar arriba para el texto.
    M.applyCam(this.cam, M.camAt(this.K, t, eio));
    // El papel pasa de «Año pasado» a «Este año».
    const f = eio(seg(t, 0.3, 0.9));
    this.a0.transform = 'translateY(' + (-84 * f).toFixed(1) + 'px)';
    this.a0.opacity = (1 - f).toFixed(3);
    this.a1.transform = 'translateY(' + (84 * (1 - f)).toFixed(1) + 'px)';
    this.a1.opacity = f.toFixed(3);
    [1.0, 2.1, 3.3].forEach((a, i) => TextFx.fadeFromRight(this.els[i], t, a, { stagger: 0.07, dur: 0.5, dx: 28 }));
    // Bajan las ventas y el impuesto; lo que medían queda punteado.
    const v = eio(seg(t, 1.15, 1.85)), im = eio(seg(t, 2.25, 2.95));
    this.b0.transform = 'scaleX(' + lerp(1, D.ventas[1] / D.ventas[0], v).toFixed(4) + ')';
    this.f0.opacity = v.toFixed(3);
    this.b1.transform = 'scaleX(' + lerp(1, D.imp[1] / D.imp[0], im).toFixed(4) + ')';
    this.f1.opacity = im.toFixed(3);
    // Los anticipos no se mueven: lo que pasa del impuesto de este año se marca «De más».
    this.b3.opacity = eio(seg(t, 3.85, 4.35)).toFixed(3);
    const m = eo(seg(t, 4.15, 4.65));
    this.m.opacity = m.toFixed(3);
    this.m.transform = 'translateY(' + lerp(10, 0, m).toFixed(1) + 'px)';
  },
});
