/* Taller «Construimos juntos con IA» · GUBIMSEV · 27-11-2026 · Paco Gil de Montes
   Imagen recurrente: la IA coordinadora en el centro y las aportaciones de las personas orbitando a su alrededor. */

const REPO = 'gubimsev/proyecto_prueba';
const BLOQUES = [
  ['17:00', 'Bienvenida', 10, 'e'], ['17:10', 'Cómo trabajamos', 15, 'e'], ['17:25', 'Lluvia de ideas', 20, 'p'],
  ['17:45', 'De la idea al plan', 10, 'e'], ['17:55', 'Equipos', 10, 'p'], ['18:05', 'Manos a la obra', 30, 'p'],
  ['18:35', 'Puesta en común', 15, 'p'], ['18:50', 'Cierre', 10, 'e'],
];
const DESCR = ['', 'Quién coordina, cómo nos repartimos y cómo funciona GitHub, explicado con lo que ya sabéis de BIM.',
  'Proponemos ideas desde el móvil y elegimos una entre todos.', 'La IA convierte la idea ganadora en un plan y crea las primeras tareas. La sala decide.',
  'Cada uno elige su parte del proyecto.', 'Cada uno hace su primera aportación, a su nivel.',
  'Qué ha hecho cada equipo. Aprobamos aportaciones en pantalla.', 'Próximos pasos y foto de grupo.'];

// Datos que viajan entre escenas (se guardan por si se recarga la página)
const DATOS = (() => { const base = { votos: [0, 0, 0, 0], opciones: ['Idea A', 'Idea B', 'Idea C', 'Idea D'], resumen: [0, 0, 0, 0], equipos: ['Equipo A', 'Equipo B', 'Equipo C', 'Equipo D'], fecha: '[fecha de la próxima reunión]', personas: 24 };
  try { return Object.assign(base, JSON.parse(localStorage.getItem('datos-taller') || '{}')); } catch (e) { return base; } })();
const guardarDatos = () => { try { localStorage.setItem('datos-taller', JSON.stringify(DATOS)); } catch (e) { } };
const ganadora = () => { const m = Math.max(...DATOS.votos); return m > 0 ? DATOS.opciones[DATOS.votos.indexOf(m)] : '[idea ganadora]'; };
const colorPerfil = [C.ok, C.azul, C.naranja];
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const titulo = (ceja, texto, extra = '', clase = '') => `<div class="abs" style="left:128px;top:150px;width:1664px"><p class="ceja ${clase}" data-p="0">${ceja}</p><h1 class="titular palabras" style="margin-top:26px">${texto}</h1>${extra}</div>`;

// ---------- separador de bloque: dónde estamos ----------
function mapa(n) {
  const [hora, nombre] = BLOQUES[n];
  return escena({
    id: 'mapa-' + n, titulo: `Bloque ${n + 1} · ${nombre}`,
    notas: [`Bloque ${n + 1}: ${nombre} (${hora}). ${DESCR[n]}`],
    html: `<div class="abs" style="left:128px;top:250px;width:1500px">
        <p class="ceja" data-p="0">Bloque ${n + 1} de 8 · ${hora}</p>
        <h1 class="mega palabras" style="margin-top:28px">${nombre}</h1>
        <p class="sub" data-p="0" data-d=".5" style="margin-top:26px;width:1100px">${DESCR[n]}</p></div>
      <div class="abs cascada fila" data-p="0" data-d=".3" data-gap=".05" style="left:128px;top:760px;width:1664px;gap:12px">
        ${BLOQUES.map((b, i) => `<div class="${i === n ? 'capsula azul' : 'capsula'}" style="flex:${b[2]} 1 0;min-width:0;height:96px;border-radius:22px;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;padding:0 18px;font-size:22px;${i < n ? 'opacity:.55' : ''}">
          <span class="mono" style="font-size:16px;opacity:.75">${i < n ? '✓ ' : ''}${b[0]}</span><span style="white-space:normal;line-height:1.1">${b[1]}</span></div>`).join('')}</div>`,
    dibuja(ctx, s, D) {
      const tot = BLOQUES.reduce((a, b) => a + b[2], 0), x0 = 128, ancho = 1664 - 7 * 12;
      const centro = i => { let a = 0; for (let j = 0; j < i; j++) a += BLOQUES[j][2]; return x0 + i * 12 + (a + BLOQUES[i][2] / 2) / tot * ancho; };
      const desde = n > 0 ? centro(n - 1) : x0, hasta = centro(n), k = E.inOut(P(s.t, .5, 1.6)), x = lerp(desde, hasta, k);
      D.linea(x0, 900, x0 + 1664, 900, C.linea, 4, 1, .8);
      D.linea(x0, 900, x, 900, C.azul, 6);
      D.punto(x, 900, 12 + 2 * Math.sin(s.t * 4), C.azul);
      D.anillo(x, 900, 22 + 6 * Math.sin(s.t * 3), C.azul, 2, .35);
    },
  });
}

// =============== Apertura: una sola imagen ===============
escena({
  id: 'apertura', titulo: 'Construimos juntos con IA',
  notas: ['Antes de empezar: comprueba que grabas y que el micrófono funciona. Anuncia la grabación: «Voy a grabar la sesión para mi canal. La cámara me enfoca a mí y a la pantalla. Si alguien no quiere salir ni en la voz, que me lo diga y lo recorto».\nEn una frase: «Hoy no venimos a aprender una herramienta: venimos a montar un equipo para construir algo juntos, durante meses. La idea no la traigo yo: la elegimos entre todos». Y pasa directamente a cómo trabajamos.'],
  html: `<div class="abs" style="left:128px;top:240px;width:880px">
      <p class="ceja" data-p="0">Usuarios BIM de Sevilla · FabLab ETSAS · 27·11·2026</p>
      <h1 class="mega palabras" style="margin-top:34px;font-size:168px">Construimos juntos con IA</h1>
      <p class="sub" data-p="0" data-d=".8" style="margin-top:34px;width:820px">No venimos a aprender una herramienta: venimos a <span class="capsula azul" style="font-size:.92em;padding:.05em .55em">montar un equipo</span>.</p></div>`,
  dibuja(ctx, s, D) {
    // cada punto es una aportación que llega al proyecto y se queda orbitando alrededor de la IA coordinadora
    D.constelacion(1440, 520, Math.min(150, Math.floor(Math.max(0, s.t - .4) * 11)), s.t, { llegada: i => .4 + i / 11, r0: 130, dr: 46 });
  },
});

