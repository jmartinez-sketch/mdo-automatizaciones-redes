const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('revisar', {
  init(kit) {
    const M = window.MDO;
    const items = [['calculadora', 'El impuesto real del año.'], ['documento', 'Lo pagado a cuenta.'], ['tilde', 'Si corresponde reducir los anticipos.']];
    let h = '<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:600px;width:840px;gap:64px">' +
      '<p class="an-tag revisar-v" style="color:color-mix(in srgb, var(--ground) 62%, var(--second))">Lo que revisaríamos</p>';
    items.forEach(([ic, s]) => {
      h += '<div class="an-fila">' + M.icono(kit, ic, 112).replace('class="icono"', 'class="icono revisar-i"') + '<p class="revisar-t"' + (ic === 'calculadora' ? ' style="max-width:600px"' : '') + '>' + s + '</p></div>';
    });
    kit.stage.append(kit.h(h + '</div></div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.035)';
    this.v = kit.stage.querySelector('.revisar-v').style;
    this.dib = [...kit.stage.querySelectorAll('.revisar-i')].map((svg) => M.anDibujo(svg));
    this.ic = [...kit.stage.querySelectorAll('.revisar-i')].map((e) => e.style);
    this.t = [...kit.stage.querySelectorAll('.revisar-t')];
  },
  render(t) {
    const fuera = eio(seg(t, 5.6, 6.15));
    this.v.opacity = (eo(seg(t, 0.15, 0.6)) * (1 - fuera)).toFixed(3);
    this.dib.forEach((f, k) => {
      const a = 0.55 + k * 1.35;
      f(eio(seg(t, a, a + 0.75)));
      this.ic[k].opacity = (1 - fuera).toFixed(3);
      TextFx.fadeFromRight(this.t[k], t, a + 0.25, { stagger: 0.06, dur: 0.5, dx: 26 });
      if (t > 5.6) TextFx.fadeOutLeft(this.t[k], t, 5.6 + k * 0.06);
    });
  },
});
