const { seg, eo, ei, eio, lerp, TextFx } = kit;
kit.scene('firma', {
  init(kit) {
    const M = window.MDO;
    kit.stage.append(kit.h('<div class="ground claro">' + M.anIso(kit) +
      '<div class="firma-logo" style="position:absolute;left:250px;top:770px;width:580px;opacity:0">' + M.logo(kit, 'principal', true) + '</div>' +
      '<div class="words" style="left:140px;top:1150px;width:800px;align-items:center">' +
      '<p class="an-tag firma-t" style="font-size:46px">Impuestos nacionales</p></div></div>'));
    this.iso = kit.stage.querySelector('.an-iso').style;
    this.iso.transform = 'scale(1.035)';
    this.logo = kit.stage.querySelector('.firma-logo').style;
    this.t = kit.stage.querySelector('.firma-t');
  },
  render(t) {
    const p = eo(seg(t, 0.15, 0.95));
    this.logo.opacity = p.toFixed(3);
    this.logo.transform = 'scale(' + lerp(0.96, 1, p).toFixed(4) + ')';
    TextFx.fadeFromRight(this.t, t, 0.85, { stagger: 0.08, dur: 0.5, dx: 20 });
  },
});
