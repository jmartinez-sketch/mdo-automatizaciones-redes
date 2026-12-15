// Un solo mundo (frases arriba, casilleros abajo) que las cuatro escenas pintan con el tiempo total
// del film: cada escena arranca donde terminó la anterior. Un solo margen (110 px) y cámara sin zoom.
Object.assign(window.MDO, {
  SO_T0: { dos: 0, uno: 3.0, cambios: 6.2, estudio: 9.2 },
  SO_FR: [
    { a: 'Inscribir tu sociedad en la IGJ', b: 'y sacar su CUIT eran dos trámites.', in: -1.3, out: 2.55 },
    { a: 'Con la RG Conjunta 5935 de la IGJ y ARCA,', b: 'pasan a ser uno solo.', in: 2.95, out: 6.0 },
    { a: 'Los cambios de autoridades, sede o capital', b: 'también se informan una sola vez.', in: 6.35, out: 9.0 },
    { a: 'Armamos el trámite', b: 'y la sociedad queda inscripta en los dos lados.', in: 9.35, out: 11.95 },
  ],
  SO_X: [110, 280, 450, 620, 790],
  soMundo(kit) {
    const M = window.MDO;
    const fr = M.SO_FR.map((f) => '<div class="words" style="left:110px;top:330px;width:850px;gap:4px">' +
      '<h1 class="line so-a" style="font-size:76px;text-wrap:balance">' + f.a + '</h1><h2 class="line line2 so-b" style="font-size:76px;text-wrap:balance">' + f.b + '</h2></div>').join('');
    const fila = (cls, y) => M.SO_X.map((x) => '<div class="so-c ' + cls + '" style="left:' + x + 'px;top:' + y + 'px"></div>').join('');
    const cambios = ['Autoridades', 'Sede', 'Capital'].map((n, i) =>
      '<div class="so-k so-cam" style="left:930px;top:' + (880 + i * 170) + 'px">' + n + '</div>' +
      '<div class="so-tk so-camtk" style="left:1330px;top:' + (904 + i * 170) + 'px">' + M.icono(kit, 'tilde', 72, 'fino') + '</div>').join('');
    const final = ['IGJ', 'ARCA'].map((n, i) =>
      '<div class="so-k so-fin" style="left:' + (930 + i * 420) + 'px;top:1000px">' + M.icono(kit, 'tilde', 60, 'fino') + '<span>' + n + '</span></div>').join('');
    kit.stage.append(kit.h('<div class="ground">' + fr +
      '<div class="cam so-cam-l">' +
      '<p class="so-tag so-t1" style="left:110px;top:912px;margin:0">IGJ</p>' +
      '<p class="so-tag so-t2" style="left:110px;top:1222px;margin:0">ARCA</p>' +
      '<p class="so-tag so-t12" style="left:110px;top:912px;margin:0">IGJ · ARCA</p>' +
      fila('so-igj', 980) + fila('so-arca', 1290) + cambios + final +
      '</div></div>'));
    const all = (s) => [...kit.stage.querySelectorAll(s)];
    const one = (s) => kit.stage.querySelector(s);
    return {
      as: all('.so-a'), bs: all('.so-b'), cam: one('.so-cam-l'),
      t1: one('.so-t1').style, t2: one('.so-t2').style, t12: one('.so-t12').style,
      igj: all('.so-igj').map((e) => e.style), arca: all('.so-arca').map((e) => e.style),
      cams: all('.so-cam').map((e) => e.style), camtk: all('.so-camtk').map((e) => e.style),
      fin: all('.so-fin').map((e) => e.style), finIco: all('.so-fin .icono').map((e) => e.style),
    };
  },
  soLleno(s, q) {
    // q de 0 a 1: el casillero pasa de contorno a papel lleno.
    s.background = 'color-mix(in srgb, var(--second) ' + (92 * q).toFixed(1) + '%, transparent)';
    s.borderColor = 'color-mix(in srgb, var(--second) ' + (55 + 45 * q).toFixed(1) + '%, transparent)';
  },
  soPintar(w, T, kit) {
    const M = window.MDO, { seg, eo, ei, eio, lerp, TextFx } = kit;
    M.SO_FR.forEach((f, i) => {
      TextFx.fadeFromRight(w.as[i], T, f.in, { stagger: 0.03, dur: 0.4, dx: 30 });
      TextFx.fadeFromRight(w.bs[i], T, f.in + 0.22, { stagger: 0.03, dur: 0.4, dx: 30 });
      // Al salir, la frase se va entera: las dos líneas juntas, sin palabras sueltas.
      const p = ei(seg(T, f.out, f.out + 0.32));
      [w.as[i], w.bs[i]].forEach((el) => {
        el.style.opacity = (1 - p).toFixed(3);
        el.style.transform = 'translateX(' + (-26 * p).toFixed(1) + 'px)';
      });
    });
    // Cámara sin zoom: el plano de las filas y, en la escena 3, un paneo hasta los cambios.
    M.applyCam(w.cam, M.camAt([
      { t: 0, cx: 540, cy: 975, z: 1 }, { t: 3.2, cx: 540, cy: 962, z: 1 },
      { t: 6.2, cx: 540, cy: 955, z: 1 }, { t: 7.1, cx: 1360, cy: 960, z: 1 },
      { t: 12.3, cx: 1360, cy: 948, z: 1 },
    ], T, eio));
    // Lo de la izquierda se apaga antes de que el paneo lo lleve al borde.
    const izq = 1 - eio(seg(T, 6.15, 6.45));
    // Escena 1: dos filas, IGJ y ARCA, que se llenan una después de la otra.
    const ap = eo(seg(T, -0.6, 0.1));
    w.t1.opacity = (ap * (1 - eio(seg(T, 3.95, 4.2)))).toFixed(3);
    // Escena 2: la fila de ARCA sube entera y encastra sobre la de IGJ; queda una sola fila, de los dos.
    const sube = eio(seg(T, 3.3, 4.2));
    w.t2.opacity = (ap * (1 - eio(seg(T, 3.3, 3.55)))).toFixed(3);
    const t12 = eo(seg(T, 4.25, 4.6));
    w.t12.opacity = (t12 * izq).toFixed(3);
    w.t12.transform = 'translateX(' + lerp(20, 0, t12).toFixed(1) + 'px)';
    w.igj.forEach((s, i) => {
      M.soLleno(s, eo(seg(T, 0.05 + i * 0.22, 0.35 + i * 0.22)));
      s.opacity = (eo(seg(T, -0.5 + i * 0.06, 0.1 + i * 0.06)) * izq).toFixed(3);
      // Encastrada, la fila única gana un borde más firme.
      s.outline = (4 * eo(seg(T, 4.2, 4.6))).toFixed(2) + 'px solid var(--second)';
    });
    w.arca.forEach((s, i) => {
      M.soLleno(s, eo(seg(T, 1.3 + i * 0.22, 1.6 + i * 0.22)));
      s.opacity = (eo(seg(T, -0.3 + i * 0.06, 0.3 + i * 0.06)) * (1 - eio(seg(T, 4.2, 4.6)))).toFixed(3);
      s.transform = 'translateY(' + lerp(0, -310, sube).toFixed(1) + 'px)';
    });
    // Escena 3: tres casilleros, cada uno se enciende una sola vez.
    const salen3 = 1 - eio(seg(T, 8.95, 9.25));
    w.cams.forEach((s, i) => {
      s.opacity = (eo(seg(T, 6.85 + i * 0.1, 7.2 + i * 0.1)) * salen3).toFixed(3);
      const q = eo(seg(T, 7.4 + i * 0.45, 7.58 + i * 0.45));
      M.soLleno(s, q);
      s.color = 'color-mix(in srgb, var(--ground) ' + (100 * q).toFixed(1) + '%, var(--second))';
      const k = eo(seg(T, 7.5 + i * 0.45, 7.85 + i * 0.45));
      w.camtk[i].opacity = (k * salen3).toFixed(3);
      w.camtk[i].transform = 'scale(' + lerp(0.6, 1, k).toFixed(3) + ')';
    });
    // Escena 4: IGJ y ARCA, inscripta en los dos lados.
    const sale = 1 - eio(seg(T, 12.02, 12.28));
    w.fin.forEach((s, i) => {
      const e = eo(seg(T, 9.3 + i * 0.15, 9.7 + i * 0.15));
      s.opacity = (e * sale).toFixed(3);
      s.transform = 'translateY(' + lerp(24, 0, e).toFixed(1) + 'px)';
      const q = eo(seg(T, 10.2 + i * 0.4, 10.38 + i * 0.4));
      M.soLleno(s, q);
      s.color = 'color-mix(in srgb, var(--ground) ' + (100 * q).toFixed(1) + '%, var(--second))';
      w.finIco[i].opacity = q.toFixed(3);
    });
  },
});
