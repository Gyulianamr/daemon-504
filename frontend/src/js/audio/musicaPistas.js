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

// ───────────────────────── Menú y acceso: lento, misterioso (re dórico) ─────────────────────────
const ACORDES_MENU = [
  { raiz: 38, tonos: [62, 65, 69] }, // Dm
  { raiz: 46, tonos: [58, 62, 65] }, // Bb
  { raiz: 43, tonos: [58, 62, 67] }, // Gm
  { raiz: 45, tonos: [57, 61, 64] }, // A
  { raiz: 38, tonos: [62, 65, 69] }, // Dm
  { raiz: 41, tonos: [57, 60, 65] }, // F
  { raiz: 43, tonos: [58, 62, 67] }, // Gm
  { raiz: 45, tonos: [57, 61, 64] }, // A
];

const MENU = {
  bpm: 66,
  compases: 8,
  eco: { tiempo: 0.45, retro: 0.42, mezcla: 0.38 },
  voces: [
    { id: 'bruma', onda: 'sine', vol: 0.035, tipo: 'sostenido', ataque: 1.2, liberacion: 1.6,
      eventos: sostenidos(ACORDES_MENU, 8) },
    { id: 'bajo', onda: 'sine', vol: 0.12, tipo: 'sostenido', ataque: 0.04, liberacion: 0.8,
      eventos: porCompas(ACORDES_MENU, 8, (a, b) => [nota(b, a.raiz, 8), nota(b + 8, a.raiz, 8)]) },
    { id: 'arpa', onda: 'triangle', vol: 0.055, tipo: 'pulso',
      eventos: porCompas(ACORDES_MENU, 8, (a, b) =>
        [0, 1, 2, 1, 0, 1, 2, 1].map((idx, i) => nota(b + i * 2, a.tonos[idx] + 12, 3))) },
    { id: 'campana', onda: 'sine', vol: 0.085, tipo: 'sostenido', ataque: 0.03, liberacion: 1.4,
      eventos: lista([
        [0, 69, 6], [8, 72, 4], [12, 69, 4],
        [16, 65, 8], [24, 67, 4], [28, 65, 4],
        [32, 62, 6], [40, 65, 4], [44, 67, 4],
        [48, 64, 8], [56, 61, 4], [60, 64, 4],
        [64, 74, 6], [72, 72, 4], [76, 69, 4],
        [80, 72, 8], [88, 69, 4], [92, 65, 4],
        [96, 70, 6], [104, 69, 4], [108, 67, 4],
        [112, 64, 6], [118, 61, 2], [120, 64, 8],
      ]) },
  ],
  percusion: [0, 2, 4, 6].map((c) => ({ p: c * PC, tipo: 'tambor', vol: 0.2 })),
};

// ───────────────────────── Exploración: viajera, medieval (la menor) ─────────────────────────
const ACORDES_EXPLORACION = [
  { raiz: 45, tonos: [57, 60, 64] }, // Am
  { raiz: 41, tonos: [57, 60, 65] }, // F
  { raiz: 48, tonos: [55, 60, 64] }, // C
  { raiz: 43, tonos: [55, 59, 62] }, // G
  { raiz: 45, tonos: [57, 60, 64] }, // Am
  { raiz: 41, tonos: [57, 60, 65] }, // F
  { raiz: 40, tonos: [56, 59, 64] }, // E
  { raiz: 45, tonos: [57, 60, 64] }, // Am
];

const EXPLORACION = {
  bpm: 96,
  compases: 16,
  eco: { tiempo: 0.31, retro: 0.3, mezcla: 0.28 },
  voces: [
    { id: 'viento', onda: 'sine', vol: 0.03, tipo: 'sostenido', ataque: 0.9, liberacion: 1.2,
      eventos: sostenidos(ACORDES_EXPLORACION, 16) },
    { id: 'laud', onda: 'triangle', vol: 0.095, tipo: 'pulso',
      eventos: porCompas(ACORDES_EXPLORACION, 16, (a, b) =>
        [0, 1, 2, 1, 0, 1, 2, 1].map((idx, i) => nota(b + i * 2, a.tonos[idx] + (idx === 0 ? 0 : 12), 2))) },
    { id: 'bajo', onda: 'triangle', vol: 0.16, tipo: 'sostenido', ataque: 0.01, liberacion: 0.25,
      eventos: porCompas(ACORDES_EXPLORACION, 16, (a, b) => [
        nota(b, a.raiz, 3), nota(b + 4, a.raiz + 7, 3), nota(b + 8, a.raiz, 3), nota(b + 12, a.raiz + 7, 3),
      ]) },
    { id: 'flauta', onda: 'sine', vol: 0.12, tipo: 'sostenido', ataque: 0.04, liberacion: 0.35,
      eventos: lista([
        // primera vuelta
        [0, 69, 4], [4, 72, 2], [6, 71, 2], [8, 69, 4], [12, 64, 4],
        [16, 65, 4], [20, 69, 2], [22, 72, 2], [24, 69, 8],
        [32, 72, 4], [36, 67, 2], [38, 64, 2], [40, 67, 4], [44, 72, 4],
        [48, 71, 4], [52, 67, 4], [56, 62, 4], [60, 67, 4],
        [64, 69, 4], [68, 76, 4], [72, 74, 2], [74, 72, 2], [76, 71, 4],
        [80, 72, 4], [84, 69, 4], [88, 65, 4], [92, 69, 4],
        [96, 68, 4], [100, 71, 4], [104, 76, 4], [108, 71, 4],
        [112, 69, 8], [120, 64, 8],
        // segunda vuelta (variación)
        [128, 72, 6], [134, 71, 2], [136, 69, 4], [140, 71, 4],
        [144, 72, 4], [148, 77, 4], [152, 76, 4], [156, 72, 4],
        [160, 76, 6], [166, 74, 2], [168, 72, 4], [172, 67, 4],
        [176, 74, 6], [182, 71, 2], [184, 67, 8],
        [192, 69, 4], [196, 72, 4], [200, 76, 8],
        [208, 77, 6], [214, 76, 2], [216, 72, 4], [220, 69, 4],
        [224, 71, 4], [228, 68, 4], [232, 71, 4], [236, 76, 4],
        [240, 69, 16],
      ]) },
  ],
  percusion: [
    ...percusion(16, { tambor: [[0, 0.17], [8, 0.13]], pandero: [[4, 0.07], [12, 0.07]] }),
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
