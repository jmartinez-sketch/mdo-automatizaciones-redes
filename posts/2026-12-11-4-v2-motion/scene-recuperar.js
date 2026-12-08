kit.scene('recuperar', {
  init(kit) { this.w = window.MDO.exMundo(kit); },
  render(t) { window.MDO.exPintar(this.w, window.MDO.EX_T0['recuperar'] + t, kit); },
});