// =============== Bloque 2 · Cómo trabajamos ===============
mapa(1);

const FUNCIONES_IA = ['Mantiene el plan al día', 'Resume lo que se hace', 'Propone las siguientes tareas', 'Revisa y avisa de problemas'];
escena({
  id: 'organizacion', titulo: 'Quién coordina', pasos: 3,
  notas: ['No hay jefe de proyecto. Coordina una IA: lee todo el repositorio, mantiene el plan, resume lo que se hace, propone tareas y revisa. Nadie tiene que cargar con la gestión.',
    'Cada parte del proyecto tiene un equipo y un responsable. El responsable organiza su parte y da el visto bueno a los cambios. No tiene que ser quien más sabe.',
    'La IA propone; las personas deciden. Lo importante (cambiar la idea, abrir o cerrar equipos, cambiar las reglas) se vota entre todos.'],
  html: `<p class="abs ceja" data-p="0" style="left:128px;top:150px">Cómo trabajamos · organización</p>
    ${[['La coordina una IA', 'No hay jefe de proyecto. Una IA lee todo el repositorio, mantiene el plan, resume lo que se hace y propone las siguientes tareas.'], ['Equipos con responsable', 'Cada parte del proyecto, un equipo. El responsable organiza su parte y da el visto bueno a los cambios.'], ['Las decisiones, en común', 'La IA propone; las personas deciden. Lo importante se vota entre todos.']].map((t, i) => `
    <div class="abs" data-solo="${i}" style="left:128px;top:330px;width:700px"><span class="mono peq">0${i + 1} / 03</span><h1 class="titular palabras" style="margin-top:20px;font-size:80px">${t[0]}</h1><p class="sub" style="margin-top:26px">${t[1]}</p></div>`).join('')}`,
  dibuja(ctx, s, D) {
    const cx = 1290, cy = 520, T = s.t;
    const eq = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => ({ x: cx + a * 340, y: cy + b * 230, n: 'ABCD'[i] }));
    // funciones de la IA alrededor del orbe (solo en el primer paso)
    const kf = s.paso === 0 ? 1 : 1 - E.out(P(s.tp, 0, .5));
    if (kf > 0) FUNCIONES_IA.forEach((f, i) => {
      const k = E.back(P(s.t, .8 + i * .15, 1.4 + i * .15)) * kf, ang = -Math.PI / 2 + i * Math.PI / 2 + Math.PI / 4, x = cx + Math.cos(ang) * 330, y = cy + Math.sin(ang) * 270;
      D.linea(cx, cy, x, y, C.azulClaro, 2, k, .6, [4, 8]);
      ctx.font = `500 26px ${FUENTE}`; const w = ctx.measureText(f).width + 56;
      D.vidrio(x - w / 2, y - 32, w, 64, 32, k); if (k > .5) D.texto(f, x, y, { tam: 26, peso: 500, alinear: 'center', color: C.tinta });
    });
    // equipos, personas y responsables
    const ke = s.paso >= 1 ? (s.paso === 1 ? 1 : 1) : 0;
    if (ke) eq.forEach((e, i) => {
      const k = s.paso === 1 ? E.out(P(s.tp, .2 + i * .12, 1 + i * .12)) : 1;
      D.linea(cx, cy, e.x, e.y, C.linea, 4, k);
      for (let j = 0; j < 5; j++) {
        const kp = s.paso === 1 ? E.back(P(s.tp, .6 + i * .1 + j * .05, 1.1 + i * .1 + j * .05)) : 1;
        const a = T * .35 + j * Math.PI * 2 / 5 + i, px = e.x + 118 * kp * Math.cos(a), py = e.y + 74 * kp * Math.sin(a), resp = j === 0;
        D.punto(px, py, (resp ? 15 : 11) * Math.min(1, kp), resp ? C.naranja : C.azul);
        if (resp) D.anillo(px, py, 24 + 3 * Math.sin(T * 4), C.naranja, 3, kp * .8);
        if (s.paso === 2) { const u = ((T * .45 + j * .2 + i * .13) % 1); const [vx, vy] = [lerp(px, cx, E.inOut(u)), lerp(py, 930, E.inOut(u))]; D.punto(vx, vy, 5, resp ? C.naranja : C.azul, .7 * Math.sin(u * Math.PI)); }
      }
      D.vidrio(e.x - 105 * k, e.y - 40, 210 * k, 80, 40, k);
      if (k > .6) D.texto('Equipo ' + e.n, e.x, e.y, { tam: 30, peso: 500, alinear: 'center' });
    });
    if (s.paso === 2) { const k = E.back(P(s.tp, .2, .8)); D.capsula(cx - 200 * k, 895, 400 * k, 70, 'naranja', k); if (k > .7) D.texto('Decidimos en común', cx, 930, { tam: 28, peso: 500, alinear: 'center', color: '#fff' }); }
    // orbe de la IA en el centro
    const k0 = E.back(P(s.t, .2, .9)); D.orbe(cx, cy, 78 * k0, T, k0);
    if (k0 > .8) D.texto('IA coordinadora', cx, cy + 128, { tam: 26, peso: 500, alinear: 'center', color: C.azulOsc });
  },
});

