// Un solo mundo (frases arriba, ventana de sistema abajo) que las cuatro escenas pintan con el
// tiempo total del film: cada escena arranca donde terminó la anterior. Un solo margen (110 px).
Object.assign(window.MDO, {
  MP_T0: { presento: 0, cayo: 2.8, pierde: 5.7, estudio: 8.9 },
  MP_FR: [
    { a: 'Tu empresa presentó Ganancias', b: 'con el sistema nuevo de ARCA.', in: -1.3, out: 2.5 },
    { a: 'En algunos casos, después ARCA', b: 'no renovó el certificado MiPyME.', in: 2.68, out: 5.4 },
    { a: 'Sin ese certificado, la empresa pierde beneficios,', b: 'como pagar el IVA más tarde.', in: 5.58, out: 8.6 },
    { a: 'Revisamos el certificado y, si se cayó,', b: 'hacemos el trámite para recuperarlo.', in: 8.78, out: 11.6 },
  ],
  mpMundo(kit) {
    const M = window.MDO;
    const fr = M.MP_FR.map((f) => '<div class="words" style="left:110px;top:300px;width:850px;gap:4px">' +
      '<h1 class="line mp-a" style="font-size:74px;text-wrap:balance">' + f.a + '</h1>' +
      '<h2 class="line line2 mp-b" style="font-size:74px;text-wrap:balance">' + f.b + '</h2></div>').join('');
    const row = (i, lab, est, extra) => '<div class="mp-row mp-r' + i + '"><div class="mp-lab">' + lab + '</div>' +
      '<div class="mp-est mp-e' + i + '">' + est + '</div>' + (extra || '') + '</div>';
    kit.stage.append(kit.h('<div class="ground">' + fr +
      '<div class="mp-win">' +
      '<div class="mp-hd"><span>ARCA</span><span class="mp-dots"><i></i><i></i><i></i></span></div>' +
      row(0, 'Ganancias', 'Presentada') +
      row(1, 'Certificado MiPyME', 'Vigente', '<div class="mp-est mp-e1b" style="color:var(--ground);font-weight:700">No renovado</div>') +
      row(2, 'Pagar el IVA más tarde', 'Beneficio') +
      '<svg class="art mp-art" viewBox="0 0 850 624" width="850" height="624" style="left:0;top:0;width:850px;height:624px">' +
      '<path class="ink-dark mp-tick" d=""/><path class="ink-dark mp-tach1" d=""/><path class="ink-dark mp-tach2" d=""/>' +
      '<path class="ink-dark mp-oval" d=""/></svg>' +
      '</div></div>'));
    const all = (s) => [...kit.stage.querySelectorAll(s)];
    const one = (s) => kit.stage.querySelector(s);
    // Medidas en init: el ancho de cada texto, para que las tachaduras y el óvalo calcen.
    const e1 = one('.mp-e1'), lab2 = one('.mp-r2 .mp-lab'), e1b = one('.mp-e1b');
    const wV = e1.offsetWidth, wL = lab2.offsetWidth;
    e1b.style.left = (40 + wV + 36) + 'px';
    const yV = 272 + 98 + 29, yL = 448 + 26 + 32;
    one('.mp-tick').setAttribute('d', 'M 560 186 L 594 220 L 662 142');
    one('.mp-tach1').setAttribute('d', 'M 28 ' + (yV + 3) + ' L ' + (52 + wV) + ' ' + (yV - 4));
    one('.mp-tach2').setAttribute('d', 'M 28 ' + (yL + 4) + ' L ' + (52 + wL) + ' ' + (yL - 5));
    one('.mp-oval').setAttribute('d', M.ovalo(40 + wV / 2, yV + 3, wV / 2 + 34, 34));
    return {
      as: all('.mp-a'), bs: all('.mp-b'), win: one('.mp-win').style,
      e0: one('.mp-e0').style, e1: e1.style, e1b: e1b.style,
      r0: one('.mp-r0').style, r1: one('.mp-r1').style, r2: one('.mp-r2').style,
      tick: M.trazo(one('.mp-tick')), t1: M.trazo(one('.mp-tach1')), t2: M.trazo(one('.mp-tach2')),
      oval: M.trazo(one('.mp-oval')),
      t1el: one('.mp-tach1').style, t2el: one('.mp-tach2').style,
    };
  },
  mpPintar(w, T, kit) {
    const M = window.MDO, { seg, eo, ei, eio, lerp, TextFx } = kit;
    M.MP_FR.forEach((f, i) => {
      TextFx.fadeFromRight(w.as[i], T, f.in, { stagger: 0.03, dur: 0.4, dx: 30 });
      TextFx.fadeFromRight(w.bs[i], T, f.in + 0.22, { stagger: 0.03, dur: 0.4, dx: 30 });
      // Al salir, la frase se va entera: las dos líneas juntas, sin palabras sueltas.
      const p = ei(seg(T, f.out, f.out + 0.28));
      [w.as[i], w.bs[i]].forEach((el) => {
        el.style.opacity = (1 - p).toFixed(3);
        el.style.transform = 'translateX(' + (-26 * p).toFixed(1) + 'px)';
      });
    });
    // La ventana entra desde abajo. La cámara empuja a la fila que cambia en cada frase (el texto
    // crece hacia la derecha desde el margen) y vuelve al plano entero antes del cierre.
    const en = eo(seg(T, -0.7, 0.2)), sale = ei(seg(T, 11.68, 11.9));
    // Plano cerrado: la ventana crece desde su esquina de arriba y sube 40 px, siempre debajo de la frase.
    const k0 = { cx: 0, cy: 0, z: 1 }, k1 = { cx: 0, cy: 0, z: 1 };
    const c = M.camAt([
      Object.assign({ t: 0 }, k0), Object.assign({ t: 2.9 }, k0),
      Object.assign({ t: 3.6 }, k1), Object.assign({ t: 9.6 }, k1),
      Object.assign({ t: 10.4 }, k0), Object.assign({ t: 12 }, k0),
    ], T, eio);
    // Foco: la fila que cambia en cada frase queda plena y las otras se aquietan.
    const f1 = eio(seg(T, 2.9, 3.4)) * (1 - eio(seg(T, 10.1, 10.5)));
    const f2 = eio(seg(T, 5.7, 6.1)) * (1 - eio(seg(T, 8.9, 9.3)));
    w.r0.opacity = (1 - 0.3 * f1).toFixed(3);
    w.r1.opacity = (1 - 0.3 * f2).toFixed(3);
    const r2dim = 1 - 0.3 * (f1 - f2);
    w.win.transformOrigin = '50% 30%';
    w.win.opacity = (en * (1 - sale)).toFixed(3);
    w.win.transform = 'translateY(' + (c.cy + lerp(40, 0, en) + 60 * sale).toFixed(1) + 'px) scale(' + c.z.toFixed(4) + ')';
    // Escena 1: Ganancias pasa a «Presentada» y se tilda.
    // «Presentada» se afirma (pasa a tinta plena) mientras se dibuja el tilde.
    const pr = eio(seg(T, 0.3, 0.7));
    w.e0.color = 'color-mix(in srgb, var(--ground) ' + (74 + 26 * pr).toFixed(1) + '%, var(--second))';
    w.tick(eo(seg(T, 0.35, 0.85)));
    // Escena 2: el certificado «Vigente» se tacha y aparece «No renovado».
    const t1 = eo(seg(T, 3.6, 4.05));
    const vuelve = eio(seg(T, 9.55, 9.9));
    w.t1(t1);
    w.t1el.opacity = t1 > 0 ? (1 - vuelve).toFixed(3) : 0;
    const nr = eo(seg(T, 4.15, 4.5));
    w.e1b.opacity = (nr * (1 - vuelve)).toFixed(3);
    w.e1b.transform = 'translateX(' + lerp(18, 0, nr).toFixed(1) + 'px)';
    w.e1.opacity = (1 - 0.3 * nr * (1 - vuelve)).toFixed(3);
    // Vuelve firme, como «Presentada».
    w.e1.color = 'color-mix(in srgb, var(--ground) ' + (74 + 26 * vuelve).toFixed(1) + '%, var(--second))';
    // Escena 3: el beneficio se tacha y se apaga.
    const t2 = eo(seg(T, 6.6, 7.2));
    w.t2(t2);
    const vuelve2 = eio(seg(T, 10.15, 10.5));
    w.t2el.opacity = t2 > 0 ? (1 - vuelve2).toFixed(3) : 0;
    const ap = eio(seg(T, 7.25, 7.7));
    w.r2.opacity = ((1 - 0.4 * ap * (1 - vuelve2)) * r2dim).toFixed(3);
    // Escena 4: el certificado vuelve a «Vigente», un óvalo lo rodea y el beneficio vuelve.
    w.oval(eo(seg(T, 9.95, 10.5)));
  },
});
