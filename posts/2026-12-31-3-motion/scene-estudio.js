kit.scene('estudio', {
  init(kit) { this.w = window.MDO.igMundo(kit); },
  render(t) { window.MDO.igPintar(this.w, 9.3 + t, kit); },
});