escena({
  id: 'niveles', titulo: 'Cada uno aporta desde su nivel', pasos: 2,
  notas: ['«Con la IA, la diferencia entre saber programar y no saber es mucho más pequeña que hace dos años. Lo que no puede poner la IA es vuestro criterio profesional».', '«El perfil no es fijo: se sube solo, con el uso». Responsable puede ser cualquier perfil.'],
  html: titulo('Cómo trabajamos · niveles', 'Cada uno aporta desde su nivel') + `
    <div class="abs cascada fila" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:400px;width:1664px;gap:28px;align-items:stretch">
      ${[['verde', 'Explorador', 'Empiezo con la IA o con GitHub', 'Ideas, pruebas, casos reales y revisar textos.'], ['azul', 'Creador', 'Uso la IA, pero no programo', 'Instrucciones, documentación y prototipos hechos con IA.'], ['naranja', 'Desarrollador', 'Programo o me atrevo', 'Código, revisión técnica y ayuda a los demás.'], ['oscura', 'Responsable', 'Me gusta organizar', 'Organiza su parte y aprueba sus cambios. Cualquier perfil.']].map(p => `
      <div class="vidrio tarjeta" style="flex:1;height:340px"><span class="capsula ${p[0]}" style="align-self:flex-start;font-size:24px">${p[1]}</span><h3>${p[2]}</h3><p>${p[3]}</p></div>`).join('')}</div>
    <p class="abs sub" data-p="1" style="left:128px;top:850px;width:1500px">El perfil no es fijo: <b>se sube solo, con el uso.</b></p>`,
  dibuja(ctx, s, D) {
    if (s.paso < 1) return;
    const ancho = (1664 - 84) / 4, cxs = [0, 1, 2].map(i => 128 + i * (ancho + 28) + ancho / 2), y = 780;
    const ciclo = (s.tp % 6) / 6, tramo = Math.min(1.999, ciclo * 2.4), i = Math.floor(tramo), k = E.inOut(clamp(tramo - i));
    D.linea(cxs[0], y, cxs[2], y, C.linea, 3, E.out(P(s.tp, 0, .8)), 1, [4, 10]);
    const x = lerp(cxs[i], cxs[Math.min(2, i + 1)], k), yy = y - Math.sin(k * Math.PI) * 60;
    D.punto(x, yy, 16, mezcla(i === 0 ? C.ok : C.azul, i === 0 ? C.azul : C.naranja, k));
    cxs.forEach((cx, j) => D.punto(cx, y, 7, colorPerfil[j], .5));
  },
});

escena({
  id: 'padrinos', titulo: 'Se buscan padrinos', pasos: 2,
  notas: ['Pide 3 o 4 voluntarios que hayan usado GitHub. Que se presenten en una frase y asígnales una zona de la sala.', 'Para los avanzados esto evita que se aburran: tienen responsabilidad y después retos reales. Para los que empiezan, es más fácil preguntar a un compañero que al ponente.'],
  html: `<div class="abs" style="left:128px;top:250px;width:760px"><p class="ceja n" data-p="0">Se buscan voluntarios</p>
      <h1 class="mega palabras" style="margin-top:28px">Se buscan padrinos</h1>
      <p class="sub" data-p="0" data-d=".6" style="margin-top:30px">¿Has usado GitHub antes? Echa una mano a 4 o 5 compañeros con su primera aportación.</p>
      <p class="sub" data-p="1" style="margin-top:20px"><span class="capsula naranja" style="font-size:28px">Después</span> tendrás retos de verdad, que se quedan en el proyecto.</p></div>`,
  init(s) { const r = rng(5); s.d.p = [[1180, 330], [1620, 300], [1240, 790], [1660, 760]]; s.d.a = Array.from({ length: 20 }, () => [1000 + r() * 820, 160 + r() * 780, r() * 6]); },
  dibuja(ctx, s, D) {
    const { p, a } = s.d;
    a.forEach(([x, y, f], i) => {
      const yy = y + Math.sin(s.t + f) * 6;
      let m = 0, dm = 1e9; p.forEach((q, j) => { const d = Math.hypot(q[0] - x, q[1] - yy); if (d < dm) { dm = d; m = j; } });
      const k = s.paso >= 1 ? E.out(P(s.tp, i * .04, .6 + i * .04)) : 0;
      if (k > 0) { D.linea(x, yy, p[m][0], p[m][1], C.naranja, 2, k, .45); const u = (s.t * .5 + f) % 1; D.punto(lerp(p[m][0], x, u), lerp(p[m][1], yy, u), 4, C.naranja, k * .8); }
      D.punto(x, yy, 9 * E.back(P(s.t, .3 + i * .03, .8 + i * .03)), i % 2 ? C.azul : C.ok);
    });
    p.forEach(([x, y], j) => { const k = E.back(P(s.t, .8 + j * .12, 1.3 + j * .12)); D.punto(x, y, 22 * k, C.naranja); D.anillo(x, y, 34 + 4 * Math.sin(s.t * 3 + j), C.naranja, 3, .5 * k); });
  },
});

escena({
  id: 'github', titulo: 'GitHub en 10 minutos',
  notas: ['Pulsa G (o el botón) para abrir la formación de GitHub. Su última pantalla te devuelve aquí, a la escena siguiente.'],
  html: `<div class="abs" style="left:128px;top:200px;width:1664px"><p class="ceja" data-p="0">Formación exprés</p>
      <h1 class="mega palabras" style="margin-top:28px">GitHub en 10 minutos</h1>
      <p class="sub" data-p="0" data-d=".6" style="margin-top:30px;width:1000px">Para quien no lo ha usado nunca. Si sabéis trabajar con un entorno común de datos, ya sabéis el 80 %.</p>
      <a class="capsula azul boton interactivo" data-p="0" data-d=".9" href="github.html" style="margin-top:44px;font-size:30px">Abrir la formación de GitHub <span class="mono" style="font-size:20px;opacity:.7">tecla G</span></a></div>`,
  tecla(s, e) { if (e.key === 'g' || e.key === 'G') { location.href = 'github.html'; return true; } return false; },
  dibuja(ctx, s, D) { grafoDecorativo(ctx, s, D, 840); },
});
function grafoDecorativo(ctx, s, D, y) {
  const k = P(s.t, .2, 4), x0 = 128, x1 = 1792, xk = lerp(x0, x1, E.inOut(k));
  D.linea(x0, y, x1, y, C.azul, 6, E.inOut(k));
  [[320, 760, C.naranja], [880, 1240, C.ok], [1360, 1620, C.naranja]].forEach(([a, b, col]) => {
    const kb = P(xk, a, b); if (xk < a) return;
    D.curva(a, y, a + 60, y - 110, a + 130, y - 110, col, 5, Math.min(1, kb * 3));
    if (kb > .33) D.linea(a + 130, y - 110, b - 130, y - 110, col, 5, clamp((kb - .33) * 3));
    if (kb > .66) D.curva(b - 130, y - 110, b - 60, y - 110, b, y, col, 5, clamp((kb - .66) * 3));
    for (let j = 1; j <= 2; j++) { const px = lerp(a + 130, b - 130, j / 3); if (xk > px) D.punto(px, y - 110, 11, col); }
  });
  for (let px = x0 + 60; px < xk; px += 140) D.punto(px, y, 12, C.azul);
}

