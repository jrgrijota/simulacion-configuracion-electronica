// ═══════════════════════════════════════════════════════════════════
//  DATOS DE LA ESCENA «CONFIGURACIÓN ELECTRÓNICA»
//  Los 118 elementos, el orden de llenado (diagrama de Moeller), la
//  posición en la tabla (IUPAC: huecos 57–71 y 89–103 en el grupo 3 y
//  las dos filas del bloque f debajo) y las configuraciones reales.
//
//  Excepciones: configuraciones del estado fundamental de las tablas del
//  NIST (Atomic Spectra Database, «Ground levels and ionization energies
//  for the neutral atoms»). De Z = 104 en adelante son previstas: esos
//  átomos duran fracciones de segundo y no se han podido medir.
// ═══════════════════════════════════════════════════════════════════

const SIM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NOMBRE = ('hidrógeno helio litio berilio boro carbono nitrógeno oxígeno flúor neón sodio magnesio aluminio silicio fósforo azufre cloro argón ' +
    'potasio calcio escandio titanio vanadio cromo manganeso hierro cobalto níquel cobre cinc galio germanio arsénico selenio bromo kriptón ' +
    'rubidio estroncio itrio circonio niobio molibdeno tecnecio rutenio rodio paladio plata cadmio indio estaño antimonio telurio yodo xenón ' +
    'cesio bario lantano cerio praseodimio neodimio prometio samario europio gadolinio terbio disprosio holmio erbio tulio iterbio lutecio ' +
    'hafnio tantalio wolframio renio osmio iridio platino oro mercurio talio plomo bismuto polonio astato radón ' +
    'francio radio actinio torio protactinio uranio neptunio plutonio americio curio berkelio californio einstenio fermio mendelevio nobelio laurencio ' +
    'rutherfordio dubnio seaborgio bohrio hasio meitnerio darmstatio roentgenio copernicio nihonio flerovio moscovio livermorio teneso oganesón').split(' ');

// Orden de llenado (regla de Madelung, la del diagrama de Moeller)
const ORDEN = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 }, NORB = { s: 1, p: 3, d: 5, f: 7 };
const capDe = (sb) => CAP[sb[1]];
const nDe = (sb) => +sb[0];
const L_DE = { s: 0, p: 1, d: 2, f: 3 };
const GASES_NOBLES = [2, 10, 18, 36, 54, 86, 118];

// Configuraciones reales que no siguen el orden de Moeller (NIST). Solo se
// escriben los subniveles que cambian respecto a Moeller.
const EXCEPCIONES = {
    24: { '4s': 1, '3d': 5 },            // Cr  [Ar] 3d⁵ 4s¹
    29: { '4s': 1, '3d': 10 },           // Cu  [Ar] 3d¹⁰ 4s¹
    41: { '5s': 1, '4d': 4 },            // Nb  [Kr] 4d⁴ 5s¹
    42: { '5s': 1, '4d': 5 },            // Mo  [Kr] 4d⁵ 5s¹
    44: { '5s': 1, '4d': 7 },            // Ru  [Kr] 4d⁷ 5s¹
    45: { '5s': 1, '4d': 8 },            // Rh  [Kr] 4d⁸ 5s¹
    46: { '5s': 0, '4d': 10 },           // Pd  [Kr] 4d¹⁰
    47: { '5s': 1, '4d': 10 },           // Ag  [Kr] 4d¹⁰ 5s¹
    57: { '4f': 0, '5d': 1 },            // La  [Xe] 5d¹ 6s²
    58: { '4f': 1, '5d': 1 },            // Ce  [Xe] 4f¹ 5d¹ 6s²
    64: { '4f': 7, '5d': 1 },            // Gd  [Xe] 4f⁷ 5d¹ 6s²
    78: { '6s': 1, '5d': 9 },            // Pt  [Xe] 4f¹⁴ 5d⁹ 6s¹
    79: { '6s': 1, '5d': 10 },           // Au  [Xe] 4f¹⁴ 5d¹⁰ 6s¹
    89: { '5f': 0, '6d': 1 },            // Ac  [Rn] 6d¹ 7s²
    90: { '5f': 0, '6d': 2 },            // Th  [Rn] 6d² 7s²
    91: { '5f': 2, '6d': 1 },            // Pa  [Rn] 5f² 6d¹ 7s²
    92: { '5f': 3, '6d': 1 },            // U   [Rn] 5f³ 6d¹ 7s²
    93: { '5f': 4, '6d': 1 },            // Np  [Rn] 5f⁴ 6d¹ 7s²
    96: { '5f': 7, '6d': 1 },            // Cm  [Rn] 5f⁷ 6d¹ 7s²
    103: { '6d': 0, '7p': 1 },           // Lr  [Rn] 5f¹⁴ 7s² 7p¹
};
const PREVISTA_DESDE = 104;

