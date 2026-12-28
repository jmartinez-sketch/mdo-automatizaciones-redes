// Un solo mundo que las cinco escenas pintan con el tiempo total del film (T): la foto de las
// torres y cuatro telones que la tapan y la devuelven. Cada escena arranca donde terminó la otra.
Object.assign(window.MDO, {
  igMundo(kit) {
    const M = window.MDO, url = kit.assets.url('edificios.jpg');
    // La foto mide 2061 × 1158: se muestra a 1,72 (3545 × 1992) corrida para que queden la torre
    // de la derecha y el cielo, sin los carteles de las otras.
    const foto = (clase, x, y) => '<div class="ig-foto ' + clase + '" style="width:3545px;height:1992px;left:' + x + 'px;top:' + y + 'px;' +
      'transform-origin:' + (540 - x) + 'px ' + (760 - y) + 'px"></div>';
    const frase = (n, top, a, b, ca, cb) => '<div class="words ig-w' + n + '" style="left:110px;top:' + top + 'px;width:840px;gap:14px">' +
      '<h1 class="line ig-t ' + ca + ' ig-a' + n + '">' + a + '</h1><h2 class="line ig-t ' + cb + ' ig-b' + n + '">' + b + '</h2></div>';
    kit.stage.append(kit.h('<div class="ground">' +
      foto('ig-f1', -1880, -30) +
      '<div class="ig-velo" style="background:linear-gradient(to bottom, rgba(6,22,45,.30) 0%, rgba(6,22,45,.50) 28%, rgba(6,22,45,.88) 44%, rgba(6,22,45,.96) 100%)"></div>' +
      frase(1, 800, 'La IGJ aprobó un plan para hacer', 'todos los trámites de sociedades por internet.', 'line2', '') +
      // Telón 1: papel, sube.
      '<div class="ig-telon ig-papel ig-c1" style="height:1960px"><div class="ig-filete" style="left:0;top:0;width:1080px;height:22px"></div></div>' +
      frase(2, 640, 'La primera prueba:', 'constituir una SAS sin ir a la IGJ.', 'line2 ig-sobre-papel', 'ig-oscuro') +
      // Telón 2: azul noche con la foto arriba, baja.
      '<div class="ig-telon ig-c2" style="height:1944px"><div class="ground" style="position:absolute;height:1932px;bottom:auto">' +
        '<div style="position:absolute;left:0;top:0;width:1080px;height:750px;overflow:hidden">' + foto('ig-f2', -1880, -590) +
        '<div class="ig-velo" style="background:linear-gradient(to bottom, rgba(6,22,45,.10) 0%, rgba(6,22,45,.18) 70%, rgba(6,22,45,.55) 100%)"></div></div></div>' +
        '<div class="ig-filete" style="left:0;top:1922px;width:1080px;height:22px"></div>' +
      frase(3, 830, 'En 30 días la IGJ propone el cronograma.', 'Mientras tanto, todo sigue como hoy.', '', 'line2') + '</div>' +
      // Telón 3: claro de servicios con el isotipo, cruza hacia la derecha.
      '<div class="ig-telon ig-c3" style="width:1104px"><div class="ground claro" style="position:absolute">' +
        '<div class="ig-iso" style="position:absolute;left:330px;top:1250px;width:980px;opacity:.16">' + M.logo(kit, 'iso', true) + '</div></div>' +
        '<div class="ig-filete" style="right:0;top:0;width:22px;height:1920px"></div>' +
      frase(4, 620, 'Seguimos cada cambio', 'y hacemos los trámites de tu sociedad.', 'line2 ig-sobre-papel', 'ig-oscuro') + '</div>' +
      // Telón 4: azul noche de la firma, cruza hacia la izquierda.
      '<div class="ig-telon ig-c4" style="left:-24px;width:1104px"><div class="ground" style="position:absolute"></div>' +
        '<div class="ig-filete" style="left:0;top:0;width:22px;height:1920px"></div></div>' +
      '<div class="ig-logo" style="position:absolute;left:180px;top:740px;width:720px">' + M.logo(kit, 'principal', false) + '</div>' +
      '<div class="words" style="left:90px;top:1110px;width:900px;align-items:center;text-align:center"><p class="ig-serv">Servicios societarios</p></div>' +
      '</div>'));
    const q = (s) => kit.stage.querySelector('.ig-' + s);
    ['f1', 'f2'].forEach((k) => { q(k).style.backgroundImage = 'url("' + url + '")'; });
    const o = {};
    ['f1', 'f2', 'c1', 'c2', 'c3', 'c4', 'iso', 'logo', 'w1', 'w2', 'w3', 'w4'].forEach((k) => { o[k] = q(k).style; });
    [1, 2, 3, 4].forEach((n) => { o['a' + n] = q('a' + n); o['b' + n] = q('b' + n); });
    [q('b2'), q('b4')].forEach((e) => { e.style.color = 'var(--ground)'; });
    o.serv = q('serv');
    return o;
  },
  igPintar(w, T, kit) {
    const { seg, eo, ei, eio, lerp, TextFx } = kit;
    const S = { stagger: 0.03, dur: 0.4, dx: 30 };
    // Frase: entra palabra por palabra. El telón siguiente la tapa y, ya tapada, se apaga.
    const frase = (n, ia, ib, tapada) => {
      TextFx.fadeFromRight(w['a' + n], T, ia, S);
      TextFx.fadeFromRight(w['b' + n], T, ib, S);
      w['w' + n].opacity = (1 - seg(T, tapada, tapada + 0.1)).toFixed(3);
    };
    // Foto: un empuje lento, siempre vivo.
    w.f1.transform = 'scale(' + lerp(1, 1.34, seg(T, 0, 5.2)).toFixed(4) + ')';
    w.f2.transform = 'scale(' + lerp(1.14, 1, seg(T, 5.6, 9.9)).toFixed(4) + ')';
    frase(1, -1.4, -1.2, 3.28);
    // Telón 1 en dos tiempos: sube hasta media pantalla y, con «sin ir a la IGJ», tapa el edificio.
    const c1 = lerp(1960, 540, eio(seg(T, 2.82, 3.42))) - 570 * eio(seg(T, 4.0, 4.75));
    w.c1.transform = 'translateY(' + c1.toFixed(1) + 'px)';
    frase(2, 3.36, 3.5, 6.08);
    // Telón 2 baja con la foto: el edificio vuelve.
    w.c2.transform = 'translateY(' + lerp(-1960, 0, eio(seg(T, 5.58, 6.28))).toFixed(1) + 'px)';
    frase(3, 5.3, 6.95, 9.5);
    // Telón 3 cruza de izquierda a derecha.
    w.c3.transform = 'translateX(' + lerp(-1120, 0, eio(seg(T, 9.08, 9.72))).toFixed(1) + 'px)';
    w.iso.transform = 'translateX(' + lerp(-90, 0, eo(seg(T, 9.2, 11.9))).toFixed(1) + 'px)';
    frase(4, 9.6, 9.78, 12.3);
    // Telón 4 cruza de derecha a izquierda y deja la firma.
    w.c4.transform = 'translateX(' + lerp(1130, 0, eio(seg(T, 11.88, 12.4))).toFixed(1) + 'px)';
    const l = eo(seg(T, 12.14, 12.5));
    w.logo.opacity = l.toFixed(3);
    w.logo.transform = 'scale(' + (lerp(0.94, 1, eo(seg(T, 12.22, 13.0))) + 0.012 * seg(T, 13.0, 14.9)).toFixed(4) + ')';
    TextFx.fadeFromRight(w.serv, T, 12.55, { stagger: 0.1 });
  },
});
