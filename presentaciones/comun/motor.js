/* Motor de presentaciones · una imagen viva por idea.
   Cada escena: { id, titulo, pasos, notas[], clase, html, init(s), alPaso(s), dibuja(ctx, s), tecla(s, e) }
   - html: capa de texto (fuente de la marca, nítida). Lo que lleva data-p="n" aparece en el paso n.
   - dibuja: lienzo 1920 × 1080 que se repinta cada fotograma con s.t (segundos en la escena) y s.tp (segundos en el paso).
   Teclas: → / espacio / clic avanzan · ← retrocede · N notas · O vista general · F pantalla completa · H ayuda */
(function () {
  const W = 1920, H = 1080;
  const C = { papel: '#F2F3F6', tinta: '#181A22', tinta2: '#5C606C', linea: '#CDD1DC', azul: '#2955B9', azulOsc: '#1A3E9E',
    azulClaro: '#7E9DE6', naranja: '#F18F4B', naranjaOsc: '#C9561A', ok: '#2E9E6A', blanco: '#FFFFFF' };
  const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
  const FUENTE = '"Paco Ensayo", Arial, sans-serif';

  // ---------- utilidades de tiempo y curvas ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const P = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    out: k => 1 - (1 - k) ** 3,
    in: k => k * k * k,
    inOut: k => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
    back: k => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; },
  };
  const entra = (t, t0, d = .5) => E.back(P(t, t0, t0 + d));
  const sale = (t, t1, d = .3) => E.in(P(t, t1, t1 + d));
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const mezcla = (c1, c2, k) => { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };

  // ---------- estado ----------
  const escenas = [];
  let mazo = 'presentacion', idx = 0, est = null, trans = null, alfaBase = 1;
  let cv, ctx, capa, escenario, DPR = 1;
  const ahora = () => performance.now() / 1000;

  // ---------- ayudantes de dibujo (lienzo) ----------
  const D = {
    ga(a) { ctx.globalAlpha = alfaBase * clamp(a); },
    texto(str, x, y, o = {}) {
      ctx.font = `${o.peso || 400} ${o.tam || 28}px ${o.mono ? MONO : FUENTE}`;
      ctx.fillStyle = o.color || C.tinta; ctx.textAlign = o.alinear || 'left'; ctx.textBaseline = o.base || 'middle';
      ctx.fillText(str, x, y);
    },
    caja(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); },
    vidrio(x, y, w, h, r = 32, a = 1) {
      ctx.save(); D.ga(a);
      ctx.shadowColor = 'rgba(24,26,34,.22)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
      D.caja(x, y, w, h, r); ctx.fillStyle = 'rgba(255,255,255,.74)'; ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
      D.caja(x + .5, y + .5, w - 1, h - 1, r); ctx.strokeStyle = 'rgba(24,26,34,.06)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    },
    capsula(x, y, w, h, tono = 'azul', a = 1) {
      const g = ctx.createLinearGradient(x, y, x + w * .4, y + h);
      if (tono === 'azul') { g.addColorStop(0, 'rgba(72,111,198,.96)'); g.addColorStop(1, 'rgba(22,53,130,.98)'); }
      else if (tono === 'naranja') { g.addColorStop(0, 'rgba(247,166,110,.98)'); g.addColorStop(1, 'rgba(224,112,48,.98)'); }
      else if (tono === 'verde') { g.addColorStop(0, '#4CBB89'); g.addColorStop(1, '#23835A'); }
      else { g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); }
      ctx.save(); D.ga(a); ctx.shadowColor = tono === 'azul' ? 'rgba(32,73,166,.35)' : tono === 'naranja' ? 'rgba(224,112,48,.35)' : 'rgba(24,26,34,.2)';
      ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; D.caja(x, y, w, h, h / 2); ctx.fillStyle = g; ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    },
    punto(x, y, r, color, a = 1) { ctx.save(); D.ga(a); ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.restore(); },
    anillo(x, y, r, color, ancho = 3, a = 1) { ctx.save(); D.ga(a); ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.stroke(); ctx.restore(); },
    linea(x1, y1, x2, y2, color = C.linea, ancho = 3, k = 1, a = 1, guiones) {
      ctx.save(); D.ga(a); ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round'; if (guiones) ctx.setLineDash(guiones);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); ctx.stroke(); ctx.restore();
    },
    // curva cuadrática dibujada hasta k
    curva(x1, y1, cx, cy, x2, y2, color, ancho = 3, k = 1, a = 1) {
      ctx.save(); D.ga(a); ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1);
      const n = 40; for (let i = 1; i <= n * k; i++) { const u = i / n; ctx.lineTo((1 - u) ** 2 * x1 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * cy + u * u * y2); }
      ctx.stroke(); ctx.restore();
    },
    enCurva(x1, y1, cx, cy, x2, y2, u) { return [(1 - u) ** 2 * x1 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * cy + u * u * y2]; },
    // girasol: semilla n en ángulo n·φ y radio c·√n (filotaxis de Vogel)
    girasol(cx, cy, n, c, o = {}) {
      const ang = (o.angulo ?? 137.508) * Math.PI / 180, total = o.total || n, rot = o.rot || 0;
      for (let i = 1; i <= n; i++) {
        const a = i * ang + rot, r = c * Math.sqrt(i), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        const pop = o.pop ? o.pop(i) : 1; if (pop <= 0) continue;
        const k = i / total, col = o.color ? o.color(i, k) : mezcla(C.azul, C.naranja, k);
        D.punto(x, y, (o.tam || c * .42) * (.55 + .45 * Math.sqrt(k)) * pop, col, o.alfa ?? 1);
      }
    },
    posGirasol(cx, cy, i, c, angulo = 137.508, rot = 0) { const a = i * angulo * Math.PI / 180 + rot, r = c * Math.sqrt(i); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; },
    flecha(x1, y1, x2, y2, color = C.tinta2, ancho = 3, k = 1, a = 1) {
      const x = lerp(x1, x2, k), y = lerp(y1, y2, k); D.linea(x1, y1, x2, y2, color, ancho, k, a);
      if (k < .05) return; const ang = Math.atan2(y2 - y1, x2 - x1), s = 14;
      ctx.save(); D.ga(a); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x - s * Math.cos(ang - .45), y - s * Math.sin(ang - .45)); ctx.lineTo(x - s * Math.cos(ang + .45), y - s * Math.sin(ang + .45)); ctx.fill(); ctx.restore();
    },
    // el proyecto: la IA coordinadora en el centro y las aportaciones (puntos) que llegan y se quedan orbitando en anillos.
    // o.llegada(i) → segundo en que nace la aportación i · colores por perfil (verde explorador, azul creador, naranja desarrollador)
    constelacion(cx, cy, n, t, o = {}) {
      const r0 = o.r0 || 140, dr = o.dr || 44, tam = o.tam || 9, cap = r => 10 + r * 7;
      const cols = [C.azul, C.azul, C.naranja, C.ok, C.azul, C.naranja];
      let ring = 0, j = 0, usados = 0;
      for (let i = 0; i < n; i++) {
        if (j >= cap(ring)) { ring++; j = 0; }
        const R = r0 + ring * dr, giro = t * (.08 / (1 + ring * .35)) * (ring % 2 ? 1 : -1);
        const a = (j + (ring % 2) * .5) / cap(ring) * Math.PI * 2 + giro + ring * .37;
        const tx = cx + R * Math.cos(a), ty = cy + R * Math.sin(a) * (o.achatar || 1);
        const nace = o.llegada ? o.llegada(i) : 0, k = E.out(P(t, nace, nace + 1.3));
        if (k > 0) {
          const a0 = a - 1.4, sx = cx + 1100 * Math.cos(a0), sy = cy + 700 * Math.sin(a0);
          const [x, y] = k < 1 ? D.enCurva(sx, sy, cx + (R + 260) * Math.cos(a - .5), cy + (R + 200) * Math.sin(a - .5), tx, ty, k) : [tx, ty];
          if (k > .75 && k < 1) D.linea(cx, cy, x, y, C.azulClaro, 1.5, 1, (1 - k) * 4 * .5);
          D.punto(x, y, tam * (k < 1 ? .8 : 1), cols[(i * 7 + ring) % cols.length], k < 1 ? .9 : 1);
          usados = ring;
        }
        j++;
      }
      for (let r = 0; r <= usados; r++) D.anillo(cx, cy, r0 + r * dr, C.linea, 1.5, .55);
      D.orbe(cx, cy, o.ro || 70, t);
    },
    // orbe de la IA: esfera de vidrio con el degradado azul → naranja que gira y respira
    orbe(x, y, r, t, a = 1) {
      ctx.save(); D.ga(a);
      for (let i = 3; i >= 1; i--) D.anillo(x, y, r + i * 16 + 6 * Math.sin(t * 1.6 + i), i % 2 ? C.azul : C.naranja, 2, a * (.22 - i * .05));
      const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(.25, 'rgba(126,157,230,.95)'); g.addColorStop(.7, 'rgba(41,85,185,.95)'); g.addColorStop(1, 'rgba(26,62,158,1)');
      ctx.shadowColor = 'rgba(41,85,185,.45)'; ctx.shadowBlur = 60; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      for (let i = 0; i < 3; i++) { const ang = t * (.5 + i * .23) + i * 2.1, px = x + Math.cos(ang) * r * .45, py = y + Math.sin(ang * 1.3) * r * .4;
        const gg = ctx.createRadialGradient(px, py, 0, px, py, r * .8); gg.addColorStop(0, i === 1 ? 'rgba(241,143,75,.75)' : 'rgba(160,190,255,.55)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(x - r * .3, y - r * .5, r * .42, r * .2, -.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
      ctx.restore();
    },
    // cursor de mano en arco (nunca en línea recta), con pulsación
    cursor(x, y, pulsa = 0, a = 1) {
      ctx.save(); D.ga(a); ctx.translate(x, y); const s = 1 - .12 * Math.sin(Math.PI * clamp(pulsa)); ctx.scale(s * 1.5, s * 1.5);
      if (pulsa > 0 && pulsa < 1) { D.anillo(0, 0, 10 + 26 * pulsa, C.azul, 2.5 / 1.5, 1 - pulsa); }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(5.5, 17); ctx.lineTo(9.5, 26); ctx.lineTo(13, 24.5); ctx.lineTo(9, 15.8); ctx.lineTo(16.5, 15.8); ctx.closePath();
      ctx.fillStyle = C.tinta; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill(); ctx.restore();
    },
    arco(t, t0, d, [x0, y0], [x1, y1], curva = .18) {
      const k = E.inOut(P(t, t0, t0 + d)), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const cx = (x0 + x1) / 2 - dy * curva, cy = (y0 + y1) / 2 + dx * curva;
      return [(1 - k) ** 2 * x0 + 2 * (1 - k) * k * cx + k * k * x1, (1 - k) ** 2 * y0 + 2 * (1 - k) * k * cy + k * k * y1];
    },
  };

  // Personas: puntos con muelle que persiguen un destino (se reutilizan entre escenas)
  function Personas(n, semilla = 7) {
    const r = rng(semilla); const lista = [];
    for (let i = 0; i < n; i++) lista.push({ x: W / 2 + (r() - .5) * 1400, y: H / 2 + (r() - .5) * 800, vx: 0, vy: 0, tx: W / 2, ty: H / 2, color: C.azul, r: 9, fase: r() * 6.28, sem: r() });
    return {
      lista, r,
      paso(dt, rigidez = 28, amort = 9) {
        dt = Math.min(dt, 1 / 30);
        for (const p of lista) { const ax = (p.tx - p.x) * rigidez - p.vx * amort, ay = (p.ty - p.y) * rigidez - p.vy * amort; p.vx += ax * dt; p.vy += ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      },
      dibuja(t, a = 1) { for (const p of lista) { const deriva = Math.sin(t * 1.3 + p.fase) * 2.5; D.punto(p.x, p.y + deriva, p.r, p.color, a * (p.alfa ?? 1)); if (p.anillo) D.anillo(p.x, p.y + deriva, p.r + 9 + 2 * Math.sin(t * 4 + p.fase), p.anillo, 3, a); } },
    };
  }

  // ---------- capturas reales ----------
  // La captura se ajusta entera a la ventana del navegador (sin zoom ni recortes). Las marcas son contornos FUERA del elemento;
  // el resto se oscurece un poco y el elemento marcado se vuelve a pintar a plena luz encima del velo. Nada tapa la interfaz.
  // marcas: [[x, y, w, h, tipo]] en % de la captura · tipo: '' (naranja: púlsalo), 'azul' (fíjate), 'aviso' (rojo: no lo toques)
  const NAV = { x: 600, y: 140, w: 1192, h: 772 };
  function lamina(archivo, o = {}, cw = NAV.w, ch = NAV.h - 52) {
    const iw = o.iw || 1277, ih = o.ih || 768, k = Math.min(cw / iw, ch / ih), w = iw * k, h = ih * k, x = (cw - w) / 2, y = (ch - h) / 2;
    const src = `comun/capturas/${archivo}`, m = o.marcas || [];
    const luces = m.map(([mx, my, mw, mh]) => { const lx = mx / 100 * w, ly = my / 100 * h, lw = mw / 100 * w, lh = mh / 100 * h;
      return `<div class="luz" style="left:${lx}px;top:${ly}px;width:${lw}px;height:${lh}px"><img src="${src}" alt="" style="left:${-lx}px;top:${-ly}px;width:${w}px;height:${h}px"></div>`; }).join('');
    return `<div class="lamina" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">
      <img src="${src}" alt="Captura real de GitHub">${m.length ? '<i class="velo"></i>' : ''}${luces}
      ${m.map(([mx, my, mw, mh, tipo]) => `<i class="marca ${tipo || ''}" style="left:${mx}%;top:${my}%;width:${mw}%;height:${mh}%"></i>`).join('')}</div>`;
  }
  function navegador(url, hojas, caja = NAV) {
    return `<div class="abs navegador" data-p="0" data-d=".2" style="left:${caja.x}px;top:${caja.y}px;width:${caja.w}px;height:${caja.h}px"><div class="barra-nav"><i></i><i></i><i></i><span class="mono">${url}</span></div>
      <div class="ventana">${hojas.map((h, i) => `<div class="hoja" data-solo="${h.pasos || i}">${lamina(h.archivo, h, caja.w, caja.h - 52)}</div>`).join('')}</div></div>`;
  }
  // columna de texto a la izquierda de una captura: ceja, título y un bloque por paso (con leyenda de colores)
  function columnaCaptura(ceja, titulo, pasos, claseCeja = '') {
    const ley = { '': 'Púlsalo', azul: 'Fíjate aquí', aviso: 'No lo toques' };
    return `<div class="col-captura"><p class="ceja ${claseCeja}" data-p="0">${ceja}</p><h1 class="palabras">${titulo}</h1></div>
      ${pasos.map((p, i) => `<div class="paso-captura" data-solo="${i}"><span class="capsula azul" style="font-size:22px">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p>
        ${p[3] ? `<div class="leyenda">${p[3].map(([tipo, txt]) => `<span><i class="${tipo}"></i>${txt || ley[tipo]}</span>`).join('')}</div>` : ''}</div>`).join('')}`;
  }

  // ---------- capa DOM ----------
  function prepararPalabras(root) {
    root.querySelectorAll('.palabras').forEach(el => {
      let i = 0; const paso = el.dataset.gap ? +el.dataset.gap : .07;
      const recorrer = nodo => {
        [...nodo.childNodes].forEach(ch => {
          if (ch.nodeType === 3) {
            const frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach(tr => {
              if (!tr) return; if (/^\s+$/.test(tr)) { frag.appendChild(document.createTextNode(tr)); return; }
              const s = document.createElement('span'); s.className = 'w'; s.textContent = tr; s.style.setProperty('--dw', (i++ * paso).toFixed(2) + 's'); frag.appendChild(s);
            });
            ch.replaceWith(frag);
          } else if (ch.nodeType === 1 && !ch.classList.contains('w')) {
            if (ch.classList.contains('capsula') || ch.classList.contains('tachable') || ch.classList.contains('bloque')) { ch.classList.add('w'); ch.style.setProperty('--dw', (i++ * paso).toFixed(2) + 's'); }
            else recorrer(ch);
          }
        });
      };
      recorrer(el);
    });
    root.querySelectorAll('.cascada').forEach(el => {
      const base = el.dataset.p ?? '0', gap = el.dataset.gap ? +el.dataset.gap : .08, d0 = el.dataset.d ? +el.dataset.d : 0;
      [...el.children].forEach((ch, i) => { if (ch.dataset.p === undefined) ch.dataset.p = base; ch.style.setProperty('--d', (d0 + i * gap).toFixed(2) + 's'); });
      delete el.dataset.p;
    });
    root.querySelectorAll('[data-d]').forEach(el => { if (!el.classList.contains('cascada')) el.style.setProperty('--d', el.dataset.d + 's'); });
  }
  function aplicarPaso(s) {
    s.root.querySelectorAll('[data-p]').forEach(el => el.classList.toggle('on', +el.dataset.p <= s.paso));
    s.root.querySelectorAll('[data-solo]').forEach(el => el.classList.toggle('on', el.dataset.solo.split(',').map(Number).includes(s.paso)));
    s.root.querySelectorAll('.palabras:not([data-p]):not([data-solo])').forEach(el => el.classList.add('on'));
    s.root.dataset.paso = s.paso;
  }

  // Contador que rueda hasta su valor en ≈ 1 s (nunca salta)
  function contar(el, valor, dur = 1) {
    const desde = el.dataset.valor !== undefined ? +el.dataset.valor : (parseFloat(el.textContent.replace(/\./g, '')) || 0), t0 = ahora(); el.dataset.valor = valor;
    const fmt = v => Math.round(v).toLocaleString('es-ES');
    (function tick() { const k = E.out(P(ahora(), t0, t0 + dur)); el.textContent = fmt(lerp(desde, valor, k)); if (k < 1) requestAnimationFrame(tick); })();
  }

  // ---------- ciclo de escenas ----------
  function crear(i, paso = 0) {
    const def = escenas[i]; const root = document.createElement('section');
    root.className = 'escena ' + (def.clase || ''); root.innerHTML = typeof def.html === 'function' ? def.html() : (def.html || '');
    prepararPalabras(root);
    const s = { def, root, i, paso: 0, t: 0, tp: 0, inicio: ahora(), inicioPaso: ahora(), d: {}, pasos: def.pasos || 1 };
    capa.appendChild(root); def.init && def.init(s);
    s.paso = Math.min(paso, s.pasos - 1);
    requestAnimationFrame(() => requestAnimationFrame(() => { aplicarPaso(s); def.alPaso && def.alPaso(s, true); }));
    document.body.classList.toggle('oscuro', !!def.oscuro);
    return s;
  }
  function ir(i, paso = 0) {
    i = clamp(i, 0, escenas.length - 1); if (est && i === est.i && paso === est.paso) return;
    if (est) { const viejo = est; viejo.root.classList.add('sale'); setTimeout(() => viejo.root.remove(), 520); trans = { viejo, t0: ahora() }; viejo.def.salir && viejo.def.salir(viejo); }
    idx = i; est = crear(i, paso); guardar(); pintarUI();
  }
  function cambiarPaso(n) { est.paso = n; est.inicioPaso = ahora(); aplicarPaso(est); est.def.alPaso && est.def.alPaso(est, false); guardar(); pintarUI(); }
  function siguiente() { if (est.paso < est.pasos - 1) cambiarPaso(est.paso + 1); else if (idx < escenas.length - 1) ir(idx + 1); }
  function anterior() { if (est.paso > 0) cambiarPaso(est.paso - 1); else if (idx > 0) ir(idx - 1, (escenas[idx - 1].pasos || 1) - 1); }
  function guardar() { try { localStorage.setItem('pos-' + mazo, JSON.stringify([idx, est.paso])); } catch (e) { } history.replaceState(null, '', '#' + (idx + 1)); }

  function dibujar(s, T, alfa, escala) {
    if (!s.def.dibuja) return;
    s.t = T - s.inicio; s.tp = T - s.inicioPaso; alfaBase = alfa;
    ctx.save(); ctx.globalAlpha = alfa;
    const z = escala * (1 + .014 * E.inOut(P(s.t, 0, 30)));          // cámara: micro-acercamiento continuo
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    try { s.def.dibuja(ctx, s, D); } catch (e) { console.error(s.def.id, e); }
    ctx.restore(); alfaBase = 1;
  }
  let ultimo = ahora();
  function bucle() {
    requestAnimationFrame(bucle);
    const T = ahora(); const dt = T - ultimo; ultimo = T; if (est) est.dt = dt; if (trans) trans.viejo.dt = dt;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    if (trans) { const k = E.inOut(P(T, trans.t0, trans.t0 + .7)); dibujar(trans.viejo, T, 1 - k, 1 + .06 * k); if (k >= 1) trans = null; }
    if (est) dibujar(est, T, trans ? E.inOut(P(T, trans.t0 + .12, trans.t0 + .8)) : 1, trans ? lerp(.97, 1, E.out(P(T, trans.t0, trans.t0 + .8))) : 1);
  }
  function ajustar() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    escenario.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
    DPR = Math.min(2.5, (devicePixelRatio || 1) * s); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }

  // ---------- interfaz del ponente ----------
  let ui = {};
  const reloj0 = { t: null };
  function pintarUI() {
    if (!est) return;
    const notas = est.def.notas || []; const n = notas[est.paso] ?? notas[notas.length - 1] ?? '';
    const min = reloj0.t ? Math.floor((ahora() - reloj0.t) / 60) : 0;
    const hora = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    ui.notas.innerHTML = `<p>${n}</p><div class="meta">${idx + 1} / ${escenas.length} · paso ${est.paso + 1}/${est.pasos}<br>${est.def.titulo || ''}<br>${hora} · ${min} min</div>`;
    ui.progreso.style.width = ((idx + (est.paso + 1) / est.pasos) / escenas.length * 100) + '%';
    if (ui.vista.classList.contains('ver')) pintarVista();
  }
  function pintarVista() {
    ui.vista.innerHTML = escenas.map((e, i) => `<button data-i="${i}" class="${i === idx ? 'actual' : ''}"><span>${String(i + 1).padStart(2, '0')}</span>${e.titulo || e.id}</button>`).join('');
    ui.vista.querySelectorAll('button').forEach(b => b.onclick = () => { ui.vista.classList.remove('ver'); ir(+b.dataset.i); });
  }
  function aviso(txt) { ui.aviso.textContent = txt; ui.aviso.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => ui.aviso.classList.remove('ver'), 1600); }

  function teclas(e) {
    if (e.target.closest && e.target.closest('[contenteditable]')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (!reloj0.t) reloj0.t = ahora();
    if (est.def.tecla && est.def.tecla(est, e)) { e.preventDefault(); return; }
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); siguiente(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); anterior(); }
    else if (k === 'Home') ir(0); else if (k === 'End') ir(escenas.length - 1);
    else if (k === 'n' || k === 'N') { ui.notas.classList.toggle('ver'); pintarUI(); }
    else if (k === 'o' || k === 'O' || k === 'Escape') { ui.vista.classList.toggle('ver'); if (ui.vista.classList.contains('ver')) pintarVista(); }
    else if (k === 'f' || k === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); }
    else if (k === 'h' || k === 'H' || k === '?') ui.ayuda.classList.toggle('ver');
  }

  function arrancar(nombre, opciones = {}) {
    mazo = nombre;
    const firma = opciones.firma ?? 'Paco Gil de Montes';
    document.body.insertAdjacentHTML('afterbegin', `<div id="fondo"><i class="mancha a"></i><i class="mancha b"></i><i class="reticula"></i></div>
      <div id="escenario"><canvas id="lienzo"></canvas><div id="capa"></div>
        <div id="firma"><span class="nombre">${firma}</span>${opciones.pie ? `<span class="pie">${opciones.pie}</span>` : ''}</div></div>
      <div id="notas"></div><div id="vista"></div><div id="progreso"></div><div id="aviso"></div>
      <div id="ayuda"><b>→ · espacio · clic</b><span>siguiente</span><b>←</b><span>anterior</span><b>N</b><span>notas del ponente</span><b>O</b><span>vista general</span><b>F</b><span>pantalla completa</span><b>H</b><span>esta ayuda</span></div>`);
    document.body.classList.add('cargando');
    escenario = document.getElementById('escenario'); cv = document.getElementById('lienzo'); ctx = cv.getContext('2d'); capa = document.getElementById('capa');
    ui = { notas: document.getElementById('notas'), vista: document.getElementById('vista'), ayuda: document.getElementById('ayuda'), progreso: document.getElementById('progreso'), aviso: document.getElementById('aviso') };
    addEventListener('resize', ajustar); ajustar();
    addEventListener('keydown', teclas);
    escenario.addEventListener('click', e => { if (e.target.closest('[contenteditable],a,button,.interactivo')) return; if (!reloj0.t) reloj0.t = ahora(); siguiente(); });
    let quieto; addEventListener('mousemove', () => { document.body.classList.remove('raton-oculto'); clearTimeout(quieto); quieto = setTimeout(() => document.body.classList.add('raton-oculto'), 2200); });
    setInterval(pintarUI, 15000);
    const pesos = [300, 400, 500, 700].map(w => document.fonts.load(`${w} 40px "Paco Ensayo"`));
    Promise.all(pesos).catch(() => { }).then(() => {
      document.body.classList.remove('cargando');
      let inicio = 0, paso = 0;
      const h = location.hash.slice(1);
      if (h === 'reanudar') { try { const [i] = JSON.parse(localStorage.getItem('pos-' + mazo)); inicio = i + 1; } catch (e) { } }
      else if (/^\d+$/.test(h)) inicio = +h - 1;
      else { try { [inicio, paso] = JSON.parse(localStorage.getItem('pos-' + mazo)) || [0, 0]; } catch (e) { } }
      ir(clamp(inicio, 0, escenas.length - 1), paso || 0); requestAnimationFrame(bucle);
    });
  }

  Object.assign(window, { W, H, C, MONO, FUENTE, P, E, lerp, clamp, entra, sale, rng, mezcla, rgba, D, Personas, contar, aviso, lamina, navegador, columnaCaptura,
    escena: o => (escenas.push(o), o), arrancar, irA: ir, siguiente, anterior, escenasLista: escenas, getCtx: () => ctx });
})();
