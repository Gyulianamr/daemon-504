// Pistas originales de DAEMON 504, compuestas para este proyecto (no usan música de terceros).
// Cada nota es { p: paso, n: nota MIDI, d: duración en pasos }; un compás tiene 16 pasos (semicorcheas).
// Las pistas se repiten en bucle: el último compás de cada una conduce al primero.
export const PASOS_COMPAS = 16;
const PC = PASOS_COMPAS;

const nota = (p, n, d) => ({ p, n, d });
const lista = (notas) => notas.map(([p, n, d]) => nota(p, n, d));

// Aplica fn(acorde, pasoInicial) a cada compás; la progresión de 8 acordes se repite si hay más compases.
function porCompas(acordes, compases, fn) {
  const salida = [];
  for (let c = 0; c < compases; c += 1) salida.push(...fn(acordes[c % acordes.length], c * PC));
  return salida;
}

const sostenidos = (acordes, compases) =>
  porCompas(acordes, compases, (a, base) => a.tonos.map((n) => nota(base, n, PC)));

const percusion = (compases, patrones) => {
  const salida = [];
  for (let c = 0; c < compases; c += 1) {
    for (const [tipo, pasos] of Object.entries(patrones)) {
      for (const [paso, vol] of pasos) salida.push({ p: c * PC + paso, tipo, vol });
    }
  }
  return salida;
};

// ───────────────────────── Menú y acceso: misterio medieval (re frigio) ─────────────────────────
const ACORDES_MENU = [
  { raiz: 38, tonos: [62, 63, 65, 69] }, // Dm con segunda menor: umbral inquietante
  { raiz: 39, tonos: [63, 67, 70] }, // Eb
  { raiz: 34, tonos: [58, 62, 65] }, // Bb
  { raiz: 31, tonos: [55, 58, 62] }, // Gm
  { raiz: 41, tonos: [57, 62, 65] }, // F
  { raiz: 36, tonos: [60, 63, 67] }, // Cm
  { raiz: 34, tonos: [58, 62, 65] }, // Bb
  { raiz: 45, tonos: [57, 60, 63, 66] }, // A°7: regreso a Dm
];

const MENU = {
  bpm: 58,
  compases: 8,
  eco: { tiempo: 0.52, retro: 0.2, mezcla: 0.24 },
  voces: [
    { id: 'cuerdas', onda: 'sawtooth', vol: 0.027, tipo: 'sostenido', ataque: 2.1, liberacion: 2.2, filtro: 760,
      eventos: sostenidos(ACORDES_MENU, 8) },
    { id: 'bordón', onda: 'sine', vol: 0.060, tipo: 'sostenido', ataque: 0.18, liberacion: 0.65,
      eventos: porCompas(ACORDES_MENU, 8, (a, b) => [nota(b, a.raiz, 8), nota(b + 8, a.raiz + 7, 8)]) },
    { id: 'laúd', onda: 'triangle', vol: 0.036, tipo: 'pulso', filtro: 1500,
      eventos: porCompas(ACORDES_MENU, 8, (a, b) => {
        const figuras = [
          [[0, 0], [5, 2], [10, 1], [14, 3]],
          [[0, 1], [6, 2], [11, 0]],
          [[1, 0], [5, 2], [9, 3], [13, 1]],
          [[0, 2], [7, 1], [12, 0]],
        ];
        return figuras[(b / PC) % figuras.length]
          .map(([paso, indice]) => nota(b + paso, a.tonos[indice % a.tonos.length], 3));
      }) },
    { id: 'llamada', onda: 'triangle', vol: 0.0345, tipo: 'sostenido', ataque: 0.22, liberacion: 1.1, filtro: 1700,
      eventos: lista([
        [4, 65, 7], [15, 63, 3], [24, 62, 8],
        [36, 69, 5], [44, 67, 4], [55, 65, 7],
        [68, 63, 5], [76, 62, 8], [92, 58, 4],
        [100, 62, 6], [110, 63, 4], [120, 62, 8],
      ]) },
  ],
  percusion: percusion(8, { tambor: [[0, 0.045], [8, 0.022]] }),
};

