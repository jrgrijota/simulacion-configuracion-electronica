// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «CONFIGURACIÓN ELECTRÓNICA» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Datos (118 elementos, Moeller, excepciones del NIST): js/datos.js.
//  Dibujos del boceto aprobado: js/dibujo.js. Retos: js/retos.js.
//
//  Retícula del boceto (1330 × 680): escalera de energía a la izquierda
//  (420 de ancho, mandos abajo), tabla periódica completa arriba a la
//  derecha (894 × 420) y, debajo, panel de estado, modelo (la nube del
//  orbital) y diagrama de Moeller en papel. Móvil: una columna de 370
//  (escalera → panel → tabla compacta que se amplía al tocarla → modelo y Moeller).
//
//  Cada electrón entra en el hueco libre de menor energía. Los cambios se
//  animan como saltos de electrones: al añadir uno, cae desde arriba con
//  su estela; con «Paso a paso» se para junto al hueco y se comprueban las
//  tres reglas (menor energía, Hund y Pauli) en la fila de contexto.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const S = {
    modo: 'llenar',                 // llenar | coloca
    vista: 'sub',                   // sub (subniveles) | orb (orbitales)
    vistaLlenar: 'sub',
    lento: false,                   // paso a paso
    Z: 11, q: 0,                    // estado pedido
    vZ: 11, vq: 0, vis: {},         // estado que se ve
    cola: [], paso: null,           // pasos pendientes y el que se anima
    ys: {},                         // altura animada de cada subnivel
    tag: '', tagT0: 0,
    sello: null,                    // { t, sub, t0 }
    tablaZoom: null,                // móvil: null | 'izq' | 'der'
    focoTabla: null,
    aviso: null,                    // { txt, t0 }
    col: null,                      // «Colócalos tú»
    despl: 0,                       // filas que se ha bajado (+) o subido (−) la escalera a mano
    hoverZ: null,
    mod: { ver: 'real', yaw: -0.6, pitch: 0.32, cual: 0, tipo: null, grande: false, quieto: 0, arr: null },   // modelo 3D
    tm: 0,
};

// Colores de cada tema para lo que rodea a la escena (texto, celdas vacías de la tabla)
const TEMA_PROPIO = {
    pizarra:   { celda: '#163f62', celdaTxt: '#9dbcd6', celdaBorde: '#2b5f88', celdaNum: '#6f93b2', tagNeutro: '#9fc4e0', linea: '#2d6996' },
    dia:       { celda: '#d3e2ef', celdaTxt: '#4d6b85', celdaBorde: '#a9c6de', celdaNum: '#6f8aa1', tagNeutro: '#9fc4e0', linea: '#a9c6de' },
    marca:     { celda: '#eef2f7', celdaTxt: '#5a687c', celdaBorde: '#cbd5e1', celdaNum: '#94a3b8', tagNeutro: '#cbd5e1', linea: '#cbd5e1' },
    contraste: { celda: '#000000', celdaTxt: '#ffffff', celdaBorde: '#888888', celdaNum: '#cccccc', tagNeutro: '#ffffff', linea: '#ffff00' },
};
const supN = (n) => String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
const cargaSup = (q) => q === 0 ? '' : (Math.abs(q) > 1 ? supN(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻');
const cfgCorta = (pares) => pares.map(([sb, n]) => sb + supN(n)).join(' ');
const nombre = (Z) => i18n.t(NOMBRE[Z - 1]);
const art = (Z) => i18n.lang !== 'es' ? '' : Z === 47 ? 'la' : 'el';   // artículo solo en español
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function geomEscalera(movil) {
    const co = S.modo === 'coloca', orb = S.vista === 'orb';
    if (!movil) return { x: 0, y: 0, w: 420, h: 680, top: 88, bot: 520, sep: 548, x0: 104, bw: 36, bh: 40, bg: 5, bwF: 30, paso: 16, fsSub: 24, max: 8, orbitales: orb, coloca: co };
    return { x: 0, y: 0, w: 370, h: co ? 582 : 546, top: 84, bot: co ? 426 : 394, sep: co ? 446 : 414, x0: co ? 76 : 88, bw: co ? 42 : 30, bh: co ? 44 : 36, bg: co ? 5 : 4, bwF: 26, paso: 14, fsSub: 22, max: co ? 5 : 6, orbitales: orb, coloca: co };
}
function geomTabla(movil, y) {
    if (!movil) return { x: 436, y: 0, w: 894, h: 420, cx0: 46, cw: 43, cg: 3, rh: 36, rg: 3, ry0: 64, fh: 30, c0: 1, c1: 18 };
    const z = S.tablaZoom;
    if (!z) return { x: 0, y, w: 370, h: 352, cx0: 20, cw: 17, cg: 1.8, rh: 26, rg: 3, ry0: 58, fh: 24, c0: 1, c1: 18, compacta: true, movil: true };
    return { x: 0, y, w: 370, h: 352, cx0: 20, cw: 35, cg: 3, rh: 26, rg: 3, ry0: 58, fh: 24, c0: z === 'izq' ? 1 : 10, c1: z === 'izq' ? 9 : 18, movil: true };
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, E: geomEscalera(false), T: geomTabla(false),
        panel: { x: 436, y: 436, w: 414, h: 244 }, modelo: { cx: 978, cy: 538, r: 86, capY: 632, capW: 232, bx: [858, 1062], by: 446 },
        moeller: { x: 1108, y: 436, w: 222, h: 244, dx: 48, dy: 27 } };
}
function retMovil() {
    const E1 = geomEscalera(true), yP = E1.h + 16, yT = yP + 250 + 16, yM = yT + 352 + 16;
    return { W: 370, H: yM + 292, movil: true, E: E1, T: geomTabla(true, yT),
        panel: { x: 0, y: yP, w: 370, h: 250 }, modelo: { cx: 92, cy: yM + 96, r: 72, capY: yM + 190, capW: 184, fs: 13, bx: [4, 140], by: yM + 250 },
        moeller: { x: 188, y: yM, w: 182, h: 250, dx: 38, dy: 27 } };
}
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.movil;
    const sep = LAY.E.sep;
    colocarSobreLienzo($('mandos-llenar'), m ? { x: 16, y: sep + 12, w: 338 } : { x: 22, y: sep + 14, w: 376 }, CV_W, CV_H);
    colocarSobreLienzo($('mandos-coloca'), m ? { x: 16, y: sep + 48, w: 338 } : { x: 22, y: sep + 50, w: 376 }, CV_W, CV_H);
    colocarRejilla();
    colocarCajas();
    colocarModelo();
    colocarVisor();
    const EG_ = LAY.E, xe = EG_.w - (m ? 92 : 98);
    colocarSobreLienzo($('esc-arriba'), { x: xe, y: 12 }, CV_W, CV_H);
    colocarSobreLienzo($('esc-abajo'), { x: xe + 42, y: 12 }, CV_W, CV_H);
    colocarSobreLienzo($('esc-volver'), { x: xe - 42, y: 12 }, CV_W, CV_H);
    const zb = $('zoom-tabla'), zm = $('mitad-tabla');
    if (m) {
        const T_ = LAY.T;
        colocarSobreLienzo(zb, { x: T_.w - 52, y: T_.y + 8 }, CV_W, CV_H);
        colocarSobreLienzo(zm, { x: T_.w - 196, y: T_.y + 8 }, CV_W, CV_H);
    }
    zb.hidden = !m || vistaAtomo(); zm.hidden = !m || !S.tablaZoom || vistaAtomo();
    zb.textContent = S.tablaZoom ? '✕' : '⤢';
    zb.setAttribute('aria-label', S.tablaZoom ? i18n.t('Volver a la tabla entera') : i18n.t('Ampliar la tabla'));
    zm.textContent = S.tablaZoom === 'izq' ? i18n.t('grupos 10–18 ▶') : i18n.t('◀ grupos 1–9');
}

