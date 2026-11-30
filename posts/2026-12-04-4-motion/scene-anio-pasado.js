const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('anio-pasado', {
  init(kit) {
    const M = window.MDO;
    kit.stage.append(kit.h('<div class="ground"><div class="cam anio-pasado-cam">' + M.dj(kit, 'anio-pasado') + '</div></div>'));
    const q = (s) => kit.stage.querySelector('.anio-pasado-' + s);
    M.applyCam(q('cam'), M.CAM0);
    this.papel = q('papel').style;
    this.hd = q('hd').style;
    this.a0 = q('a0').style;
    this.div = q('div').style;
    this.r = [0, 1, 2].map((i) => q('r' + i).style);
    this.b = [0, 1].map((i) => q('b' + i).style);
    this.copia = q('copia').style;
    this.g0 = q('g0').style;
    // Lo que todavía no está: este año, los fantasmas, «De más» y el tilde.
    ['a1', 'b2', 'b3', 'f0', 'f1', 'm', 'ok'].forEach((s) => { q(s).style.opacity = 0; });
  },
  render(t) {
    const M = window.MDO, D = M.DJ;
    // Sube el papel: arranca donde lo dejó el titular.
    this.papel.transform = 'translateY(' + lerp(M.DJ_ABAJO, 0, eio(seg(t, 0, 1.35))).toFixed(1) + 'px)';
    const h = eo(seg(t, 0.85, 1.35));
    this.hd.opacity = h.toFixed(3);
    this.a0.opacity = h.toFixed(3);
    this.a0.transform = 'translateY(' + lerp(16, 0, h).toFixed(1) + 'px)';
    this.div.transform = 'scaleX(' + eio(seg(t, 1.05, 1.65)).toFixed(4) + ')';
    // Las ventas y el impuesto del año pasado.
    [0, 1].forEach((i) => {
      const a = 1.4 + i * 0.4;
      this.r[i].opacity = eo(seg(t, a, a + 0.4)).toFixed(3);
      this.b[i].transform = 'scaleX(' + eio(seg(t, a + 0.1, a + 0.8)).toFixed(4) + ')';
    });
    // Una copia del impuesto se levanta y baja al renglón de los anticipos; la guía la sigue.
    const up = eo(seg(t, 2.75, 3.05)), dn = eio(seg(t, 3.15, 3.85)), lev = up * (1 - dn);
    this.copia.opacity = up.toFixed(3);
    this.copia.transform = 'translate(' + (6 * lev).toFixed(2) + 'px,' + (-8 * lev + (D.by[2] - D.by[1]) * dn).toFixed(2) + 'px)';
    this.copia.boxShadow = '0 ' + (12 * lev).toFixed(1) + 'px ' + (26 * lev).toFixed(1) + 'px rgba(0,0,0,' + (0.22 * lev).toFixed(3) + ')';
    const largo = D.by[2] - D.by[1] - D.bh, baja = Math.max(0, (D.by[2] - D.by[1]) * dn - D.bh);
    this.g0.clipPath = 'inset(0 0 ' + (100 * (1 - Math.min(1, baja / largo))).toFixed(2) + '% 0)';
    this.r[2].opacity = eo(seg(t, 3.75, 4.25)).toFixed(3);
  },
});
