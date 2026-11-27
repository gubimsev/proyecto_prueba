/* GitHub en 10 minutos · formación exprés para el taller GUBIMSEV · Paco Gil de Montes
   Conceptos con animación propia; pasos con capturas reales del repositorio del proyecto. */

const REPO = 'gubimsev/proyecto_prueba';
const tit = (ceja, texto, clase = '') => `<div class="abs" style="left:128px;top:150px;width:1664px"><p class="ceja ${clase}" data-p="0">${ceja}</p><h1 class="titular palabras" style="margin-top:26px">${texto}</h1></div>`;
const lado = (pasos, top = 400) => pasos.map((p, i) => `<div class="abs" data-solo="${i}" style="left:128px;top:${top}px;width:560px">
    <span class="capsula azul" style="font-size:24px">${p[0]}</span><h3 class="medio" style="margin-top:22px;font-size:54px">${p[1]}</h3><p class="sub" style="margin-top:18px;font-size:32px">${p[2]}</p></div>`).join('');
const NAV = 'left:760px;top:360px;width:1032px;height:590px';

// un grafo de ramas: main azul y ramas que salen y vuelven
function rama(D, x0, y, x1, k, col, alto = 120, dibujaVuelta = true, kv = 1) {
  const a = x0, b = x1;
  D.curva(a, y, a + 70, y - alto, a + 150, y - alto, col, 6, clamp(k * 3));
  if (k > .33) D.linea(a + 150, y - alto, b - 150, y - alto, col, 6, clamp((k - .33) * 3));
  if (dibujaVuelta && k > .66) D.curva(b - 150, y - alto, b - 70, y - alto, b, y, col, 6, clamp((k - .66) * 3) * kv);
}

// =============== 1 · Portada ===============
escena({
  id: 'portada', titulo: 'GitHub en 10 minutos',
  notas: ['«Diez minutos, ni uno más. Si sabéis trabajar con un entorno común de datos, ya sabéis el 80 % de esto».'],
  html: `<div class="abs" style="left:128px;top:230px;width:1300px"><p class="ceja" data-p="0">Formación exprés · para quien no lo ha usado nunca</p>
      <h1 class="mega palabras" style="margin-top:30px;font-size:172px">GitHub en 10 minutos</h1>
      <p class="sub" data-p="0" data-d=".7" style="margin-top:30px;width:1100px">Si sabéis trabajar con un entorno común de datos, ya sabéis el 80 %.</p></div>`,
  dibuja(ctx, s, D) {
    const y = 850, k = P(s.t, .2, 4.5), x0 = 128, x1 = 1792, xk = lerp(x0, x1, E.inOut(k));
    D.linea(x0, y, x1, y, C.azul, 7, E.inOut(k));
    [[300, 760, C.naranja], [880, 1260, C.ok], [1360, 1660, C.naranja]].forEach(([a, b, col]) => { if (xk > a) rama(D, a, y, b, P(xk, a, b), col); });
    for (let px = x0 + 70; px < xk; px += 150) D.punto(px, y, 13, C.azul);
  },
});

// =============== 2 · El problema que ya conocéis ===============
const ARCHIVOS = ['proyecto.rvt', 'proyecto_v2.rvt', 'proyecto_v2_revisado.rvt', 'proyecto_FINAL.rvt', 'proyecto_FINAL_bueno.rvt', 'proyecto_FINAL_bueno_JL.rvt', 'proyecto_FINAL_bueno_JL_ahora_sí.rvt'];
escena({
  id: 'problema', titulo: 'El problema que ya conocéis', pasos: 2,
  notas: ['Deja que se rían: todos tienen esta carpeta. «¿Cuál es la buena? ¿Quién cambió qué? ¿Por qué?».', '«GitHub resuelve exactamente esto: un solo archivo, con todo su historial. Quién cambió qué, cuándo y por qué».'],
  html: tit('El problema', '¿Cuál es la versión buena?', 'n') + `
    <div class="abs cascada columna" data-p="0" data-d=".4" data-gap=".18" style="left:128px;top:380px;gap:14px">
      ${ARCHIVOS.map((a, i) => `<div class="vidrio fila archivo" style="border-radius:18px;padding:14px 26px;gap:18px;width:max-content;transform:rotate(${(i % 2 ? 1 : -1) * (i * .25)}deg)"><span class="mono" style="font-size:20px;color:var(--tinta2)">RVT</span><span class="mono" style="font-size:28px">${a}</span></div>`).join('')}</div>
    <div class="abs" data-p="1" data-d=".3" style="left:1050px;top:420px;width:740px"><span class="capsula azul" style="font-size:34px">Un solo archivo</span>
      <h3 class="medio" style="margin-top:28px">y todo su historial</h3><p class="sub" style="margin-top:22px">Quién cambió qué, cuándo y por qué. Y cualquier versión anterior, a un clic.</p></div>`,
  alPaso(s) { s.root.querySelectorAll('.archivo').forEach((el, i) => { el.style.transition = 'opacity .5s, filter .5s'; el.style.opacity = s.paso ? (i === ARCHIVOS.length - 1 ? 1 : .25) : ''; el.style.filter = s.paso && i < ARCHIVOS.length - 1 ? 'blur(2px)' : ''; }); },
});

