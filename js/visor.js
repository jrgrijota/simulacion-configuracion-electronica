// ═══════════════════════════════════════════════════════════════════
//  VISOR DEL ÁTOMO (modo «Llenar el átomo», selector «Tabla · Átomo»)
//  Ocupa el sitio de la tabla; la tabla pasa en pequeño al sitio del orbital.
//  · «Órbitas»: modelo de capas. Un anillo por nivel, cada uno de un color.
//    Solo el borde exterior va a escala (radio atómico, en pm, sobre una regla);
//    las órbitas interiores se reparten por igual.
//  · «Nube»: el átomo entero, sumando los orbitales ocupados. Sale casi
//    esférico: los orbitales tienen forma; el átomo, no.
//    Con «Realista · Modelo · Ambos» y las casillas de nivel y subnivel se
//    elige qué se dibuja; con un solo subnivel se ven sus orbitales.
//  Radios: los mismos de «El átomo por dentro» (Clementi et al., 1967; desde
//  el 87, covalentes de Cordero et al., 2008). Sin dato desde el 95 y en iones.
// ═══════════════════════════════════════════════════════════════════
const NIV = ['#f4f1de', '#ffd166', '#3ddc97', '#4cc9f0', '#b79cff', '#ff7ac0', '#ff8a5c'];
const NIV_OSC = ['#6b6450', '#946500', '#0c8050', '#0878a0', '#6a48c8', '#b82c74', '#b84a26'];   // sobre fondo claro
const colNivel = (n, claro) => (claro ? NIV_OSC : NIV)[Math.max(1, Math.min(7, n)) - 1];
const NUEVO_NIVEL = { 3: 2, 11: 10, 19: 18, 37: 36, 55: 54, 87: 86 };     // elemento → gas noble anterior

