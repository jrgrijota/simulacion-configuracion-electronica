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
    forma(R(x + 2, y + 4, w, h, 9), { f: INK, op: 0.6 });
    forma(R(x, y, w, h, 9), { f: o.lleno ? 'g:vidrioOk' : 'g:vidrio', bb: [x, y, w, h], s: INK, sw: 3.5 });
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
    grupo({ op }, () => {
        circ_(x, y + 1.5, r + 1.5, { f: INK, op: 0.5 });
        circ_(x, y, r, { f: 'g:eBola', s: INK, sw: 2 });
        circ_(x - r * 0.32, y - r * 0.35, r * 0.28, { f: '#fff', op: 0.8 });
    });
}
function etqSub(x, y, sb, act, fs = 24) {
    const wL = anchoT(sb[1], { fs, w: 700 });
    T(x - wL, y + 8, sb[0], { fs, w: 700, c: act ? THEME.text : THEME.textDim, a: 'end' });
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
    forma(R(x0 - 50, y + EG.bh / 2 + 1, EG.w - x0 + 40, 3, 0), { f: 'g:estante', bb: [x0 - 50, y, EG.w - x0 + 40, 3], op: act ? 1 : 0.55 });
    etqSub(x0 - 14, y, sb, act, EG.fsSub);
    const M = medidaFila(sb, EG), l = sb[1], n = NORB[l];
    let tot = 0;
    if (EG.orbitales) {
        const cajas = Array.isArray(oc) ? oc : Array.from({ length: n }, (_, i) => (oc > i ? 'u' : '') + (oc > n + i ? 'd' : ''));
        const hf = EG.bh;
        for (let i = 0; i < n; i++) {
            const bx = x0 + i * (M.bw + M.g), v = cajas[i] || '';
            const mal = o.mal && o.mal.includes(i), toca = o.toca === i, foco = o.foco === i;
            cajaVidrio(bx, y - hf / 2, M.bw, hf, { lleno: v.length > 0, borde: mal ? CO.ERR : (toca || foco) ? CO.cyan : null });
            const hE = Math.min(28, hf - 12) * (M.bw < 34 ? 0.92 : 1);
            if (v.includes('u')) espin(bx + (v.length > 1 ? M.bw / 3 : M.bw / 2), y + 1, true, CO.E, hE, M.bw < 34 ? 3.2 : 3.6);
            if (v.includes('d')) espin(bx + (v.length > 1 ? M.bw * 2 / 3 : M.bw / 2), y + 1, false, CO.E, hE, M.bw < 34 ? 3.2 : 3.6);
            if (mal) { circ_(bx + M.bw, y - hf / 2, 10, { f: CO.ERR, s: INK, sw: 2.2 }); T(bx + M.bw, y - hf / 2 + 5.5, '!', { fs: 15, w: 700, a: 'middle', c: INK, fija: true }); }
            tot += v.length;
        }
    } else {
        const cap = CAP[l], hh = 34;
        cajaVidrio(x0, y - hh / 2, M.w, hh, { lleno: oc > 0, borde: o.toca != null ? CO.cyan : null });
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
    grupo({ x: 22, y: top + 6, rot: -Math.PI / 2 }, () => T(0, 0, i18n.t('más energía'), { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true }));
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
function dibujarTabla(TG, o) {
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
            forma(R(x, y, TG.cw, h, TG.compacta ? 4 : 6), { f: hecho ? BL[b] : vacia, fo: hecho ? (act ? 1 : 0.82) : 1, s: hecho ? INK : vBorde, sw: hecho ? 1.6 : 1 });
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
// Puntos con la densidad de probabilidad (forma cualitativa):
// s ∝ e^(−d/k); p ∝ cos²θ (dos lóbulos), d ∝ cos²2θ (cuatro), f ∝ cos²3θ (seis)
const NUBES = {};
function nubePuntos(tipo, r) {
    const k = tipo + r;
    if (NUBES[k]) return NUBES[k];
    const R_ = gen({ s: 11, p: 8, d: 26, f: 58 }[tipo]), l = L_DE[tipo], kk = tipo === 's' ? r * 0.3 : r * (0.2 - 0.02 * l);
    const path = new Path2D(); let n = 0, it = 0;
    const norma = tipo === 's' ? 1 : Math.pow(2 * l, 2 * l) * Math.exp(-2 * l) * 1.05;
    while (n < 650 && it < 60000) {
        it++;
        const x = (R_() * 2 - 1) * r, y = (R_() * 2 - 1) * r, d = Math.hypot(x, y);
        if (d > r * 0.95) continue;
        const th = Math.atan2(y, x) - Math.PI / 2;
        const f = tipo === 's' ? Math.exp(-d / kk) : Math.pow(d / kk, 2 * l) * Math.exp(-d / kk) * Math.pow(Math.cos(l * th), 2) / norma;
        if (R_() < f) { n++; path.moveTo(x + 1.5, y); path.arc(x, y, 1.5, 0, Math.PI * 2); }
    }
    NUBES[k] = path;
    return path;
}
function dibujarModelo(cx, cy, r, sb, op = 1, cap = true) {
    const tipo = sb ? sb[1] : null;
    circ_(cx + 3, cy + 5, r + 5, { f: INK, op: 0.55 });
    circ_(cx, cy, r, { f: 'g:modBg' });
    recortar(E(cx, cy, r - 2, r - 2), () => {
        if (tipo) grupo({ x: cx, y: cy, op }, () => {
            const l = L_DE[tipo];
            if (tipo === 's') circ_(0, 0, r * 0.8, { f: 'g:nubeO' });
            else for (let i = 0; i < 2 * l; i++) {
                const a = -Math.PI / 2 + i * Math.PI / l, d = r * (0.42 + 0.04 * l), rr = r * (0.34 - 0.05 * l);
                circ_(Math.cos(a) * d, Math.sin(a) * d, rr, { f: 'g:nubeO' });
            }
            const ctx = cx2(); ctx.fillStyle = '#cfe8ff'; ctx.globalAlpha *= 0.8; ctx.fill(nubePuntos(tipo, r)); ctx.globalAlpha /= 0.8;
        });
        forma(`M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}`, { s: '#5f86a8', sw: 1, dash: [3, 4], op: 0.6 });
        circ_(cx, cy, 4.5, { f: CO.nucleo, s: INK, sw: 1.5 });
    });
    circ_(cx, cy, r, { s: INK, sw: 8 });
    forma(E(cx, cy, r + 6, r + 6), { s: CO.cyan, sw: 1.6, op: 0.7, dash: [6, 6] });
    T(cx + 10, cy + 24, i18n.t('núcleo'), { fs: 15, w: 600, c: '#ffc2b8', borde: '#0d1824', bw: 4, sys: true });
}
function rotuloModelo(cx, y, w, sb, fs = 15.5) {
    if (sombra()) forma(R(cx - w / 2 + 2, y + 3, w, 48, 16), { f: INK });
    forma(R(cx - w / 2, y, w, 48, 16), { f: OSC() ? '#0f2c45' : THEME.panelBg, s: OSC() ? CO.cyan : THEME.accent, sw: 1.8 });
    T(cx, y + 20, i18n.t('Modelo: así imaginamos'), { fs, w: 700, a: 'middle', c: THEME.text });
    T(cx, y + 40, sb ? i18n.t('el orbital {o} (la nube)', { o: sb }) : i18n.t('un orbital (la nube)'), { fs, w: 700, a: 'middle', c: THEME.text });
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
