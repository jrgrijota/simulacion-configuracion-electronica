// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «CONFIGURACIÓN ELECTRÓNICA»
//  Pasados del boceto aprobado (capturas/escena-configuracion/boceto.html)
//  a trazados sobre el lienzo de p5, con las mismas coordenadas (escritorio
//  1330 × 680). Perspectiva única: todo de frente y plano (escalera, tabla,
//  diagrama de Moeller). El volumen sale de biseles, brillos y sombras de
//  tinta, no de perspectiva. Usa forma(), R(), E(), T() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

// Colores del boceto (los objetos no cambian con el tema)
const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a',
    paper: '#d6e6f3', paperInk: '#24323f', E: '#6cb8ff', ERR: '#ff9b5a', OK: '#5fd49a', nucleo: '#ff8f7f',
};
const INK = CO.ink;
// Colores de bloque (fijos en los cuatro temas: son la «tinta» de la tabla)
const BL = { s: '#ff8f9a', p: '#ffb35c', d: '#79b6ff', f: '#5fd49a' };
const BLo = { s: '#c2475a', p: '#b9680f', d: '#2f6fb8', f: '#1f8a55' };   // versión oscura (texto sobre papel)

Object.assign(GR, {
    focoE:    ['r', [0.55, 0.45, 0.65], [[0, 'rgba(45,119,173,.55)'], [1, 'rgba(45,119,173,0)']]],
    vidrio:   ['l', [0, 0, 0, 1], [[0, '#1d4a70'], [0.55, '#123756'], [1, '#0c2840']]],
    vidrioOk: ['l', [0, 0, 0, 1], [[0, '#245a86'], [1, '#143e60']]],
    estanteCuerpo: ['l', [0, 0, 1, 0], [[0, 'rgba(120,180,230,0)'], [0.12, 'rgba(120,180,230,.28)'], [0.88, 'rgba(120,180,230,.28)'], [1, 'rgba(120,180,230,0)']]],
    energia:  ['l', [0, 0, 0, 1], [[0, 'rgba(150,110,255,.20)'], [0.5, 'rgba(60,120,200,.05)'], [1, 'rgba(0,200,255,.10)']]],
    estante:  ['l', [0, 0, 1, 0], [[0, 'rgba(159,214,255,0)'], [0.15, 'rgba(159,214,255,.55)'], [0.85, 'rgba(159,214,255,.55)'], [1, 'rgba(159,214,255,0)']]],
    eBola:    ['r', [0.35, 0.3, 0.75], [[0, '#e6f4ff'], [0.45, '#6cb8ff'], [1, '#2a6fb0']]],
    modBg:    ['r', [0.45, 0.4, 0.7], [[0, '#1a2e44'], [1, '#0d1824']]],
    nubeO:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(108,184,255,.55)'], [0.6, 'rgba(108,184,255,.18)'], [1, 'rgba(108,184,255,0)']]],
    halo:     ['r', [0.5, 0.5, 0.5], [[0, 'rgba(108,184,255,.6)'], [0.5, 'rgba(108,184,255,.25)'], [1, 'rgba(108,184,255,0)']]],
});

// Atajos
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
// Dibujos que se repiten idénticos muchas veces (un electrón, una cajita de vidrio, un estante): se pintan una vez
// en un lienzo aparte y luego solo se copian, ajustados al píxel. fn dibuja con el origen en la esquina de la
// caja w × h; mg es el margen de alrededor (sombras, trazos). Con el lienzo girado o a otra escala, se dibuja directo.
const SPRITES = new Map();
function olvidarSprites() { SPRITES.clear(); if (typeof TABLA_C !== 'undefined') TABLA_C.clave = ''; }
function sprite(clave, x, y, w, h, mg, fn) {
    const ctx = cx2(), t = ctx.getTransform();
    if (CTX_FUERA || t.b || t.c || t.a !== 1 || t.d !== 1) { ctx.save(); ctx.translate(x, y); try { fn(); } finally { ctx.restore(); } return; }
    const k = clave + '|' + temaActual();
    let c = SPRITES.get(k);
    if (!c) {
        if (SPRITES.size > 300) SPRITES.clear();
        c = document.createElement('canvas'); c.width = Math.ceil(w + 2 * mg); c.height = Math.ceil(h + 2 * mg);
        const g = c.getContext('2d'); g.translate(mg, mg);
        CTX_FUERA = g; try { fn(); } finally { CTX_FUERA = null; }
        SPRITES.set(k, c);
    }
    ctx.drawImage(c, Math.round(t.e + x - mg) - t.e, Math.round(t.f + y - mg) - t.f);
}
function gen(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const sombra = () => THEME.fun;
// Temas oscuros (Pizarra y alto contraste): colores vivos; en los claros, la versión oscura
const OSC = () => { const t = temaActual(); return t === 'pizarra' || t === 'contraste'; };

// ═════════ PIEZAS DEL BOCETO ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (sombra()) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (sombra()) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: sombra() ? INK : THEME.paperLine, sw: sombra() ? 2.5 : 1.5 });
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => [x2 - hd * Math.cos(a + t), y2 - hd * Math.sin(a + t)];
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a);
    const pu = P([x2, y2], p(0.45), p(-0.45));
    if (borde) { forma(`M${x1} ${y1}L${ex} ${ey}`, { s: INK, sw: w + 3.5, lc: 'round' }); forma(pu, { f: INK, s: INK, sw: 3.5, lj: 'round' }); }
    forma(`M${x1} ${y1}L${ex} ${ey}`, { s: col, sw: w, lc: 'round' });
    forma(pu, { f: col, s: col, sw: 1, lj: 'round' });
}
// Etiqueta en píldora oscura con borde de color (rótulos sobre la escena)
function etiqueta(x, y, t, col, an = 'middle', fs = 16) {
    const w = ancho(t, fs) + 20, h = letraLegible(fs) + 11;
    const x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    if (sombra()) forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: INK });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: OSC() ? '#0f2338' : THEME.panelBg, s: col, sw: 2 });
    T(x0 + w / 2, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: OSC() ? col : THEME.text });
    return w;
}
// Sello de papel del momento clave (¡4s ANTES QUE 3d!, ¡GAS NOBLE!…), girado −5°
function selloPapel(x, y, t, sub, t0, m) {
    const fsT = m ? 19 : 23, fsS = m ? 13 : 15;
    const w = Math.max(m ? 250 : 316, ancho(t, fsT) + 50, ancho(sub, fsS, 600) + 40), h = m ? 70 : 82;
    const e = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * Math.PI / 180, s: e }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + (m ? 32 : 38), t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + (m ? 56 : 63), sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