Object.assign(S, { derecha: 'tabla', visor: 'orbitas', ampliado: false, subOculto: {}, visCual: -1 });
const vistaAtomo = () => S.derecha === 'atomo' && S.modo === 'llenar';
const subVisto = () => subModelo();
// Qué se dibuja: los subniveles ocupados que no se han apagado en las casillas
const subsOcupados = () => ORDEN.filter(sb => (S.vis[sb] || 0) > 0);
const subsVisibles = () => subsOcupados().filter(sb => !S.subOculto[sb]);
const todoVisible = () => subsOcupados().every(sb => !S.subOculto[sb]);
const subUnico = () => { const v = subsVisibles(); return v.length === 1 ? v[0] : null; };
const orbOcupados = sb => Math.min(NORB[sb[1]], S.vis[sb] || 0);
const ampliadoV = () => S.ampliado || S.visor === 'nube';
function soloSub(sb) {          // deja encendido solo ese subnivel (otra vez: todos)
    if (subUnico() === sb) S.subOculto = {};
    else { S.subOculto = {}; subsOcupados().forEach(x => { if (x !== sb) S.subOculto[x] = true; }); }
    S.visCual = -1; visorUI = '';
}
function geomVisor() {
    const T_ = LAY.T, m = LAY.movil;
    if (m) return { x: T_.x, y: T_.y, w: T_.w, h: T_.h, cx: T_.x + T_.w / 2, cy: T_.y + 164, R: 94, movil: true };
    return { x: T_.x, y: T_.y, w: T_.w, h: T_.h, cx: T_.x + 330, cy: T_.y + 232, R: 158, col: T_.x + 672 };
}
// Radio dibujado (px), radio real (pm) y escala
function medidasAtomo(G) {
    const Z = S.vZ, q = S.vq, pm = Z >= 1 && Z <= RADIO_PM.length ? RADIO_PM[Z - 1] : null;
    if (!pm) return { pm: null, R: G.R * 0.82, px: null };
    const px = ampliadoV() ? G.R * 0.88 / pm : G.R / 300;
    return { pm: q ? null : pm, R: pm * px, px: q ? null : px, ion: !!q };
}
function dibujarVisor() {
    const G = geomVisor(), m = G.movil, c = S.vis, capas = porCapas(c), M = medidasAtomo(G), entero = todoVisible();
    tarjetaE(G.x, G.y, G.w, G.h, m ? 22 : 24);
    // el escenario es siempre oscuro: los colores de nivel se leen igual en todos los temas
    const ex = G.x + 12, ey = G.y + 56, ew = (m ? G.w : G.col - G.x - 16) - 24, eh = G.h - 56 - (m ? 80 : 12);
    forma(R(ex, ey, ew, eh, 18), { f: 'g:modBg', bb: [ex, ey, ew, eh] });
    if (!S.vZ) {
        T(G.cx, G.cy, i18n.t('Átomo vacío'), { fs: 17, w: 600, a: 'middle', c: '#a9c6de' });
        circ_(G.cx, G.cy - 34, 5, { f: CO.nucleo, s: INK, sw: 1.5 });
    } else {
        const orb = S.visor === 'orbitas';
        circ_(G.cx, G.cy, M.R + 26, { f: 'g:halo', op: 0.5 });
        if (orb) dibujarOrbitas(G, M, capas); else dibujarNubeAtomo(G, M, c, capas);
        if (orb || entero) cotaRadio(G, M);
        if (orb) notaVisor(G, i18n.t('modelo de capas · el borde, a escala'));
        else {
            if (!m && !(subUnico() && orbOcupados(subUnico()) > 1)) T(G.col - 30, G.y + G.h - 30, i18n.t('arrastra para girar'), { fs: 15, w: 600, c: '#a9c6de', a: 'end', sys: true });
            const u = subUnico();
            if (u) {            // qué orbitales del subnivel se ven
                const k = orbOcupados(u), l = ORBITALES[u[1]], cu = S.visCual;
                const t = u + ' · ' + (k === 1 ? l[0][0] : cu < 0 ? i18n.t('los {n} orbitales {t}', { n: k, t: u[1] }) : i18n.t('{o} · {i} de {n}', { o: l[cu][0], i: cu + 1, n: k }));
                etiqueta(m ? G.cx : G.x + 30 + (ancho(t, 15) + 20) / 2, m ? G.y + G.h - 100 : G.y + 82, t, BL[u[1]], 'middle', 15);
            }
        }
    }
    if (!m && M.px && (S.visor === 'orbitas' || entero)) reglaPm(ex + 18, G.y + G.h - 42, M.px);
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
    const hasta = ampliadoV() ? Math.max(50, Math.floor(150 / px / 50) * 50) : 300, paso = hasta <= 100 ? 25 : 50;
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
        T(cx, G.y + G.h - (G.movil ? 94 : 32), t, { fs: 15, w: 600, a: 'middle', c: '#a9c6de', sys: true });
    }
    // al estrenar nivel: el contorno del gas noble anterior, para ver el salto
    const g = !S.vq && M.px && !(G.movil && S.visor === 'nube') ? NUEVO_NIVEL[S.vZ] : null;
    if (g) {
        const r = RADIO_PM[g - 1] * M.px;
        forma(E(cx, cy, r, r), { s: '#dcebf6', sw: 1.6, dash: [4, 5], op: 0.9 });
        const xl = G.movil ? G.x + 22 : G.col - 250, yl = G.movil ? G.y + G.h - 98 : G.y + G.h - 36;
        forma(`M${xl} ${yl}h26`, { s: '#dcebf6', sw: 1.8, dash: [4, 5] });
        T(xl + 34, yl + 5, i18n.t('{g}: {r} pm', { g: nombre(g), r: RADIO_PM[g - 1] }), { fs: 15, w: 600, c: '#dcebf6', sys: true });
    }
}
// «Órbitas»: un anillo por nivel (color del nivel) con sus electrones agrupados por subnivel (color s, p, d, f)
function dibujarOrbitas(G, M, capas) {
    const n = capas.length, cx = G.cx, cy = G.cy, ult = S.vq ? null : subModelo(), c = S.vis, tipos = {};
    capas.forEach((e, i) => {
        if (!e) return;
        const r = M.R * (i + 1) / n, col = NIV[i], fuera = i === n - 1;
        const grupos = ['s', 'p', 'd', 'f'].map(l => [l, c[(i + 1) + l] || 0]).filter(g => g[1] && !S.subOculto[(i + 1) + g[0]]);
        if (!grupos.length) { forma(E(cx, cy, r, r), { s: col, sw: 1.4, op: 0.3, dash: [3, 6] }); return; }
        e = grupos.reduce((a, g) => a + g[1], 0);
        forma(E(cx, cy, r, r), { s: col, sw: fuera ? 2.4 : 1.8, op: fuera ? 1 : 0.8 });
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
    let x = G.x + 30; const y = G.y + (G.movil ? G.h - 98 : 78);
    if (!G.movil || !NUEVO_NIVEL[S.vZ]) ['s', 'p', 'd', 'f'].forEach(l => { if (!tipos[l]) return; circ_(x, y, 5.5, { f: BL[l], s: INK, sw: 1.4 }); T(x + 11, y + 5.5, l, { fs: 16, w: 700, c: BL[l] }); x += 44; });
}
// «Nube»: los orbitales de los subniveles encendidos, con el color de su nivel.
// Realista = destellos sorteados con |ψ|²; Modelo = superficies que encierran el 90 %; Ambos = las dos cosas.
const RGB_NIV = NIV.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
let LIENZO_VIS = null;
const CHISPAS = { firma: '', l: [] };
// Un punto nuevo, sorteado en ese momento con la probabilidad |ψ|² del orbital (no sale de ninguna lista previa):
// la dirección, por aceptación-rechazo con la parte angular; la distancia, con la parte radial.
function sorteoOrbital(sb, i) {
    const tipo = sb[1], fn = ORBITALES[tipo][i][1], mx = nube3D(sb, i, 700).mx, rad = radiosDe(nDe(sb), L_DE[tipo]);
    for (let it = 0; it < 200; it++) {
        const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - z * z), x = h * Math.cos(a), y = h * Math.sin(a), w = fn(x, y, z) / mx;
        if (Math.random() > w * w) continue;
        const r = Math.max(0, rad(Math.random()) + (Math.random() - 0.5) / 1600);
        return [x * r, y * r, z * r];
    }
    return [0, 0, 0];
}
function dibujarNubeAtomo(G, M, c, capas) {
    const ctx = cx2(), mo = S.mod, tm = millis() / 1000, VIDA = 2.6, ver = mo.ver || 'real', u = subUnico();
    const cy_ = Math.cos(mo.yaw), sy_ = Math.sin(mo.yaw), cp = Math.cos(mo.pitch), sp = Math.sin(mo.pitch);
    const lista = [];
    subsVisibles().forEach(sb => { const k = orbOcupados(sb); for (let i = 0; i < k; i++) if (!(u && S.visCual >= 0) || i === S.visCual) lista.push([sb, i]); });
    const pintaNucleo = () => { circ_(G.cx, G.cy, 5, { f: CO.nucleo, s: INK, sw: 1.5 }); };
    if (!lista.length) { pintaNucleo(); return; }
    // con todo encendido el átomo va a escala; con una parte, lo encendido llena el visor
    const entero = todoVisible(), n = entero ? capas.length : Math.max(...lista.map(o => nDe(o[0])));
    const Rb = entero ? Math.min(M.R * 1.18, G.R * 1.08) : G.R * 1.02, niveles = [...new Set(lista.map(o => nDe(o[0])))].sort((a, b) => b - a);
    const a0 = ctx.globalAlpha;
    if (entero && M.pm) forma(E(G.cx, G.cy, M.R, M.R), { s: NIV[n - 1], sw: 1.4, dash: [2, 6], op: 0.55 });
    if (ver !== 'modelo') {
        // Cada destello se sortea de nuevo cada vez (nunca repite sitio): aparece de golpe donde es probable
        // encontrar el electrón y se apaga despacio; son los rescoldos de muchos destellos los que dibujan la forma.
        const peso = sb => Math.pow(nDe(sb), 2.2), suma = lista.reduce((a, o) => a + peso(o[0]), 0), total = G.movil ? 1900 : 3600, P_ = [];
        const firma = lista.map(o => o[0] + o[1]).join() + '|' + total;
        if (CHISPAS.firma !== firma) {
            CHISPAS.firma = firma; CHISPAS.l = [];
            lista.forEach(([sb], o) => { const k = Math.max(24, Math.round(total * peso(sb) / suma)); for (let q = 0; q < k; q++) CHISPAS.l.push({ o, t0: -1e9, vida: 1, x: 0, y: 0, z: 0, ini: true }); });
        }
        CHISPAS.l.forEach(ch => {
            if (tm - ch.t0 > ch.vida) {
                const p = sorteoOrbital(lista[ch.o][0], lista[ch.o][1]);
                ch.x = p[0]; ch.y = p[1]; ch.z = p[2];
                ch.vida = 2.6 + Math.random() * 2.2;
                ch.t0 = ch.ini || MOV_REDUCIDO ? tm - Math.random() * ch.vida : tm; ch.ini = false;      // al empezar, repartidos en el tiempo
                if (MOV_REDUCIDO) ch.vida = 1e9;
            }
            const sb = lista[ch.o][0], nv = nDe(sb), esc = Rb * nv / n, edad = MOV_REDUCIDO ? 0.35 : (tm - ch.t0) / ch.vida;
            const X = ch.x * cy_ - ch.y * sy_, Y = ch.x * sy_ + ch.y * cy_, d = (Y * cp + ch.z * sp) * nv / n, f = 1 / (1 - d * 0.2);
            P_.push([G.cx + X * esc * f, G.cy - (ch.z * cp - Y * sp) * esc * f, d, nv - 1, edad < 0.03 ? 1.6 : 0.95 * Math.pow(1 - edad, 1.6), f]);
        });
        P_.sort((a, b) => a[2] - b[2]);
        let nucleo = false;
        P_.forEach(p => {
            if (!nucleo && p[2] > 0) { ctx.globalAlpha = a0; pintaNucleo(); nucleo = true; }
            const luz = (p[2] + 1) / 2;
            ctx.globalAlpha = a0 * Math.min(1, (0.3 + 0.7 * luz) * p[4]);
            ctx.fillStyle = NIV[p[3]];
            ctx.beginPath(); ctx.arc(p[0], p[1], (0.9 + 0.9 * luz) * p[5] * (p[4] > 1.2 ? 1.6 : 1) * (entero ? 1 : 1.25), 0, 6.2832); ctx.fill();
        });
        ctx.globalAlpha = a0;
        if (!nucleo) pintaNucleo();
    } else pintaNucleo();
    if (ver !== 'real') {
        // superficies: se calculan poco a poco (dos por fotograma) para no parar la escena
        let cupo = 2, puntos = 0; const listos = [];
        const fuera2 = niveles.slice(0, 2);          // lo de dentro queda tapado: no hace falta calcularlo
        lista.forEach(([sb, i]) => { if (!fuera2.includes(nDe(sb))) return; const k = sb + '_' + i; if (!SUPERF[k]) { if (cupo-- <= 0) return; } const s_ = superficie3D(sb, i); listos.push([sb, s_]); puntos += s_.length; });
        const salto = Math.max(1, Math.ceil(puntos / (G.movil ? 14000 : 24000)));
        const lado = Math.ceil(2 * G.R * 1.2) + 4, esc0 = ctx.getTransform().a || 1, px = Math.ceil(lado * esc0);
        if (!LIENZO_VIS) LIENZO_VIS = document.createElement('canvas');
        const L_ = LIENZO_VIS; if (L_.width !== px) L_.width = L_.height = px;
        const g = L_.getContext('2d');
        [...niveles].reverse().forEach((nv, k_, arr) => {             // de dentro afuera: lo de fuera se pinta encima
            const rango = arr.length - 1 - k_;
            const Q_ = [], esc = Rb * nv / n, t = RGB_NIV[nv - 1];
            listos.forEach(([sb, s_]) => {
                if (nDe(sb) !== nv) return;
                for (let j = 0; j < s_.length; j += salto) {
                    const p = s_[j], X = p[0] * cy_ - p[1] * sy_, Y = p[0] * sy_ + p[1] * cy_, d = Y * cp + p[2] * sp, f = 1 / (1 - d * 0.2 * nv / n);
                    const nX = p[3] * cy_ - p[4] * sy_, nY = p[3] * sy_ + p[4] * cy_, nd = nY * cp + p[5] * sp, nS = -(p[5] * cp - nY * sp);
                    Q_.push([X * esc * f, -(p[2] * cp - Y * sp) * esc * f, d, f, Math.max(0, -0.42 * nX - 0.5 * nS + 0.76 * nd)]);
                }
            });
            if (!Q_.length) return;
            Q_.sort((a, b) => a[2] - b[2]);
            g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.setTransform(esc0, 0, 0, esc0, px / 2, px / 2);
            const rp = Math.max(1.4, 2 / 56 * esc * 0.85 * Math.sqrt(salto));
            Q_.forEach(q => {
                const b = 0.22 + 0.78 * q[4], br = q[4] > 0.93 ? (q[4] - 0.93) * 8 : 0;
                g.fillStyle = `rgb(${Math.round(Math.min(255, t[0] * b + 255 * br))},${Math.round(Math.min(255, t[1] * b + 255 * br))},${Math.round(Math.min(255, t[2] * b + 255 * br))})`;
                g.beginPath(); g.arc(q[0], q[1], rp * q[3], 0, 6.2832); g.fill();
            });
            const al = rango === 0 ? (arr.length > 1 ? 0.86 : 1) : 1;      // lo de fuera predomina y tapa (apantalla) lo de dentro, que solo se adivina
            ctx.globalAlpha = a0 * al * (ver === 'ambos' ? 0.42 : 1);
            ctx.drawImage(L_, G.cx - lado / 2, G.cy - lado / 2, lado, lado);
        });
        ctx.globalAlpha = a0;
    }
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
    [vm, nv, ba, bz, mt, $('vis-orbs')].forEach(e => { e.hidden = !at; });
    $('rejilla').hidden = at;
    colocarSobreLienzo(d, at ? { x: T_.x + (m ? 8 : 18), y: T_.y + 10, w: m ? 150 : 176 } : { x: T_.x + (m ? 150 : 178), y: T_.y + (m ? 12 : 8), w: m ? 150 : 176 }, CV_W, CV_H);
    visorUI = '';
    if (!at) { actualizarVisorUI(); return; }
    colocarSobreLienzo(vm, { x: T_.x + (m ? 166 : 206), y: T_.y + 10, w: m ? 196 : 200 }, CV_W, CV_H);
    const gm = geomMini();
    colocarSobreLienzo(mt, { x: gm.x, y: gm.y, w: gm.w }, CV_W, CV_H); mt.style.height = (100 * gm.h / CV_H) + '%';
    nv.classList.toggle('fila', m);
    if (m) {
        colocarSobreLienzo(nv, { x: 10, y: T_.y + T_.h - 70, w: 350 }, CV_W, CV_H);
        colocarSobreLienzo(ba, { x: T_.w - 138, y: T_.y + 104 }, CV_W, CV_H);
        colocarSobreLienzo(bz, { x: T_.w - 52, y: T_.y + 60 }, CV_W, CV_H);
    } else {
        colocarSobreLienzo(nv, { x: G.col, y: T_.y + 92, w: 196 }, CV_W, CV_H);
        colocarSobreLienzo(ba, { x: G.col, y: T_.y + 346, w: 196 }, CV_W, CV_H);
        colocarSobreLienzo(bz, { x: G.col, y: T_.y + 346, w: 196 }, CV_W, CV_H);
    }
    actualizarVisorUI();
}
let visorUI = '';
function actualizarVisorUI() {
    if (!$('vis-derecha')) return;
    const at = vistaAtomo(), m = LAY.movil, oc = subsOcupados(), u = subUnico(), nube = S.visor === 'nube';
    if (u && S.visCual >= orbOcupados(u)) S.visCual = -1;
    const k = [S.derecha, S.visor, S.ampliado, oc.join(), JSON.stringify(S.subOculto), S.visCual, m, S.modo, S.vq, S.vZ].join('|');
    if (k === visorUI) return; visorUI = k;
    marcar('[data-derecha]', x => x.dataset.derecha === S.derecha);
    marcar('[data-visor]', x => x.dataset.visor === S.visor);
    document.querySelectorAll('.chip-nivel').forEach(b => {
        const n = +b.dataset.nivel, suyos = oc.filter(sb => nDe(sb) === n), e = suyos.reduce((a, sb) => a + S.vis[sb], 0);
        b.disabled = !e; b.setAttribute('aria-pressed', String(suyos.some(sb => !S.subOculto[sb])));
        b.style.setProperty('--niv', NIV[n - 1]);
        b.setAttribute('aria-label', i18n.t('Nivel {n}: {e} electrones. Mostrar u ocultar', { n, e })); b.title = b.getAttribute('aria-label');
    });
    document.querySelectorAll('.chip-sub').forEach(b => {
        const sb = b.dataset.sb, e = S.vis[sb] || 0;
        b.disabled = !e; b.setAttribute('aria-pressed', String(!S.subOculto[sb]));
        b.style.setProperty('--niv', NIV[nDe(sb) - 1]);
        b.setAttribute('aria-label', i18n.t('{s}: {e} electrones. Mostrar u ocultar', { s: sb, e })); b.title = b.getAttribute('aria-label');
    });
    document.querySelectorAll('.fila-nivel').forEach(f => { f.hidden = m && !oc.some(sb => nDe(sb) === +f.dataset.nivel); });
    const ba = $('vis-aislar'), bz = $('vis-ampliar');
    ba.textContent = i18n.t('ver orbitales ▸');
    if (at) {
        // un solo subnivel: en pantalla grande, sus orbitales para elegir; en el móvil, un botón que los recorre
        const varios = nube && u && orbOcupados(u) > 1, vo = $('vis-orbs');
        ba.hidden = !(varios && m);
        vo.hidden = !(varios && !m);
        if (varios && !m) {
            const G = geomVisor(), kk = orbOcupados(u), l = ORBITALES[u[1]], filas = u[1] === 'f' && kk > 4 ? 2 : 1;
            vo.innerHTML = '';
            [-1, ...Array.from({ length: kk }, (_, i) => i)].forEach(i => {
                const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-orb'; b.setAttribute('role', 'radio');
                b.textContent = i < 0 ? i18n.t('todos') : l[i][0]; b.setAttribute('aria-checked', String(S.visCual === i));
                b.style.setProperty('--niv', BL[u[1]]);
                b.addEventListener('click', () => { S.visCual = i; visorUI = ''; actualizarVisorUI(); });
                vo.appendChild(b);
            });
            colocarSobreLienzo(vo, { x: G.x + 24, y: G.y + G.h - (filas === 2 ? 98 : 56), w: G.col - G.x - 16 - 48 }, CV_W, CV_H);
        }
        bz.hidden = nube;
        bz.textContent = m ? (S.ampliado ? '1:1' : '⤢') : (S.ampliado ? i18n.t('volver a la escala fija') : i18n.t('⤢ ampliar el átomo'));
        bz.setAttribute('aria-label', S.ampliado ? i18n.t('volver a la escala fija') : i18n.t('⤢ ampliar el átomo'));
        bz.disabled = !S.vZ || !!S.vq || S.vZ > RADIO_PM.length;
        // la nube se gira y se elige cómo verla con los mandos del modelo 3D
        const G = geomVisor();
        $('mod-zoom').hidden = true; $('mod-otro').hidden = true;
        $('mod-ver').hidden = !nube || !S.vZ; $('mod-zona').hidden = !nube || !S.vZ;
        colocarSobreLienzo($('mod-zona'), { x: G.cx - G.R, y: G.cy - G.R, w: 2 * G.R }, CV_W, CV_H); $('mod-zona').style.height = (100 * 2 * G.R / CV_H) + '%';
        colocarSobreLienzo($('mod-ver'), m ? { x: 16, y: LAY.T.y + 62, w: 236 } : { x: G.col - 30 - 262, y: G.y + 64, w: 262 }, CV_W, CV_H);
    } else { ['mod-zoom', 'mod-otro', 'mod-ver', 'mod-zona'].forEach(id => { $(id).hidden = false; }); colocarModelo(); }
}
function cambiarDerecha(v) {
    if (v === S.derecha) return;
    S.derecha = v;
    if (v === 'atomo') { S.mod.grande = false; S.tablaZoom = null; }
    visorUI = '';
    rehacerComposicion(); actualizarUI();
    anunciar({ tag: 'der-' + Date.now(), txt: v === 'atomo' ? i18n.t('Visor del átomo. La tabla periódica queda en pequeño debajo.') : i18n.t('Tabla periódica') });
}
function iniciarVisor() {
    const nv = $('niveles'), nuevo = (cl, txt) => { const b = document.createElement('button'); b.type = 'button'; b.className = cl; b.textContent = txt; return b; };
    FILAS_M.forEach((subs, i) => {
        const n = i + 1, fila = document.createElement('div'); fila.className = 'fila-nivel'; fila.dataset.nivel = n; nv.appendChild(fila);
        const b = nuevo('chip-nivel', String(n)); b.dataset.nivel = n; fila.appendChild(b);
        b.addEventListener('click', () => {
            const suyos = subsOcupados().filter(sb => nDe(sb) === n), alguno = suyos.some(sb => !S.subOculto[sb]);
            suyos.forEach(sb => { if (alguno) S.subOculto[sb] = true; else delete S.subOculto[sb]; });
            S.visCual = -1; visorUI = ''; actualizarVisorUI();
        });
        subs.forEach(sb => {
            const c = nuevo('chip-sub', sb); c.dataset.sb = sb; fila.appendChild(c);
            c.addEventListener('click', () => { if (S.subOculto[sb]) delete S.subOculto[sb]; else S.subOculto[sb] = true; S.visCual = -1; visorUI = ''; actualizarVisorUI(); });
        });
    });
    document.querySelectorAll('[data-derecha]').forEach(b => { b.textContent = i18n.t(b.textContent.trim()); b.addEventListener('click', () => cambiarDerecha(b.dataset.derecha)); });
    document.querySelectorAll('[data-visor]').forEach(b => { b.textContent = i18n.t(b.textContent.trim()); b.addEventListener('click', () => { S.visor = b.dataset.visor; visorUI = ''; actualizarVisorUI(); }); });
    $('vis-aislar').addEventListener('click', () => { const u = subUnico(); if (!u) return; const k = orbOcupados(u); S.visCual = S.visCual + 1 >= k ? -1 : S.visCual + 1; visorUI = ''; actualizarVisorUI(); });
    $('vis-ampliar').addEventListener('click', () => { S.ampliado = !S.ampliado; visorUI = ''; actualizarVisorUI(); });
    $('mini-tabla').addEventListener('click', () => cambiarDerecha('tabla'));
    // tocar un subnivel ocupado de la escalera: deja encendido solo ese (otra vez: el átomo entero)
    $('canvas-container').addEventListener('click', (e) => {
        if (!vistaAtomo()) return;
        const cv = document.querySelector('#canvas-container canvas'); if (!cv) return;
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CV_W, y = (e.clientY - r.top) / r.height * CV_H, EG = LAY.E;
        if (x > EG.w || y > EG.bot + EG.bh / 2 + 8 || y < EG.top - EG.bh) return;
        const sb = ORDEN.find(s => (S.vis[s] || 0) > 0 && S.ys[s] != null && Math.abs(S.ys[s] - y) < EG.bh / 2 + 6);
        if (!sb) return;
        soloSub(sb); actualizarVisorUI();
        anunciar({ tag: 'ais-' + Date.now(), txt: subUnico() ? i18n.t('orbitales del {s}', { s: sb }) : i18n.t('← átomo entero') });
    });
}
