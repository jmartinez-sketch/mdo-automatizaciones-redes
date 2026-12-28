kit.scene('firma', {
  init(kit) { this.w = window.MDO.igMundo(kit); },
  render(t) { window.MDO.igPintar(this.w, 12.1 + t, kit); },
});
