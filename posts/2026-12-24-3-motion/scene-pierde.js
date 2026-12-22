kit.scene('pierde', {
  init(kit) { this.w = window.MDO.mpMundo(kit); },
  render(t) { window.MDO.mpPintar(this.w, window.MDO.MP_T0['pierde'] + t, kit); },
});