// Subnivel con número arriba (superíndice). Devuelve el ancho.
function Tsup(x, y, base, sup, o = {}) {
    const fs = o.fs || 17, fsSup = (o.fija ? fs : letraLegible(fs)) * 0.66;
    const oo = Object.assign({}, o, { a: 'start' }), os = Object.assign({}, oo, { fs: fsSup, fija: true });
    const w1 = anchoT(base, oo), w2 = sup === '' || sup == null ? 0 : anchoT(String(sup), os);
    let xx = o.a === 'end' ? x - w1 - w2 : o.a === 'middle' ? x - (w1 + w2) / 2 : x;
    T(xx, y, base, oo);
    if (w2) T(xx + w1 + 0.5, y - (o.fija ? fs : letraLegible(fs)) * 0.42, String(sup), os);
    return w1 + w2;
}
// Configuración escrita: 1s² 2s² 2p⁶ … con el último subnivel en su color de bloque
function cfgTexto(x, y, lista, fs, col, marca, medir) {
    let xx = x;
    lista.forEach(([sb, n], i) => {
        const last = i === lista.length - 1;
        const o = { fs, w: last ? 700 : 600, c: last ? (marca || (OSC() ? BL : BLo)[sb[1]]) : col };
        if (medir) { const fsS = letraLegible(fs) * 0.66; xx += anchoT(sb, o) + anchoT(String(n), Object.assign({}, o, { fs: fsS, fija: true })) + 0.5; }
        else xx += Tsup(xx, y, sb, n, o);
        xx += anchoT(' ', o) * 1.1;
    });
    return xx - x;
}
const anchoCfg = (lista, fs) => cfgTexto(0, 0, lista, fs, '', null, true);

// ═════════ ESCALERA DE ENERGÍA (protagonista) ═════════
// Cajita de vidrio: biseles, brillo arriba y sombra de tinta
function cajaVidrio(x, y, w, h, o = {}) {
    sprite('caja' + [w, h, !!o.lleno, o.tinte || '', o.borde || ''], x, y, w, h, 7, () => cajaVidrio_(0, 0, w, h, o));
}
function cajaVidrio_(x, y, w, h, o) {
    forma(R(x + 2, y + 4, w, h, 9), { f: INK, op: 0.6 });
    forma(R(x, y, w, h, 9), { f: o.lleno ? 'g:vidrioOk' : 'g:vidrio', bb: [x, y, w, h], s: INK, sw: 3.5 });
    if (o.tinte) {                           // el color del bloque une la escalera con la tabla
        if (o.lleno) forma(R(x + 2, y + 2, w - 4, h - 4, 7), { f: o.tinte, op: 0.13 });
        recortar(R(x + 2, y + 2, w - 4, h - 4, 7), () => forma(R(x, y + h - 6.5, w, 6, 0), { f: o.tinte, op: o.lleno ? 0.9 : 0.4 }));
    }
    forma(R(x + 1.5, y + 1.5, w - 3, h - 3, 7.5), { s: o.borde || '#d8efff', so: o.borde ? 1 : 0.55, sw: o.borde ? 2.6 : 1.4 });
    forma(R(x + 5, y + 4, w * 0.34, 4, 2), { f: '#fff', op: 0.3 });
}
// Media flecha (arpón) del espín, como en los libros
function espin(x, y, arriba, col = CO.E, h = 28, sw = 3.6) {
    const y1 = arriba ? y + h / 2 : y - h / 2, y2 = arriba ? y - h / 2 : y + h / 2, d = arriba ? 1 : -1;
    const p = `M${x} ${y1}L${x} ${y2}L${x + (arriba ? -8 : 8) * h / 28} ${y2 + d * 10 * h / 28}`;
    forma(p, { s: INK, sw: sw + 3.9, lc: 'round', lj: 'round' });
    forma(p, { s: col, sw, lc: 'round', lj: 'round' });
}
function electronBola(x, y, r = 6.8, op = 1) {
    const R2 = r * 2.1;
    grupo({ op }, () => sprite('eBola' + r, x - R2, y - R2, 2 * R2, 2 * R2, 2, () => electronBola_(R2, R2, r)));
}
function electronBola_(x, y, r) {
    circ_(x, y, r * 2.1, { f: 'g:halo', op: 0.55 });
    circ_(x, y + 1.5, r + 1.5, { f: INK, op: 0.5 });
    circ_(x, y, r, { f: 'g:eBola', s: INK, sw: 2 });
    circ_(x - r * 0.32, y - r * 0.35, r * 0.28, { f: '#fff', op: 0.8 });
}
function etqSub(x, y, sb, act, fs = 24) {
    const wL = anchoT(sb[1], { fs, w: 700 });
    T(x - wL, y + 8, sb[0], { fs, w: 700, c: typeof vistaAtomo === 'function' && vistaAtomo() ? colNivel(+sb[0], !OSC()) : act ? THEME.text : THEME.textDim, a: 'end' });
    T(x - wL + 2, y + 8, sb[1], { fs, w: 700, c: OSC() ? BL[sb[1]] : BLo[sb[1]] });
}
// Medidas de una fila: cajas (orbitales) o cápsula (subniveles)
function medidaFila(sb, EG) {
    const n = NORB[sb[1]];
    if (EG.orbitales) {
        const f = sb[1] === 'f' && !EG.coloca, bw = f ? EG.bwF : EG.bw, g = f ? 4 : EG.bg;
        return { bw, g, w: n * bw + (n - 1) * g };
    }
    const cap = CAP[sb[1]], paso = EG.paso;
    return { w: Math.max(54, cap * paso + 14), paso };
}
// Posición del electrón i (0, 1, …) de un subnivel: en cajas, por la regla de Hund
function posElectron(sb, i, y, EG) {
    const M = medidaFila(sb, EG), x0 = EG.x0;
    if (EG.orbitales) {
        const n = NORB[sb[1]], caja_ = i < n ? i : i - n, arriba = i < n;
        return { x: x0 + caja_ * (M.bw + M.g) + M.bw / 2, y, arriba, caja: caja_ };
    }
    return { x: x0 + 15 + i * M.paso, y };
}
// Una fila de la escalera. oc = número de electrones o, en «Colócalos tú», lista por caja ['ud', 'u', '']
function filaEscalera(sb, y, oc, EG, o = {}) {
    const x0 = EG.x0, act = o.actual;
    const ex = x0 - 50, ew = EG.w - x0 + 40, ey = y + EG.bh / 2 + 1, tin = BL[sb[1]];
    sprite('estante' + [ew, !!act, tin], ex, ey - 5, ew, 21, 1, () => {
        const ex = 0, ey = 5;
        if (act) forma(R(ex + 30, ey - 5, ew - 60, 16, 8), { f: 'g:estante', bb: [ex, ey, ew, 16], op: 0.22 });
        forma(R(ex, ey, ew, 7, 0), { f: 'g:estanteCuerpo', bb: [ex, ey, ew, 7], op: act ? 1 : 0.7 });
        recortar(R(ex + ew * 0.12, ey + 4.5, ew * 0.76, 2.5, 0), () => forma(R(ex, ey + 4.5, ew, 2.5, 0), { f: tin, op: act ? 0.75 : 0.4 }));
        forma(R(ex, ey, ew, 1.6, 0), { f: 'g:estante', bb: [ex, ey, ew, 2], op: act ? 1 : 0.7 });
    });
    etqSub(x0 - 14, y, sb, act, EG.fsSub);
    const M = medidaFila(sb, EG), l = sb[1], n = NORB[l];
    let tot = 0;
    if (EG.orbitales) {
        const cajas = Array.isArray(oc) ? oc : Array.from({ length: n }, (_, i) => (oc > i ? 'u' : '') + (oc > n + i ? 'd' : ''));
        const hf = EG.bh;
        for (let i = 0; i < n; i++) {
            const bx = x0 + i * (M.bw + M.g), v = cajas[i] || '';
            const mal = o.mal && o.mal.includes(i), toca = o.toca === i, foco = o.foco === i;
            cajaVidrio(bx, y - hf / 2, M.bw, hf, { tinte: tin, lleno: v.length > 0, borde: mal ? CO.ERR : (toca || foco) ? CO.cyan : null });
            const hE = Math.min(28, hf - 12) * (M.bw < 34 ? 0.92 : 1);
            if (v.includes('u')) espin(bx + (v.length > 1 ? M.bw / 3 : M.bw / 2), y + 1, true, CO.E, hE, M.bw < 34 ? 3.2 : 3.6);
            if (v.includes('d')) espin(bx + (v.length > 1 ? M.bw * 2 / 3 : M.bw / 2), y + 1, false, CO.E, hE, M.bw < 34 ? 3.2 : 3.6);
            if (mal) { circ_(bx + M.bw, y - hf / 2, 10, { f: CO.ERR, s: INK, sw: 2.2 }); T(bx + M.bw, y - hf / 2 + 5.5, '!', { fs: 15, w: 700, a: 'middle', c: INK, fija: true }); }
            tot += v.length;
        }
    } else {
        const cap = CAP[l], hh = 34;
        cajaVidrio(x0, y - hh / 2, M.w, hh, { tinte: tin, lleno: oc > 0, borde: o.toca != null ? CO.cyan : null });
        for (let i = 0; i < cap; i++) {
            const cx = x0 + 15 + i * M.paso;
            if (i < oc) electronBola(cx, y, M.paso * 0.425);
            else forma(E(cx, y, 5.5, 5.5), { s: '#5f86a8', sw: 1.6, dash: [2.5, 2.5] });
        }
        tot = oc;
    }
    if (tot && !o.sinCuenta) Tsup(EG.w - 20, y + 8, sb, tot, { fs: 17, w: 600, c: !EG.orbitales && tot < CAP[l] ? (OSC() ? CO.cam : THEME.change) : THEME.textDim, a: 'end' });
    return M;
}
function ejeEnergia(EG) {
    const top = EG.top, bot = EG.bot;
    forma(`M32 ${bot + 22}V${top - 10}`, { s: INK, sw: 7, lc: 'round', op: sombra() ? 1 : 0 });
    forma(`M32 ${bot + 22}V${top - 8}`, { s: OSC() ? '#8fb3d1' : THEME.axis, sw: 3, lc: 'round' });
    forma(P([32, top - 22], [24, top - 6], [40, top - 6]), { f: OSC() ? '#8fb3d1' : THEME.axis, s: INK, sw: 2 });
    grupo({ x: 22, y: top + 6, rot: -Math.PI / 2 }, () => T(0, 0, i18n.t('más energía · escala no real'), { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true }));
}
function rotuloOscuro(x, y, t, an = 'start') {
    const fs = 15, w = ancho(t, fs, 400, true) + 26, h = 28, x0 = an === 'end' ? x - w : an === 'middle' ? x - w / 2 : x;
    forma(R(x0, y, w, h, h / 2), { f: OSC() ? '#06182a' : THEME.hundido, op: OSC() ? 0.72 : 1 });
    T(x0 + w / 2, y + 19.5, t, { fs, c: OSC() ? '#dcebf6' : THEME.text, a: 'middle', sys: true });
}

