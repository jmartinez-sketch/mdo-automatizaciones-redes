const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('papeles', {
  init(kit) {
    const M = window.MDO;
    // La declaración jurada del año pasado: renglones con barras en lugar de cifras.
    const anchos = [420, 330, 250];
    let filas = '';
    anchos.forEach((w, i) => {
      filas += '<div class="row"><i class="an-raya papeles-r" style="width:' + (i === 2 ? 150 : 260) + 'px;background:color-mix(in srgb, var(--ground) 12%, var(--second))"></i>' +
        '<i class="an-raya papeles-r' + (i === 2 ? ' fuerte' : '') + '" style="width:' + w + 'px"></i></div>';
    });
    kit.stage.append(kit.h('<div class="ground claro">' + M.anIso(kit) +
      '<div class="words" style="left:110px;top:420px;width:840px;gap:6px">' +
      '<h2 class="line papeles-a" style="font-size:76px">Salen del impuesto</h2>' +
      '<h2 class="line line2 papeles-b" style="font-size:76px">del año pasado.</h2></div>' +
      '<div class="paper an-dj papeles-dj"><p class="paper-hd">Declaración jurada</p>' + filas + '</div></div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.035)';
    this.txt = [kit.stage.querySelector('.papeles-a'), kit.stage.querySelector('.papeles-b')];
    this.dj = kit.stage.querySelector('.papeles-dj').style;
    this.r = [...kit.stage.querySelectorAll('.papeles-r')].map((e) => e.style);
  },
  render(t) {
    // El papel sube; los renglones se completan de a uno (etiqueta y valor) y el último, el
    // impuesto, queda en azul noche.
    const p = eio(seg(t, 0.45, 1.3));
    const fuera = eio(seg(t, 3.95, 4.55));
    this.dj.opacity = (eo(seg(t, 0.45, 0.95)) * (1 - fuera)).toFixed(3);
    this.dj.transform = 'translateY(' + (lerp(260, 0, p) - 120 * fuera).toFixed(1) + 'px)';
    this.r.forEach((s, i) => {
      const a = 1.1 + Math.floor(i / 2) * 0.5 + (i % 2) * 0.18;
      s.transform = 'scaleX(' + eo(seg(t, a, a + (i === 5 ? 0.7 : 0.4))).toFixed(4) + ')';
    });
    this.txt.forEach((el, i) => TextFx.fadeFromRight(el, t, -0.1 + i * 0.3, { stagger: 0.07, dur: 0.5, dx: 28 }));
    if (t > 3.9) this.txt.forEach((el, i) => TextFx.fadeOutLeft(el, t, 3.9 + i * 0.08));
  },
});
