const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('revisar', {
  init(kit) {
    const M = window.MDO;
    const items = [['calculadora', 'El impuesto real de este año.'], ['tilde', 'Si corresponde bajar los anticipos que faltan.']];
    let h = '<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:620px;width:850px;gap:76px">' +
      '<p class="an-tag revisar-v">Lo que revisaríamos</p>';
    items.forEach(([ic, s]) => {
      h += '<div class="an-fila">' + M.icono(kit, ic, 124).replace('class="icono"', 'class="icono revisar-i"') + '<p class="revisar-t" style="max-width:660px">' + s + '</p></div>';
    });
    kit.stage.append(kit.h(h + '</div></div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.03)';
    this.v = kit.stage.querySelector('.revisar-v').style;
    this.dib = [...kit.stage.querySelectorAll('.revisar-i')].map((svg) => M.anDibujo(svg));
    this.ic = [...kit.stage.querySelectorAll('.revisar-i')].map((e) => e.style);
    this.t = [...kit.stage.querySelectorAll('.revisar-t')];
  },
  render(t) {
    const fuera = eio(seg(t, 5.05, 5.6));
    this.v.opacity = (eo(seg(t, 0.1, 0.6)) * (1 - fuera)).toFixed(3);
    this.dib.forEach((f, k) => {
      const a = 0.5 + k * 1.7;
      f(eio(seg(t, a, a + 0.8)));
      this.ic[k].opacity = (1 - fuera).toFixed(3);
      TextFx.fadeFromRight(this.t[k], t, a + 0.25, { stagger: 0.06, dur: 0.5, dx: 26 });
      if (t > 5.05) TextFx.fadeOutLeft(this.t[k], t, 5.05 + k * 0.06);
    });
  },
});
