// ═══════════════════════════════════════════════════════════════════
//  VISOR DEL ÁTOMO (modo «Llenar el átomo», selector «Tabla · Átomo»)
//  Ocupa el sitio de la tabla; la tabla pasa en pequeño al sitio del orbital.
//  · «Órbitas»: modelo de capas. Un anillo por nivel, cada uno de un color.
//    Solo el borde exterior va a escala (radio atómico, en pm, sobre una regla);
//    las órbitas interiores se reparten por igual.
//  · «Nube»: el átomo entero, sumando los orbitales ocupados. Sale casi
//    esférico: los orbitales tienen forma; el átomo, no.
//  · Al tocar un subnivel en la escalera (o con «Paso a paso») se ven sus
//    orbitales de uno en uno, con Realista · Modelo · Ambos.
//  Radios: los mismos de «El átomo por dentro» (Clementi et al., 1967; desde
//  el 87, covalentes de Cordero et al., 2008). Sin dato desde el 95 y en iones.
// ═══════════════════════════════════════════════════════════════════
const NIV = ['#f4f1de', '#ffd166', '#3ddc97', '#4cc9f0', '#b79cff', '#ff7ac0', '#ff8a5c'];
const NIV_OSC = ['#6b6450', '#946500', '#0c8050', '#0878a0', '#6a48c8', '#b82c74', '#b84a26'];   // sobre fondo claro
const colNivel = (n, claro) => (claro ? NIV_OSC : NIV)[Math.max(1, Math.min(7, n)) - 1];
const NUEVO_NIVEL = { 3: 2, 11: 10, 19: 18, 37: 36, 55: 54, 87: 86 };     // elemento → gas noble anterior

Object.assign(S, { derecha: 'tabla', visor: 'orbitas', aislado: null, ampliado: false, nivOculto: {} });
const vistaAtomo = () => S.derecha === 'atomo' && S.modo === 'llenar';
// Subnivel cuyos orbitales se enseñan sueltos: el tocado en la escalera o, con «Paso a paso», el del electrón que entra
function subAislado() {
    if (!vistaAtomo()) return null;
    const p = pasoLento();
    if (p) { const e = p.movs.find(m => m.a); if (e) return e.a; }
    return S.aislado && (S.vis[S.aislado] || 0) > 0 ? S.aislado : null;
}
const subVisto = () => subAislado() || subModelo();