// ───────────────────────── Exploración: aventura cálida (la dórico) ─────────────────────────
const ACORDES_EXPLORACION = [
  { raiz: 45, tonos: [57, 60, 64] }, // Am
  { raiz: 43, tonos: [55, 59, 62] }, // G
  { raiz: 38, tonos: [54, 57, 62] }, // D
  { raiz: 36, tonos: [55, 60, 64] }, // C
  { raiz: 40, tonos: [55, 59, 64] }, // Em
  { raiz: 43, tonos: [55, 59, 62] }, // G
  { raiz: 38, tonos: [54, 57, 62] }, // D
  { raiz: 45, tonos: [57, 60, 64] }, // Am
  { raiz: 36, tonos: [55, 60, 64] }, // C
  { raiz: 43, tonos: [55, 59, 62] }, // G
  { raiz: 38, tonos: [54, 57, 62] }, // D
  { raiz: 40, tonos: [55, 59, 64] }, // Em
  { raiz: 45, tonos: [57, 60, 64] }, // Am
  { raiz: 36, tonos: [55, 60, 64] }, // C
  { raiz: 43, tonos: [55, 59, 62] }, // G
  { raiz: 45, tonos: [57, 60, 64] }, // Am
];

const EXPLORACION = {
  bpm: 88,
  compases: 16,
  eco: { tiempo: 0.29, retro: 0.18, mezcla: 0.2 },
  voces: [
    { id: 'cuerdas', onda: 'triangle', vol: 0.027, tipo: 'sostenido', ataque: 1.1, liberacion: 1.6, filtro: 1450,
      eventos: sostenidos(ACORDES_EXPLORACION, 16) },
    { id: 'bordón', onda: 'sine', vol: 0.078, tipo: 'sostenido', ataque: 0.08, liberacion: 0.35,
      eventos: porCompas(ACORDES_EXPLORACION, 16, (a, b) => [nota(b, a.raiz, 8), nota(b + 8, a.raiz + 7, 8)]) },
    { id: 'laúd', onda: 'triangle', vol: 0.054, tipo: 'pulso', filtro: 1850,
      eventos: porCompas(ACORDES_EXPLORACION, 16, (a, b) => {
        const figuras = [
          [[0, 0], [3, 1], [6, 2], [10, 1], [13, 0]],
          [[0, 0], [4, 2], [7, 1], [11, 2], [14, 1]],
          [[1, 2], [4, 1], [8, 0], [11, 1], [14, 2]],
          [[0, 1], [3, 2], [7, 0], [10, 2], [13, 1]],
        ];
        return figuras[(b / PC) % figuras.length]
          .map(([paso, indice], i) => nota(b + paso, a.tonos[indice] + (i === 2 ? 12 : 0), 2));
      }) },
    { id: 'flauta', onda: 'triangle', vol: 0.057, tipo: 'sostenido', ataque: 0.12, liberacion: 0.55, filtro: 1900,
      eventos: lista([
        [0, 69, 6], [8, 72, 4], [12, 76, 4],
        [16, 74, 4], [22, 71, 2], [24, 69, 8],
        [32, 66, 4], [36, 69, 4], [40, 74, 8],
        [48, 71, 4], [54, 69, 2], [56, 67, 8],
        [64, 69, 6], [72, 72, 2], [76, 71, 4], [80, 69, 8],
        [96, 67, 4], [100, 71, 4], [104, 74, 8],
        [112, 72, 4], [116, 71, 4], [120, 69, 8],
        [128, 76, 4], [132, 74, 4], [136, 72, 8],
        [144, 71, 4], [148, 69, 4], [152, 67, 8],
        [160, 66, 4], [164, 69, 4], [168, 74, 8],
        [176, 71, 4], [180, 67, 4], [184, 69, 8],
        [192, 72, 4], [196, 69, 4], [200, 67, 8],
        [208, 71, 4], [212, 74, 4], [216, 76, 8],
        [224, 74, 4], [228, 72, 4], [232, 71, 8],
        [240, 69, 16],
      ]) },
  ],
  percusion: [
    ...percusion(16, { tambor: [[0, 0.04], [8, 0.022]] }),
  ],
};