// =============== 3 · El CDE que ya conocéis ===============
const PAR = [['WIP', 'En curso', 'Rama', 'Tu copia de trabajo: no toca la versión buena.'], ['Compartido', 'Para revisar', 'Pull request', '«He terminado, ¿lo revisas?»'], ['Publicado', 'La que vale', 'main', 'La versión buena del proyecto.']];
escena({
  id: 'cde', titulo: 'GitHub es un CDE', pasos: 3,
  notas: ['Estado en curso (WIP) = una rama.', 'Compartido para revisión = un pull request.', 'Publicado = main, la versión buena. «Es exactamente el flujo de la ISO 19650 que ya usáis».'],
  html: tit('Lo que ya sabéis', 'GitHub funciona como vuestro CDE') + `
    <p class="abs etq" data-p="0" style="left:128px;top:380px">En BIM</p><p class="abs etq" data-p="0" style="left:1010px;top:380px">En GitHub</p>
    ${PAR.map((p, i) => `<div class="abs vidrio tarjeta" data-p="${i}" style="left:128px;top:${430 + i * 175}px;width:560px;height:145px;padding:24px 32px"><h3>${p[0]}</h3><p>${p[1]}</p></div>
      <div class="abs tarjeta" data-p="${i}" data-d=".45" style="left:1010px;top:${430 + i * 175}px;width:782px;height:145px;padding:24px 32px;border-radius:32px;background:linear-gradient(155deg,rgba(72,111,198,.95),rgba(22,53,130,.97));color:#fff"><h3 class="mono" style="font-size:34px">${p[2]}</h3><p style="color:#dfe6f8">${p[3]}</p></div>`).join('')}`,
  dibuja(ctx, s, D) {
    PAR.forEach((p, i) => { if (s.paso < i) return; const y = 502 + i * 175, k = s.paso === i ? E.inOut(P(s.tp, .2, .7)) : 1; D.flecha(710, y, 990, y, C.azul, 4, k); });
  },
});

// =============== 4 · El repositorio de verdad ===============
escena({
  id: 'repo', titulo: 'Nuestro repositorio', pasos: 3,
  notas: ['El repositorio es la carpeta del proyecto en internet, con todo su historial. Cada equipo tendrá aquí su carpeta.', 'Arriba, las pestañas. Issues son las tareas y Pull requests, los cambios que esperan revisión.', 'main es la versión buena. Nadie escribe directamente en ella: todo entra revisado.'],
  html: columnaCaptura('Así se ve', 'Nuestro repositorio', [
      ['Las carpetas', 'El proyecto', 'Cada equipo trabajará en su carpeta. Todo con su historial.', [['azul', 'Las carpetas del proyecto']]],
      ['Las pestañas', 'Tareas y revisiones', '<b>Issues</b>: las tareas. <b>Pull requests</b>: los cambios que esperan revisión.', [['azul', 'Issues y Pull requests']]],
      ['La rama main', 'La versión buena', 'Nadie escribe directamente en ella: todo entra revisado.', [['azul', 'La rama main']]]]) +
    navegador(`github.com/${REPO}`, [
      { archivo: 'repo-inicio.png', pasos: '0', marcas: [[1.9, 57.6, 63.4, 39.4, 'azul']] },
      { archivo: 'repo-inicio.png', pasos: '1', marcas: [[11.4, 11.4, 30.4, 7.8, 'azul']] },
      { archivo: 'repo-inicio.png', pasos: '2', marcas: [[1.9, 37.8, 12.3, 6.1, 'azul']] },
    ]),
});