function geomVisor() {
    const T_ = LAY.T, m = LAY.movil;
    if (m) return { x: T_.x, y: T_.y, w: T_.w, h: T_.h, cx: T_.x + T_.w / 2, cy: T_.y + 178, R: 100, movil: true };
    return { x: T_.x, y: T_.y, w: T_.w, h: T_.h, cx: T_.x + 330, cy: T_.y + 232, R: 158, col: T_.x + 672 };
}
// Radio dibujado (px), radio real (pm) y escala
function medidasAtomo(G) {
    const Z = S.vZ, q = S.vq, pm = Z >= 1 && Z <= RADIO_PM.length ? RADIO_PM[Z - 1] : null;
    if (!pm) return { pm: null, R: G.R * 0.82, px: null };
    const px = S.ampliado ? G.R * 0.88 / pm : G.R / 300;
    return { pm: q ? null : pm, R: pm * px, px: q ? null : px, ion: !!q };
}
function dibujarVisor() {
    const G = geomVisor(), m = G.movil, c = S.vis, capas = porCapas(c), M = medidasAtomo(G), sbA = subAislado();
    tarjetaE(G.x, G.y, G.w, G.h, m ? 22 : 24);
    // el escenario es siempre oscuro: los colores de nivel se leen igual en todos los temas
    const ex = G.x + 12, ey = G.y + 56, ew = (m ? G.w : G.col - G.x - 16) - 24, eh = G.h - 56 - (m ? 50 : 12);
    forma(R(ex, ey, ew, eh, 18), { f: 'g:modBg', bb: [ex, ey, ew, eh] });
    if (sbA) {
        const mo = S.mod;
        dibujarModelo(G.cx, G.cy - (m ? 0 : 6), G.R - (m ? 6 : 14), sbA, { yaw: mo.yaw, pitch: mo.pitch, cual: mo.cual, ver: mo.ver, grande: !m });
        notaVisor(G, i18n.t('orbitales del {s}', { s: sbA }));
    } else if (!S.vZ) {
        T(G.cx, G.cy, i18n.t('Átomo vacío'), { fs: 17, w: 600, a: 'middle', c: '#a9c6de' });
        circ_(G.cx, G.cy - 34, 5, { f: CO.nucleo, s: INK, sw: 1.5 });
    } else {
        circ_(G.cx, G.cy, M.R + 26, { f: 'g:halo', op: 0.5 });
        if (S.visor === 'orbitas') dibujarOrbitas(G, M, capas); else dibujarNubeAtomo(G, M, c, capas);
        cotaRadio(G, M);
        notaVisor(G, S.visor === 'orbitas' ? i18n.t('modelo de capas · el borde, a escala') : i18n.t('el átomo entero · arrastra para girar'));
    }
    if (!m && M.px && !sbA) reglaPm(ex + 18, G.y + G.h - 42, M.px);
    if (!m) {
        forma(`M${G.col - 16} ${G.y + 66}V${G.y + G.h - 20}`, { s: THEME.linea, sw: 1.4 });
        T(G.col, G.y + 82, i18n.t('Niveles'), { fs: 16, w: 700, c: THEME.text });
    }
}
function notaVisor(G, t) {
    if (G.movil) return;
    T(G.col - 30, G.y + 82, t, { fs: 15, w: 600, c: '#a9c6de', a: 'end', sys: true });
}
function reglaPm(x0, y, px) {
    const hasta = S.ampliado ? Math.max(50, Math.floor(150 / px / 50) * 50) : 300, paso = hasta <= 100 ? 25 : 50;
    forma(`M${x0} ${y}H${x0 + hasta * px}`, { s: '#8fb3d1', sw: 2.5, lc: 'round' });
    for (let v = 0; v <= hasta; v += paso) {
        const g = v % (paso * 2) === 0;
        forma(`M${x0 + v * px} ${y - (g ? 7 : 4)}V${y}`, { s: '#8fb3d1', sw: 2 });
        if (g) T(x0 + v * px, y + 18, String(v), { fs: 15, w: 600, a: 'middle', c: '#a9c6de', sys: true });
    }
    T(x0 + hasta * px + 26, y + 18, 'pm', { fs: 15, w: 600, c: '#a9c6de', sys: true });
}
function cotaRadio(G, M) {
    const cx = G.cx, cy = G.cy, cam = CO.cam;
    if (M.pm) {
        forma(`M${cx} ${cy}H${cx + M.R}`, { s: cam, sw: 2.2, dash: [5, 4] });
        forma(`M${cx + M.R} ${cy - 7}v14`, { s: cam, sw: 2.6 });
        const t = M.pm + ' pm', w = ancho(t, 15) + 20, izq = cx + M.R + 10 + w > (G.movil ? G.x + G.w - 8 : G.col - 24);
        etiqueta(izq ? cx + M.R - 8 - w / 2 : cx + M.R + 10 + w / 2, izq ? cy - 20 : cy, t, cam, 'middle', 15);
    } else {
        const t = M.ion ? i18n.t('tamaño del ion: no a escala') : i18n.t('sin dato de radio');
        T(cx, G.y + G.h - (G.movil ? 62 : 32), t, { fs: 15, w: 600, a: 'middle', c: '#a9c6de', sys: true });
    }
    // al estrenar nivel: el contorno del gas noble anterior, para ver el salto
    const g = !S.vq && M.px ? NUEVO_NIVEL[S.vZ] : null;
    if (g) {
        const r = RADIO_PM[g - 1] * M.px;
        forma(E(cx, cy, r, r), { s: '#dcebf6', sw: 1.6, dash: [4, 5], op: 0.9 });
        const xl = G.movil ? G.x + 22 : G.col - 250, yl = G.movil ? G.y + G.h - 64 : G.y + G.h - 36;
        forma(`M${xl} ${yl}h26`, { s: '#dcebf6', sw: 1.8, dash: [4, 5] });
        T(xl + 34, yl + 5, i18n.t('{g}: {r} pm', { g: nombre(g), r: RADIO_PM[g - 1] }), { fs: 15, w: 600, c: '#dcebf6', sys: true });
    }
}
// «Órbitas»: un anillo por nivel (color del nivel) con sus electrones agrupados por subnivel (color s, p, d, f)
function dibujarOrbitas(G, M, capas) {
    const n = capas.length, cx = G.cx, cy = G.cy, ult = S.vq ? null : subModelo(), c = S.vis, tipos = {};
    capas.forEach((e, i) => {
        if (S.nivOculto[i + 1] || !e) return;
        const r = M.R * (i + 1) / n, col = NIV[i], fuera = i === n - 1;
        forma(E(cx, cy, r, r), { s: col, sw: fuera ? 2.4 : 1.8, op: fuera ? 1 : 0.8 });
        const grupos = ['s', 'p', 'd', 'f'].map(l => [l, c[(i + 1) + l] || 0]).filter(g => g[1]);
        const hueco = grupos.length > 1 ? 0.9 : 0, casillas = e + hueco * grupos.length;
        const re = Math.max(2.2, Math.min(G.movil ? 4.4 : 5.4, 2 * Math.PI * r / casillas / 2.7)), giro = MOV_REDUCIDO ? 0 : S.tm * (0.16 - i * 0.014) * (i % 2 ? -1 : 1);
        let k = 0;
        grupos.forEach(([l, ne]) => {
            tipos[l] = true;
            const sb = (i + 1) + l, a0 = -Math.PI / 2 + i * 0.35 + giro, paso = 2 * Math.PI / casillas;
            // arco fino que une los electrones del mismo subnivel
            if (ne > 1 && grupos.length > 1) {
                const a1 = a0 + k * paso, a2 = a0 + (k + ne - 1) * paso, big = a2 - a1 > Math.PI ? 1 : 0;
                forma(`M${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}A${r} ${r} 0 ${big} 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}`, { s: BL[l], sw: Math.min(re * 2 + 3, 12), op: 0.3, lc: 'round' });
            }
            for (let q = 0; q < ne; q++, k++) {
                const a = a0 + k * paso, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
                if (sb === ult && q === ne - 1) circ_(x, y, re * 2.6, { f: BL[l], op: 0.4 });     // el último que ha entrado
                circ_(x, y, re, { f: BL[l], s: INK, sw: 1.4 });
            }
            k += hueco;
        });
    });
    circ_(cx, cy, 9, { f: CO.nucleo, op: 0.3 });
    circ_(cx, cy, 5, { f: CO.nucleo, s: INK, sw: 1.5 });
    // leyenda: el color del electrón dice el tipo de subnivel, como la letra en la escalera
    let x = G.x + 30; const y = G.y + (G.movil ? G.h - 86 : 78);
    if (!G.movil || !NUEVO_NIVEL[S.vZ]) ['s', 'p', 'd', 'f'].forEach(l => { if (!tipos[l]) return; circ_(x, y, 5.5, { f: BL[l], s: INK, sw: 1.4 }); T(x + 11, y + 5.5, l, { fs: 16, w: 700, c: BL[l] }); x += 44; });
}
// «Nube»: destellos de todos los orbitales ocupados, con el color de su nivel
function dibujarNubeAtomo(G, M, c, capas) {
    const ctx = cx2(), mo = S.mod, n = capas.length, tm = millis() / 1000, VIDA = 2.6;
    const cy_ = Math.cos(mo.yaw), sy_ = Math.sin(mo.yaw), cp = Math.cos(mo.pitch), sp = Math.sin(mo.pitch);
    const lista = [];
    ORDEN.forEach(sb => { const e = c[sb] || 0; if (!e || S.nivOculto[nDe(sb)]) return; for (let i = 0; i < Math.min(NORB[sb[1]], e); i++) lista.push([sb, i]); });
    if (!lista.length) return;
    // más destellos en los niveles de fuera (ocupan más volumen): así se ve hasta dónde llega el átomo
    const peso = sb => Math.pow(nDe(sb), 2.2), suma = lista.reduce((a, o) => a + peso(o[0]), 0), total = G.movil ? 1700 : 3200, P_ = [];
    lista.forEach(([sb, i], o) => {
        const pozo = nube3D(sb, i, 700), nv = nDe(sb), esc = Math.min(M.R * 1.18, G.R * 1.08) * nv / n, porOrb = Math.max(24, Math.round(total * peso(sb) / suma));
        for (let j = 0; j < porOrb; j++) {
            const fase = (j * 0.61803398875 + o * 0.37) % 1, tt = MOV_REDUCIDO ? fase * 0.6 + 0.2 : tm / VIDA + fase, g = Math.floor(tt), edad = tt - g;
            const p = pozo[(j * 7919 + g * 104729 + o * 131) % pozo.length];
            const X = p[0] * cy_ - p[1] * sy_, Y = p[0] * sy_ + p[1] * cy_, d = (Y * cp + p[2] * sp) * nv / n, f = 1 / (1 - d * 0.2);
            P_.push([G.cx + X * esc * f, G.cy - (p[2] * cp - Y * sp) * esc * f, d, nv - 1, edad < 0.025 ? 1.5 : Math.pow(1 - edad, 1.3), f]);
        }
    });
    if (M.pm) forma(E(G.cx, G.cy, M.R, M.R), { s: NIV[n - 1], sw: 1.4, dash: [2, 6], op: 0.55 });
    P_.sort((a, b) => a[2] - b[2]);
    const a0 = ctx.globalAlpha; let nucleo = false;
    const pintaNucleo = () => { ctx.globalAlpha = a0; circ_(G.cx, G.cy, 5, { f: CO.nucleo, s: INK, sw: 1.5 }); nucleo = true; };
    P_.forEach(p => {
        if (!nucleo && p[2] > 0) pintaNucleo();
        const luz = (p[2] + 1) / 2;
        ctx.globalAlpha = a0 * Math.min(1, (0.3 + 0.7 * luz) * p[4]);
        ctx.fillStyle = NIV[p[3]];
        ctx.beginPath(); ctx.arc(p[0], p[1], (0.9 + 0.9 * luz) * p[5] * (p[4] > 1.2 ? 1.6 : 1), 0, 6.2832); ctx.fill();
    });
    if (!nucleo) pintaNucleo();
    ctx.globalAlpha = a0;
    circ_(G.cx, G.cy, 3.4, { f: CO.nucleo, op: 0.55 });
}
// La tabla, en pequeño, donde estaba el orbital
function geomMini() {
    const M = LAY.modelo;
    return LAY.movil ? { x: 0, y: M.cy - 96, w: 184, h: 292 - 8 } : { x: 858, y: 436, w: 240, h: 244 };
}
function dibujarMiniTabla() {
    const g = geomMini(), Z = pasoLento() ? S.paso.Z : S.vZ;
    tarjetaE(g.x, g.y, g.w, g.h, 22);
    T(g.x + 16, g.y + 27, i18n.t('Tabla periódica'), { fs: 15, w: 700, c: THEME.text });
    const sep = 1.5, cw = (g.w - 28 - 17 * sep) / 18, ch = cw * 1.22, x0 = g.x + 14, y0 = g.y + 42, vacia = TEMA_PROPIO[temaActual()].celda;
    for (let z = 1; z <= 118; z++) {
        const [r, c] = pos(z), x = x0 + (c - 1) * (cw + sep), y = y0 + (r - 1) * (ch + sep) + (r > 7 ? 5 : 0);
        forma(R(x, y, cw, ch, 2.4), { f: z <= Z ? BL[bloque(z)] : vacia, s: z <= Z ? null : TEMA_PROPIO[temaActual()].celdaBorde, sw: 0.8 });
        if (z === Z) forma(R(x - 2, y - 2, cw + 4, ch + 4, 4), { s: OSC() ? CO.cyan : THEME.accent, sw: 2.4 });
    }
    if (Z) {
        const gr = grupoDe(Z), yb = y0 + 9 * (ch + sep) + 26;
        T(g.x + g.w / 2, yb, SIM[Z - 1] + ' · ' + i18n.t('periodo {p}', { p: periodo(Z) }), { fs: 15, w: 700, a: 'middle', c: THEME.text });
        T(g.x + g.w / 2, yb + 20, (gr ? i18n.t('grupo {g}', { g: gr }) + ' · ' : '') + i18n.t('bloque {b}', { b: bloque(Z) }), { fs: 15, w: 600, a: 'middle', c: THEME.textDim });
    }
}

