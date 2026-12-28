kit.scene('hoy', {
  init(kit) { this.w = window.MDO.igMundo(kit); },
  render(t) { window.MDO.igPintar(this.w, 5.8 + t, kit); },
});