// =============== 5 · Commit ===============
const COMMITS = [['Paco', '17:42', 'Plantilla inicial del proyecto'], ['Ana', '18:10', 'Añade mi ficha'], ['Luis', '18:15', 'Corrige una errata en la guía'], ['María', '18:31', 'Primer esquema del visor']];
escena({
  id: 'commit', titulo: 'Commit: guardar una revisión',
  notas: ['Cada vez que guardas un cambio en GitHub haces un «commit»: una foto del proyecto con quién, cuándo y por qué. Es la revisión del CDE. Se puede volver a cualquiera.'],
  html: tit('Commit', 'Cada cambio es una foto del proyecto') + `
    <p class="abs sub" data-p="0" data-d=".4" style="left:128px;top:880px;width:1600px">Con <b>quién</b>, <b>cuándo</b> y <b>por qué</b>. Y se puede volver a cualquiera de ellas.</p>`,
  dibuja(ctx, s, D) {
    const y = 640, x0 = 330, dx = 420, k = E.inOut(P(s.t, .3, 3.2));
    D.linea(x0 - 60, y, x0 + dx * 3 + 60, y, C.azul, 7, k);
    COMMITS.forEach(([q, h, m], i) => {
      const t0 = .5 + i * .7, kc = E.back(P(s.t, t0, t0 + .5)), x = x0 + i * dx;
      D.punto(x, y, 18 * kc, C.azul); D.anillo(x, y, 28, C.azul, 3, kc * .4);
      const kt = E.out(P(s.t, t0 + .2, t0 + .7)); if (kt <= 0) return;
      ctx.save(); ctx.translate(0, 20 * (1 - kt));
      D.vidrio(x - 190, y - 230, 380, 160, 28, kt);
      D.texto(q + ' · ' + h, x - 160, y - 190, { tam: 24, peso: 500, color: C.azulOsc, mono: false });
      D.texto(m, x - 160, y - 140, { tam: 26, color: C.tinta });
      ctx.restore(); D.linea(x, y - 70, x, y - 20, C.linea, 2, kt);
    });
  },
});