// ═════════ ESTADOS Y PASOS ═════════
// Átomo neutro: la configuración que da el diagrama de Moeller (la que se explica en clase y sitúa
// al elemento en la tabla); la real de las excepciones se enseña en pequeño en el panel. Los iones parten también de Moeller.
const cfgDe = (Z, q) => q ? configIon(Z, q, true) : moeller(Z);
function diffMovs(A, B) {
    const neg = [], pos_ = [];
    ORDEN.forEach(sb => { const d = (B[sb] || 0) - (A[sb] || 0); for (let k = 0; k < Math.abs(d); k++) (d > 0 ? pos_ : neg).push(sb); });
    const movs = [];
    while (neg.length && pos_.length) movs.push({ de: neg.pop(), a: pos_.shift() });
    neg.forEach(de => movs.push({ de, a: null }));
    pos_.forEach(a => movs.push({ de: null, a }));
    return movs;
}
// Pasos de un estado a otro: primero la carga a 0, luego elemento a elemento, luego la carga
function planificar(Z0, q0, Z1, q1) {
    const pasos = [], add = (za, qa, zb, qb) => pasos.push({ Z0: za, q0: qa, Z: zb, q: qb, movs: diffMovs(cfgDe(za, qa), cfgDe(zb, qb)) });
    let z = Z0, q = q0;
    if (Z0 !== Z1) { while (q !== 0) { const n = q > 0 ? q - 1 : q + 1; add(z, q, z, n); q = n; } }
    while (z !== Z1) { const n = z < Z1 ? z + 1 : z - 1; add(z, 0, n, 0); z = n; }
    while (q !== q1) { const n = q < q1 ? q + 1 : q - 1; add(z, q, z, n); q = n; }
    return pasos;
}
function irA(Z, q = 0, sinAnimar) {
    Z = Math.max(0, Math.min(118, Z));
    q = Math.max(-3, Math.min(3, q));
    if (Z - q < 0) q = Z;
    if (Z - q > 118) q = Z - 118;
    if (S.paso) terminarPaso(true);
    S.cola = [];
    S.Z = Z; S.q = q;
    if (sinAnimar || MOV_REDUCIDO && !S.lento) { fijarVisto(Z, q); llegar({ Z, q, Z0: Z, q0: q, movs: [] }, true); return; }
    S.cola = planificar(S.vZ, S.vq, Z, q);
    S.despl = 0;
    // Saltos largos: en total duran unos 2,5 s; con «Paso a paso» solo el último va despacio
    const N = S.cola.length, largo = S.lento && N > LENTO_MAX, dRap = Math.min(0.6, Math.max(0.025, 2.4 / N));
    S.cola.forEach((p, i) => { p.dRap = dRap; p.rapido = largo && i < N - 1; });
    if (largo) { S.aviso = { txt: i18n.t('salto largo: solo el último paso va despacio; para verlos todos, usa «Añadir uno»'), t0: millis() }; anunciar({ tag: 'aviso-' + Date.now(), txt: S.aviso.txt }); }
    actualizarUI();
}
const LENTO_MAX = 3;
const pasoLento = () => S.paso && S.lento && !S.paso.rapido ? S.paso : null;
function fijarVisto(Z, q) { despertar(); S.vZ = Z; S.vq = q; S.vis = cfgDe(Z, q); }
function duracion(p) {
    if (S.lento && !p.rapido) return p.movs.some(m => !m.de) ? { ir: 1.0, para: 2.4, entra: 0.6 } : { ir: 0.6, para: 1.4, entra: 0.6 };
    return { ir: p.dRap || 0.6, para: 0, entra: 0 };
}
function empezarPaso() {
    const p = S.cola.shift();
    p.t = 0; p.d = duracion(p);
    // ranuras: dónde sale y dónde entra cada electrón
    const quitados = {}, puestos = {};
    p.movs.forEach(m => {
        if (m.de) { quitados[m.de] = (quitados[m.de] || 0) + 1; m.iDe = (S.vis[m.de] || 0) - quitados[m.de]; }
        if (m.a) { m.iA = (S.vis[m.a] || 0) - (m.de === m.a ? 1 : 0) + (puestos[m.a] || 0); puestos[m.a] = (puestos[m.a] || 0) + 1; }
    });
    // un salto dentro de la escalera también deja hueco en su origen
    p.quitados = quitados;
    S.paso = p;
}
function terminarPaso(rapido) {
    const p = S.paso; S.paso = null;
    fijarVisto(p.Z, p.q);
    llegar(p, rapido || S.cola.length > 0);
}
function avanzar(dt) {
    // en los saltos largos caben varios pasos en un mismo fotograma
    let resto = dt;
    for (let k = 0; k < 12; k++) {
        if (!S.paso && S.cola.length) empezarPaso();
        const p = S.paso;
        if (!p) return;
        const falta = p.d.ir + p.d.para + p.d.entra - p.t;
        if (resto < falta) { p.t += resto; return; }
        resto -= falta; terminarPaso(false);
    }
}
// Al llegar a un estado: sellos, retos y avisos
function llegar(p, intermedio) {
    const Z = p.Z, q = p.q, subir = p.Z > p.Z0;
    if (q === 0 && p.Z0 !== p.Z) {
        if (GASES_NOBLES.includes(Z) && subir) RETOS_ESCENA.hecho('gas');
        if (Z === 19 && p.Z0 === 18) RETOS_ESCENA.hecho('4s3d');
    }
    if (Z === 16 && q === 0) RETOS_ESCENA.hecho('3p4');
    if (Z === 26 && q === 2) RETOS_ESCENA.hecho('fe2');
    if (intermedio && (!S.lento || p.rapido)) return;
    if (S.modo !== 'llenar') return;
    const sello = q === 0 && Z ? selloDe(Z) : null;
    if (sello && (p.Z0 !== p.Z || p.movs.length === 0 && p.inicial !== true)) S.sello = Object.assign({ t0: millis(), Z }, sello);
    else if (p.Z0 !== p.Z || p.q0 !== p.q) S.sello = null;
    actualizarUI();
}
function selloDe(Z) {
    if (Z === 19) return { t: i18n.t('¡4s ANTES QUE 3d!'), sub: i18n.t('en el potasio, 4s tiene menos energía') };
    if (NUEVO_NIVEL[Z] && Z !== 19) return { t: i18n.t('¡NIVEL NUEVO!'), sub: i18n.t('empieza el nivel {n} y el periodo {n}', { n: periodo(Z) }) };
    if (GASES_NOBLES.includes(Z)) return { t: i18n.t('¡GAS NOBLE!'), sub: Z === 2 ? i18n.t('el 1s está lleno') : i18n.t('el {s} está lleno', { s: subDeMoeller(Z) }) };
    if (Z === 21 || Z === 39) return { t: i18n.t('¡EMPIEZA EL BLOQUE d!'), sub: i18n.t('en {a} {n}, tras llenar el {s}', { a: art(Z), n: nombre(Z), s: Z === 21 ? '4s' : '5s' }) };
    return null;
}
// Subniveles que cambian en una excepción: lo que predice Moeller y lo real
function prediccion(Z) { const m = moeller(Z); return ORDEN.filter(sb => sb in EXCEPCIONES[Z] && m[sb] > 0).map(sb => [sb, m[sb]]); }
function real(Z) { const r = configNeutra(Z); return ORDEN.filter(sb => sb in EXCEPCIONES[Z] && r[sb] > 0).map(sb => [sb, r[sb]]); }

