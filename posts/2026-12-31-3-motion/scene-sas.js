kit.scene('sas', {
  init(kit) { this.w = window.MDO.igMundo(kit); },
  render(t) { window.MDO.igPintar(this.w, 3.0 + t, kit); },
});