// =============== 6 · Rama, pull request y merge ===============
escena({
  id: 'rama', titulo: 'Rama, pull request y merge', pasos: 3,
  notas: ['Una rama es tu copia de trabajo: haces tus cambios sin tocar main.', 'Cuando terminas, abres un pull request: «He terminado, ¿lo revisas?». Alguien lo mira y lo aprueba.', 'Al aprobarlo, la rama vuelve a main (merge) y se borra. Tu cambio ya está en la versión buena.'],
  html: tit('El ciclo', 'Rama, pull request y merge') +
    ['<b class="azul">Rama</b>: tu copia de trabajo. Cambias lo que quieras sin tocar la versión buena.', '<b class="azul">Pull request</b>: «He terminado, ¿lo revisas?». Alguien lo mira y lo aprueba.', '<b class="azul">Merge</b>: tu cambio entra en la versión buena y la rama se borra.']
      .map((t, i) => `<p class="abs sub" data-solo="${i}" style="left:128px;top:860px;width:1600px">${t}</p>`).join(''),
  dibuja(ctx, s, D) {
    const y = 680, x0 = 160, x1 = 1760, a = 520, b = 1300, alto = 190;
    D.linea(x0, y, x1, y, C.azul, 8); D.texto('main', x0, y + 50, { tam: 28, mono: true, color: C.azulOsc });
    for (let px = x0 + 80; px < x1; px += 160) D.punto(px, y, 13, C.azul);
    const kr = s.paso === 0 ? E.inOut(P(s.tp, .2, 1.6)) : 1;
    D.curva(a, y, a + 80, y - alto, a + 170, y - alto, C.naranja, 7, clamp(kr * 2));
    if (kr > .5) D.linea(a + 170, y - alto, b - 170, y - alto, C.naranja, 7, clamp((kr - .5) * 2));
    [0, 1, 2].forEach(j => { const px = lerp(a + 220, b - 220, j / 2); if (kr > .55 + j * .15) D.punto(px, y - alto, 14, C.naranja); });
    if (kr > .6) D.texto('tu rama', a + 170, y - alto - 50, { tam: 28, mono: true, color: C.naranjaOsc });
    if (s.paso >= 1) {
      // el pull request: una tarjeta que viaja hasta quien revisa y vuelve aprobada
      const kp = s.paso === 1 ? P(s.tp, .3, 2.4) : 1, rx = 1640, ry = 400;
      const [px, py] = D.arco(kp * 2.4 + .3, .3, 1.2, [b - 170, y - alto], [rx - 160, ry]);
      D.vidrio(px - 120, py - 36, 240, 72, 36, E.out(P(kp, 0, .2)));
      D.texto('Pull request', px, py, { tam: 24, peso: 500, alinear: 'center' });
      D.punto(rx, ry, 40, C.ok, E.back(P(kp, 0, .3))); D.texto('Revisa', rx, ry + 70, { tam: 24, alinear: 'center', color: C.tinta2 });
      if (kp > .6) { const kc = E.back(P(kp, .6, .8)); D.punto(rx, ry, 40, C.ok); ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rx - 16, ry + 1); ctx.lineTo(rx - 4 * kc, ry + 13 * kc); ctx.lineTo(rx + 18 * kc, ry - 13 * kc); ctx.stroke(); ctx.restore(); }
    }
    if (s.paso >= 2) {
      const km = E.inOut(P(s.tp, .2, 1.3));
      D.curva(b - 170, y - alto, b - 80, y - alto, b, y, C.naranja, 7, km);
      if (km >= 1) { D.punto(b, y, 22, C.ok); D.anillo(b, y, 34 + 4 * Math.sin(s.t * 4), C.ok, 3, .6); }
    }
  },
});

// =============== 7 · Ramas cortas ===============
escena({
  id: 'cortas', titulo: 'Ramas cortas, equipos en carpetas',
  notas: ['La duda que siempre sale: ¿cada equipo tiene su rama? No. Cada equipo tiene su carpeta. Las ramas son para cada cambio y duran poco. Una rama de meses se aleja tanto que juntarla al final es como coordinar modelos que nadie ha cruzado en meses.'],
  html: tit('La duda de siempre', '¿Una rama por equipo? No.') + `
    <div class="abs" data-p="0" data-d=".4" style="left:128px;top:380px;width:800px"><span class="capsula" style="font-size:26px;color:#C0392B">Rama de meses</span><p class="sub" style="margin-top:16px">Se aleja de main. Juntarla al final, un infierno.</p></div>
    <div class="abs" data-p="0" data-d=".6" style="left:992px;top:380px;width:800px"><span class="capsula verde" style="font-size:26px">Ramas cortas</span><p class="sub" style="margin-top:16px">Un cambio, una rama de días. Los equipos, en carpetas.</p></div>`,
  dibuja(ctx, s, D) {
    const y = 820, T = s.t;
    // izquierda: una rama que no vuelve y se aleja cada vez más
    D.linea(128, y, 928, y, C.azul, 6); const kl = E.inOut(clamp((T % 8) / 6));
    D.curva(220, y, 360, y - 60 - 200 * kl, 880, y - 90 - 260 * kl, '#C0392B', 6, 1, .9);
    D.texto('⚠ conflicto', 760, y - 130 - 260 * kl, { tam: 26, color: '#C0392B', peso: 500 });
    // derecha: ramas cortas que salen y vuelven continuamente
    D.linea(992, y, 1792, y, C.azul, 6);
    for (let j = 0; j < 4; j++) { const f = ((T * .35 + j / 4) % 1), a = 1010 + f * 640; if (a + 140 < 1792) rama(D, a, y, a + 140 + 0, clamp(f * 4), C.ok, 70); }
  },
});