// Configuración por el orden de Moeller con ne electrones: { '1s': 2, … }
function moeller(ne) {
    const c = {}; let q = ne;
    for (const sb of ORDEN) { if (q <= 0) break; const n = Math.min(q, capDe(sb)); c[sb] = n; q -= n; }
    return c;
}
// Subnivel en el que entra el electrón número ne según Moeller
function subDeMoeller(ne) {
    let q = ne;
    for (const sb of ORDEN) { q -= capDe(sb); if (q <= 0) return sb; }
    return '7p';
}
// Configuración real del átomo neutro
function configNeutra(Z) {
    const c = moeller(Z), ex = EXCEPCIONES[Z];
    if (ex) Object.entries(ex).forEach(([sb, n]) => { if (n) c[sb] = n; else delete c[sb]; });
    return c;
}
// Configuración de un ion de carga q (q > 0: cationes, q < 0: aniones)
// Cationes: salen primero los electrones de mayor n (y, a igual n, de mayor l):
// por eso los metales de transición pierden antes los 4s que los 3d.
// deMoeller: parte de la configuración que da el diagrama de Moeller (la de clase), no de la real
function configIon(Z, q, deMoeller) {
    const c = deMoeller ? moeller(Z) : configNeutra(Z);
    if (q > 0) {
        for (let k = 0; k < q; k++) {
            const sb = Object.keys(c).filter(s => c[s] > 0).sort((a, b) => nDe(b) - nDe(a) || L_DE[b[1]] - L_DE[a[1]])[0];
            if (!sb) break;
            c[sb]--; if (!c[sb]) delete c[sb];
        }
    } else if (q < 0) {
        for (let k = 0; k < -q; k++) {
            const sb = ORDEN.find(s => (c[s] || 0) < capDe(s));
            c[sb] = (c[sb] || 0) + 1;
        }
    }
    return c;
}
const totalE = (c) => Object.values(c).reduce((a, b) => a + b, 0);
// Lista ordenada [[sb, n], …] en el orden de llenado
const listaCfg = (c) => ORDEN.filter(sb => c[sb] > 0).map(sb => [sb, c[sb]]);
const igualCfg = (a, b) => ORDEN.every(sb => (a[sb] || 0) === (b[sb] || 0));

// Posición en la tabla: [fila, columna]; filas 8 y 9 = lantánidos y actínidos
function pos(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    const P = [[3, 10, 2], [11, 18, 3], [19, 36, 4], [37, 54, 5]];
    for (const [a, b, p] of P) if (Z >= a && Z <= b) { const i = Z - a; if (p <= 3) return [p, i < 2 ? i + 1 : i + 11]; return [p, i + 1]; }
    for (const [a, p] of [[55, 6], [87, 7]]) {
        if (Z < a || Z > a + 31) continue;
        const i = Z - a;
        if (i < 2) return [p, i + 1];
        if (i < 17) return [p + 2, i - 2 + 3];
        return [p, i - 14 + 1];
    }
    return [1, 1];
}
const periodo = (Z) => { const r = pos(Z)[0]; return r <= 7 ? r : r - 2; };
const grupoDe = (Z) => { const [r, c] = pos(Z); return r <= 7 ? c : null; };
// Bloque: el del subnivel en que entra el último electrón por Moeller.
// El helio es del bloque s aunque esté en el grupo 18. Lu y Lr (grupo 3) son del bloque d.
function bloque(Z) {
    if (Z === 71 || Z === 103) return 'd';
    if (Z === 57 || Z === 89) return 'f';
    return subDeMoeller(Z)[1];
}

// Gas noble anterior, para la configuración abreviada
function nucleoNoble(c) {
    let mejor = 0;
    for (const g of GASES_NOBLES) {
        const cg = configNeutra(g);
        // el núcleo vale si todos sus subniveles están llenos igual en c
        if (totalE(c) > g && Object.keys(cg).every(sb => (c[sb] || 0) === cg[sb])) mejor = g;
    }
    return mejor;
}
// Electrones por capa (n = 1, 2, …)
function porCapas(c) {
    const k = [];
    Object.entries(c).forEach(([sb, n]) => { const i = nDe(sb) - 1; k[i] = (k[i] || 0) + n; });
    for (let i = 0; i < k.length; i++) k[i] = k[i] || 0;
    return k;
}
// Electrones de valencia en los grupos 1, 2 y 13–18
function valencia(Z) {
    const g = grupoDe(Z);
    if (g === 1 || g === 2) return g;
    if (g >= 13) return Z === 2 ? 2 : g - 10;
    return null;
}

// Radio atómico (pm) de los elementos 1 a 94: calculados de Clementi, Raimondi y Reinhardt (1967);
// del 87 en adelante, radio covalente de Cordero et al. (2008). Los mismos de «El átomo por dentro».
const RADIO_PM = [53, 31, 167, 112, 87, 67, 56, 48, 42, 38, 190, 145, 118, 111, 98, 88, 79, 71, 243, 194,
    184, 176, 171, 166, 161, 156, 152, 149, 145, 142, 136, 125, 114, 103, 94, 88, 265, 219, 212, 206,
    198, 190, 183, 178, 173, 169, 165, 161, 156, 145, 133, 123, 115, 108, 298, 253, 226, 210, 247, 206,
    205, 238, 231, 233, 225, 228, 226, 226, 222, 222, 217, 208, 200, 193, 188, 185, 180, 177, 174, 171,
    156, 154, 143, 135, 127, 120, 260, 221, 215, 206, 200, 196, 190, 187];
