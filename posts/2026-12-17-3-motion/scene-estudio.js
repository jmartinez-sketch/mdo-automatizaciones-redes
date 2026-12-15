kit.scene('estudio', {
  init(kit) { this.w = window.MDO.soMundo(kit); },
  render(t) { window.MDO.soPintar(this.w, window.MDO.SO_T0['estudio'] + t, kit); },
});