// =============== 8 · Tu ficha, paso a paso (capturas reales) ===============
escena({
  id: 'ficha', titulo: 'Tu primera aportación, paso a paso', pasos: 4,
  notas: ['El QR abre esto: el archivo nuevo con la plantilla escrita. Cambia el nombre del archivo y rellena. Luego, Commit changes…', 'Se abre esta ventana. A vosotros GitHub os avisará de que va a crear una copia propia (fork): es lo normal. Pulsa Propose changes.', 'Revisa el título y pulsa Create pull request. La descripción trae unas preguntas: rellénalas si quieres, no hace falta borrar nada.', '¡Hecho! Tu pull request queda abierto esperando revisión. Recibirás un correo cuando lo aprueben.'],
  html: columnaCaptura('Todos · tu ficha', 'Tu primera aportación', [
      ['Paso 1', 'Escribe tu ficha', 'Cambia el nombre del archivo y rellena la plantilla. Después pulsa <b>Commit changes…</b>', [['azul', 'El nombre del archivo'], ['', 'Commit changes…']]],
      ['Paso 2', 'Propón el cambio', 'Pulsa <b>Propose changes</b>. Si GitHub te avisa de que crea una copia propia (fork), es lo normal.', [['', 'Propose changes']]],
      ['Paso 3', 'Envíalo a revisión', 'Pulsa <b>Create pull request</b>. Las preguntas de la descripción son opcionales.', [['', 'Create pull request']]],
      ['Paso 4', '¡Hecho!', 'Tu propuesta queda abierta hasta que alguien la apruebe. Te llegará un correo.', [['azul', 'Abierta: espera revisión']]]], 'v') +
    navegador(`github.com/${REPO}`, [
      { archivo: 'ficha-editor.png', marcas: [[9.2, 27.3, 22.2, 6.3, 'azul'], [79.7, 25.1, 16.5, 6.1]] },
      { archivo: 'ficha-proponer.png', iw: 780, ih: 855, marcas: [[66.7, 89.7, 25.5, 5.6]] },
      { archivo: 'pr-crear-boton.png', marcas: [[40.6, 79, 22.8, 5.9]] },
      { archivo: 'pr-conversacion.png', marcas: [[2.8, 43.5, 9.2, 6.1, 'azul']] },
    ]),
});

// =============== 9 · Revisar y aprobar (responsables) ===============
escena({
  id: 'revisar', titulo: 'Revisar y aprobar', pasos: 2,
  notas: ['Para responsables. En la pestaña Files changed se ve el cambio: verde lo añadido, rojo lo quitado. Botón Submit review → Approve.', 'Sin una aprobación, GitHub bloquea la entrada en main. Es la protección que hemos puesto: nada entra sin que alguien lo revise.'],
  html: columnaCaptura('Para responsables', 'Revisar y aprobar', [
      ['Files changed', 'Mira el cambio', 'En verde lo añadido, en rojo lo quitado. Si está bien: <b>Submit review → Approve</b>.', [['azul', 'La pestaña Files changed'], ['', 'Submit review']]],
      ['La protección', 'Nada entra sin revisión', 'Sin una aprobación, GitHub bloquea la fusión con main. La casilla roja es para administradores: no se usa.', [['azul', 'Falta una aprobación'], ['aviso', 'Saltarse la revisión']]]]) +
    navegador(`github.com/${REPO}/pull`, [
      { archivo: 'pr-archivos.png', marcas: [[51, 53, 18.6, 7.3, 'azul'], [61.9, 63.7, 13.1, 5.2]] },
      { archivo: 'pr-bloqueado.png', marcas: [[9.4, 21.2, 53, 38.4, 'azul'], [11.4, 62.5, 45.5, 8.5, 'aviso']] },
    ]),
});

