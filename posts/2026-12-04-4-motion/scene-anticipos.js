const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('anticipos', {
  init(kit) {
    const M = window.MDO, A = M.AN;
    const fuerte = ['Los anticipos', 'se calculan con'];
    const suave = ['el impuesto', 'del año pasado.'];
    let h = '<div class="ground claro">' + M.anIso(kit) + '<div class="words" style="left:110px;top:300px;width:860px;gap:0px">';
    fuerte.forEach((s) => { h += '<h2 class="line anticipos-l" style="font-size:76px">' + s + '</h2>'; });
    suave.forEach((s) => { h += '<h2 class="line line2 anticipos-l" style="font-size:76px">' + s + '</h2>'; });
    h += '</div>' + M.anPila('anticipos', A.xi, A.ni, false) + M.anRotulo('anticipos-rot', A.xi, 'Anticipos pagados') + '</div>';
    kit.stage.append(kit.h(h));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.03)';
    this.els = [...kit.stage.querySelectorAll('.anticipos-l')];
    this.bl = [...kit.stage.querySelectorAll('.anticipos-bl')].map((e) => e.style);
    this.rot = kit.stage.querySelector('.anticipos-rot').style;
  },
  render(t) {
    this.els.forEach((el, i) => TextFx.fadeFromRight(el, t, -0.2 + i * 0.15, { stagger: 0.05, dur: 0.5, dx: 28 }));
    if (t > 4.7) this.els.forEach((el, i) => TextFx.fadeOutLeft(el, t, 4.7 + i * 0.05));
    // Un bloque por anticipo: se apilan de abajo hacia arriba, cada uno baja un poco y se asienta.
    this.bl.forEach((s, i) => {
      const p = eio(seg(t, 0.9 + i * 0.28, 1.25 + i * 0.28));
      s.opacity = p.toFixed(3);
      s.transform = 'translateY(' + lerp(-40, 0, p).toFixed(1) + 'px)';
    });
    this.rot.opacity = eo(seg(t, 1.1, 1.6)).toFixed(3);
  },
});
