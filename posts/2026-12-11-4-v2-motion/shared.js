// Lo propio de este film: un solo mundo (texto arriba, diagrama abajo) que las cuatro escenas pintan
// con el tiempo total del film, así cada escena arranca donde terminó la anterior.
Object.assign(window.MDO, {
  EX_T0: { acumula: 0, recuperar: 3.1, parada: 6.0, estudio: 8.7 },
  EX_FR: [
    { a: 'Tu empresa exporta', b: 'y el IVA de sus compras se le acumula.', in: -1.3, out: 2.45 },
    { a: 'Ese IVA se puede recuperar', b: 'con un pedido ante ARCA.', in: 3.15, out: 5.4 },
    { a: 'Mientras no se pide,', b: 'es plata de la empresa parada.', in: 6.05, out: 8.1 },
    { a: 'Armamos el pedido', b: 'y lo seguimos hasta el final.', in: 8.75, out: 11.3 },
  ],
  exMundo(kit) {
    const M = window.MDO;
    const fr = M.EX_FR.map((f) => '<div class="words" style="left:110px;top:350px;width:850px;gap:4px">' +
      '<h1 class="line ex-a" style="font-size:76px">' + f.a + '</h1><h2 class="line line2 ex-bb" style="font-size:76px;color:color-mix(in srgb, var(--ground) 68%, transparent)">' + f.b + '</h2></div>').join('');
    let bl = '';
    for (let i = 0; i < 5; i++) bl += '<div class="ex-b" style="top:' + (1356 - i * 94) + 'px">IVA</div>';
    const filas = [0, 1, 2].map(() => '<div class="ex-fila"><span class="ex-tk">' + M.icono(kit, 'tilde', 40, 'fino') + '</span><div class="bar"></div></div>').join('');
    kit.stage.append(kit.h('<div class="ground claro"><div class="ex-iso">' + M.logo(kit, 'iso', true) + '</div>' +
      '<div class="words" style="left:110px;top:270px;width:850px"><p class="ex-vol ex-v">Comercio exterior</p></div>' + fr +
      '<div class="cam ex-cam">' +
      '<div class="ex-compras">Compras</div>' +
      '<div class="paper ex-ped"><p class="ex-ped-t">Pedido</p><p class="ex-ped-t">ante ARCA</p>' + filas + '</div>' +
      bl +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="ink ex-a1" d="M460 920 H718 Q750 920 750 952"/><path class="ink ex-a1h" d="M732 936 L750 956 L768 936"/>' +
      '<path class="ink ex-a2" d="M585 1282 H500"/><path class="ink ex-a2h" d="M520 1262 L498 1282 L520 1302"/></svg>' +
      '<div class="ex-reloj">' + M.icono(kit, 'reloj', 170, 'fino') + '</div>' +
      '<div class="ex-reloj ex-fin">' + M.icono(kit, 'tilde', 170, 'fino') + '</div>' +
      '</div></div>'));
    const all = (s) => [...kit.stage.querySelectorAll(s)];
    const one = (s) => kit.stage.querySelector(s);
    const w = {
      vol: one('.ex-v').style, as: all('.ex-a'), bs: all('.ex-bb'), cam: one('.ex-cam'), compras: one('.ex-compras').style,
      ped: one('.ex-ped').style, bloques: all('.ex-b'), tks: all('.ex-tk').map((e) => e.style), bars: all('.ex-fila .bar').map((e) => e.style),
      reloj: one('.ex-reloj').style, fin: one('.ex-fin').style,
      a1: M.trazo(one('.ex-a1')), a1h: M.trazo(one('.ex-a1h')), a2: M.trazo(one('.ex-a2')), a2h: M.trazo(one('.ex-a2h')),
      g1: [one('.ex-a1').style, one('.ex-a1h').style], g2: [one('.ex-a2').style, one('.ex-a2h').style],
    };
    return w;
  },
  exPintar(w, T, kit) {
    const M = window.MDO, { seg, eo, ei, eio, lerp, TextFx } = kit;
    // Las cuatro frases, una por vez.
    M.EX_FR.forEach((f, i) => {
      if (T < f.out) {
        TextFx.fadeFromRight(w.as[i], T, f.in, { stagger: 0.06, dur: 0.5, dx: 30 });
        TextFx.fadeFromRight(w.bs[i], T, f.in + 0.22, { stagger: 0.05, dur: 0.5, dx: 30 });
      } else {
        TextFx.fadeOutLeft(w.as[i], T, f.out);
        TextFx.fadeOutLeft(w.bs[i], T, f.out + 0.06);
      }
    });
    // Cámara: plano general, empuja a la pila mientras está parada y vuelve.
    M.applyCam(w.cam, M.camAt([
      { t: 0, cx: 540, cy: 960, z: 1 }, { t: 6.05, cx: 540, cy: 968, z: 1.01 },
      { t: 6.95, cx: 540, cy: 1150, z: 1.11 }, { t: 8.6, cx: 540, cy: 1156, z: 1.13 },
      { t: 9.45, cx: 540, cy: 968, z: 1 }, { t: 12.0, cx: 540, cy: 978, z: 1.025 },
    ], T, eio));
    const apaga = eio(seg(T, 6.2, 6.9)) * (1 - eio(seg(T, 8.7, 9.25)));
    // Compras y la flecha que baja a la pila.
    w.compras.opacity = (eo(seg(T, -0.9, -0.3)) * (1 - 0.6 * apaga)).toFixed(3);
    w.a1(eio(seg(T, 0.0, 0.45))); w.a1h(eo(seg(T, 0.38, 0.6)));
    w.g1.forEach((s) => { if (T > 0.6) s.opacity = (1 - 0.6 * apaga).toFixed(3); });
    // Los bloques de IVA caen y se apilan; se apagan parados; después viajan al pedido.
    w.bloques.forEach((b, i) => {
      const d = eio(seg(T, 0.45 + i * 0.36, 0.9 + i * 0.36));
      const k = 4 - i; // viaja primero el de arriba
      const v = eio(seg(T, 9.3 + k * 0.28, 9.9 + k * 0.28));
      const top = 1356 - i * 94;
      const x = lerp(0, -420, v), y = lerp(-240, 0, d) + lerp(0, 1250 - top, v);
      b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + lerp(1, 0.45, v).toFixed(3) + ')';
      b.style.opacity = (Math.min(1, seg(T, 0.45 + i * 0.36, 0.62 + i * 0.36)) * (1 - ei(seg(T, 9.7 + k * 0.28, 9.9 + k * 0.28)))).toFixed(3);
      const fill = 100 - 82 * apaga;
      b.style.background = 'color-mix(in srgb, var(--ground) ' + fill.toFixed(1) + '%, transparent)';
      b.style.color = 'color-mix(in srgb, var(--second) ' + (100 - 100 * apaga).toFixed(1) + '%, color-mix(in srgb, var(--ground) 18%, transparent))';
    });
    // El reloj sobre la pila parada.
    w.reloj.opacity = (eo(seg(T, 6.55, 7.05)) * (1 - ei(seg(T, 8.65, 9.05)))).toFixed(3);
    w.reloj.transform = 'scale(' + lerp(0.82, 1, eo(seg(T, 6.55, 7.2))).toFixed(3) + ') rotate(' + lerp(-8, 0, eo(seg(T, 6.55, 7.4))).toFixed(2) + 'deg)';
    // Antes de la firma, el diagrama se va y queda el fondo.
    w.vol.opacity = (1 - eio(seg(T, 11.35, 11.85))).toFixed(3);
    w.cam.style.opacity = (1 - eio(seg(T, 11.45, 11.95))).toFixed(3);
    // Al final, donde estaba la pila, el tilde.
    const f = eo(seg(T, 10.9, 11.5));
    w.fin.opacity = f.toFixed(3);
    w.fin.transform = 'scale(' + lerp(0.8, 1, f).toFixed(3) + ')';
    // El pedido entra, la flecha lo une con la pila; al final se tilda.
    const p = eio(seg(T, 3.35, 4.05));
    w.ped.opacity = Math.min(1, p * 1.6).toFixed(3);
    w.ped.transform = 'translateX(' + lerp(-480, 0, p).toFixed(1) + 'px)';
    w.a2(eio(seg(T, 4.15, 4.65))); w.a2h(eo(seg(T, 4.6, 4.85)));
    w.g2.forEach((s) => { if (T > 4.85) s.opacity = lerp(0.45, 1, eio(seg(T, 8.9, 9.3))).toFixed(3); });
    w.tks.forEach((s, i) => {
      const q = eo(seg(T, 10.0 + i * 0.4, 10.35 + i * 0.4));
      s.opacity = q.toFixed(3);
      s.transform = 'scale(' + lerp(0.6, 1, q).toFixed(3) + ')';
      w.bars[i].background = 'color-mix(in srgb, var(--ground) ' + lerp(14, 70, q).toFixed(1) + '%, var(--second))';
    });
  },
});