// ── Mandos (HTML sobre el lienzo) ──
function colocarVisor() {
    if (!LAY || !$('vis-derecha')) return;
    const at = vistaAtomo(), m = LAY.movil, T_ = LAY.T, llenar = S.modo === 'llenar', G = geomVisor();
    const d = $('vis-derecha'), vm = $('vis-modo'), nv = $('niveles'), ba = $('vis-aislar'), bz = $('vis-ampliar'), mt = $('mini-tabla');
    d.hidden = !llenar || (m && !!S.tablaZoom);
    [vm, nv, ba, bz, mt].forEach(e => { e.hidden = !at; });
    $('rejilla').hidden = at;
    if (at) { $('zoom-tabla').hidden = true; $('mitad-tabla').hidden = true; }
    colocarSobreLienzo(d, at ? { x: T_.x + (m ? 8 : 18), y: T_.y + 10, w: m ? 150 : 176 } : { x: T_.x + (m ? 150 : 178), y: T_.y + (m ? 12 : 8), w: m ? 150 : 176 }, CV_W, CV_H);
    visorUI = '';
    if (!at) { actualizarVisorUI(); return; }
    colocarSobreLienzo(vm, { x: T_.x + (m ? 166 : 206), y: T_.y + 10, w: m ? 196 : 200 }, CV_W, CV_H);
    const gm = geomMini();
    colocarSobreLienzo(mt, { x: gm.x, y: gm.y, w: gm.w }, CV_W, CV_H); mt.style.height = (100 * gm.h / CV_H) + '%';
    nv.classList.toggle('fila', m);
    if (m) {
        colocarSobreLienzo(nv, { x: 10, y: T_.y + T_.h - 42, w: 350 }, CV_W, CV_H);
        colocarSobreLienzo(ba, { x: 10, y: T_.y + 60 }, CV_W, CV_H);
        colocarSobreLienzo(bz, { x: T_.w - 52, y: T_.y + 60 }, CV_W, CV_H);
    } else {
        colocarSobreLienzo(nv, { x: G.col, y: T_.y + 92, w: 196 }, CV_W, CV_H);
        colocarSobreLienzo(ba, { x: G.col, y: T_.y + 340, w: 196 }, CV_W, CV_H);
        colocarSobreLienzo(bz, { x: G.col, y: T_.y + 378, w: 196 }, CV_W, CV_H);
    }
    actualizarVisorUI();
}
let visorUI = '';
function actualizarVisorUI() {
    if (!$('vis-derecha')) return;
    const at = vistaAtomo(), sbA = subAislado(), capas = porCapas(S.vis), m = LAY.movil;
    const k = [S.derecha, S.visor, sbA, S.aislado, S.ampliado, capas.join(), JSON.stringify(S.nivOculto), m, S.modo, S.vq, S.vZ > RADIO_PM.length].join('|');
    if (k === visorUI) return; visorUI = k;
    marcar('[data-derecha]', x => x.dataset.derecha === S.derecha);
    marcar('[data-visor]', x => x.dataset.visor === S.visor);
    document.querySelectorAll('.chip-nivel').forEach(b => {
        const n = +b.dataset.nivel, e = capas[n - 1] || 0;
        b.disabled = !e; b.setAttribute('aria-pressed', String(!S.nivOculto[n]));
        b.style.setProperty('--niv', NIV[n - 1]);
        b.textContent = m ? String(n) : i18n.t('nivel {n}', { n }) + (e ? ' · ' + e + ' e⁻' : '');
        b.setAttribute('aria-label', i18n.t('Nivel {n}: {e} electrones. Mostrar u ocultar', { n, e }));
    });
    const ba = $('vis-aislar'), bz = $('vis-ampliar');
    ba.textContent = S.aislado ? i18n.t('← átomo entero') : (m ? i18n.t('último subnivel') : i18n.t('solo el último subnivel'));
    ba.disabled = !S.vZ || (!!sbA && !S.aislado);
    bz.textContent = m ? (S.ampliado ? '1:1' : '⤢') : (S.ampliado ? i18n.t('volver a la escala fija') : i18n.t('⤢ ampliar el átomo'));
    bz.setAttribute('aria-label', S.ampliado ? i18n.t('volver a la escala fija') : i18n.t('⤢ ampliar el átomo'));
    bz.disabled = !!sbA || !S.vZ || !!S.vq || S.vZ > RADIO_PM.length;
    // el orbital suelto usa los mandos del modelo 3D
    const suelto = at && !!sbA;
    if (at) {
        const G = geomVisor(), r = G.R - (m ? 6 : 14), cy = G.cy - (m ? 0 : 6);
        $('mod-zoom').hidden = true;
        $('mod-otro').hidden = !suelto; $('mod-ver').hidden = !suelto;
        $('mod-zona').hidden = !(suelto || S.visor === 'nube') || !S.vZ;
        colocarSobreLienzo($('mod-zona'), { x: G.cx - r, y: cy - r, w: 2 * r }, CV_W, CV_H); $('mod-zona').style.height = (100 * 2 * r / CV_H) + '%';
        colocarSobreLienzo($('mod-otro'), m ? { x: LAY.T.w - 128, y: LAY.T.y + 60 } : { x: G.x + 24, y: G.y + 66 }, CV_W, CV_H);
        colocarSobreLienzo($('mod-ver'), m ? { x: 60, y: LAY.T.y + LAY.T.h - 92, w: 250 } : { x: G.cx - 130, y: G.y + G.h - 50, w: 260 }, CV_W, CV_H);
        $('mod-otro').textContent = i18n.t('otro orbital ▸'); $('mod-otro').style.padding = '0 10px';
        nv_oculta(suelto);
    } else { ['mod-zoom', 'mod-otro', 'mod-ver', 'mod-zona'].forEach(id => { $(id).hidden = false; }); colocarModelo(); }
}
function nv_oculta(suelto) { if (LAY.movil) $('niveles').hidden = suelto; }
function cambiarDerecha(v) {
    if (v === S.derecha) return;
    S.derecha = v; S.aislado = null;
    if (v === 'atomo') { S.mod.grande = false; S.tablaZoom = null; }
    visorUI = '';
    rehacerComposicion(); actualizarUI();
    anunciar({ tag: 'der-' + Date.now(), txt: v === 'atomo' ? i18n.t('Visor del átomo. La tabla periódica queda en pequeño debajo.') : i18n.t('Tabla periódica') });
}
function aislarUltimo() {
    if (S.aislado) S.aislado = null;
    else { const l = listaCfg(S.vis); S.aislado = l.length ? l[l.length - 1][0] : null; }
    visorUI = ''; actualizarVisorUI();
}
function iniciarVisor() {
    const nv = $('niveles');
    for (let n = 1; n <= 7; n++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-nivel'; b.dataset.nivel = n; nv.appendChild(b); b.addEventListener('click', () => { S.nivOculto[n] = !S.nivOculto[n]; visorUI = ''; actualizarVisorUI(); }); }
    document.querySelectorAll('[data-derecha]').forEach(b => { b.textContent = i18n.t(b.textContent.trim()); b.addEventListener('click', () => cambiarDerecha(b.dataset.derecha)); });
    document.querySelectorAll('[data-visor]').forEach(b => { b.textContent = i18n.t(b.textContent.trim()); b.addEventListener('click', () => { S.visor = b.dataset.visor; S.aislado = null; visorUI = ''; actualizarVisorUI(); }); });
    $('vis-aislar').addEventListener('click', aislarUltimo);
    $('vis-ampliar').addEventListener('click', () => { S.ampliado = !S.ampliado; visorUI = ''; actualizarVisorUI(); });
    $('mini-tabla').addEventListener('click', () => cambiarDerecha('tabla'));
    // tocar un subnivel ocupado de la escalera: ver sus orbitales sueltos (otra vez: volver al átomo)
    $('canvas-container').addEventListener('click', (e) => {
        if (!vistaAtomo()) return;
        const cv = document.querySelector('#canvas-container canvas'); if (!cv) return;
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CV_W, y = (e.clientY - r.top) / r.height * CV_H, EG = LAY.E;
        if (x > EG.w || y > EG.bot + EG.bh / 2 + 8 || y < EG.top - EG.bh) return;
        const sb = ORDEN.find(s => (S.vis[s] || 0) > 0 && S.ys[s] != null && Math.abs(S.ys[s] - y) < EG.bh / 2 + 6);
        if (!sb) return;
        S.aislado = S.aislado === sb ? null : sb; visorUI = ''; actualizarVisorUI();
        anunciar({ tag: 'ais-' + Date.now(), txt: S.aislado ? i18n.t('orbitales del {s}', { s: sb }) : i18n.t('← átomo entero') });
    });
}