// =============== Bloque 3 · Lluvia de ideas ===============
mapa(2);

escena({
  id: 'criterios', titulo: 'Qué hace buena una idea',
  notas: ['Antes de abrir la pizarra: qué buscamos. Insiste en la tarjeta azul: queremos ideas atrevidas, no solo scripts para las herramientas que ya usamos.'],
  html: titulo('Antes de proponer', 'Qué hace buena una idea') + `
    <div class="abs cascada" data-p="0" data-d=".4" data-gap=".08" style="left:128px;top:400px;width:1664px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px">
      ${[['Nos ilusiona', 'Si no apetece dedicarle una tarde de vez en cuando, no sale.'], ['Se divide en partes', 'Para que trabajen varios equipos a la vez.'], ['Hay sitio para todos', 'No solo para quien programa.'], ['Se enseña pronto', 'En la próxima reunión debe haber algo que ver.'], ['Puede crecer', 'Que empiece pequeño y pueda hacerse grande.']].map((c, i) => `<div class="vidrio tarjeta" style="height:250px"><span class="num">0${i + 1}</span><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('')}
      <div class="tarjeta" style="height:250px;border-radius:32px;background:linear-gradient(155deg,rgba(72,111,198,.95),rgba(22,53,130,.97));color:#fff"><span class="num" style="color:#cfd9f5">Y sobre todo</span><h3>Hoy vale todo</h3><p style="color:#dfe6f8">No hace falta que sea de BIM, ni útil para el trabajo, ni realista.</p></div></div>`,
});

escena({
  id: 'encuesta', titulo: 'Ideas de la encuesta',
  notas: ['Ya están en la pizarra como una idea más. Agradece a quienes las propusieron en Tricider.'],
  html: titulo('Ideas de partida', 'También entran las de la encuesta') + `
    <div class="abs cascada" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:400px;width:1664px;display:grid;grid-template-columns:1fr 1fr;gap:26px">
      ${[['Recorridos de evacuación', 'Comprobarlos a partir de los espacios IFC, con una habilidad de IA verificada.'], ['Modelo analítico estructural', 'Generarlo a partir de un IFC, para calcularlo y editarlo después.'], ['Instalaciones según normativa', 'Calcular y comprobar MEP en un IFC a partir de la normativa y el diseño de partida.'], ['Modelador de escaleras', 'Con exportación a otros programas.']].map(c => `<div class="vidrio tarjeta" style="height:200px"><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('')}</div>
    <p class="abs sub" data-p="0" data-d="1" style="left:128px;top:870px;width:1600px">Se pueden votar tal cual, mezclar o usar como trampolín.</p>`,
});

escena({
  id: 'lluvia', titulo: '¿Qué construimos juntos?', pasos: 2,
  notas: ['Pon la pizarra de Canva en otra pestaña para que se vean las notas llegando. Cuando todos tengan el QR, pulsa → para arrancar el cronómetro de 8 minutos.',
    'Cronómetro en marcha. Teclas: P pausa o reanuda · R reinicia · + y − suman o restan un minuto.\nA los 6 minutos: «Dos minutos más». Si un grupo está en silencio: «¿Qué tarea de vuestro trabajo os gustaría no volver a hacer nunca?».'],
  html: titulo('Lluvia de ideas · 8 minutos', '¿Qué construimos juntos?', '', 'n') + `
    <div class="abs columna cascada" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:400px;width:780px;gap:30px">
      ${['Grupos de 3 o 4, mezclando niveles', 'Escanead el QR: no hace falta cuenta', 'Una idea por nota, en una frase', 'Votad con 👍 vuestras 3 favoritas'].map((t, i) => `<div class="fila" style="gap:24px"><span class="capsula" style="font-size:24px;width:64px;justify-content:center">${i + 1}</span><span style="font-size:38px;letter-spacing:-.02em">${t}</span></div>`).join('')}
      <p class="cuerpo">Empezad así: <b>«Una herramienta, aplicación o experimento que…»</b></p></div>
    <div class="abs" data-p="0" data-d=".8" style="left:950px;top:340px;width:380px">
      <div class="qr" style="width:380px;height:380px"><img src="comun/qr-pizarra.svg" alt="QR de la pizarra de ideas"></div>
      <p class="peq" style="text-align:center;margin-top:18px">Pizarra de ideas en Canva</p></div>`,
  init(s) { s.d.reloj = { total: 480, usado: 0, marcha: false, ref: 0 }; },
  alPaso(s) { const r = s.d.reloj; if (s.paso === 1 && !r.marcha && r.usado === 0) { r.marcha = true; r.ref = performance.now() / 1000; } },
  tecla(s, e) {
    const r = s.d.reloj, ahora = performance.now() / 1000, upd = () => { if (r.marcha) { r.usado += ahora - r.ref; r.ref = ahora; } };
    if (e.key === 'p' || e.key === 'P') { upd(); r.marcha = !r.marcha; r.ref = ahora; aviso(r.marcha ? 'Cronómetro en marcha' : 'Cronómetro en pausa'); return true; }
    if (e.key === 'r' || e.key === 'R') { r.usado = 0; r.ref = ahora; aviso('Cronómetro reiniciado'); return true; }
    if (e.key === '+') { r.total += 60; aviso('+1 minuto'); return true; }
    if (e.key === '-') { r.total = Math.max(60, r.total - 60); aviso('−1 minuto'); return true; }
    return false;
  },
  dibuja(ctx, s, D) {
    const r = s.d.reloj, ahora = performance.now() / 1000; if (r.marcha) { r.usado += ahora - r.ref; r.ref = ahora; }
    const queda = Math.max(0, r.total - r.usado), k = clamp(r.usado / r.total), fin = queda <= 0, aviso2 = queda < 120;
    const cx = 1600, cy = 530, R = 150, a = E.out(P(s.t, .9, 1.6));
    D.vidrio(cx - 190, cy - 190, 380, 380, 190, a);
    ctx.save(); D.ga(a); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = C.linea; ctx.lineWidth = 14; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.strokeStyle = aviso2 ? C.naranja : C.azul; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
    const m = Math.floor(Math.ceil(queda) / 60), sg = Math.ceil(queda) % 60, pul = fin ? 1 + .05 * Math.sin(ahora * 8) : 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pul, pul);
    D.texto(fin ? '¡Tiempo!' : `${m}:${String(sg).padStart(2, '0')}`, 0, -6, { tam: fin ? 66 : 96, peso: 300, alinear: 'center', color: aviso2 ? C.naranjaOsc : C.tinta, mono: !fin });
    D.texto(r.marcha ? 'quedan' : (r.usado ? 'en pausa' : 'preparados'), 0, 70, { tam: 24, alinear: 'center', color: C.tinta2 });
    ctx.restore();
  },
});

