const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('revisar', {
  init(kit) {
    const M = window.MDO;
    // Arranca como terminó «este-anio»: las tres frases se van y entra lo que haría el estudio.
    const frase = (c, s) => '<h2 class="line ' + c + '" style="font-size:80px">' + s + '</h2>';
    kit.stage.append(kit.h('<div class="ground"><div class="cam revisar-cam">' + M.dj(kit, 'revisar') + '</div>' +
      '<div class="words" style="left:110px;top:400px;width:860px;gap:0px">' +
      frase('line2 revisar-v', 'Las ventas bajan.') + frase('line2 revisar-v', 'El impuesto baja.') + frase('revisar-v', 'Los anticipos, no.') + '</div>' +
      '<div class="words" style="left:110px;top:400px;width:860px;gap:0px">' +
      frase('revisar-l', 'Revisaríamos si') + frase('revisar-l', 'corresponde reducir') + frase('line2 revisar-l', 'los anticipos que faltan.') + '</div></div>'));
    const q = (s) => kit.stage.querySelector('.revisar-' + s);
    this.cam = q('cam');
    M.applyCam(this.cam, M.CAM1);
    this.a0 = q('a0').style;
    this.a0.opacity = 0;
    this.b0 = q('b0').style;
    this.b1 = q('b1').style;
    this.b0.transform = 'scaleX(' + (M.DJ.ventas[1] / M.DJ.ventas[0]) + ')';
    this.b1.transform = 'scaleX(' + (M.DJ.imp[1] / M.DJ.imp[0]) + ')';
    this.b2 = q('b2').style;
    this.b3 = q('b3').style;
    this.f = ['f0', 'f1', 'g0'].map((s) => q(s).style);
    this.m = q('m').style;
    this.ok = [...q('oki').children].map((e) => M.trazo(e));
    q('copia').style.opacity = 0;
    this.viejas = [...kit.stage.querySelectorAll('.revisar-v')];
    this.els = [...kit.stage.querySelectorAll('.revisar-l')];
  },
  render(t) {
    const M = window.MDO;
    this.viejas.forEach((el, i) => TextFx.inOut(el, t, -5, i * 0.07, { stagger: 0.05, dur: 0.35, dx: 22 }));
    this.els.forEach((el, i) => TextFx.inOut(el, t, 0.6 + i * 0.12, 5.0 + i * 0.05, { stagger: 0.06, dur: 0.5, dx: 28 }));
    // Se va la marca de lo que sobra.
    this.m.opacity = (1 - eio(seg(t, 0.5, 0.9))).toFixed(3);
    // Lo de más se retira: los anticipos quedan alineados con el impuesto de este año,
    // y el año pasado (los fantasmas y su guía) desaparece.
    const r = eio(seg(t, 1.5, 2.4)), D = M.DJ;
    this.b2.transform = 'scaleX(' + lerp(1, D.imp[1] / D.imp[0], r).toFixed(4) + ')';
    this.b3.transform = 'scaleX(' + (1 - r).toFixed(4) + ')';
    const fuera = 1 - eio(seg(t, 1.7, 2.4));
    this.f.forEach((s) => { s.opacity = fuera.toFixed(3); });
    this.ok.forEach((f, i) => f(eio(seg(t, 2.5 + i * 0.3, 2.95 + i * 0.3))));
    // Salida: el papel se aleja apenas y se apaga.
    const x = ei(seg(t, 5.1, 5.8));
    this.cam.style.opacity = (1 - x).toFixed(3);
    M.applyCam(this.cam, { cx: 540, cy: 960, z: lerp(1, 0.97, x) });
  },
});