// =============== 10 · ¿Y si rompo algo? ===============
escena({
  id: 'romper', titulo: '¿Y si rompo algo?', pasos: 2,
  notas: ['«No podéis». Un cambio directo a main rebota; solo entra lo que pasa por revisión.', 'Y si algo se aprueba por error, el botón Revert lo deshace sin perder el historial.'],
  html: tit('La pregunta de siempre', '¿Y si rompo algo? No puedes.') + `
    <p class="abs sub" data-solo="0" style="left:128px;top:860px;width:1600px">Un cambio directo a <b>main</b> rebota. Solo entra lo que pasa por revisión.</p>
    <p class="abs sub" data-solo="1" style="left:128px;top:860px;width:1600px">Y si algo se aprueba por error, el botón <b>Revert</b> lo deshace. Nada se pierde.</p>`,
  dibuja(ctx, s, D) {
    const y = 620, T = s.tp;
    D.linea(160, y, 1760, y, C.azul, 8); for (let px = 240; px < 1760; px += 160) D.punto(px, y, 13, C.azul);
    // escudo de main
    D.capsula(1180, y - 150, 260, 70, 'azul'); D.texto('main protegida', 1310, y - 115, { tam: 26, peso: 500, alinear: 'center', color: '#fff' });
    if (s.paso === 0) {
      // intento directo que rebota
      const c = T % 3.2, k = P(c, 0, 1), rebote = c > 1 ? E.out(P(c, 1, 1.6)) : 0;
      const x = lerp(300, 1150, E.in(k)) - rebote * 380, yy = 470 + Math.sin(rebote * Math.PI) * -50;
      D.vidrio(x - 130, yy - 34, 260, 68, 34, 1 - P(c, 2.2, 2.6)); D.texto('cambio directo', x, yy, { tam: 24, alinear: 'center' });
      if (c > 1 && c < 1.6) D.texto('✕', 1150, 470, { tam: 60, alinear: 'center', color: '#C0392B' });
      // camino bueno por revisión
      const u = (T * .3) % 1, [px, py] = D.enCurva(400, y, 900, y - 330, 1500, y, u);
      D.curva(400, y, 900, y - 330, 1500, y, C.ok, 4, 1, .35); D.punto(px, py, 12, C.ok);
    } else {
      const k = E.inOut(P(T, .3, 1.5));
      D.curva(1500, y, 1360, y + 200, 1200, y, C.naranja, 6, k); if (k > .3) D.texto('Revert', 1360, y + 190, { tam: 30, mono: true, color: C.naranjaOsc, alinear: 'center' });
    }
  },
});

// =============== 11 · Issues (capturas reales) ===============
escena({
  id: 'issues', titulo: 'Issues: las tareas', pasos: 3,
  notas: ['Un issue es una tarea con su conversación, como una incidencia BCF. Las primeras las crea la IA coordinadora.', 'Para pedirte una, escribe «Me la pido» en el cuadro de abajo y pulsa Comment. Ojo: el otro botón, Close with comment, cierra la tarea.', 'Para practicar, hay una tarea de práctica en el repositorio: pedídosla todos ahora.'],
  html: columnaCaptura('Issues', 'Las tareas, como el BCF', [
      ['Una tarea', 'Con su conversación', 'Qué hay que hacer, de qué equipo es y cómo sabremos que está terminada.', [['azul', 'La tarea'], ['azul', 'Etiquetas: su equipo']]],
      ['Pídetela', 'Escribe «Me la pido»', 'En el cuadro de abajo. Después pulsa el botón verde <b>Comment</b>.', [['azul', 'Aquí escribes'], ['', 'Comment'], ['aviso', 'Close with comment: cierra la tarea']]],
      ['A practicar', 'Tarea de práctica', 'En el repositorio hay una tarea para practicar. Pedídosla todos ahora.', [['', 'Comment'], ['aviso', 'Este no']]]]) +
    navegador(`github.com/${REPO}/issues/1`, [
      { archivo: 'issue-tarea.png', marcas: [[2.8, 24.7, 59.6, 7.8, 'azul'], [66.2, 61.2, 16.8, 9.1, 'azul']] },
      { archivo: 'issue-comentario.png', pasos: '1,2', marcas: [[3.9, 40.9, 59.4, 23.6, 'azul'], [54, 73.4, 10.3, 6.1], [28.6, 73.4, 24.7, 6.1, 'aviso']] },
    ]),
});