// ═════════ TABLA PERIÓDICA ═════════
// TG = { x, y, w, h, cx0, cw, cg, rh, rg, ry0, fh, c0, c1, compacta, fsS }
function celdaXY(Z, TG) {
    const [r, c] = pos(Z);
    if (c < TG.c0 || c > TG.c1) return null;
    const x = TG.cx0 + (c - TG.c0) * (TG.cw + TG.cg);
    if (r <= 7) return [x, TG.ry0 + (r - 1) * (TG.rh + TG.rg), TG.rh];
    return [x, TG.ry0 + 7 * (TG.rh + TG.rg) + 10 + (r - 8) * (TG.fh + 3), TG.fh];
}
// Trama de cada bloque en alto contraste (el color nunca va solo)
function trama(b, x, y, w, h) {
    recortar(R(x, y, w, h, 6), () => {
        if (b === 'p') for (let k = -h; k < w; k += 7) forma(`M${x + k} ${y + h}L${x + k + h} ${y}`, { s: '#000', sw: 1.2, op: 0.45 });
        else if (b === 'd') for (let yy = y + 4; yy < y + h; yy += 6) for (let xx = x + 4; xx < x + w; xx += 6) forma(E(xx, yy, 1.1, 1.1), { f: '#000', op: 0.45 });
        else if (b === 'f') for (let yy = y + 4; yy < y + h; yy += 6) forma(`M${x} ${yy}H${x + w}`, { s: '#000', sw: 1.2, op: 0.45 });
    });
}
// La tabla entera se guarda como imagen mientras no cambie (elemento, periodo, foco, tema, tamaño): durante un
// llenado solo se repinta cuando entra un elemento nuevo, no en cada fotograma. Mientras la casilla «salta», directo.
const TABLA_C = { cv: null, clave: '' };
function dibujarTabla(TG, o) {
    const ctx = cx2(), t = ctx.getTransform(), mg = 12;
    if (CTX_FUERA || t.b || t.c || t.a !== 1 || t.d !== 1 || (o.popT0 && salto(o.popT0) !== 1)) { dibujarTabla_(TG, o); return; }
    const C = TABLA_C, clave = [o.Z, o.periodo, o.objetivo, o.foco, temaActual(), i18n.lang, TG.x, TG.y, TG.w, TG.h, TG.c0, TG.c1, TG.cw, TG.rh].join();
    if (clave !== C.clave) {
        if (!C.cv) C.cv = document.createElement('canvas');
        const w = Math.ceil(TG.w + 2 * mg), h = Math.ceil(TG.h + 2 * mg);
        if (C.cv.width !== w || C.cv.height !== h) { C.cv.width = w; C.cv.height = h; }
        const g = C.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.translate(mg - TG.x, mg - TG.y);
        CTX_FUERA = g; try { dibujarTabla_(TG, Object.assign({}, o, { popT0: 0 })); } finally { CTX_FUERA = null; }
        C.clave = clave;
    }
    ctx.drawImage(C.cv, TG.x - mg, TG.y - mg);
}
function dibujarTabla_(TG, o) {
    const zAct = o.Z, cont = temaActual() === 'contraste';
    tarjetaE(TG.x, TG.y, TG.w, TG.h);
    grupo({ x: TG.x, y: TG.y }, () => {
        T(22, 34, i18n.t('Tabla periódica'), { fs: TG.movil ? 17 : 19, w: 700, c: THEME.text });
        // leyenda de bloques
        if (!TG.movil) {
            let lx = TG.w - 24;
            ['f', 'd', 'p', 's'].forEach(b => {
                const t = i18n.t('bloque') + ' ' + b, w = ancho(t, 15, 600, true) + 30; lx -= w;
                rect_(lx, 20, 16, 16, 4, { f: BL[b], s: INK, sw: 1.8 });
                if (cont) trama(b, lx, 20, 16, 16);
                T(lx + 22, 34, t, { fs: 15, w: 600, c: THEME.textDim, sys: true });
            });
        }
        // números de grupo y periodo
        const colNum = OSC() ? '#8fb3d1' : THEME.textDim;
        for (let c = TG.c0; c <= TG.c1; c++) {
            if (TG.compacta && c % 3 !== 1 && c !== 18) continue;
            T(TG.cx0 + (c - TG.c0) * (TG.cw + TG.cg) + TG.cw / 2, TG.ry0 - 8, String(c), { fs: TG.compacta ? 11 : 15, w: 600, c: colNum, a: 'middle', sys: true, fija: true });
        }
        const per = o.periodo;
        for (let r = 1; r <= 7; r++) {
            const y = TG.ry0 + (r - 1) * (TG.rh + TG.rg) + TG.rh / 2 + 6, on = per === r;
            T(TG.cx0 - (TG.compacta ? 9 : 14), y, String(r), { fs: TG.compacta ? 12 : 15, w: 700, c: on ? (OSC() ? CO.cam : THEME.change) : colNum, a: 'middle', fija: TG.compacta });
        }
        if (per) {
            const y = TG.ry0 + (per - 1) * (TG.rh + TG.rg) - 2, n = TG.c1 - TG.c0 + 1;
            forma(R(TG.cx0 - (TG.compacta ? 18 : 26), y, n * (TG.cw + TG.cg) + (TG.compacta ? 14 : 22), TG.rh + 4, 10), { f: OSC() ? CO.cam : THEME.change, fo: 0.08, s: OSC() ? CO.cam : THEME.change, so: 0.35, sw: 1.2 });
        }
        const vacia = THEME.celda, vTxt = THEME.celdaTxt, vBorde = THEME.celdaBorde;
        for (let Z = 1; Z <= 118; Z++) {
            const xy = celdaXY(Z, TG); if (!xy) continue;
            const [x, y, h] = xy, b = bloque(Z), hecho = Z <= zAct, act = Z === zAct, obj = o.objetivo === Z, foco = o.foco === Z;
            if (sombra() || hecho) forma(R(x + 1.5, y + 2.5, TG.cw, h, 6), { f: INK, op: hecho ? 0.55 : 0.3 });
            const ctxT = cx2(), sal = act && o.popT0 ? salto(o.popT0) : 1;
            if (sal !== 1) { ctxT.save(); ctxT.translate(x + TG.cw / 2, y + h / 2); ctxT.scale(sal, sal); ctxT.translate(-x - TG.cw / 2, -y - h / 2); }
            forma(R(x, y, TG.cw, h, TG.compacta ? 4 : 6), { f: hecho ? BL[b] : vacia, fo: hecho ? (act ? 1 : 0.82) : 1, s: hecho ? INK : vBorde, sw: hecho ? 1.6 : 1 });
            if (!hecho && !cont) { forma(R(x, y, TG.cw, h, TG.compacta ? 4 : 6), { f: BL[b], op: OSC() ? 0.1 : 0.16 }); recortar(R(x, y, TG.cw, h, TG.compacta ? 4 : 6), () => forma(R(x, y + h - 3, TG.cw, 3, 0), { f: BL[b], op: 0.45 })); }
            if (hecho && cont) trama(b, x, y, TG.cw, h);
            if (hecho) forma(R(x + 4, y + 3, TG.cw * 0.45, 3, 1.5), { f: '#fff', op: 0.35 });
            const fsS = TG.compacta ? 10 : (h > 32 ? 17 : 15);
            T(x + TG.cw / 2, y + h / 2 + (TG.compacta ? 4 : h > 32 ? 7 : 6), SIM[Z - 1], { fs: fsS, w: 700, c: hecho ? INK : vTxt, a: 'middle', fija: TG.compacta });
            if (h > 32 && !TG.compacta) T(x + 4, y + 11, String(Z), { fs: 9.5, w: 600, c: hecho ? '#1d2c3a' : THEME.celdaNum, fija: true, sys: true });
            if (act || obj || foco) {
                const col = foco && !act && !obj ? (OSC() ? CO.cam : THEME.accent) : (OSC() ? CO.cyan : THEME.accent);
                forma(R(x - 4, y - 4, TG.cw + 8, h + 8, 9), { s: col, sw: 9, op: 0.25 });
                forma(R(x - 4, y - 4, TG.cw + 8, h + 8, 9), { s: col, sw: 3.5 });
            }
            if (sal !== 1) ctxT.restore();
        }
        // huecos del bloque f en el grupo 3
        [[6, '57–71'], [7, '89–103']].forEach(([r, t]) => {
            if (3 < TG.c0 || 3 > TG.c1) return;
            const x = TG.cx0 + (3 - TG.c0) * (TG.cw + TG.cg), y = TG.ry0 + (r - 1) * (TG.rh + TG.rg);
            forma(R(x, y, TG.cw, TG.rh, 6), { s: OSC() ? BL.f : BLo.f, sw: 1.6, dash: [4, 3] });
            if (!TG.compacta) T(x + TG.cw / 2, y + TG.rh / 2 + 5, t, { fs: 10, w: 600, c: OSC() ? BL.f : BLo.f, a: 'middle', fija: true, sys: true });
        });
    });
}