escena({
  id: 'votacion', titulo: 'Elegimos entre todos', pasos: 2,
  notas: ['Final a mano alzada entre las 4 ideas con más 👍 en la pizarra. Haz clic en cada nombre para escribirla. Cuenta manos con las teclas 1 a 4 (mayúsculas + número para restar).',
    'Anuncia la ganadora. Pregunta: «¿Alguien siente que esto le deja fuera?». Si alguien dice que sí, apúntalo para el plan.'],
  html: () => titulo('La final · a mano alzada', 'Elegimos entre todos', '', 'n') + `
    <div class="abs columna" data-solo="0" style="left:128px;top:400px;width:1664px;gap:22px">
      ${DATOS.opciones.map((o, i) => `<div class="fila voto" style="gap:24px"><span class="mono peq" style="width:30px">${i + 1}</span>
        <div contenteditable="true" spellcheck="false" class="opcion" data-o="${i}" style="width:560px;font-size:34px;font-weight:500;padding:6px 10px">${esc(o)}</div>
        <div style="flex:1;height:64px;position:relative"><div class="barra capsula" style="position:absolute;left:0;top:0;height:64px;width:0;padding:0;transition:width .9s cubic-bezier(.34,1.3,.64,1)"></div></div>
        <span class="cifra" style="font-size:64px;width:110px;text-align:right" data-vc="${i}">${DATOS.votos[i]}</span></div>`).join('')}</div>
    <div class="abs" data-solo="1" style="left:128px;top:420px;width:1664px"><p class="ceja v">La idea elegida</p><h1 class="mega" id="gana" style="margin-top:30px;font-size:120px">${esc(ganadora())}</h1></div>`,
  init(s) {
    s.root.querySelectorAll('.opcion').forEach(el => el.addEventListener('input', () => { DATOS.opciones[+el.dataset.o] = el.textContent.trim(); guardarDatos(); }));
    s.d.pinta = () => { const m = Math.max(1, ...DATOS.votos); s.root.querySelectorAll('.voto').forEach((f, i) => { const b = f.querySelector('.barra'); b.style.width = (DATOS.votos[i] / m * 100) + '%'; b.classList.toggle('azul', DATOS.votos[i] === m && DATOS.votos[i] > 0); }); const g = s.root.querySelector('#gana'); if (g) g.textContent = ganadora(); };
    setTimeout(s.d.pinta, 300);
  },
  alPaso(s) { s.d.pinta && s.d.pinta(); },
  tecla(s, e) { const m = /^Digit([1-4])$/.exec(e.code); if (!m || s.paso !== 0) return false; const i = +m[1] - 1; DATOS.votos[i] = Math.max(0, DATOS.votos[i] + (e.shiftKey ? -1 : 1)); guardarDatos(); contar(s.root.querySelector(`[data-vc="${i}"]`), DATOS.votos[i], .5); s.d.pinta(); return true; },
});

// =============== Bloque 4 · De la idea al plan ===============
mapa(3);