// =============== 12 · Fork ===============
escena({
  id: 'fork', titulo: 'Fork: tu copia propia',
  notas: ['Si todavía no sois miembros de la organización, GitHub hace una copia del proyecto en vuestra cuenta (fork) y propone el cambio desde ahí. No tenéis que hacer nada especial: aceptad el aviso. Cuando os invitemos, ya no hará falta.'],
  html: tit('Si aún no eres miembro', 'Fork: GitHub te hace una copia') + `
    <p class="abs sub" data-p="0" data-d="1.4" style="left:128px;top:860px;width:1600px">No tienes que hacer nada: acepta el aviso. Cuando te invitemos al equipo, ya no hará falta.</p>`,
  dibuja(ctx, s, D) {
    const caja = (x, y, t1, t2, k, tono) => { D.vidrio(x - 230, y - 110, 460, 220, 32, k); D.texto(t1, x, y - 25, { tam: 32, peso: 500, alinear: 'center', color: tono }); D.texto(t2, x, y + 30, { tam: 24, mono: true, alinear: 'center', color: C.tinta2 }); };
    const k1 = E.back(P(s.t, .3, .8)), k2 = E.back(P(s.t, 1, 1.5));
    caja(560, 560, 'Proyecto común', 'gubimsev', k1, C.azulOsc);
    D.flecha(810, 520, 1110, 520, C.azul, 4, E.inOut(P(s.t, .7, 1.2))); D.texto('copia', 960, 490, { tam: 24, mono: true, alinear: 'center', color: C.tinta2 });
    caja(1360, 560, 'Tu copia', 'tu-usuario', k2, C.naranjaOsc);
    const kp = E.inOut(P(s.t, 1.8, 2.6)); D.flecha(1110, 610, 810, 610, C.ok, 4, kp); if (kp > .5) D.texto('pull request', 960, 650, { tam: 24, mono: true, alinear: 'center', color: C.ok });
  },
});

// =============== 13 · Límites reales del plan gratuito ===============
const tarjetaCifra = (cifra, titulo, texto, tono = '') => `<div class="vidrio tarjeta" style="height:285px"><span class="cifra ${tono}" style="font-size:84px">${cifra}</span><h3 style="font-size:30px">${titulo}</h3><p style="font-size:24px">${texto}</p></div>`;
escena({
  id: 'limites', titulo: 'Lo que da gratis GitHub', pasos: 2,
  notas: ['Datos de las páginas oficiales de GitHub (github.com/pricing y docs.github.com), consultadas el 27-11-2026. Con el plan gratuito y un repositorio público tenemos de sobra: personas y repositorios ilimitados, y automatizaciones gratis.',
    'Lo que sí nos afecta como gente de BIM: los modelos pesados. Desde el navegador solo se suben archivos de hasta 25 MB, GitHub avisa a partir de 50 MB y bloquea los de más de 100 MB. Los RVT e IFC grandes no van a GitHub: van a una carpeta compartida y aquí ponemos el enlace. Y el plan gratuito solo protege las ramas en repositorios públicos: por eso el nuestro es público.'],
  html: tit('Plan gratuito · datos oficiales de GitHub', 'Lo que nos da gratis… y sus límites') + `
    <div class="abs cascada" data-solo="0" data-gap=".08" style="left:128px;top:390px;width:1664px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
      ${tarjetaCifra('∞', 'Personas', 'Miembros y colaboradores ilimitados.', 'azul')}
      ${tarjetaCifra('∞', 'Repositorios', 'Públicos y privados, sin límite.', 'azul')}
      ${tarjetaCifra('0 €', 'Automatizaciones', 'GitHub Actions es gratis en repositorios públicos.', 'verde')}
      ${tarjetaCifra('1 GB', 'Web gratis', 'GitHub Pages: hasta 1 GB y 100 GB de tráfico al mes.', 'verde')}</div>
    <div class="abs cascada" data-solo="1" data-gap=".08" style="left:128px;top:390px;width:1664px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
      ${tarjetaCifra('25 MB', 'Subir por la web', 'Es lo máximo que admite el navegador por archivo.', 'naranja')}
      ${tarjetaCifra('100 MB', 'Bloqueo', 'GitHub rechaza archivos mayores (avisa desde 50 MB).', 'naranja')}
      ${tarjetaCifra('< 1 GB', 'Repositorio ideal', 'Recomiendan menos de 1 GB, y siempre menos de 5 GB.', 'naranja')}
      ${tarjetaCifra('500 MB', 'Paquetes', 'Almacenamiento de paquetes y artefactos.', '')}</div>
    <div class="abs vidrio" data-solo="1" data-d=".5" style="left:128px;top:715px;width:1664px;padding:26px 36px;border-radius:28px;display:flex;gap:40px;align-items:center">
      <span class="capsula naranja" style="font-size:26px;flex:none">Para BIM</span>
      <p class="cuerpo" style="margin:0">Los <b>RVT e IFC pesados no van a GitHub</b>: van a una carpeta compartida y aquí se pone el enlace. Y como el plan gratuito solo protege las ramas en repositorios <b>públicos</b>, el nuestro es público.</p></div>
    <p class="abs mono peq" data-p="0" data-d="1" style="left:128px;top:900px">Fuente: github.com/pricing y docs.github.com · consultado el 27-11-2026</p>`,
});