// ═════════ MODELO: forma del orbital (solo la forma) ═════════
// El orbital se dibuja como en los libros: la superficie que encierra la zona donde es más
// probable encontrar al electrón (esfera en s, dos lóbulos en p, cuatro en d, seis en f),
// con volumen (luz arriba a la izquierda) y, encima, la nube de puntos, que centellea:
// cada punto es un sitio donde podría encontrarse el electrón. Crece con n (3p > 2p).
// Modelo en 3D: cada orbital es una nube de puntos (cada punto, un sitio donde podría
// encontrarse el electrón; más puntos donde es más probable). Solo la forma: s, una bola;
// p, dos lóbulos (tres orientaciones); d, cinco orbitales; f, siete. Se gira y se agranda.
const ORBITALES = {
    s: [['s', () => 1]],
    p: [['px', (x) => x], ['py', (x, y) => y], ['pz', (x, y, z) => z]],
    d: [['d(xy)', (x, y) => x * y], ['d(xz)', (x, y, z) => x * z], ['d(yz)', (x, y, z) => y * z], ['d(x²−y²)', (x, y) => (x * x - y * y) / 2], ['d(z²)', (x, y, z) => (3 * z * z - 1) / 4]],
    f: [['f(z³)', (x, y, z) => z * (5 * z * z - 3)], ['f(xz²)', (x, y, z) => x * (5 * z * z - 1)], ['f(yz²)', (x, y, z) => y * (5 * z * z - 1)], ['f(xyz)', (x, y, z) => x * y * z],
        ['f(z(x²−y²))', (x, y, z) => z * (x * x - y * y)], ['f(x(x²−3y²))', (x, y) => x * (x * x - 3 * y * y)], ['f(y(3x²−y²))', (x, y) => y * (3 * x * x - y * y)]],
};
const TINTES_ORB = [[108, 184, 255], [255, 150, 205], [196, 236, 110]];
const NUBES = {};
const radioOrbital = (sb, r) => r * Math.min(1, 0.8 + 0.03 * nDe(sb));
// Parte radial del orbital hidrogenoide n, l: R ∝ ρ^l · e^(−ρ/2) · L(ρ), con ρ = 2r/n.
// Devuelve radios (0 a 1) repartidos según r²·R²: con sus nodos (el 2s tiene uno; el 3s, dos…).
const RADIAL = {};
function radiosDe(n, l) {
    const k = n + '_' + l;
    if (RADIAL[k]) return RADIAL[k];
    const a = 2 * l + 1, gr = n - l - 1, N = 1600, rMax = 4 * n * n + 12, P_ = new Float64Array(N + 1);
    const lag = (x) => { let L0 = 1, L1 = 1 + a - x; if (gr === 0) return 1; for (let j = 1; j < gr; j++) { const L2 = ((2 * j + 1 + a - x) * L1 - (j + a) * L0) / (j + 1); L0 = L1; L1 = L2; } return L1; };
    let ac = 0;
    for (let j = 1; j <= N; j++) { const r = rMax * j / N, ro = 2 * r / n, R_ = Math.pow(ro, l) * Math.exp(-ro / 2) * lag(ro); ac += r * r * R_ * R_; P_[j] = ac; }
    const q = (u) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P_[m] < u * ac) lo = m; else hi = m; } return hi / N; };
    const r98 = q(0.98);
    RADIAL[k] = (u) => Math.min(1, q(u * 0.995) / r98 * 0.94);     // el 98 % de las veces, dentro del 94 % del círculo
    // R² en las mismas unidades (radio de 0 a 1), para la superficie del 90 %
    const D_ = new Float64Array(401); let dm = 0;
    for (let j = 0; j <= 400; j++) { const ro = 2 * (j / 400 / 0.94 * r98 * rMax) / n, R_ = Math.pow(ro, l) * Math.exp(-ro / 2) * lag(ro); D_[j] = R_ * R_; dm = Math.max(dm, D_[j]); }
    for (let j = 0; j <= 400; j++) D_[j] /= dm;
    RADIAL[k].dens = (rs) => { const x = Math.min(399.999, Math.max(0, rs * 400)), j = Math.floor(x); return D_[j] + (D_[j + 1] - D_[j]) * (x - j); };
    return RADIAL[k];
}
// Posiciones donde puede aparecer el electrón del orbital i de un subnivel, sorteadas con |ψ|²
function nube3D(sb, i, cuantos = 4200) {
    const tipo = sb[1], k = sb + '_' + i + (cuantos === 4200 ? '' : '_' + cuantos);
    if (NUBES[k]) return NUBES[k];
    const R_ = gen(31 + L_DE[tipo] * 17 + i * 5 + nDe(sb) * 101), fn = ORBITALES[tipo][i][1], pts = [], rad = radiosDe(nDe(sb), L_DE[tipo]);
    const dir = () => { const z = R_() * 2 - 1, a = R_() * Math.PI * 2, h = Math.sqrt(1 - z * z); return [h * Math.cos(a), h * Math.sin(a), z]; };
    const mx = mxAngular(tipo, i);
    let it = 0;
    while (pts.length < cuantos && it++ < 400000) {
        const d = dir(), a = fn(d[0], d[1], d[2]) / mx;
        if (R_() > a * a) continue;
        const r = rad(R_());
        pts.push([d[0] * r, d[1] * r, d[2] * r, r]);
    }
    pts.mx = mx;
    NUBES[k] = pts;
    return pts;
}
// «Modelo»: la superficie que encierra la zona donde el electrón está el 90 % de las veces
// (la que se dibuja en los libros). Es la superficie de igual densidad |ψ|² = c, con c elegido
// para que el 90 % de los destellos caiga dentro: por eso coincide con la nube.
const SUPERF = {};
function superficie3D(sb, i) {
    const k = sb + '_' + i;
    if (SUPERF[k]) return SUPERF[k];
    const tipo = sb[1], pozo = nube3D(sb, i), fn = ORBITALES[tipo][i][1], dR = radiosDe(nDe(sb), L_DE[tipo]).dens, mx = pozo.mx;
    const dens = (x, y, z) => { const r = Math.sqrt(x * x + y * y + z * z); if (r < 1e-6 || r > 1) return 0; const a = fn(x / r, y / r, z / r) / mx; return dR(r) * a * a; };
    const vals = pozo.map(p => dens(p[0], p[1], p[2])).sort((a, b) => a - b), c = vals[Math.floor(vals.length * 0.1)];
    // Cruces de la superficie con las aristas de una rejilla cúbica: cubre por igual todas las caras
    const G = 56, h = 2 / G, n1 = G + 1, V = new Float32Array(n1 * n1 * n1), pts = [], e = 0.012;
    const co = (i) => -1 + i * h;
    for (let a = 0; a < n1; a++) for (let b = 0; b < n1; b++) for (let d = 0; d < n1; d++) V[(a * n1 + b) * n1 + d] = dens(co(a), co(b), co(d)) - c;
    const cruce = (x0, y0, z0, x1, y1, z1, f0, f1) => {
        const t = f0 / (f0 - f1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t;
        const nx = dens(x - e, y, z) - dens(x + e, y, z), ny = dens(x, y - e, z) - dens(x, y + e, z), nz = dens(x, y, z - e) - dens(x, y, z + e), nn = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        pts.push(x, y, z, nx / nn, ny / nn, nz / nn);
    };
    for (let a = 0; a < n1; a++) for (let b = 0; b < n1; b++) for (let d = 0; d < n1; d++) {
        const f0 = V[(a * n1 + b) * n1 + d], x = co(a), y = co(b), z = co(d);
        if (a < G) { const f1 = V[((a + 1) * n1 + b) * n1 + d]; if ((f0 < 0) !== (f1 < 0)) cruce(x, y, z, x + h, y, z, f0, f1); }
        if (b < G) { const f1 = V[(a * n1 + b + 1) * n1 + d]; if ((f0 < 0) !== (f1 < 0)) cruce(x, y, z, x, y + h, z, f0, f1); }
        if (d < G) { const f1 = V[(a * n1 + b) * n1 + d + 1]; if ((f0 < 0) !== (f1 < 0)) cruce(x, y, z, x, y, z + h, f0, f1); }
    }
    return (SUPERF[k] = new Float32Array(pts));        // [x, y, z, nx, ny, nz, …]
}
// ── Destellos del electrón ──
// Máximo de la parte angular de cada orbital (para sortear direcciones por aceptación-rechazo)
const MX_ANG = {};
function mxAngular(tipo, i) {
    const k = tipo + i;
    if (MX_ANG[k]) return MX_ANG[k];
    const fn = ORBITALES[tipo][i][1]; let mx = 0;
    for (let j = 0; j < 4000; j++) { const z = 1 - (2 * j + 1) / 4000, h = Math.sqrt(1 - z * z), a = j * 2.399963229728653; mx = Math.max(mx, Math.abs(fn(h * Math.cos(a), h * Math.sin(a), z))); }
    return (MX_ANG[k] = mx);
}
// Un punto nuevo, sorteado en ese momento con la probabilidad |ψ|² del orbital (no sale de ninguna lista previa):
// la dirección, por aceptación-rechazo con la parte angular; la distancia, con la parte radial.
function sorteoOrbital(sb, i) {
    const tipo = sb[1], fn = ORBITALES[tipo][i][1], mx = mxAngular(tipo, i), rad = radiosDe(nDe(sb), L_DE[tipo]);
    for (let it = 0; it < 200; it++) {
        const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - z * z), x = h * Math.cos(a), y = h * Math.sin(a), w = fn(x, y, z) / mx;
        if (Math.random() > w * w) continue;
        const r = Math.max(0, rad(Math.random()) + (Math.random() - 0.5) / 1600);
        return [x * r, y * r, z * r];
    }
    return [0, 0, 0];
}
// Un grupo de destellos: cada uno aparece de golpe donde es probable encontrar el electrón, se apaga despacio y,
// al apagarse, se sortea otro sitio. lista = [[subnivel, orbital], …]; cupos = cuántos destellos de cada uno.
const crearChispas = () => ({ firma: '', n: 0, o: null, t0: null, vida: null, p: null, ini: true });
function avivarChispas(C, firma, lista, cupos, tm) {
    if (C.firma !== firma) {
        const n = cupos.reduce((a, b) => a + b, 0);
        C.firma = firma; C.n = n; C.ini = true;
        C.o = new Uint16Array(n); C.t0 = new Float64Array(n).fill(-1e9); C.vida = new Float32Array(n).fill(1); C.p = new Float32Array(n * 4);
        let k = 0; cupos.forEach((c, o) => { for (let q = 0; q < c; q++) C.o[k++] = o; });
    }
    const ini = C.ini, o_ = C.o, t0 = C.t0, vida = C.vida, P_ = C.p; C.ini = false;
    for (let j = 0; j < C.n; j++) {
        if (tm - t0[j] <= vida[j]) continue;
        const e = lista[o_[j]], p = sorteoOrbital(e[0], e[1]), v = 2.6 + Math.random() * 2.2;
        P_[j * 4] = p[0]; P_[j * 4 + 1] = p[1]; P_[j * 4 + 2] = p[2]; P_[j * 4 + 3] = Math.hypot(p[0], p[1], p[2]);
        vida[j] = MOV_REDUCIDO ? 1e9 : v;
        t0[j] = ini || MOV_REDUCIDO ? tm - Math.random() * v : tm;        // al empezar, repartidos en el tiempo
    }
}
// Pinta muchos puntos de una vez: B = [x, y, radio, opacidad, color, …]. Se agrupan por color y por nivel de
// opacidad y cada grupo se rellena con un solo trazado (miles de puntos, unas decenas de rellenos).
const PUNTOS = { b: [new Float32Array(5 * 2600), new Float32Array(5 * 2600)], cubos: [] }, NA_P = 8;
function bufferPuntos(k, n) { if (PUNTOS.b[k].length < n * 5) PUNTOS.b[k] = new Float32Array(n * 5); return PUNTOS.b[k]; }
function pintarPuntos(ctx, B, n, colores, a0) {
    const nc = colores.length * NA_P, cu = PUNTOS.cubos;
    while (cu.length < nc) cu.push([]);
    for (let c = 0; c < nc; c++) cu[c].length = 0;
    for (let i = 0; i < n; i += 5) { const al = B[i + 3]; if (al < 0.02) continue; cu[B[i + 4] * NA_P + (al >= 1 ? NA_P - 1 : (al * NA_P) | 0)].push(i); }
    for (let c = 0; c < nc; c++) {
        const l = cu[c]; if (!l.length) continue;
        ctx.globalAlpha = a0 * ((c % NA_P) + 0.6) / NA_P; ctx.fillStyle = colores[(c / NA_P) | 0];
        ctx.beginPath();
        for (let k = 0; k < l.length; k++) { const i = l[k], r = B[i + 2]; ctx.moveTo(B[i] + r, B[i + 1]); ctx.arc(B[i], B[i + 1], r, 0, 6.2832); }
        ctx.fill();
    }
    ctx.globalAlpha = a0;
}
// Colores de los destellos del orbital pequeño: 3 tintes · 4 grados de luz (más cerca, más claro)
const COL_ORB = [];
TINTES_ORB.forEach(t => { for (let v = 0; v < 4; v++) { const luz = (v + 0.5) / 4; COL_ORB.push(`rgb(${Math.round(t[0] + (255 - t[0]) * luz * 0.6)},${Math.round(t[1] + (255 - t[1]) * luz * 0.6)},${Math.round(t[2] + (255 - t[2]) * luz * 0.35)})`); } });
const CHISPAS_M = crearChispas();
let LIENZO_SUP = null, LIENZO_HALO = null;
// Pinta discos sombreados en un lienzo aparte con memoria de profundidad (z-buffer): gana el más cercano en cada
// píxel, sin ordenar ni trazar un arco por punto. Q = [x, y, profundidad, factor, luz 0–1, tinte, …] en unidades
// del lienzo principal, con el origen en el centro; e = píxeles por unidad; tintes = [[r, g, b], …].
const TRAMA = { px: 0, img: null, u32: null, z: null, pal: {}, buf: new Float32Array(60000) };
// Memoria reutilizable para los puntos (crece si hace falta y conserva lo escrito)
function bufferTrama(n) { if (n > TRAMA.buf.length) { const b = new Float32Array(Math.ceil(n * 1.5)); b.set(TRAMA.buf); TRAMA.buf = b; } return TRAMA.buf; }
function paletaTrama(t) {
    const k = t.join();
    if (TRAMA.pal[k]) return TRAMA.pal[k];
    const p = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        const s = i / 255, b = 0.21 + 0.79 * s, br = s > 0.93 ? (s - 0.93) * 8.5 : 0;
        const r = Math.min(255, Math.round(t[0] * b + 255 * br)), g = Math.min(255, Math.round(t[1] * b + 255 * br)), bl = Math.min(255, Math.round(t[2] * b + 255 * br));
        p[i] = (255 << 24 | bl << 16 | g << 8 | r) >>> 0;
    }
    return (TRAMA.pal[k] = p);
}
// En equipos lentos las superficies se pintan con menos píxeles (y se amplían): si los fotogramas tardan, baja la
// resolución poco a poco hasta la mitad; cuando vuelve a ir fluido, la recupera.
const CALIDAD = { v: 1, dt: 17 };
function calidadTrama() {
    const C = CALIDAD; C.dt += (Math.min(200, deltaTime) - C.dt) * 0.08;
    if (C.dt > 27 && C.v > 0.5) { C.v = Math.max(0.5, C.v - 0.1); C.dt = 22; }
    else if (C.dt < 18.5 && C.v < 1) { C.v = Math.min(1, C.v + 0.05); C.dt = 22; }
    return C.v;
}
function tramarDiscos(g, px, e, Q, n, radio, tintes) {
    if (TRAMA.px !== px) { TRAMA.px = px; TRAMA.img = g.createImageData(px, px); TRAMA.u32 = new Uint32Array(TRAMA.img.data.buffer); TRAMA.z = new Float32Array(px * px); }
    const u = TRAMA.u32, z = TRAMA.z, pals = tintes.map(paletaTrama), c0 = px / 2;
    u.fill(0); z.fill(-1e9);
    for (let i = 0; i < n; i += 6) {
        const r = Math.max(1, radio * Q[i + 3] * e), cx = Q[i] * e + c0, cy = Q[i + 1] * e + c0, zv = Q[i + 2], col = pals[Q[i + 5]][(Q[i + 4] * 255) | 0];
        const y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(px - 1, Math.floor(cy + r)), r2 = r * r;
        for (let y = y0; y <= y1; y++) {
            const dy = y - cy, h = Math.sqrt(r2 - dy * dy), x0 = Math.max(0, Math.ceil(cx - h)), x1 = Math.min(px - 1, Math.floor(cx + h));
            for (let k = y * px + x0, kf = y * px + x1; k <= kf; k++) if (zv > z[k]) { z[k] = zv; u[k] = col; }
        }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.putImageData(TRAMA.img, 0, 0);
}
// o = { yaw, pitch, cual (−1: todos los del subnivel), grande }
function dibujarModelo(cx, cy, r, sb, o = {}) {
    const tipo = sb ? sb[1] : null, ctx = cx2(), tm = (typeof millis === 'function' ? millis() : 0) / 1000;
    const yaw = o.yaw || 0, pitch = o.pitch || 0, cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const proy = (x, y, z, Rm) => {                 // z hacia arriba; giro en torno a z y cabeceo
        const X = x * cy_ - y * sy_, Y = x * sy_ + y * cy_, d = Y * cp + z * sp, f = 1 / (1 - d * 0.22);
        return [X * Rm * f, -(z * cp - Y * sp) * Rm * f, d, f];
    };
    circ_(cx + 3, cy + 5, r + 5, { f: INK, op: 0.55 });
    circ_(cx, cy, r, { f: 'g:modBg' });
    recortar(E(cx, cy, r - 2, r - 2), () => grupo({ x: cx, y: cy }, () => {
        const Rm = radioOrbital(sb || '3s', r - 4), k = o.grande ? 1.9 : 1;
        // ejes x, y, z
        [['x', 1, 0, 0], ['y', 0, 1, 0], ['z', 0, 0, 1]].forEach(([n, x, y, z]) => {
            const a = proy(-x * 1.36, -y * 1.36, -z * 1.36, r * 0.62), b = proy(x * 1.36, y * 1.36, z * 1.36, r * 0.62);
            forma(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, { s: '#7fa3c2', sw: 1.1 * k, dash: [3, 4], op: 0.55 });
            T(b[0] * 0.97, b[1] * 0.97 + 4, n, { fs: o.grande ? 17 : 12.5, w: 600, a: 'middle', c: '#a9c6de', fija: true, sys: true });
        });
        if (!tipo) return;
        const lista = ORBITALES[tipo], cuales = o.cual == null || o.cual < 0 ? lista.map((_, i) => i) : [Math.min(o.cual, lista.length - 1)];
        // Cada punto es un destello: el electrón aparece ahí, se apaga y aparece en otro sitio.
        // No hay puntos fijos ni trayectoria: cada destello se sortea de nuevo con la probabilidad del orbital.
        const ver = o.ver || 'real', a0 = ctx.globalAlpha;
        const pintaNucleo = () => { ctx.globalAlpha = a0; circ_(0, 0, 8 * k, { f: CO.nucleo, op: 0.28 }); circ_(0, 0, 4.5 * k, { f: CO.nucleo, s: INK, sw: 1.5 }); };
        if (ver !== 'modelo') {
            const C = CHISPAS_M, porOrb = Math.round((o.grande ? 2400 : 1100) / cuales.length), varios = cuales.length > 1;
            avivarChispas(C, sb + '|' + cuales.join() + '|' + porOrb, cuales.map(i => [sb, i]), cuales.map(() => porOrb), tm);
            const A = bufferPuntos(0, C.n), D = bufferPuntos(1, C.n), P_ = C.p, kp = o.grande ? 1.7 : 1; let na = 0, nd = 0;
            // el volumen de la nube: manchas grandes y tenues que se suman. Son borrosas: se pintan en un lienzo
            // pequeño (a un tercio de tamaño) y se amplían, que cuesta la novena parte.
            const lado = 2 * r, eh = Math.max(0.2, (ctx.getTransform().a || 1) / 3), ph = Math.max(8, Math.ceil(lado * eh));
            if (!LIENZO_HALO) LIENZO_HALO = document.createElement('canvas');
            const H_ = LIENZO_HALO; if (H_.width !== ph) H_.width = H_.height = ph;
            const gh = H_.getContext('2d');
            gh.setTransform(1, 0, 0, 1, 0, 0); gh.globalCompositeOperation = 'source-over'; gh.clearRect(0, 0, ph, ph);
            gh.setTransform(eh, 0, 0, eh, ph / 2, ph / 2); gh.globalCompositeOperation = 'lighter';
            let tinteH = -1;
            for (let j = 0; j < C.n; j++) {
                const x = P_[j * 4], y = P_[j * 4 + 1], z = P_[j * 4 + 2];
                const edad = MOV_REDUCIDO ? 0.35 : (tm - C.t0[j]) / C.vida[j], nuevo = edad < 0.03, brillo = nuevo ? 1.5 : Math.pow(1 - edad, 1.3);
                const X = x * cy_ - y * sy_, Y = x * sy_ + y * cy_, d = Y * cp + z * sp, f = 1 / (1 - d * 0.22), qx = X * Rm * f, qy = -(z * cp - Y * sp) * Rm * f;
                const luz = nuevo ? 1 : (d + 1) / 2, tinte = varios ? C.o[j] % 3 : 0;
                if ((j & 1) && P_[j * 4 + 3] <= 0.8) {
                    if (tinte !== tinteH) { const t = TINTES_ORB[tinte]; gh.fillStyle = `rgb(${t[0]},${t[1]},${t[2]})`; tinteH = tinte; }
                    gh.globalAlpha = 0.05 * Math.min(1, brillo) * (0.5 + (d + 1) / 2);
                    gh.beginPath(); gh.arc(qx, qy, 7.5 * f * k, 0, 6.2832); gh.fill();
                }
                const B = d > 0 ? D : A, q = d > 0 ? nd : na;
                B[q] = qx; B[q + 1] = qy; B[q + 2] = (0.9 + 0.9 * luz) * f * kp * (nuevo ? 1.6 : 1); B[q + 3] = Math.min(1, (0.3 + 0.7 * luz) * brillo); B[q + 4] = tinte * 4 + Math.min(3, (luz * 4) | 0);
                if (d > 0) nd += 5; else na += 5;
            }
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.drawImage(H_, -r, -r, lado, lado); ctx.restore();
            // los destellos: primero los de detrás del núcleo; luego el núcleo y los de delante
            pintarPuntos(ctx, A, na, COL_ORB, a0); pintaNucleo(); pintarPuntos(ctx, D, nd, COL_ORB, a0);
        } else pintaNucleo();
        ctx.globalAlpha = a0;
        if (ver !== 'real') {
            // la superficie, sombreada; en «Ambos» va translúcida sobre la nube
            const lado = Math.ceil(2 * r) + 4, esc = Math.min(ctx.getTransform().a || 1, 640 / lado) * calidadTrama();
            if (!LIENZO_SUP) LIENZO_SUP = document.createElement('canvas');
            const L_ = LIENZO_SUP, px = Math.ceil(lado * esc);
            if (L_.width !== px) { L_.width = L_.height = px; }
            const g = L_.getContext('2d');
            let nq = 0;
            cuales.forEach((i, c) => { const s_ = superficie3D(sb, i), tinte = cuales.length > 1 ? c % 3 : 0, Q_ = bufferTrama(nq + s_.length); for (let j = 0; j < s_.length; j += 6) {
                const nY = s_[j + 3] * sy_ + s_[j + 4] * cy_, nd = nY * cp + s_[j + 5] * sp;
                if (nd < -0.12) continue;                // cara de atrás: queda tapada
                const q = proy(s_[j], s_[j + 1], s_[j + 2], Rm), nX = s_[j + 3] * cy_ - s_[j + 4] * sy_, nS = -(s_[j + 5] * cp - nY * sp), luz = -0.42 * nX - 0.5 * nS + 0.76 * nd;
                Q_[nq++] = q[0]; Q_[nq++] = q[1]; Q_[nq++] = q[2]; Q_[nq++] = q[3]; Q_[nq++] = luz < 0 ? 0 : luz > 1 ? 1 : luz; Q_[nq++] = tinte;
            } });
            tramarDiscos(g, px, esc, bufferTrama(0), nq, Math.max(1.4 / esc, 2 / 56 * Rm * 0.92), TINTES_ORB);
            ctx.globalAlpha = a0 * (ver === 'ambos' ? 0.38 : 1);
            ctx.drawImage(L_, -lado / 2, -lado / 2, lado, lado);
            ctx.globalAlpha = a0;
        }
        circ_(0, 0, 3.6 * k, { f: CO.nucleo, op: 0.55 });      // el núcleo se adivina a través de la nube
    }));
    circ_(cx, cy, r, { s: INK, sw: o.grande ? 10 : 8 });
    forma(E(cx, cy, r + 6, r + 6), { s: CO.cyan, sw: 1.6, op: 0.7, dash: [6, 6] });
    if (tipo) {                               // insignia: qué orbital del subnivel se ve
        const lista = ORBITALES[tipo], n = lista.length, todos = o.cual == null || o.cual < 0;
        const t = n === 1 ? i18n.t('orbital s · solo hay 1') : todos ? i18n.t('los {n} orbitales {t}', { n, t: tipo }) : i18n.t('{o} · {i} de {n}', { o: lista[Math.min(o.cual, n - 1)][0], i: Math.min(o.cual, n - 1) + 1, n });
        const fs = o.grande ? 17 : 13.5, h = o.grande ? 32 : 26, w = ancho(t, fs, 700) + 24, col = BL[tipo];
        forma(R(cx - w / 2 + 2, cy - r - h / 2 + 3, w, h, h / 2), { f: INK });
        forma(R(cx - w / 2, cy - r - h / 2, w, h, h / 2), { f: col, s: INK, sw: 2.2 });
        T(cx, cy - r + fs * 0.36, t, { fs, w: 700, a: 'middle', c: INK });
    }
}
// ═════════ DIAGRAMA DE MOELLER (papel) ═════════
const FILAS_M = [['1s'], ['2s', '2p'], ['3s', '3p', '3d'], ['4s', '4p', '4d', '4f'], ['5s', '5p', '5d', '5f'], ['6s', '6p', '6d'], ['7s', '7p']];
const DIAG_M = [['1s'], ['2s'], ['2p', '3s'], ['3p', '4s'], ['3d', '4p', '5s'], ['4d', '5p', '6s'], ['4f', '5d', '6p', '7s'], ['5f', '6d', '7p']];
function dibujarMoeller(MX, MY, MW, MH, hasta, o = {}) {
    papel(MX, MY, MW, MH);
    T(MX + 14, MY + 24, i18n.t('Diagrama de Moeller'), { fs: 15, w: 700, c: THEME.paperInk });
    const dx = o.dx || 48, dy = o.dy || 27, P_ = {};
    FILAS_M.forEach((f, i) => f.forEach((sb, j) => { P_[sb] = [MX + 30 + j * dx, MY + 56 + i * dy]; }));
    const idx = hasta ? ORDEN.indexOf(hasta) : -1, n = Math.hypot(dx, dy), ux = -dx / n, uy = dy / n;
    DIAG_M.forEach(d => {
        const a = P_[d[0]], b = P_[d[d.length - 1]], alguno = d.some(sb => ORDEN.indexOf(sb) <= idx);
        const x1 = a[0] - ux * 24, y1 = a[1] - 6 - uy * 24, x2 = b[0] + ux * 22, y2 = b[1] - 6 + uy * 22;
        flecha(x1, y1, x2, y2, alguno ? '#5b8fbf' : '#b3c6d6', alguno ? 2.2 : 1.5, 8);
    });
    const cont = temaActual() === 'contraste';
    Object.entries(P_).forEach(([sb, [x, y]]) => {
        const i = ORDEN.indexOf(sb), hecho = i >= 0 && i <= idx, act = sb === hasta;
        if (act) circ_(x, y - 1, 16, { f: cont ? '#000' : '#fff', fo: 0.6, s: cont ? CO.cyan : '#0090c0', sw: 3 });
        T(x, y + 5, sb, { fs: 16, w: 700, a: 'middle', fija: true, c: hecho ? (cont ? BL[sb[1]] : BLo[sb[1]]) : (cont ? '#888' : '#8aa2b8'), borde: THEME.paper, bw: 5 });
    });
}

// ═════════ FICHA DEL ELEMENTO (panel de estado) ═════════
function fichaElemento(x, y, lado, Z, carga, t0) {
    const b = bloque(Z), sal = salto(t0);
    grupo({ x: x + lado / 2, y: y + lado / 2, s: sal }, () => {
        const h = lado / 2;
        forma(R(-h + 3, -h + 4, lado, lado, 11), { f: INK, op: 0.6 });
        forma(R(-h, -h, lado, lado, 11), { f: BL[b], s: INK, sw: 2.6 });
        if (temaActual() === 'contraste') trama(b, -h, -h, lado, lado);
        forma(R(-h + 5, -h + 4, lado * 0.42, 3.5, 2), { f: '#fff', op: 0.4 });
        T(-h + 6, -h + 15, String(Z), { fs: 11.5, w: 700, c: '#1d2c3a', fija: true, sys: true });
        const sim = SIM[Z - 1];
        T(carga ? -3 : 0, h - 11, sim, { fs: sim.length > 1 ? 25 : 28, w: 700, c: INK, a: 'middle', fija: true });
        if (carga) T(anchoT(sim, { fs: sim.length > 1 ? 25 : 28, w: 700, fija: true }) / 2 - 2, h - 26, carga, { fs: 14, w: 700, c: INK, fija: true });
    });
}