const PROMPT_PLAN = idea => `Somos un grupo de usuarios BIM de Sevilla (arquitectos, ingenieros, aparejadores, estudiantes) con niveles muy distintos de IA y programación. Vamos a desarrollar entre todos, de forma voluntaria y durante meses, este proyecto: ${idea}.

Divide el proyecto en 3 a 5 partes que puedan desarrollar equipos distintos a la vez. Para cada parte indica: nombre corto, qué hace en una frase, qué puede aportar alguien que no programa y una primera tarea pequeña para enseñar algo en un mes. En español y sin tecnicismos.`;
const PROMPT_TAREAS = `Eres la IA coordinadora del proyecto común. Repositorio: ${REPO}.
Con el plan que acabamos de acordar, crea en GitHub una issue por cada primera tarea:
- título «[Tarea] …», con la plantilla de Tarea (equipo, qué hay que hacer, cómo sabremos que está terminada, nivel necesario);
- crea una etiqueta por equipo y ponle la suya, más «tarea» y, si es sencilla, «primera-tarea».
En español y sin tecnicismos. Al terminar, dame la lista de enlaces.`;
escena({
  id: 'demo', titulo: 'De la idea al plan, con IA', pasos: 3,
  notas: ['El mensaje se escribe solo con la idea ganadora. Tecla C para copiarlo y pégalo en tu IA en otra pestaña. Mientras responde, cuéntale a la sala qué está haciendo.',
    'Lee las partes en voz alta y ajústalas con el público. Dilo explícitamente: lo que decida la sala manda sobre lo que diga la IA.',
    'Ahora la IA coordinadora crea las primeras tareas en GitHub. Tecla C copia este segundo mensaje: pégalo en Claude Code abierto en la carpeta del proyecto (ya tiene acceso a GitHub). Enseña en pantalla cómo van apareciendo en la pestaña Issues del repositorio.'],
  html: titulo('En directo', 'De la idea al plan, con IA') + `
    <div class="abs" data-p="0" data-d=".4" style="left:128px;top:340px;width:1664px;height:400px;border-radius:32px;background:linear-gradient(160deg,#1E2230,#14161E);box-shadow:0 30px 60px -30px rgba(24,26,34,.6);padding:40px 48px;overflow:hidden">
      <div class="fila" style="gap:10px;margin-bottom:22px"><i class="punto" style="color:#F18F4B"></i><i class="punto" style="color:#E3C45A"></i><i class="punto" style="color:#2E9E6A"></i><span class="mono" id="cab" style="color:#8A90A0;font-size:18px;margin-left:14px">1 · el plan · tecla C para copiarlo</span></div>
      <p class="mono" id="prompt" style="color:#E6E9F2;font-size:25px;line-height:1.55;margin:0;white-space:pre-wrap"></p></div>
    <div class="abs cascada fila" data-solo="1" data-gap=".12" style="left:128px;top:790px;width:1664px;gap:28px;align-items:stretch">
      ${[['La IA propone', 'Las partes del proyecto y una primera tarea para cada una.'], ['La sala decide', '¿Falta algo? ¿Juntamos dos partes? Manda la sala, no la IA.'], ['Queda guardado', 'Será el README del proyecto y las carpetas de los equipos.']].map(c => `<div class="vidrio tarjeta" style="flex:1;padding:26px 32px"><h3 style="font-size:32px">${c[0]}</h3><p>${c[1]}</p></div>`).join('')}</div>
    <p class="abs sub" data-solo="2" style="left:128px;top:790px;width:1664px">La IA coordinadora crea las primeras tareas en GitHub. <b>Vosotros solo tendréis que elegir la vuestra.</b></p>`,
  init(s) { s.d.txt = PROMPT_PLAN(ganadora()); },
  alPaso(s) {
    const nuevo = s.paso === 2 ? PROMPT_TAREAS : PROMPT_PLAN(ganadora());
    if (nuevo !== s.d.txt) { s.d.txt = nuevo; s.d.t0 = s.t; const el = s.root.querySelector('#prompt'); el.dataset.n = -1; }
    s.root.querySelector('#cab').textContent = s.paso === 2 ? '2 · las tareas · en Claude Code · tecla C para copiarlo' : '1 · el plan · tecla C para copiarlo';
  },
  tecla(s, e) { if (e.key === 'c' || e.key === 'C') { navigator.clipboard && navigator.clipboard.writeText(s.d.txt).then(() => aviso('Mensaje copiado'), () => aviso('No se ha podido copiar')); return true; } return false; },
  dibuja(ctx, s, D) {
    const n = Math.floor(Math.max(0, s.t - (s.d.t0 || 0) - .6) * 70), el = s.root.querySelector('#prompt');
    if (el && el.dataset.n != n && n <= s.d.txt.length + 1) { el.dataset.n = n; el.textContent = s.d.txt.slice(0, n) + (n < s.d.txt.length ? '▍' : ''); }
  },
});

// =============== Bloque 5 · Equipos ===============
mapa(4);

escena({
  id: 'equipos', titulo: 'Formamos equipos', pasos: 2,
  notas: ['Escribe las partes del plan en la pizarra o en pósits grandes, cada una en una zona de la sala, y que la gente se mueva. Haz clic en cada nombre de la pantalla para escribir el de la parte real.',
    'Cada equipo elige responsable en dos minutos (provisional si nadie quiere). Apunta equipo, responsable y usuario de GitHub.'],
  html: () => `<p class="abs ceja" data-p="0" style="left:128px;top:150px">Formamos equipos · 10 minutos</p>
    <div class="abs" data-solo="0" style="left:128px;top:330px;width:620px"><h1 class="titular palabras" style="font-size:86px">Cada uno a su parte</h1><p class="sub" style="margin-top:26px">Cada parte del proyecto, en una zona de la sala. Id a la que más os apetezca.</p></div>
    <div class="abs" data-solo="1" style="left:128px;top:330px;width:620px"><h1 class="titular palabras" style="font-size:86px">Y un responsable</h1><p class="sub" style="margin-top:26px">Lo elige cada equipo en dos minutos. Si nadie quiere, provisional hasta la próxima reunión.</p></div>
    ${DATOS.equipos.map((n, i) => `<div class="abs" data-p="0" data-d="${1 + i * .1}" style="left:${[880, 1340, 880, 1340][i]}px;top:${[200, 200, 600, 600][i]}px;width:420px;text-align:center">
      <div contenteditable="true" spellcheck="false" class="nequipo capsula" data-e="${i}" style="font-size:28px;display:inline-flex">${esc(n)}</div></div>`).join('')}`,
  init(s) {
    s.d.g = Personas(DATOS.personas, 21);
    s.d.g.lista.forEach((p, i) => { p.color = C.azul; p.r = 11; p.eq = i % 4; p.orden = Math.floor(i / 4); });
    s.root.querySelectorAll('.nequipo').forEach(el => el.addEventListener('input', () => { DATOS.equipos[+el.dataset.e] = el.textContent.trim(); guardarDatos(); }));
  },
  alPaso(s) {
    const cs = [[1090, 410], [1550, 410], [1090, 810], [1550, 810]];
    s.d.g.lista.forEach(p => {
      const [x, y] = D.posGirasol(cs[p.eq][0], cs[p.eq][1], p.orden + 1, 26, 137.508, p.eq); p.tx = x; p.ty = y;
      const resp = s.paso === 1 && p.orden === 0; p.color = resp ? C.naranja : C.azul; p.anillo = resp ? C.naranja : null; p.r = resp ? 15 : 11;
    });
    if (s.paso === 0) { const r = rng(9); s.d.g.lista.forEach(p => { if (s.t < .3) { p.x = 900 + r() * 880; p.y = 200 + r() * 760; } }); }
  },
  dibuja(ctx, s, D) { s.d.g.paso(s.dt || .016, 10, 6); s.d.g.dibuja(s.t); },
});

// =============== Bloque 6 · Manos a la obra ===============
mapa(5);