// =============== 14 · Chuleta ===============
escena({
  id: 'chuleta', titulo: 'La chuleta',
  notas: ['Deja esta pantalla unos segundos: es la chuleta. Todo está también en la guía COMO_PARTICIPAR.md del repositorio.'],
  html: tit('Para tener a mano', 'La chuleta') + `
    <div class="abs cascada" data-p="0" data-d=".3" data-gap=".05" style="left:128px;top:380px;width:1180px;display:grid;grid-template-columns:260px 1fr;gap:14px 30px;align-items:baseline">
      ${[['Repositorio', 'La carpeta del proyecto, con todo su historial (el CDE)'], ['main', 'La versión buena (Publicado)'], ['Rama', 'Tu copia de trabajo (En curso)'], ['Commit', 'Guardar una revisión: quién, cuándo y por qué'], ['Pull request', 'Enviar a revisión: «¿lo revisas?»'], ['Merge', 'Aprobar y publicar en main'], ['Issue', 'Una tarea con su conversación (BCF)'], ['Fork', 'Tu copia propia si aún no eres miembro']].map(([a, b]) => `<span class="mono" style="font-size:30px;color:var(--azul)">${a}</span><span style="font-size:30px">${b}</span>`).join('')}</div>
    <div class="abs" data-p="0" data-d=".8" style="left:1420px;top:380px;width:372px"><div class="qr" style="width:372px;height:372px"><img src="comun/qr-repo.svg" alt="QR del repositorio"></div><p class="mono peq" style="text-align:center;margin-top:16px">github.com/${REPO}</p></div>`,
});

// =============== 14 · Volver al taller ===============
escena({
  id: 'volver', titulo: 'Ahora, en directo',
  notas: ['Pulsa T (o el botón) para volver a la presentación del taller, justo donde lo dejaste.'],
  html: `<div class="abs" style="left:128px;top:300px;width:1300px"><p class="ceja v" data-p="0">Ya está</p>
      <h1 class="mega palabras" style="margin-top:28px">Ahora, en directo</h1>
      <p class="sub" data-p="0" data-d=".6" style="margin-top:28px">Lo vais a hacer todos dentro de un rato.</p>
      <a class="capsula azul boton interactivo" data-p="0" data-d=".9" href="taller.html#reanudar" style="margin-top:44px;font-size:30px">Volver al taller <span class="mono" style="font-size:20px;opacity:.7">tecla T</span></a></div>`,
  tecla(s, e) { if (e.key === 't' || e.key === 'T') { location.href = 'taller.html#reanudar'; return true; } return false; },
  dibuja(ctx, s, D) {
    const y = 860, k = P(s.t, .2, 4), x0 = 128, x1 = 1792, xk = lerp(x0, x1, E.inOut(k));
    D.linea(x0, y, x1, y, C.azul, 7, E.inOut(k));
    [[420, 860, C.ok], [1000, 1380, C.naranja]].forEach(([a, b, col]) => { if (xk > a) rama(D, a, y, b, P(xk, a, b), col); });
    for (let px = x0 + 70; px < xk; px += 150) D.punto(px, y, 13, C.azul);
  },
});

arrancar('github', { pie: 'GitHub en 10 minutos' });