// ───────────────────────── Combate: tensa y rápida (mi menor) ─────────────────────────
const ACORDES_COMBATE = [
  { raiz: 40, tonos: [59, 64, 67] }, // Em
  { raiz: 40, tonos: [59, 64, 67] }, // Em
  { raiz: 36, tonos: [55, 60, 64] }, // C
  { raiz: 38, tonos: [57, 62, 66] }, // D
  { raiz: 40, tonos: [59, 64, 67] }, // Em
  { raiz: 40, tonos: [59, 64, 67] }, // Em
  { raiz: 36, tonos: [55, 60, 64] }, // C
  { raiz: 35, tonos: [59, 63, 66] }, // B (dominante: tensión que vuelve al inicio)
];

const COMBATE = {
  bpm: 148,
  compases: 16,
  eco: { tiempo: 0.2, retro: 0.22, mezcla: 0.2 },
  voces: [
    { id: 'bajo', onda: 'square', vol: 0.11, tipo: 'sostenido', ataque: 0.005, liberacion: 0.08, filtro: 700,
      eventos: porCompas(ACORDES_COMBATE, 16, (a, b) =>
        Array.from({ length: 8 }, (_, i) => nota(b + i * 2, a.raiz + (i === 3 || i === 7 ? 12 : 0), 1.6))) },
    { id: 'arpegio', onda: 'square', vol: 0.055, tipo: 'pulso', filtro: 2600,
      eventos: porCompas(ACORDES_COMBATE, 16, (a, b) =>
        [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 2, 1, 2].map((idx, i) => nota(b + i, a.tonos[idx] + 12, 1))) },
    { id: 'lider', onda: 'sawtooth', vol: 0.085, tipo: 'sostenido', ataque: 0.01, liberacion: 0.12, filtro: 2200,
      eventos: lista([
        [0, 71, 3], [4, 74, 4], [8, 71, 4], [12, 67, 4],
        [16, 64, 4], [20, 67, 4], [24, 71, 6], [30, 69, 2],
        [32, 72, 4], [36, 67, 4], [40, 64, 4], [44, 67, 4],
        [48, 69, 4], [52, 66, 4], [56, 62, 4], [60, 66, 4],
        [64, 76, 4], [68, 74, 4], [72, 71, 4], [76, 67, 4],
        [80, 71, 4], [84, 74, 4], [88, 76, 6], [94, 74, 2],
        [96, 72, 4], [100, 76, 4], [104, 79, 4], [108, 76, 4],
        [112, 75, 4], [116, 78, 4], [120, 75, 4], [124, 71, 4],
        [128, 79, 4], [132, 76, 4], [136, 74, 4], [140, 71, 4],
        [144, 71, 2], [146, 74, 2], [148, 76, 4], [152, 79, 8],
        [160, 79, 4], [164, 76, 4], [168, 72, 4], [172, 76, 4],
        [176, 78, 4], [180, 74, 4], [184, 69, 4], [188, 74, 4],
        [192, 71, 4], [196, 76, 4], [200, 79, 4], [204, 83, 4],
        [208, 81, 4], [212, 79, 4], [216, 76, 4], [220, 74, 4],
        [224, 72, 4], [228, 71, 4], [232, 72, 4], [236, 76, 4],
        [240, 75, 4], [244, 78, 4], [248, 83, 8],
      ]) },
  ],
  percusion: [
    ...percusion(16, {
      bombo: [[0, 0.36], [6, 0.26], [8, 0.36]],
      caja: [[4, 0.16], [12, 0.18]],
      hat: [[0, 0.05], [2, 0.04], [4, 0.05], [6, 0.04], [8, 0.05], [10, 0.04], [12, 0.05], [14, 0.04]],
    }),
  ],
};

function preparar(pista) {
  return { ...pista, pasos: pista.compases * PC };
}

export const PISTAS = {
  menu: preparar(MENU),
  exploracion: preparar(EXPLORACION),
  combate: preparar(COMBATE),
};

// Qué pista corresponde a cada pantalla (por ruta).
const RUTAS_MENU = ['/', '/crear-personaje'];
const RUTAS_EXPLORACION = ['/exploracion', '/mapa', '/progreso', '/equipo', '/inventario', '/tienda', '/historial'];
export function pistaDeRuta(ruta) {
  if (ruta === '/combate') return 'combate';
  if (RUTAS_EXPLORACION.includes(ruta)) return 'exploracion';
  if (RUTAS_MENU.includes(ruta)) return 'menu';
  return 'menu';
}