escena({
  id: 'caminos', titulo: 'Elige tu camino',
  notas: ['Que cada uno diga en voz alta su color. Recuerda a los padrinos: primero ayudan a su gente, luego van a los retos. Circula por la sala.'],
  html: titulo('Manos a la obra · 30 minutos', 'Elige tu camino') + `
    ${[['verde', 'Camino verde', 'Primera vez con GitHub', 'Tu ficha de participante', 15], ['azul', 'Camino azul', 'Usas la IA con soltura', 'Ficha y pedirte una tarea', 20], ['naranja', 'Camino naranja', 'Conoces GitHub o programas', 'Ficha, ayudar como padrino y un reto', 30]].map((c, i) => `
    <div class="abs" data-p="0" data-d="${.4 + i * .15}" style="left:128px;top:${380 + i * 180}px;width:700px">
      <span class="capsula ${c[0]}" style="font-size:24px">${c[1]} · ${c[4]} min</span>
      <p style="font-size:34px;margin:14px 0 0;letter-spacing:-.02em">${c[2]}</p></div>
    <p class="abs cuerpo" data-p="0" data-d="${.6 + i * .15}" style="left:${900 + 820 * c[4] / 30 - 420}px;top:${380 + i * 180 + 92}px;width:420px;text-align:right">${c[3]}</p>`).join('')}`,
  dibuja(ctx, s, D) {
    [[C.ok, 15], [C.azul, 20], [C.naranja, 30]].forEach(([col, min], i) => {
      const y = 380 + i * 180 + 60, x0 = 900, x1 = 900 + 820 * min / 30, k = E.inOut(P(s.t, .5 + i * .15, 1.5 + i * .15));
      D.linea(x0, y, x1, y, rgba(col, .25), 14, k); D.linea(x0, y, x0 + 820, y, C.linea, 2, k, .6, [3, 12]);
      const u = ((s.t * .18 + i * .3) % 1.3) / 1.3, xx = lerp(x0, x1, E.inOut(clamp(u * 1.15)));
      if (k >= 1) { D.punto(xx, y, 14, col); D.anillo(x1, y, 20, col, 3, .5 + .5 * Math.sin(s.t * 3 + i)); }
    });
  },
});

escena({
  id: 'ficha', titulo: 'Tu ficha de participante',
  notas: ['Hazlo tú en pantalla grande mientras lo siguen. Avisa: «A mí me sale distinto porque soy administrador; a vosotros GitHub os creará una copia propia (fork)».\nCuando alguien lo consiga: «Acabas de hacer tu primer pull request. Así trabajan los equipos de software de todo el mundo».'],
  html: titulo('Todos · tu primera aportación', 'Tu ficha de participante', '', 'v') + `
    <div class="abs columna cascada" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:390px;width:1060px;gap:24px">
      ${['Escanea el QR e inicia sesión en GitHub: se abre el archivo nuevo con la plantilla ya escrita.', 'Cambia el nombre del archivo: <b>tu-nombre.md</b>, sin tildes ni espacios.', 'Rellena la plantilla con tus datos.', 'Pulsa <b>Commit changes…</b> y después <b>Propose changes</b>. Si GitHub te crea una copia propia (fork), es lo normal.', 'Pulsa <b>Create pull request</b>. ¡Hecho!'].map((t, i) => `<div class="fila" style="gap:22px;align-items:flex-start"><span class="capsula verde" style="font-size:22px;width:58px;justify-content:center;flex:none">${i + 1}</span><span style="font-size:31px;line-height:1.35">${t}</span></div>`).join('')}</div>
    <div class="abs" data-p="0" data-d=".8" style="left:1330px;top:330px;width:460px">
      <div class="qr" style="width:460px;height:460px"><img src="comun/qr-ficha.svg" alt="QR para crear la ficha"></div>
      <p class="mono peq" style="text-align:center;margin-top:18px">gubimsev-ia.github.io/proyecto-comun/ficha</p></div>`,
});

// La tarea: la IA ya las ha creado; cada uno solo busca la suya y se la pide
escena({
  id: 'tarea', titulo: 'Pídete una tarea', pasos: 3,
  notas: ['Camino azul. Las tareas ya las ha creado la IA coordinadora en el bloque anterior. Entra en la pestaña Issues del repositorio.',
    'Filtra por la etiqueta de tu equipo (botón Labels) y abre la tarea que te apetezca.',
    'Escribe «Me la pido» en el cuadro de comentario y pulsa Comment. El responsable te la asigna. Si te atascas, pregunta en ese mismo hilo: la conversación queda guardada con la tarea, como en una incidencia BCF.'],
  html: columnaCaptura('Camino azul', 'Pídete una tarea', [
      ['Paso 1', 'Abre la pestaña Issues', 'Las tareas ya las ha creado la IA coordinadora. Cada línea es una tarea.', [['azul', 'Una tarea']]],
      ['Paso 2', 'Busca la de tu equipo', 'Haz clic en la etiqueta de tu equipo: solo verás sus tareas. Abre la que te apetezca.', [['', 'Clic en la etiqueta']]],
      ['Paso 3', 'Escribe «Me la pido»', 'En el cuadro de abajo, y pulsa el botón verde <b>Comment</b>.', [['azul', 'Aquí escribes'], ['', 'Comment'], ['aviso', 'Close with comment: cierra la tarea']]]]) +
    navegador(`github.com/${REPO}/issues`, [
      { archivo: 'issues-lista.png', marcas: [[32.9, 52.6, 62.4, 21.4, 'azul']] },
      { archivo: 'issues-filtro.png', marcas: [[45.7, 59.2, 9.9, 4.3]] },
      { archivo: 'issue-comentario.png', marcas: [[3.9, 40.9, 59.4, 23.6, 'azul'], [54, 73.4, 10.3, 6.1], [28.6, 73.4, 24.7, 6.1, 'aviso']] },
    ]),
});

