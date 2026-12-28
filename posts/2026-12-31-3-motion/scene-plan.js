kit.scene('plan', {
  init(kit) { this.w = window.MDO.igMundo(kit); },
  render(t) { window.MDO.igPintar(this.w, 0 + t, kit); },
});
