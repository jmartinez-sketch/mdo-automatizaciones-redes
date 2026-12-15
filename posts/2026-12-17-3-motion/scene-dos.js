kit.scene('dos', {
  init(kit) { this.w = window.MDO.soMundo(kit); },
  render(t) { window.MDO.soPintar(this.w, window.MDO.SO_T0['dos'] + t, kit); },
});