escena({
  id: 'retos', titulo: 'Retos para quien ya domina GitHub',
  notas: ['Son tareas reales: lo que hagan se queda en el proyecto. Quien coja uno lo anuncia en un issue. Si un reto está listo antes de las 18:35, se aprueba en directo.'],
  html: titulo('Camino naranja · archivo RETOS.md', 'Retos para quien ya domina GitHub', '', 'n') + `
    <div class="abs cascada" data-p="0" data-d=".4" data-gap=".08" style="left:128px;top:400px;width:1664px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px">
      ${[[1, 'Revisor de fichas', 'Revisa las que llegan y deja comentarios amables. Sin código.'], [2, 'Comprobación automática', 'Una GitHub Action que revise los nombres y el contenido de las fichas.'], [2, 'Mapa del repositorio', 'Un diagrama que explique la organización a quien llegue nuevo.'], [3, 'Galería de participantes', 'Una web con GitHub Pages hecha a partir de las fichas.'], [3, 'De la pizarra al repositorio', 'Las ideas de hoy, ordenadas y agrupadas con ayuda de la IA.'], [4, 'Estructura técnica', 'Tecnología, carpetas y un primer «hola mundo» del proyecto ganador.']].map(r => `<div class="vidrio tarjeta" style="height:250px"><span class="fila" style="gap:6px">${'<i class="punto" style="color:var(--naranja)"></i>'.repeat(r[0])}${'<i class="punto" style="color:var(--linea)"></i>'.repeat(4 - r[0])}</span><h3>${r[1]}</h3><p>${r[2]}</p></div>`).join('')}</div>`,
});

// =============== Bloque 7 · Puesta en común ===============
mapa(6);

escena({
  id: 'resumen', titulo: 'Lo que hemos hecho esta tarde', pasos: 2,
  notas: ['Antes de esta pantalla, abre la pestaña Pull requests y aprueba 3 o 4 fichas en directo leyendo el nombre. Haz clic en cada número para escribir la cifra real.',
    'Cada punto que llega es una aportación real de hoy (ideas + fichas + tareas): «Esto es lo que hemos hecho en una hora». Después, cada responsable habla un minuto.'],
  html: () => titulo('Puesta en común', 'Lo que hemos hecho esta tarde', '', 'v') + `
    <div class="abs cascada" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:400px;width:860px;display:grid;grid-template-columns:1fr 1fr;gap:24px">
      ${['ideas propuestas', 'equipos con responsable', 'fichas enviadas', 'tareas pedidas'].map((t, i) => `<div class="vidrio tarjeta" style="height:220px"><div contenteditable="true" spellcheck="false" class="cifra res" data-r="${i}" style="font-size:110px">${DATOS.resumen[i]}</div><p style="font-size:28px">${t}</p></div>`).join('')}</div>
    <p class="abs mono peq" data-p="1" style="left:1060px;top:996px;width:732px;text-align:right">cada punto es una aportación de hoy · <span id="n">0</span></p>`,
  init(s) { s.root.querySelectorAll('.res').forEach(el => el.addEventListener('input', () => { DATOS.resumen[+el.dataset.r] = parseInt(el.textContent, 10) || 0; guardarDatos(); })); s.d.n = 0; },
  dibuja(ctx, s, D) {
    if (s.paso < 1) return;
    const N = Math.min(220, DATOS.resumen[0] + DATOS.resumen[2] + DATOS.resumen[3]), ritmo = Math.max(6, N / 4);
    D.constelacion(1440, 560, N, s.tp, { llegada: i => .3 + i / ritmo, r0: 120, dr: 40 });
    const el = s.root.querySelector('#n'); if (el) el.textContent = Math.min(N, Math.floor(Math.max(0, s.tp - .3) * ritmo));
  },
});

// =============== Bloque 8 · Cierre ===============
escena({
  id: 'seguimos', titulo: 'Cómo seguimos',
  notas: ['Acordad la fecha de la próxima reunión antes de que la gente se levante (clic en la fecha para escribirla). El trabajo, en GitHub; los avisos, en el grupo de siempre.'],
  html: () => titulo('Después de hoy', 'Cómo seguimos') + `
    <div class="abs cascada" data-p="0" data-d=".4" data-gap=".1" style="left:128px;top:390px;width:1664px;display:grid;grid-template-columns:1fr 1fr;gap:26px">
      <div class="vidrio tarjeta" style="height:220px"><h3>Reuniones de seguimiento</h3><p>Alternadas con las sesiones habituales del grupo. Próxima: <b contenteditable="true" spellcheck="false" id="fecha">${esc(DATOS.fecha)}</b></p></div>
      <div class="vidrio tarjeta" style="height:220px"><h3>Entre reuniones</h3><p>Cada equipo avanza a su ritmo. La IA coordinadora resume lo hecho antes de cada reunión.</p></div>
      <div class="vidrio tarjeta" style="height:220px"><h3>Dónde hablamos</h3><p>Los avisos, en el grupo de siempre. El trabajo, en los issues: así no se pierde.</p></div>
      <div class="vidrio tarjeta" style="height:220px"><h3>Deberes (opcionales)</h3><p>Quien no tenga ficha, que la haga en casa. Los responsables revisan las de su equipo.</p></div></div>`,
  init(s) { const f = s.root.querySelector('#fecha'); f.addEventListener('input', () => { DATOS.fecha = f.textContent.trim(); guardarDatos(); }); },
});

escena({
  id: 'gracias', titulo: 'Gracias',
  notas: ['«Hoy hemos empezado algo que a las cinco de la tarde no existía». Foto de grupo delante de la pantalla. Deja el QR del repositorio visible mientras la gente recoge.'],
  html: `<div class="abs" style="left:128px;top:280px;width:900px"><h1 class="mega palabras">Gracias</h1>
      <p class="sub" data-p="0" data-d=".5" style="margin-top:30px">Hoy hemos empezado algo que a las cinco de la tarde no existía.</p>
      <div class="fila" data-p="0" data-d=".9" style="margin-top:56px;gap:30px"><div class="qr" style="width:230px;height:230px;padding:18px"><img src="comun/qr-repo.svg" alt="QR del repositorio"></div>
        <div><p class="etq">El proyecto</p><p class="mono" style="font-size:24px;margin:10px 0 0">github.com/${REPO}</p></div></div></div>`,
  dibuja(ctx, s, D) {
    const N = Math.max(60, DATOS.resumen[0] + DATOS.resumen[2] + DATOS.resumen[3]);
    D.constelacion(1440, 520, Math.min(N, 200), s.t, { llegada: i => .2 + i / 12, r0: 130, dr: 44 });
  },
});

arrancar('taller', { pie: 'Taller · Construimos juntos con IA' });