// ═════════ ESCALERA: QUÉ SUBNIVELES SE VEN Y A QUÉ ALTURA ═════════
const PER_ORDEN = [0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
function ultimoIdx(c) { let i = -1; ORDEN.forEach((sb, k) => { if (c[sb] > 0) i = k; }); return i; }
function filasVisibles(EG) {
    let hasta, co = S.modo === 'coloca';
    if (co && S.col) hasta = ORDEN.indexOf(subDeMoeller(S.col.Z)) + (LAY && LAY.movil ? 2 : 3);
    else {
        let i = ultimoIdx(S.vis);
        if (S.paso) S.paso.movs.forEach(m => { if (m.a) i = Math.max(i, ORDEN.indexOf(m.a)); });
        hasta = Math.max(i + 2, 2);
    }
    hasta = Math.min(18, hasta);
    // la escalera sigue sola al último electrón; con ▲ ▼ (o la rueda) se sube y se baja a mano
    let h2 = hasta;
    if (!co) { h2 = Math.max(Math.min(hasta, EG.max - 1), Math.min(18, hasta - S.despl)); S.despl = hasta - h2; }
    const desde = Math.max(0, h2 - EG.max + 1);
    return { subs: ORDEN.slice(desde, h2 + 1), ocultos: ORDEN.slice(0, desde), arriba: 18 - h2 };
}
function moverEscalera(d) {
    if (S.modo !== 'llenar' || S.paso || S.cola.length) return false;
    const antes = S.despl; S.despl += d; filasVisibles(LAY.E);
    return S.despl !== antes;
}
function alturas(subs, EG, bot) {
    let k = 0, g = 0, prev = null; const ks = {};
    subs.forEach(sb => { const p = PER_ORDEN[ORDEN.indexOf(sb)]; if (prev !== null && p !== prev) g++; ks[sb] = [k, g]; prev = p; k++; });
    const n = subs.length, paso = Math.min(82, (bot - EG.top - g * 16) / Math.max(1, n - 1)), out = {};
    subs.forEach(sb => { const [kk, gg] = ks[sb]; out[sb] = bot - kk * paso - gg * 16; });
    return out;
}
function objetivosY(EG) {
    const F = filasVisibles(EG), bot = F.ocultos.length ? EG.bot - 34 : EG.bot;
    const Y = alturas(F.subs, EG, bot);
    F.ocultos.forEach(sb => { Y[sb] = EG.bot + 150; });
    ORDEN.forEach(sb => { if (!(sb in Y)) Y[sb] = EG.top - 90; });
    return { Y, F, bot };
}
function moverAlturas(EG, dt, ya) {
    const { Y } = objetivosY(EG), k = ya ? 1 : 1 - Math.exp(-dt * 7);
    ORDEN.forEach(sb => { const y0 = S.ys[sb] == null ? Y[sb] : S.ys[sb]; S.ys[sb] = y0 + (Y[sb] - y0) * k; });
}

// ═════════ DIBUJO DE LA ESCALERA ═════════
function dibujarEscalera() {
    const EG = LAY.E, m = LAY.movil, { F, bot } = objetivosY(EG);
    tarjetaE(EG.x, EG.y, EG.w, EG.h, m ? 22 : 24);
    forma(R(0, 0, EG.w, EG.bot + 20, 24), { f: 'g:focoE', bb: [0, 0, EG.w, EG.bot + 20], op: OSC() ? 1 : 0.35 });
    T(24, 36, i18n.t('Escalera de energía'), { fs: m ? 18 : 19, w: 700, c: THEME.text });
    ejeEnergia(EG);
    const p = S.paso, co = S.modo === 'coloca';
    // electrones que se mueven en este paso: no se dibujan en su sitio
    const menos = {}; if (p) Object.entries(p.quitados).forEach(([sb, n]) => { menos[sb] = n; });
    const toca = {}; if (p) p.movs.forEach(mv => { if (mv.a) toca[mv.a] = mv.iA; });
    const actual = co ? null : (listaCfg(S.vis).slice(-1)[0] || [])[0];
    botonesEscalera(F, co);
    recortar(R(0, EG.top - 42, EG.w, bot - EG.top + 72, 0), () => {
        bandaPeriodo(F, EG);
        ORDEN.forEach(sb => {
            const y = S.ys[sb]; if (y == null || y > EG.bot + 60 || y < EG.top - 60) return;
            if (co) {
                const C = S.col, mal = C.res && C.res.mal[sb];
                filaEscalera(sb, y, C.cajas[sb] || Array(NORB[sb[1]]).fill(''), EG, { actual: false, mal, foco: C.foco && C.foco.sb === sb ? C.foco.i : null });
            } else {
                const n = (S.vis[sb] || 0) - (menos[sb] || 0);
                const tk = toca[sb] != null ? (EG.orbitales ? (toca[sb] < NORB[sb[1]] ? toca[sb] : toca[sb] - NORB[sb[1]]) : 0) : null;
                filaEscalera(sb, y, n, EG, { actual: sb === actual, toca: tk });
            }
        });
    });
    if (F.ocultos.length) {
        const e = F.ocultos.reduce((a, sb) => a + (co ? capDe(sb) : (S.vis[sb] || 0)), 0);
        const ss = F.ocultos.length > 1 ? F.ocultos[0] + '…' + F.ocultos[F.ocultos.length - 1] : F.ocultos[0];
        rotuloOscuro(EG.w / 2 + 6, EG.bot - 3, i18n.t('más abajo: {s} · {n} e⁻', { s: ss, n: e }), 'middle');
    }
    forma(`M18 ${EG.sep}H${EG.w - 18}`, { s: THEME.cardEdge, sw: 1.5 });
    if (co) {
        mandosColocaLienzo(EG);
        const r = S.col.res, err = OSC() ? CO.ERR : '#b4500f';
        if (r && r.hund) etiqueta(Math.min(EG.w - 150, 250), S.ys[r.hund] - EG.bh / 2 - 28, i18n.t('misma energía: ¿por qué juntos?'), err, 'middle', 15);
        else if (r && r.aufbau) etiqueta(Math.min(EG.w - 130, 250), S.ys[r.aufbau.bajo] - EG.bh / 2 - 28, i18n.t('¿y este hueco más bajo?'), err, 'middle', 15);
    }
    if (p) dibujarVuelos(p, EG);
}
// El periodo del elemento, rodeado en la escalera con el mismo color que en la tabla
function bandaPeriodo(F, EG) {
    if (S.modo !== 'llenar' || S.vq || !S.vZ) return;
    const pl = pasoLento(), per = periodo(pl ? pl.Z : S.vZ);
    const ss = F.subs.filter(sb => PER_ORDEN[ORDEN.indexOf(sb)] === per - 1 && S.ys[sb] != null);
    if (!ss.length) return;
    const ys = ss.map(sb => S.ys[sb]), ya = Math.min(...ys) - EG.bh / 2 - 9, yb = Math.max(...ys) + EG.bh / 2 + 12;
    const cam = OSC() ? CO.cam : THEME.change, x = LAY.movil ? 38 : 46, w = EG.w - x - 10;
    forma(R(x, ya, w, yb - ya, 14), { f: cam, op: 0.07 });
    forma(R(x, ya, w, yb - ya, 14), { s: cam, sw: 1.8, op: 0.75, dash: [7, 5] });
    const t = i18n.t('periodo {p}', { p: per }), tw = ancho(t, 15, 700) + 18;
    forma(R(x + w - tw - 12, ya - 12, tw, 24, 12), { f: cam, s: INK, sw: 2 });
    T(x + w - 12 - tw / 2, ya + 5.5, t, { fs: 15, w: 700, a: 'middle', c: INK });
}
let escBot = '';
function botonesEscalera(F, co) {
    const k = [co, F.arriba > 0, F.ocultos.length > 0, S.despl !== 0].join();
    if (k === escBot) return; escBot = k;
    const a = $('esc-arriba'), b = $('esc-abajo'), v = $('esc-volver');
    a.hidden = b.hidden = co; v.hidden = co || S.despl === 0;
    a.disabled = F.arriba <= 0; b.disabled = !F.ocultos.length;
}
function mandosColocaLienzo(EG) {
    const y0 = EG.sep, C = S.col, r = C.Z - colocados();
    T(22, y0 + 30, i18n.t('Electrones por colocar:'), { fs: 16, w: 600, c: THEME.textDim });
    const x0 = 22 + ancho(i18n.t('Electrones por colocar:'), 16, 600) + 18, nMax = Math.min(8, Math.floor((EG.w - 50 - x0) / 24) + 1);
    for (let i = 0; i < nMax; i++) {
        const cx = x0 + i * 24;
        if (i < r) electronBola(cx, y0 + 24, 7.5);
        else forma(E(cx, y0 + 24, 8.5, 8.5), { s: '#5f86a8', sw: 1.6, dash: [2.5, 2.5] });
    }
    T(EG.w - 20, y0 + 30, r < 0 ? i18n.t('sobran {n}', { n: -r }) : String(r), { fs: 17, w: 700, c: r < 0 ? CO.ERR : THEME.text, a: 'end' });
}
// Curva cúbica de Bézier
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
function puntoCurva(c, t) { return [bez(c[0], c[2], c[4], c[6], t), bez(c[1], c[3], c[5], c[7], t)]; }
function estela(c, t0, t1) {
    let d = '';
    for (let i = 0; i <= 24; i++) { const [x, y] = puntoCurva(c, t0 + (t1 - t0) * i / 24); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    forma(d, { s: CO.E, sw: 12, op: 0.16, lc: 'round' });
    forma(d, { s: CO.E, sw: 2.4, dash: [3, 7], lc: 'round' });
}
function dibujarVuelos(p, EG) {
    const t = p.t, d = p.d, total = d.ir + d.para + d.entra;
    const yOf = (sb) => S.ys[sb];
    p.movs.forEach(mv => {
        const dest = mv.a ? posElectron(mv.a, mv.iA, yOf(mv.a), EG) : null;
        const orig = mv.de ? posElectron(mv.de, mv.iDe, yOf(mv.de), EG) : null;
        let x, y, op = 1, arriba = dest ? dest.arriba : orig ? orig.arriba : true;
        const ini = [EG.w - 16, EG.top - 8];
        if (!mv.de) {                           // entra desde arriba a la derecha
            const M = medidaFila(mv.a, EG), espera = [EG.x0 + M.w + 32, dest.y];
            const c = [ini[0], ini[1], ini[0] + 16, dest.y - 120, EG.x0 + M.w + 140, dest.y, espera[0], espera[1]];
            if (!d.para) {                       // sin pararse: directo al hueco
                const c2 = [ini[0], ini[1], ini[0] + 16, dest.y - 120, dest.x + 150, dest.y, dest.x, dest.y];
                const k = Math.min(1, t / total), e = 1 - Math.pow(1 - k, 2);
                estela(c2, Math.max(0, e - 0.45), e); [x, y] = puntoCurva(c2, e);
            } else if (t < d.ir) {
                const e = 1 - Math.pow(1 - t / d.ir, 2);
                estela(c, Math.max(0, e - 0.5), e); [x, y] = puntoCurva(c, e);
            } else if (t < d.ir + d.para) {
                estela(c, 0.55, 1); [x, y] = espera;
                etiquetaEspera(mv.a, espera, EG);
            } else {
                const e = Math.min(1, (t - d.ir - d.para) / d.entra), s = e * e * (3 - 2 * e);
                x = espera[0] + (dest.x - espera[0]) * s; y = espera[1] + (dest.y - espera[1]) * s;
            }
        } else if (!mv.a) {                     // sale hacia arriba a la derecha
            const k = Math.min(1, t / total), e = d.para ? Math.max(0, (t - d.para * 0.5) / (total - d.para * 0.5)) : k;
            const c = [orig.x, orig.y, orig.x + 120, orig.y, ini[0], ini[1] + 120, ini[0], ini[1]];
            if (d.para && t < d.para * 0.5) { x = orig.x; y = orig.y; etiquetaSale(mv.de, orig, EG); }
            else { const ee = e * e; estela(c, Math.max(0, ee - 0.4), ee); [x, y] = puntoCurva(c, ee); op = 1 - Math.max(0, (ee - 0.7) / 0.3); }
        } else {                                // salta de un subnivel a otro (excepciones)
            const k = Math.min(1, t / total), e = k * k * (3 - 2 * k);
            const c = [orig.x, orig.y, orig.x + 110, orig.y - 10, dest.x + 110, dest.y + 10, dest.x, dest.y];
            estela(c, Math.max(0, e - 0.5), e); [x, y] = puntoCurva(c, e);
            if (d.para && t < d.para) etiquetaSalto(mv, dest, EG);
        }
        circ_(x, y, 22, { f: 'g:halo', op: 0.9 * op });
        if (EG.orbitales) grupo({ op }, () => espin(x, y, arriba, '#e4f3ff', 30));
        else electronBola(x, y, 9, op);
    });
}
function etiquetaEspera(sb, [x, y], EG) {
    const t = i18n.t('al {s}: hueco libre más bajo', { s: sb });
    const w = ancho(t, 15) + 20, cx = Math.min(EG.w - 12 - w / 2, Math.max(x + 40, 12 + w / 2));
    etiqueta(cx, y + 36, t, OSC() ? CO.cyan : THEME.accent, 'middle', 15);
}
function etiquetaSale(sb, o, EG) {
    const t = i18n.t('sale del {s}', { s: sb });
    etiqueta(Math.min(EG.w - 80, o.x + 110), o.y - 30, t, CO.ERR, 'middle', 15);
}
function etiquetaSalto(mv, dest, EG) {
    const t = i18n.t('del {a} al {b}', { a: mv.de, b: mv.a });
    etiqueta(Math.min(EG.w - 80, dest.x + 130), dest.y - 34, t, CO.cam, 'middle', 15);
}

// ═════════ «COLÓCALOS TÚ» ═════════
const POOL_COLOCA = Array.from({ length: 35 }, (_, i) => i + 2).filter(z => !EXCEPCIONES[z] && z >= 5);
function nuevoReto(Z) {
    const EG = LAY.E;
    S.col = { Z, cajas: {}, res: null, intentos: 0, fijos: [], foco: null };
    S.ys = {};
    const F = filasVisibles(EG), c = moeller(Z);
    F.ocultos.forEach(sb => { S.col.fijos.push(sb); });
    F.subs.forEach(sb => { S.col.cajas[sb] = Array(NORB[sb[1]]).fill(''); });
    S.col.oculto = F.ocultos.reduce((a, sb) => a + (c[sb] || 0), 0);
    moverAlturas(EG, 0, true);
    S.sello = null;
    colocarCajas();
    actualizarUI();
}
function colocados() { const C = S.col; return Object.values(C.cajas).reduce((a, l) => a + l.join('').length, 0) + C.oculto; }
function cfgColocada() {
    const C = S.col, c = {};
    C.fijos.forEach(sb => { c[sb] = capDe(sb); });
    Object.entries(C.cajas).forEach(([sb, l]) => { const n = l.join('').length; if (n) c[sb] = n; });
    return c;
}
function tocarCaja(sb, i) {
    const C = S.col, l = C.cajas[sb];
    l[i] = { '': 'u', u: 'ud', ud: '' }[l[i]];
    C.res = null; C.foco = { sb, i };
    S.sello = null;
    actualizarUI();
    anunciar({ tag: 'caja-' + Date.now(), txt: i18n.t('{s}, caja {i}: {v}', { s: sb, i: i + 1, v: l[i] === '' ? i18n.t('vacía') : l[i] === 'u' ? i18n.t('un electrón') : i18n.t('dos electrones, espines contrarios') }) });
}
function comprobar() {
    const C = S.col; C.intentos++;
    const mal = {}, marca = (sb, i) => { (mal[sb] = mal[sb] || []).includes(i) || mal[sb].push(i); };
    const subs = Object.keys(C.cajas);
    let aufbau = null, hund = null;
    // menor energía: un hueco libre por debajo de un electrón colocado más arriba
    subs.forEach((sa, ia) => {
        const libre = C.cajas[sa].join('').length < capDe(sa);
        if (!libre) return;
        subs.slice(ia + 1).forEach(sb => {
            if (!C.cajas[sb].join('').length) return;
            if (!aufbau) aufbau = { bajo: sa, alto: sb };
            if (aufbau.bajo === sa && aufbau.alto === sb) {
                C.cajas[sa].forEach((v, i) => { if (v.length < 2) marca(sa, i); });
                C.cajas[sb].forEach((v, i) => { if (v.length) marca(sb, i); });
            }
        });
    });
    // Hund: una caja con dos mientras otra del mismo subnivel está vacía
    if (!aufbau) subs.forEach(sb => {
        const l = C.cajas[sb];
        if (l.includes('ud') && l.includes('') && !hund) {
            hund = sb;
            // se marcan las parejas que sobran (las últimas) y las cajas vacías
            const k = l.join('').length, sobran = l.filter(v => v === 'ud').length - Math.max(0, k - l.length);
            let n = 0;
            for (let i = l.length - 1; i >= 0; i--) if (l[i] === 'ud' && n < sobran) { marca(sb, i); n++; }
            l.forEach((v, i) => { if (v === '') marca(sb, i); });
        }
    });
    const n = colocados(), dif = C.Z - n;
    const ok = !aufbau && !hund && dif === 0;
    C.res = { aufbau, hund, dif, ok, mal, t0: millis() };
    if (ok) {
        S.sello = { t: i18n.t('¡CORRECTA!'), sub: nombre(C.Z) + ': ' + cfgCorta(listaCfg(cfgColocada())), t0: millis() };
        if (C.Z === 7 && C.intentos === 1) RETOS_ESCENA.hecho('nitro');
    } else S.sello = null;
    actualizarUI();
}
function otroElemento() {
    let z; do { z = POOL_COLOCA[Math.floor(Math.random() * POOL_COLOCA.length)]; } while (S.col && z === S.col.Z);
    nuevoReto(z);
}
function vaciarCajas() { const C = S.col; Object.keys(C.cajas).forEach(sb => C.cajas[sb].fill('')); C.res = null; S.sello = null; actualizarUI(); }

// ═════════ PANEL DE ESTADO ═════════
function textoCarga(Z, q) {
    if (!q) return i18n.t('carga 0 · átomo neutro');
    const ion = SIM[Z - 1] + cargaSup(q);
    return q > 0 ? i18n.t('carga +{q} · catión {i}', { q, i: ion }) : i18n.t('carga −{q} · anión {i}', { q: -q, i: ion });
}
function vecinosGrupo(Z) {
    const g = grupoDe(Z), mismo = [];
    for (let z = 3; z <= 118; z++) if (grupoDe(z) === g && z !== Z) mismo.push(z);
    const antes = mismo.filter(z => z < Z), despues = mismo.filter(z => z > Z);
    const sel = [antes[antes.length - 1], despues[0]].filter(Boolean);
    if (sel.length < 2) sel.unshift(antes[antes.length - 2]);
    return sel.filter(Boolean).map(z => (art(z) + ' ' + nombre(z)).trim()).join(' ' + i18n.t('y') + ' ');
}
function mensajeNeutro(Z) {
    const nm = nombre(Z), sb = subDeMoeller(Z), n = nDe(sb), l = sb[1], c = moeller(Z)[sb], orb = S.vista === 'orb';
    if (Z === 0) return i18n.t('El átomo está vacío. Pulsa «Añadir uno» o toca un elemento de la tabla.');
    if (EXCEPCIONES[Z]) {
        const raz = { 24: 'media capa d llena es más estable', 42: 'media capa d llena es más estable', 29: 'la capa d llena es más estable', 47: 'la capa d llena es más estable', 79: 'la capa d llena es más estable', 46: 'el 4d lleno es más estable', 64: 'media capa f llena es más estable', 103: 'dato previsto, aún sin medir del todo' }[Z]
            || (Z > 56 ? 'el f y el d tienen energías muy parecidas' : 'el s y el d tienen energías muy parecidas');
        return i18n.t('Así lo predice Moeller y así se sitúa en la tabla. En el átomo real cambia: {x}.', { x: i18n.t(raz) });
    }
    if (Z >= PREVISTA_DESDE) return i18n.t('Configuración prevista: {a} {n} dura fracciones de segundo y no se ha podido medir. Sigue el orden de Moeller.', { a: art(Z), n: nm });
    if (Z === 1) return i18n.t('Un solo electrón, en el 1s: el hueco de menor energía. El hidrógeno va en el grupo 1, pero no es un metal alcalino.');
    if (Z === 2) return i18n.t('El 1s se llena con 2. El helio es del bloque s, pero va en el grupo 18: su capa está completa, como la de los gases nobles.');
    if (Z === 19) return i18n.t('El 3p ya está lleno. El siguiente hueco con menos energía no es 3d, sino 4s: por eso el potasio abre el periodo 4.');
    if (Z === 21) return i18n.t('Tras el 4s llega el 3d: empiezan los metales de transición. La capa 3 sigue llenándose: admite hasta 18.');
    if (Z === 39) return i18n.t('Tras el 5s llega el 4d: segunda serie de transición. La capa 4 sigue llenándose: admite hasta 32.');
    if (Z === 71) return i18n.t('Con el 4f lleno, el siguiente entra en el 5d. Por eso el lutecio es del bloque d.');
    if (GASES_NOBLES.includes(Z)) return i18n.t('El {s} está lleno: 8 electrones de valencia ({v}). Capa externa completa: por eso casi no reacciona.', { s: sb, v: n + 's² ' + sb + '⁶' });
    const g = grupoDe(Z);
    if (g === 1) return i18n.t('El último electrón entra en {s}: un solo electrón de valencia, como {v}. Por eso se parecen tanto.', { s: sb, v: vecinosGrupo(Z) });
    if (g === 2) return i18n.t('El {s} se completa con 2: dos electrones de valencia, como el resto del grupo 2.', { s: sb });
    if (l === 'p') {
        let t = i18n.t('Entra en {s}: {v} electrones de valencia ({c}), los del grupo {g}.', { s: sb, v: g - 10, c: n + 's² ' + sb + supN(c), g });
        if (orb && (c === 2 || c === 3)) t += ' ' + i18n.t('Hund: va a una caja vacía antes de emparejarse.');
        else if (orb && c >= 4) t += ' ' + i18n.t('Ya hay uno en cada caja: ahora se emparejan.');
        return t;
    }
    if (l === 'd') {
        if (c === 10) return i18n.t('El {s} se completa con 10: {a} {n} cierra la serie de transición.', { s: sb, a: art(Z), n: nm });
        return i18n.t('Entra en {s}: metal de transición. Aquí el grupo no se lee contando electrones de valencia.', { s: sb });
    }
    if (l === 'f') {
        const serie = n === 4 ? i18n.t('lantánidos') : i18n.t('actínidos');
        if (c === 14) return i18n.t('El {s} se completa con 14: termina la serie de los {x}.', { s: sb, x: serie });
        return i18n.t('Entra en {s}: {x}. Por eso la tabla tiene dos filas sueltas abajo: metidas dentro, tendría 32 columnas.', { s: sb, x: serie });
    }
    return '';
}
function mensajeIon(Z, q, c) {
    const ne = Z - q, noble = GASES_NOBLES.find(g => igualCfg(configNeutra(g), c));
    const iso = noble ? ' ' + i18n.t('Queda como {a} {n}.', { a: art(noble), n: nombre(noble) }) : '';
    if (ne === 0) return i18n.t('Sin electrones: el ion H⁺ es solo el núcleo, un protón.');
    if (q > 0) {
        const n0 = moeller(Z), perdidos = ORDEN.filter(sb => (n0[sb] || 0) > (c[sb] || 0));
        const dN = ORDEN.filter(sb => sb[1] === 'd' && (n0[sb] || 0) > 0);
        if (dN.length && perdidos.some(sb => sb[1] === 's')) {
            const s = perdidos.find(sb => sb[1] === 's'), d = dN[dN.length - 1];
            return i18n.t('Al formar el ion salen primero los {s}, los de la capa más externa, aunque se llenaron antes que los {d}.', { s, d }) + iso;
        }
        return (q === 1 ? i18n.t('Pierde 1 electrón, de la capa más externa.') : i18n.t('Pierde {q} electrones, de la capa más externa.', { q })) + iso;
    }
    return (q === -1 ? i18n.t('Gana 1 electrón, que entra en el hueco libre de menor energía.') : i18n.t('Gana {q} electrones, que entran en los huecos libres de menor energía.', { q: -q })) + iso;
}
function estadoPanel() {
    if (S.modo === 'coloca') return estadoColoca();
    const p = pasoLento(), Z = p ? p.Z : S.vZ, q = p ? p.q : S.vq, c = p ? cfgDe(Z, q) : S.vis;
    const lista = listaCfg(c), ne = Z - q, cam = CO.cam;
    const e = { lista, Z, ne };
    e.tag2 = Z ? (q ? i18n.t('ion {i} · {n} e⁻', { i: SIM[Z - 1] + cargaSup(q), n: ne }) : nombre(Z) + ' · ' + ne + ' e⁻') : '';
    const core = nucleoNoble(c), capas = porCapas(c).join(' · ');
    const abrev = core ? '[' + SIM[core - 1] + '] ' + cfgCorta(lista.filter(([sb]) => !(sb in configNeutra(core)))) : '';
    e.abrev = abrev;
    e.linea2 = (abrev ? i18n.t('abreviada: {a}', { a: abrev }) + '  ·  ' : '') + (ne ? i18n.t('por capas: {c}', { c: capas }) : '');
    if (!Z) { e.tag = i18n.t('ÁTOMO VACÍO'); e.col = THEME.tagNeutro; e.msg = mensajeNeutro(0); e.k = 'vacio'; return e; }
    const b = bloque(Z), per = periodo(Z), g = grupoDe(Z);
    if (q) {
        e.tag = (q > 0 ? i18n.t('CATIÓN') : i18n.t('ANIÓN')) + ' ' + SIM[Z - 1] + cargaSup(q);
        e.col = CO.cyan; e.msg = mensajeIon(Z, q, c); e.k = 'ion' + Z + '_' + q;
        const cr = configIon(Z, q);
        if (!igualCfg(cr, c)) {              // en pequeño, el ion real cuando no coincide
            const nr = nucleoNoble(cr), lr = listaCfg(cr);
            e.linea2 = i18n.t('excepción · ion real: {r}', { r: nr ? ('[' + SIM[nr - 1] + '] ' + cfgCorta(lr.filter(([sb]) => !(sb in configNeutra(nr))))).trim() : cfgCorta(lr) });
            e.col2 = OSC() ? CO.cam : THEME.change; e.exc = true;
        }
        return e;
    }
    e.msg = mensajeNeutro(Z); e.k = 'z' + Z + S.vista;
    if (EXCEPCIONES[Z]) {                    // en pequeño, la configuración real
        const cr = configNeutra(Z), nr = nucleoNoble(cr), lr = listaCfg(cr);
        e.linea2 = i18n.t('excepción · átomo real: {r}', { r: nr ? '[' + SIM[nr - 1] + '] ' + cfgCorta(lr.filter(([sb]) => !(sb in configNeutra(nr)))) : cfgCorta(lr) });
        e.col2 = OSC() ? CO.cam : THEME.change; e.exc = true;
    }
    if (Z === 19) { e.tag = i18n.t('NUEVO PERIODO · BLOQUE s'); e.col = cam; }
    else if (GASES_NOBLES.includes(Z) && Z > 2) { e.tag = i18n.t('GAS NOBLE · PERIODO {p}', { p: per }); e.col = cam; }
    else if (Z === 21 || Z === 39) { e.tag = i18n.t('EMPIEZA EL BLOQUE d'); e.col = cam; }
    else {
        e.col = BL[b];
        e.tag = g ? i18n.t('BLOQUE {b} · PERIODO {p} · GRUPO {g}', { b, p: per, g }) : i18n.t('BLOQUE {b} · {x}', { b, x: per === 6 ? i18n.t('LANTÁNIDOS') : i18n.t('ACTÍNIDOS') });
    }
    return e;
}
function estadoColoca() {
    const C = S.col, c = cfgColocada(), lista = listaCfg(c), n = colocados(), r = C.res, ERR = CO.ERR;
    const e = { lista, tag2: i18n.t('{n} · {a} de {b}', { n: nombre(C.Z), a: n, b: C.Z }), k: 'col' + C.Z };
    const v = (b) => b ? '✓' : '✗';
    if (!r) {
        e.tag = i18n.t('COLÓCALOS TÚ'); e.col = CO.cyan;
        e.linea2 = i18n.t('menor energía · Hund · Pauli');
        e.msg = n ? i18n.t('Sigue: de uno en uno, del hueco libre de menor energía hacia arriba. Luego pulsa «Comprobar».') : i18n.t('Toca las cajas de abajo arriba: cada electrón entra en el hueco libre de menor energía.');
        if (C.oculto) e.msg = i18n.t('Los {n} electrones de los subniveles de abajo ya están colocados.', { n: C.oculto }) + ' ' + e.msg;
        e.k += 'n';
        return e;
    }
    e.linea2 = `${v(!r.aufbau)} ${i18n.t('menor energía primero')}   ✓ ${i18n.t('Pauli')}   ${v(!r.hund)} ${i18n.t('Hund')}`;
    e.k += 'r' + r.t0;
    if (r.ok) {
        e.tag = i18n.t('¡CORRECTA!'); e.col = CO.OK;
        e.msg = i18n.t('Las tres reglas se cumplen: menor energía primero, Hund (de uno en uno antes de emparejar) y Pauli (dos como mucho, con espines contrarios).');
        return e;
    }
    e.marca = OSC() ? ERR : '#b4500f'; e.col = ERR;
    if (r.aufbau) {
        e.tag = i18n.t('CASI · FALLA MENOR ENERGÍA');
        e.msg = i18n.t('Queda un hueco libre en {a} y hay electrones más arriba, en {b}: cada electrón ocupa el hueco libre de menor energía.', { a: r.aufbau.bajo, b: r.aufbau.alto });
    } else if (r.hund) {
        e.tag = i18n.t('CASI · FALLA HUND');
        const k = C.cajas[r.hund].join('').length;
        e.msg = i18n.t('{s} está bien escrito, pero los {n} {b} tienen la misma energía: primero uno en cada caja y después se emparejan.', { s: r.hund + supN(k), n: i18n.t(NORB[r.hund[1]] === 3 ? 'tres' : 'cinco'), b: r.hund });
    } else if (r.dif > 0) {
        e.tag = r.dif === 1 ? i18n.t('FALTA 1') : i18n.t('FALTAN {n}', { n: r.dif });
        e.msg = i18n.t('{a} {n} tiene {z} electrones y has colocado {c}.', { a: art(C.Z) === 'la' ? 'La' : 'El', N: mayus(nombre(C.Z)), n: nombre(C.Z), z: C.Z, c: n });
    } else {
        e.tag = -r.dif === 1 ? i18n.t('SOBRA 1') : i18n.t('SOBRAN {n}', { n: -r.dif });
        e.msg = i18n.t('{a} {n} tiene {z} electrones y has colocado {c}.', { a: art(C.Z) === 'la' ? 'La' : 'El', N: mayus(nombre(C.Z)), n: nombre(C.Z), z: C.Z, c: n });
    }
    return e;
}
function partir(txt, w, o) {
    const pal = txt.split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
function dibujarPanel() {
    const P_ = LAY.panel, m = LAY.movil, e = estadoPanel();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: e.k, txt: e.tag + '. ' + (e.lista.length ? cfgCorta(e.lista) + '. ' : '') + e.msg }); }
    tarjetaE(P_.x, P_.y, P_.w, P_.h, m ? 22 : 24, THEME.panelBg);
    const px = P_.x + 22, xr = P_.x + P_.w - 22, ancho_ = P_.w - 44;
    const lado = 56, zF = S.modo === 'coloca' ? S.col.Z : e.Z;
    let fsT = m ? 16 : 17, tw = anchoT(e.tag, { fs: fsT, w: 700 }) * 1.06 + 34, ficha = zF > 0;
    if (ficha && tw > ancho_ - lado - 12) { fsT = 15; tw = anchoT(e.tag, { fs: fsT, w: 700 }) * 1.06 + 28; }
    if (tw > ancho_ - lado - 12) { ficha = false; fsT = m ? 16 : 17; tw = anchoT(e.tag, { fs: fsT, w: 700 }) * 1.06 + 34; }
    const sal = salto(S.tagT0), xt = ficha ? px + lado + 12 : px, yt = ficha ? P_.y + 28 : P_.y + 34, dy = ficha ? 5 : 0;
    if (ficha) fichaElemento(px, P_.y + 12, lado, zF, S.modo === 'llenar' && e.Z - e.ne ? cargaSup(e.Z - e.ne) : '', S.tagT0);
    grupo({ x: xt + tw / 2, y: yt, s: sal }, () => {
        if (sombra()) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK });
    });
    // configuración: completa si cabe; si no, la abreviada
    let fs = m ? 24 : 27, lista = e.lista, w2 = ficha ? -14 : e.tag2 ? anchoT(e.tag2, { fs: 15, w: 600, sys: true }) : 0;
    let wc = anchoCfg(lista, fs), y0 = P_.y + 92 + dy, linea2 = e.linea2, tag2Arriba = false;
    while (wc + w2 + 14 > ancho_ && fs > (m ? 20 : 22)) { fs -= 1; wc = anchoCfg(lista, fs); }
    if (wc + w2 + 14 > ancho_) {
        if (wc <= ancho_ && tw + w2 + 14 <= ancho_) tag2Arriba = true;
        else if (e.abrev) {
            const core = e.abrev.match(/^\[(\w+)\]/)[1], z0 = SIM.indexOf(core) + 1, cg = configNeutra(z0);
            lista = [['[' + core + ']', '']].concat(e.lista.filter(([sb]) => !(sb in cg)));
            wc = anchoCfg(lista, fs);
            if (!e.exc) linea2 = i18n.t('por capas: {c}', { c: porCapas(S.modo === 'coloca' ? cfgColocada() : cfgDe(e.Z, e.Z - e.ne)).join(' · ') });
            if (wc + w2 + 14 > ancho_) tag2Arriba = tw + w2 + 14 <= ancho_;
        }
    }
    while (anchoCfg(lista, fs) > ancho_ && fs > 18) fs -= 1;
    if (lista.length) cfgTexto(px, y0, lista, fs, THEME.text, e.marca);
    else T(px, y0, '—', { fs, w: 600, c: THEME.textDim });
    if (e.tag2 && ficha) T(xt + 4, P_.y + 64, e.tag2, { fs: 15, w: 600, c: THEME.textDim, sys: true });
    else if (e.tag2) T(xr, tag2Arriba ? P_.y + 41 : y0 - 2, e.tag2, { fs: 15, w: 600, c: THEME.textDim, a: 'end', sys: true });
    const l2 = partir(linea2, ancho_, { fs: m ? 15.5 : 17, w: 600 });
    l2.slice(0, 2).forEach((t, i) => T(px, P_.y + 124 + dy + i * 21, t, { fs: m ? 15.5 : 17, w: 600, c: e.col2 || THEME.textDim }));
    const ly = P_.y + 140 + dy + (l2.length > 1 ? 21 : 0);
    forma(`M${px} ${ly}H${xr}`, { s: THEME.linea, sw: 1.4 });
    const fsM = m ? 16.5 : 18, lead = m ? 23 : 24, lin = partir(e.msg, ancho_, { fs: fsM, w: 500 });
    lin.forEach((t, i) => T(px, ly + 28 + i * lead, t, { fs: fsM, w: 500, c: THEME.text }));
}

// ═════════ TABLA, MODELO Y MOELLER ═════════
function dibujarTablaEscena() {
    if (vistaAtomo()) { dibujarVisor('fondo'); actualizarVisorUI(); return; }
    const TG = LAY.T, co = S.modo === 'coloca', Z = co ? S.col.Z : (pasoLento() ? S.paso.Z : S.vZ);
    dibujarTabla(TG, { Z, periodo: Z ? periodo(Z) : null, objetivo: co ? S.col.Z : null, foco: S.focoTabla, popT0: S.tagT0 });
    nombreSobreTabla(TG);
    if (LAY.movil) { if (!S.tablaZoom) T(TG.x + 22, TG.y + TG.h - 9, i18n.t('toca la tabla para ampliarla'), { fs: 13, c: THEME.textDim, sys: true }); return; }
    grupo({ x: TG.x, y: TG.y }, () => {
        if (co) { etiqueta(344, 112, i18n.t('Reto del {n}: {z} electrones', { n: nombre(S.col.Z), z: S.col.Z }), OSC() ? CO.cyan : THEME.accent, 'middle', 16); return; }
        if (S.sello && millis() - S.sello.t0 < 4200) return;
        if (!S.paso && !S.cola.length && !S.vq && S.vZ) anotarGrupo(S.vZ, TG);
    });
}
// Al pasar el ratón (o el foco) por un elemento, su nombre
function nombreSobreTabla(TG) {
    const Z = S.hoverZ || S.focoTabla; if (!Z || LAY.movil) return;
    const xy = celdaXY(Z, TG); if (!xy) return;
    const t = nombre(Z) + ' · ' + Z, w = ancho(t, 15) + 20;
    const cx = Math.max(TG.x + 8 + w / 2, Math.min(TG.x + TG.w - 8 - w / 2, TG.x + xy[0] + TG.cw / 2));
    etiqueta(cx, TG.y + xy[1] - 17, t, OSC() ? '#dcebf6' : THEME.accent, 'middle', 15);
}
// «grupo 1: todos terminan en s¹», con la columna rodeada y algunos ejemplos
function anotarGrupo(Z, TG) {
    const g = grupoDe(Z); if (!g || (g > 2 && g < 13)) return;
    const per = periodo(Z), miembros = []; for (let z = 1; z <= 118; z++) if (grupoDe(z) === g && z < 104) miembros.push(z);
    const r0 = pos(miembros[0])[0], r1 = Math.min(7, Math.max(per + 1, r0 + 1));
    const gx = TG.cx0 + (g - 1) * (TG.cw + TG.cg), y1 = TG.ry0 + (r0 - 1) * (TG.rh + TG.rg) - 4, y2 = TG.ry0 + (r1 - 1) * (TG.rh + TG.rg) + TG.rh + 4;
    const cam = OSC() ? CO.cam : THEME.change;
    forma(R(gx - 6, y1, TG.cw + 12, y2 - y1, 11), { s: cam, sw: 2.2, dash: [6, 5] });
    const fin = { 1: 's¹', 2: 's²', 13: 'p¹', 14: 'p²', 15: 'p³', 16: 'p⁴', 17: 'p⁵', 18: 'p⁶' }[g];
    const txt = g === 18 ? i18n.t('grupo 18: terminan en p⁶ (el helio, en s²)') : i18n.t('grupo {g}: todos terminan en {f}', { g, f: fin });
    const yh = TG.ry0 + TG.rh / 2, izq = g <= 2, cx = izq ? 284 : 430;
    const w = etiqueta(cx, yh, txt, cam, 'middle', 16);
    if (izq) flecha(cx - w / 2 - 4, yh, gx + TG.cw + 10, g === 1 ? yh : y1 + 14, cam, 2.6, 10, true);
    else flecha(cx + w / 2 + 4, yh, g === 18 ? gx - 10 : gx + TG.cw / 2 - 8, g === 18 ? yh : y1 - 2, cam, 2.6, 10, true);
    const ej = miembros.slice(0, 4).map(z => { const l = listaCfg(configNeutra(z)), u = l[l.length - 1]; return [SIM[z - 1] + ' ' + u[0], u[1]]; });
    let xx = 0; const o = { fs: 16, w: 600, c: THEME.textDim }, partes = [];
    ej.forEach(([t, n], i) => { partes.push([t, n, i < ej.length - 1 ? ' · ' : ' …']); });
    partes.forEach(([t, n, sep]) => { xx += anchoT(t, o) + anchoT(String(n), Object.assign({}, o, { fs: letraLegible(16) * 0.66, fija: true })) + anchoT(sep, o); });
    let x = cx - xx / 2;
    partes.forEach(([t, n, sep]) => { x += Tsup(x, yh + 34, t, n, o); T(x, yh + 34, sep, o); x += anchoT(sep, o); });
}
function subModelo() {
    if (S.modo === 'coloca') { const r = S.col.res; return r && r.hund ? r.hund : r && r.aufbau ? r.aufbau.bajo : subDeMoeller(S.col.Z); }
    const p = S.paso;
    if (p) { const e = p.movs.find(m => m.a); if (e) return e.a; }
    const l = listaCfg(S.vis); return l.length ? l[l.length - 1][0] : null;
}
function hastaMoeller() {
    if (S.modo === 'coloca') return subDeMoeller(S.col.Z);
    const Z = pasoLento() ? S.paso.Z : S.vZ, q = pasoLento() ? S.paso.q : S.vq;
    return Z - q > 0 ? subDeMoeller(Z - q) : null;
}
// Dónde está el modelo: en su sitio o agrandado en el centro
function geomModelo() {
    const M = LAY.modelo;
    if (vistaAtomo()) return M;
    if (!S.mod.grande) return M;
    if (LAY.movil) { const r = 168, cy = M.cy - 150; return { cx: 185, cy, r, capY: cy + r + 14, capW: 230, fs: 15, bx: [8, 326], by: cy - r - 6, grande: true }; }
    return { cx: 883, cy: 318, r: 262, capY: 600, capW: 300, fs: 17, bx: [600, 1130], by: 50, grande: true };
}
function girarModelo() {
    const sb = subVisto(), m = S.mod, tipo = sb ? sb[1] : null;
    if (tipo !== m.tipo) { m.tipo = tipo; m.cual = 0; actualizarModeloUI(); }
    if (!m.arr && !MOV_REDUCIDO && millis() > m.quieto) m.yaw += Math.min(0.1, deltaTime / 1000) * 0.32;
}
function dibujarModeloYMoeller() {
    const Mo = LAY.moeller;
    dibujarMoeller(Mo.x, Mo.y, Mo.w, Mo.h, hastaMoeller(), { dx: Mo.dx, dy: Mo.dy });
    if (vistaAtomo()) dibujarMiniTabla();
}
// Lo único que se mueve cuando nadie toca nada: el orbital (o el átomo del visor)
function dibujarVivo() {
    if (vistaAtomo()) dibujarVisor('vivo');
    else pintarModelo(S.mod.grande ? subModelo() : subVisto());
}
function pintarModelo(sb) {
    const M = geomModelo(), m = S.mod;
    if (m.grande) forma(R(0, 0, CV_W, CV_H, 0), { f: '#06121e', op: 0.72 });
    dibujarModelo(M.cx, M.cy, M.r, sb, { yaw: m.yaw, pitch: m.pitch, cual: m.cual, grande: m.grande, ver: m.ver });
}
function colocarModelo() {
    if (!LAY) return;
    const M = geomModelo();
    colocarSobreLienzo($('mod-zona'), { x: M.cx - M.r, y: M.cy - M.r, w: 2 * M.r }, CV_W, CV_H);
    $('mod-zona').style.height = (100 * 2 * M.r / CV_H) + '%';
    colocarSobreLienzo($('mod-ver'), { x: M.cx - M.capW / 2, y: M.capY + 4, w: M.capW }, CV_W, CV_H);
    colocarSobreLienzo($('mod-otro'), { x: M.bx[0], y: M.by }, CV_W, CV_H);
    colocarSobreLienzo($('mod-zoom'), { x: M.bx[1], y: M.by }, CV_W, CV_H);
    actualizarModeloUI();
}
function actualizarModeloUI() {
    despertar();
    const m = S.mod, z = $('mod-zoom'), o = $('mod-otro'); if (!z) return;
    $('mod-velo').hidden = !m.grande;
    z.textContent = m.grande ? '✕' : '⤢';
    z.setAttribute('aria-label', m.grande ? i18n.t('Cerrar el modelo ampliado') : i18n.t('Agrandar el modelo'));
    z.title = z.getAttribute('aria-label');
    o.disabled = !m.tipo || m.tipo === 's';
    o.textContent = m.grande || LAY.movil || vistaAtomo() ? i18n.t('otro orbital ▸') : '▸';
    o.style.padding = m.grande || LAY.movil || vistaAtomo() ? '0 10px' : '';
    [$('mod-zona'), o, z, $('mod-ver')].forEach(e => { if (e) e.style.zIndex = m.grande ? 6 : ''; });
    marcar('[data-modver]', x => x.dataset.modver === m.ver);
    $('mod-velo').style.zIndex = m.grande ? 5 : '';
}
function agrandarModelo(si) { S.mod.grande = si; colocarModelo(); }
function otroOrbital() {
    const m = S.mod; if (!m.tipo || m.tipo === 's') return;
    const n = NORB[m.tipo];
    m.cual = m.tipo === 'p' ? (m.cual + 2) % (n + 1) - 1 : (m.cual + 1) % n;     // p: px → py → pz → los tres juntos
    const t = m.cual < 0 ? i18n.t('los {n} orbitales {t}', { n, t: m.tipo }) : i18n.t('{o} · {i} de {n}', { o: ORBITALES[m.tipo][m.cual][0], i: m.cual + 1, n });
    anunciar({ tag: 'orb-' + Date.now(), txt: t });
}
function iniciarModelo() {
    const z = $('mod-zona'), m = S.mod;
    z.addEventListener('pointerdown', (e) => { m.arr = { x: e.clientX, y: e.clientY }; try { z.setPointerCapture(e.pointerId); } catch (err) { /* nada */ } });
    z.addEventListener('pointermove', (e) => {
        if (!m.arr) return;
        const k = 2.6 / Math.max(80, z.getBoundingClientRect().width);
        m.yaw -= (e.clientX - m.arr.x) * k; m.pitch = Math.max(-1.45, Math.min(1.45, m.pitch + (e.clientY - m.arr.y) * k));
        m.arr = { x: e.clientX, y: e.clientY };
    });
    const soltar = () => { if (m.arr) { m.arr = null; m.quieto = millis() + 5000; } };
    z.addEventListener('pointerup', soltar); z.addEventListener('pointercancel', soltar);
    z.addEventListener('dblclick', () => agrandarModelo(!m.grande));
    z.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); otroOrbital(); return; }
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        m.yaw += d[0]; m.pitch = Math.max(-1.45, Math.min(1.45, m.pitch + d[1])); m.quieto = millis() + 5000;
    });
    document.querySelectorAll('[data-modver]').forEach(b => b.addEventListener('click', () => { m.ver = b.dataset.modver; actualizarModeloUI(); }));
    $('mod-otro').addEventListener('click', otroOrbital);
    $('mod-zoom').addEventListener('click', () => agrandarModelo(!m.grande));
    $('mod-velo').addEventListener('click', () => agrandarModelo(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.grande) agrandarModelo(false); });
}
function dibujarSello() {
    const s = S.sello; if (!s) return;
    const dt = millis() - s.t0;
    if (dt > 4200 && S.modo === 'llenar') { S.sello = null; return; }
    const op = dt > 3600 && S.modo === 'llenar' ? 1 - (dt - 3600) / 600 : 1;
    const m = LAY.movil, at = vistaAtomo(), x = m ? 60 : at ? 458 : 610, y = m ? LAY.T.y + (at ? 64 : 66) : at ? 70 : 84;
    grupo({ op }, () => selloPapel(x, y, s.t, s.sub, s.t0, m));
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: a la izquierda, una escalera de energía con los subniveles (1s, 2s, 2p…) como estantes de vidrio; los electrones entran de uno en uno en el hueco libre de menor energía. A la derecha, la tabla periódica se colorea por bloques a la vez. Debajo, la configuración electrónica, la forma del orbital y el diagrama de Moeller. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    crearRejilla();
    colocarMandos();
    fijarVisto(S.Z, S.q);
    iniciarEventos();
    moverAlturas(LAY.E, 0, true);
    aplicarUrl();
    actualizarUI();
    fitCanvas();
    despertar();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    if (S.modo === 'coloca' && !(S.col && S.col.cajas)) return;   // a mitad de cambiar de modo
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    const dt = Math.min(0.1, deltaTime / 1000);
    S.tm += dt;
    if (S.modo === 'llenar') avanzar(dt);
    if (S.paso || S.cola.length) despertar();
    girarModelo();
    const cv = drawingContext.canvas, clave = cv.width + 'x' + cv.height + temaActual();
    // Si nadie toca nada desde hace unos segundos, todo está quieto salvo el orbital: se guarda el resto
    // como imagen y cada fotograma solo se copia esa imagen y se pinta encima lo que se mueve.
    if (millis() > CAPA.hasta && CAPA.clave === clave && CAPA.lista) {
        drawingContext.save(); drawingContext.setTransform(1, 0, 0, 1, 0, 0);
        drawingContext.clearRect(0, 0, cv.width, cv.height); drawingContext.drawImage(CAPA.cv, 0, 0);
        drawingContext.restore();
        if (vistaAtomo()) actualizarVisorUI();
        dibujarVivo();
        escribirFrase();
        return;
    }
    clear();
    moverAlturas(LAY.E, dt);
    dibujarEscalera();
    dibujarTablaEscena();
    dibujarPanel();
    dibujarModeloYMoeller();
    if (millis() > CAPA.hasta) {            // este fotograma, sin lo que se mueve, es la imagen fija
        if (!CAPA.cv) CAPA.cv = document.createElement('canvas');
        if (CAPA.cv.width !== cv.width || CAPA.cv.height !== cv.height) { CAPA.cv.width = cv.width; CAPA.cv.height = cv.height; }
        const g = CAPA.cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(cv, 0, 0);
        CAPA.clave = clave; CAPA.lista = true;
    }
    if (S.mod.grande && !vistaAtomo()) { dibujarSello(); dibujarVivo(); } else { dibujarVivo(); dibujarSello(); }
    escribirFrase();
}
// «Despertar»: cualquier gesto o cambio vuelve a dibujarlo todo durante unos segundos (lo que tardan en irse
// los sellos y los avisos y en asentarse la escalera)
const CAPA = { cv: null, clave: '', lista: false, hasta: 0 };
function despertar() { CAPA.lista = false; CAPA.hasta = (typeof millis === 'function' ? millis() : 0) + 5200; }
// Girar el orbital (o el átomo) no despierta nada: ya se pinta en cada fotograma. Mover el ratón, tampoco
// (el nombre del elemento bajo el cursor avisa por su cuenta).
const despertarPorGesto = (e) => { const t = e.target; if (t && t.closest && t.closest('#mod-zona')) return; despertar(); };
['pointerdown', 'pointerup', 'keydown', 'keyup', 'wheel', 'touchstart', 'focusin', 'focusout', 'input', 'change', 'click'].forEach(ev => window.addEventListener(ev, despertarPorGesto, { capture: true, passive: true }));
['resize', 'orientationchange'].forEach(ev => window.addEventListener(ev, despertar));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { olvidarSprites(); despertar(); });

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function actualizarUI() {
    despertar();
    const b = document.body.classList;
    ['llenar', 'coloca'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-vista]', x => x.dataset.vista === S.vista);
    const vs = document.querySelector('[data-vista="sub"]');
    vs.disabled = S.modo === 'coloca';
    vs.title = S.modo === 'coloca' ? i18n.t('En «Colócalos tú» se colocan flechas en las cajas de los orbitales') : '';
    const bl = $('btn-lento');
    bl.setAttribute('aria-pressed', String(S.lento));
    bl.classList.toggle('active', S.lento);
    bl.querySelector('.txt-lento').textContent = S.lento ? i18n.t('Paso a paso: sí') : i18n.t('Paso a paso');
    bl.hidden = S.modo === 'coloca';
    $('btn-vaciar').querySelector('.txt-vaciar').textContent = S.modo === 'coloca' ? i18n.t('Borrar') : i18n.t('Vaciar');
    $('txt-carga').textContent = textoCarga(S.Z, S.q);
    $('btn-quitar').disabled = S.Z <= 0;
    $('btn-anadir').disabled = S.Z >= 118;
    $('btn-menos').disabled = S.Z - S.q <= 0 || S.q >= 3;
    $('btn-mas').disabled = S.Z === 0 || S.Z - S.q >= 118 || S.q <= -3;
    actualizarRejilla();
}
let fraseHecha = '';
function escribirFrase() {
    let a, b;
    const av = S.aviso && millis() - S.aviso.t0 < 4000 ? S.aviso.txt : null;
    if (S.modo === 'coloca') {
        a = i18n.t('Coloca los {z} electrones del {n} y pulsa «Comprobar»', { z: S.col.Z, n: nombre(S.col.Z) });
        b = av || i18n.t('las pistas no dan la solución: solo dicen qué regla falla');
    } else if (pasoLento()) {
        const p = S.paso, ent = p.movs.find(m => m.a && !m.de), sal = p.movs.find(m => m.de && !m.a), sal2 = p.movs.find(m => m.de && m.a);
        const t = p.t - p.d.ir;
        if (ent && !sal2) {
            const c = S.vis[ent.a] || 0, n = NORB[ent.a[1]];
            const r1 = '① ' + i18n.t('hueco libre más bajo: {s}', { s: ent.a }) + ' ✓';
            const r2 = '② ' + (n === 1 || c === 0 ? i18n.t('Hund: no hace falta') : c < n ? i18n.t('Hund: a una caja vacía') + ' ✓' : i18n.t('Hund: ya hay uno en cada caja') + ' ✓');
            const r3 = '③ ' + (c < n ? i18n.t('Pauli: caja vacía') : i18n.t('Pauli: espín contrario')) + ' ✓';
            a = [r1, t > 0.7 ? r2 : '', t > 1.4 ? r3 : ''].filter(Boolean).join('   ');
            b = i18n.t('cada electrón se para y se comprueban las tres reglas');
        } else if (sal2) {
            a = i18n.t('Un electrón pasa del {a} al {b}', { a: sal2.de, b: sal2.a });
            b = i18n.t('excepción: así queda más estable, aunque Moeller diga otra cosa');
        } else if (sal) {
            a = p.q > p.q0 ? i18n.t('Sale un electrón del {s}: el de la capa más externa', { s: sal.de }) : i18n.t('Sale el último electrón que entró: {s}', { s: sal.de });
            b = p.q > p.q0 ? i18n.t('al formar un catión, salen primero los electrones de mayor n') : i18n.t('vuelve al elemento anterior de la tabla');
        }
    } else {
        const Z = S.vZ, q = S.vq;
        if (!Z) { a = i18n.t('Átomo vacío: añade electrones de uno en uno'); b = i18n.t('cada uno entra en el hueco libre de menor energía'); }
        else if (q) { a = i18n.t('El ion {i} tiene {n} electrones: {a} {m} ha {v} {k}', { i: SIM[Z - 1] + cargaSup(q), n: Z - q, a: art(Z), m: nombre(Z), v: q > 0 ? i18n.t('perdido') : i18n.t('ganado'), k: Math.abs(q) }); b = q > 0 ? i18n.t('al quitar electrones salen primero los de la capa más externa') : i18n.t('el que llega entra en el hueco libre de menor energía'); }
        else { a = i18n.t('{A} {n} tiene {z} electrones: ocupan los subniveles de menor a mayor energía', { A: art(Z) === 'la' ? 'La' : 'El', N: mayus(nombre(Z)), n: nombre(Z), z: Z }); b = ''; }
        if (av) b = av;
    }
    const h = b ? `<strong>${a}</strong><br><em>${b}</em>` : `<strong>${a}</strong>`;
    if (h !== fraseHecha) { $('frase').innerHTML = h; fraseHecha = h; }
}
function cambiarModo(m, zReto) {
    if (m === S.modo) return;
    if (S.paso) terminarPaso(true);
    S.cola = []; S.sello = null;
    if (m === 'coloca') { S.vistaLlenar = S.vista; S.vista = 'orb'; S.modo = m; S.col = null; rehacerComposicion(); nuevoReto(zReto || (S.colZ || 8)); }
    else { S.colZ = S.col ? S.col.Z : null; S.col = null; S.modo = m; S.vista = S.vistaLlenar; S.ys = {}; rehacerComposicion(); moverAlturas(LAY.E, 0, true); }
    colocarCajas();
    actualizarUI();
    colocarSello();
}
function cambiarVista(v) {
    if (S.modo === 'coloca' && v === 'sub') return;
    S.vista = v; if (S.modo === 'llenar') S.vistaLlenar = v;
    rehacerComposicion();
    actualizarUI();
}
function rehacerComposicion() {
    despertar();
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function elegirElemento(Z) {
    if (S.modo === 'coloca') {
        if (Z > 36) { S.aviso = { txt: i18n.t('En «Colócalos tú» se llega hasta el kriptón (36).'), t0: millis() }; anunciar({ tag: 'aviso-' + Date.now(), txt: S.aviso.txt }); return; }
        nuevoReto(Z); return;
    }
    irA(Z, 0);
}

// ═════════ TABLA COMO REJILLA DE BOTONES (teclado, ratón y toque) ═════════
function crearRejilla() {
    const cont = $('rejilla');
    for (let Z = 1; Z <= 118; Z++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'celda'; b.dataset.z = Z; b.tabIndex = -1;
        b.setAttribute('aria-label', i18n.t('{n}, número atómico {z}', { n: nombre(Z), z: Z }));
        b.addEventListener('click', () => {
            if (LAY.movil && !S.tablaZoom) { S.tablaZoom = pos(Z)[1] <= 9 ? 'izq' : 'der'; rehacerComposicion(); return; }
            elegirElemento(Z);
        });
        b.addEventListener('focus', () => { S.focoTabla = Z; });
        b.addEventListener('mouseenter', () => { S.hoverZ = Z; despertar(); });
        b.addEventListener('mouseleave', () => { if (S.hoverZ === Z) { S.hoverZ = null; despertar(); } });
        b.addEventListener('blur', () => { if (S.focoTabla === Z) S.focoTabla = null; });
        cont.appendChild(b);
    }
    cont.addEventListener('keydown', (e) => {
        const Z = +e.target.dataset.z; if (!Z) return;
        const [r, c] = pos(Z), d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        let rr = r, cc = c;
        for (let k = 0; k < 18; k++) {
            rr += d[0]; cc += d[1];
            if (rr < 1 || rr > 9 || cc < 1 || cc > 18) break;
            const z2 = zEn(rr, cc);
            if (z2) { const b2 = cont.querySelector(`[data-z="${z2}"]`); if (b2.hidden && LAY.movil) { S.tablaZoom = cc <= 9 ? 'izq' : 'der'; rehacerComposicion(); } enfocarCelda(z2); break; }
        }
    });
}
function zEn(r, c) { for (let z = 1; z <= 118; z++) { const p = pos(z); if (p[0] === r && p[1] === c) return z; } return 0; }
function enfocarCelda(Z) { const cont = $('rejilla'); cont.querySelectorAll('.celda').forEach(b => { b.tabIndex = +b.dataset.z === Z ? 0 : -1; }); const b = cont.querySelector(`[data-z="${Z}"]`); if (b) b.focus(); }
function colocarRejilla() {
    const cont = $('rejilla'); if (!cont || !LAY) return;
    const TG = LAY.T;
    colocarSobreLienzo(cont, { x: TG.x, y: TG.y, w: TG.w }, CV_W, CV_H);
    cont.style.height = (100 * TG.h / CV_H) + '%';
    cont.querySelectorAll('.celda').forEach(b => {
        const xy = celdaXY(+b.dataset.z, TG);
        b.hidden = !xy; if (!xy) return;
        Object.assign(b.style, { left: (100 * xy[0] / TG.w) + '%', top: (100 * xy[1] / TG.h) + '%', width: (100 * TG.cw / TG.w) + '%', height: (100 * xy[2] / TG.h) + '%' });
    });
    actualizarRejilla();
}
function actualizarRejilla() {
    const cont = $('rejilla'); if (!cont) return;
    const Zsel = S.modo === 'coloca' && S.col ? S.col.Z : S.Z;
    let alguno = false;
    cont.querySelectorAll('.celda').forEach(b => { const z = +b.dataset.z; b.setAttribute('aria-current', String(z === Zsel)); if (b === document.activeElement) alguno = true; });
    if (!alguno) cont.querySelectorAll('.celda').forEach(b => { b.tabIndex = +b.dataset.z === Math.max(1, Zsel) && !b.hidden ? 0 : -1; });
}
// Cajas de «Colócalos tú» como botones (Tab entre cajas, espacio o Intro para cambiar)
function colocarCajas() {
    const cont = $('cajas'); if (!cont || !LAY) return;
    cont.innerHTML = '';
    if (S.modo !== 'coloca' || !S.col || !S.col.cajas) return;
    const EG = LAY.E, { Y } = objetivosY(EG);
    colocarSobreLienzo(cont, { x: 0, y: 0, w: EG.w }, CV_W, CV_H);
    cont.style.height = (100 * EG.h / CV_H) + '%';
    Object.keys(S.col.cajas).forEach(sb => {
        const M = medidaFila(sb, EG);
        for (let i = 0; i < NORB[sb[1]]; i++) {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'caja-btn';
            b.setAttribute('aria-label', i18n.t('Caja {i} del {s}', { i: i + 1, s: sb }));
            const x = EG.x0 + i * (M.bw + M.g), y = Y[sb] - EG.bh / 2;
            Object.assign(b.style, { left: (100 * x / EG.w) + '%', top: (100 * y / EG.h) + '%', width: (100 * M.bw / EG.w) + '%', height: (100 * EG.bh / EG.h) + '%' });
            b.addEventListener('click', () => tocarCaja(sb, i));
            b.addEventListener('focus', () => { S.col.foco = { sb, i }; });
            b.addEventListener('blur', () => { if (S.col && S.col.foco && S.col.foco.sb === sb && S.col.foco.i === i) S.col.foco = null; });
            cont.appendChild(b);
        }
    });
}

function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => cambiarVista(b.dataset.vista)));
    $('btn-lento').addEventListener('click', () => { S.lento = !S.lento; actualizarUI(); anunciar({ tag: 'lento-' + Date.now(), txt: S.lento ? i18n.t('Paso a paso: cada electrón se para y se comprueban las tres reglas.') : i18n.t('Paso a paso desactivado.') }); });
    $('btn-vaciar').addEventListener('click', () => { if (S.modo === 'coloca') vaciarCajas(); else irA(0, 0); });
    $('btn-anadir').addEventListener('click', () => irA(S.Z + 1, 0));
    $('btn-quitar').addEventListener('click', () => irA(S.Z - 1, 0));
    $('btn-mas').addEventListener('click', () => irA(S.Z, S.q - 1));
    $('btn-menos').addEventListener('click', () => irA(S.Z, S.q + 1));
    iniciarModelo();
    iniciarVisor();
    $('esc-arriba').addEventListener('click', () => moverEscalera(-2));
    $('esc-abajo').addEventListener('click', () => moverEscalera(2));
    $('esc-volver').addEventListener('click', () => { S.despl = 0; });
    $('canvas-container').addEventListener('wheel', (e) => {
        const cv = document.querySelector('#canvas-container canvas'); if (!cv || LAY.movil) return;
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CV_W, y = (e.clientY - r.top) / r.height * CV_H;
        if (x > LAY.E.w || y > LAY.E.sep || !e.deltaY) return;
        if (moverEscalera(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
    }, { passive: false });
    $('btn-comprobar').addEventListener('click', comprobar);
    $('btn-otro').addEventListener('click', otroElemento);
    $('zoom-tabla').addEventListener('click', () => { S.tablaZoom = S.tablaZoom ? null : 'izq'; rehacerComposicion(); });
    $('mitad-tabla').addEventListener('click', () => { S.tablaZoom = S.tablaZoom === 'izq' ? 'der' : 'izq'; rehacerComposicion(); });
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarEnlaceClase({ ruta: 'configuracion-electronica', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('← →: elemento anterior o siguiente'), i18n.t('+ y −: ganar o perder un electrón (ion)'), i18n.t('▲ ▼ o la rueda del ratón: subir y bajar por la escalera'), i18n.t('Orbital en 3D: arrástralo o usa las flechas para girarlo; doble clic o ⤢ para agrandarlo'), i18n.t('En la tabla: flechas para moverse e Intro para elegir'), i18n.t('En «Colócalos tú»: Tab entre cajas y espacio para cambiar')]);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"], #rejilla')) return;
        if (S.modo !== 'llenar') return;
        const fl = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (fl && !e.target.closest('button')) { e.preventDefault(); irA(S.Z + fl, 0); }
        else if (e.key === '+') { e.preventDefault(); if (!$('btn-mas').disabled) irA(S.Z, S.q - 1); }
        else if (e.key === '-' || e.key === '−') { e.preventDefault(); if (!$('btn-menos').disabled) irA(S.Z, S.q + 1); }
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent && !x.disabled), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-configuracion-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
// ?z=26&carga=2&vista=orbitales&modo=coloca&lento=1 (también ?elemento=fe)
function parametrosClase(p) {
    if (S.modo === 'coloca') { p.set('modo', 'coloca'); p.set('z', String(S.col.Z)); return; }
    p.set('z', String(S.Z));
    if (S.q) p.set('carga', String(S.q));
    if (S.vista === 'orb') p.set('vista', 'orbitales');
    if (S.lento) p.set('lento', '1');
    if (S.derecha === 'atomo') { p.set('ver', 'atomo'); if (S.visor === 'nube') p.set('atomo', 'nube'); }
}
function notaClase(partes) {
    if (S.modo === 'coloca') partes.push(i18n.t('«Colócalos tú» con el reto del {n}', { n: nombre(S.col.Z) }));
    else partes.push(S.Z ? (S.q ? i18n.t('el ion {i}', { i: SIM[S.Z - 1] + cargaSup(S.q) }) : nombre(S.Z)) + (S.vista === 'orb' ? ', ' + i18n.t('vista de orbitales') : '') : i18n.t('el átomo vacío'));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const zDe = (v) => { const n = parseInt(v, 10); if (n >= 0 && n <= 118) return n; const i = SIM.findIndex(s => s.toLowerCase() === v); if (i >= 0) return i + 1; const j = NOMBRE.indexOf(v); return j >= 0 ? j + 1 : null; };
    let z = null, carga = 0, modo = null, verAtomo = false;
    aplicarParametrosUrl({
        tema:     (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        vista:    (v) => { const k = { orbitales: 'orb', orb: 'orb', cajas: 'orb', subniveles: 'sub', sub: 'sub' }[v]; if (k) cambiarVista(k); },
        lento:    (v) => { S.lento = si(v); },
        z:        (v) => { const n = zDe(v); if (n != null) z = n; },
        elemento: (v) => { const n = zDe(v); if (n != null) z = n; },
        carga:    (v) => { const n = parseInt(v.replace('−', '-'), 10); if (isFinite(n)) carga = n; },
        modo:     (v) => { const k = { llenar: 'llenar', coloca: 'coloca', colocalos: 'coloca', 'colócalos': 'coloca' }[v]; if (k) modo = k; },
        retos:    (v) => { if (si(v)) abrirRetos(); },
        ver:      (v) => { if (v === 'atomo' || v === 'átomo') verAtomo = true; },
        atomo:    (v) => { if (v === 'nube' || v === 'orbitas' || v === 'órbitas') S.visor = v === 'nube' ? 'nube' : 'orbitas'; },
    });
    if (modo === 'coloca') cambiarModo('coloca', z != null && z >= 1 && z <= 36 ? z : null);
    else if (z != null) irA(z, carga, true);
    if (verAtomo && modo !== 'coloca') cambiarDerecha('atomo');
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
window.VISTAS_APAISADO = [
    { nombre: 'Escalera', x: 0, y: 0, w: 428, h: 680 },
    { nombre: 'Tabla', x: 428, y: 0, w: 902, h: 428 },
    { nombre: 'Explicación', x: 428, y: 424, w: 902, h: 256 },
];
