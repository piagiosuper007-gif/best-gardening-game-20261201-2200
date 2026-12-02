// PANEN RAYA — Pasar Pagi di Kebun Senja (one job: every number the game reads).
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
//
// Beds are the hero: 4 rows x 3 plots = 12 plots, spanning y 270-644
// (374 px = 51.9% of frame height). The gardener walks the dirt path at
// y 640-672 with the watering can in hand. The bottom strip (676-716)
// carries the seed + harvest inventory and the water/soil meters.
export const VIEW = { w: 1280, h: 720 };
export const STEP = 1 / 60;

// A day is 24 s of play; 4 days per season; 4 seasons = 16 days = one game.
export const DAY_LEN = 24;
export const DAYS_PER_SEASON = 4;
export const TOTAL_DAYS = 16;

// Bed geometry: 4 rows, 3 plots each. Bed rows at y 270/366/462/558.
export const BEDS = {
  x: 24,
  width: 1232,
  rowY: [270, 366, 462, 558],
  rowH: 86,
  gap: 10,
  cols: 3,
  plotW: 400,
  plotGap: 16,
};
export const PATH_Y = 648; // gardener path (dirt strip)
export const GARDEN_TOP = 270;
export const GARDEN_BOTTOM = 644;

export const GARDENER = {
  speed: 380, // px/s
  reach: 110, // px from a plot centre to act on it
  height: 46,
};

// 12 crops: id, name, days to grow, base price, colour, fruit colour, shape.
// Growth stages: 0 empty, 1 sprout, 2 growing, 3 mature, 4 harvest-ready.
export const CROPS = [
  { id: 'kangkung', name: 'KANGKUNG', days: 1, price: 30, leaf: '#3fae4a', fruit: '#7ed957', shape: 'leafy', seed: 3 },
  { id: 'bayam', name: 'BAYAM', days: 1, price: 28, leaf: '#2e9e44', fruit: '#5cbf6a', shape: 'leafy', seed: 3 },
  { id: 'sawi', name: 'SAWI', days: 2, price: 45, leaf: '#4caf50', fruit: '#a5d6a7', shape: 'leafy', seed: 2 },
  { id: 'cabai', name: 'CABAI', days: 2, price: 70, leaf: '#2f7d32', fruit: '#e53935', shape: 'bush', seed: 2 },
  { id: 'tomat', name: 'TOMAT', days: 2, price: 65, leaf: '#388e3c', fruit: '#ff5252', shape: 'bush', seed: 2 },
  { id: 'terong', name: 'TERONG', days: 3, price: 80, leaf: '#33691e', fruit: '#7e57c2', shape: 'bush', seed: 2 },
  { id: 'wortel', name: 'WORTEL', days: 3, price: 75, leaf: '#43a047', fruit: '#fb8c00', shape: 'root', seed: 2 },
  { id: 'jagung', name: 'JAGUNG', days: 3, price: 90, leaf: '#558b2f', fruit: '#ffd54f', shape: 'tall', seed: 2 },
  { id: 'kacang', name: 'KACANG', days: 2, price: 55, leaf: '#689f38', fruit: '#c89b5a', shape: 'vine', seed: 2 },
  { id: 'labu', name: 'LABU', days: 4, price: 120, leaf: '#2e7d32', fruit: '#ff9800', shape: 'vine', seed: 1 },
  { id: 'singkong', name: 'SINGKONG', days: 4, price: 110, leaf: '#33691e', fruit: '#a1887f', shape: 'root', seed: 1 },
  { id: 'padi', name: 'PADI', days: 4, price: 140, leaf: '#9ccc65', fruit: '#ffd54f', shape: 'tall', seed: 1 },
];

// 4 seasons: name, days, objective, price multiplier, water drain, notes.
export const SEASONS = [
  { id: 'kemarau', name: 'KEMARAU', objective: 'tanam kangkung, panen cepat', priceMul: 1.0, drain: 1.6, rain: false },
  { id: 'hujan', name: 'HUJAN', objective: 'tanam kangkung, panen ×2', priceMul: 1.0, drain: 0.5, rain: true },
  { id: 'pancaroba', name: 'PANCAROBA', objective: 'usir hama, jaga tanaman', priceMul: 1.1, drain: 1.0, rain: false },
  { id: 'panen', name: 'PANEN RAYA', objective: 'panen semua, jual di pasar', priceMul: 1.5, drain: 1.0, rain: false },
];

// 8 pests: name, state label, speed, colour, size, appetite (growth eaten).
export const PESTS = [
  { id: 'ulat', name: 'ULAT', state: 'MERAYAP', speed: 22, color: '#7cb342', size: 14, eat: 0.25 },
  { id: 'belalang', name: 'BELALANG', state: 'LOMPAT', speed: 90, color: '#8bc34a', size: 16, eat: 0.35 },
  { id: 'tikus', name: 'TIKUS', state: 'MALAM', speed: 120, color: '#8d6e63', size: 18, eat: 0.5 },
  { id: 'kutu', name: 'KUTU DAUN', state: 'MENEMPEL', speed: 12, color: '#aeea00', size: 10, eat: 0.15 },
  { id: 'siput', name: 'SIPUT', state: 'MERAYAP', speed: 14, color: '#bcaaa4', size: 15, eat: 0.2 },
  { id: 'pipit', name: 'BURUNG PIPIT', state: 'TERBANG', speed: 150, color: '#90a4ae', size: 15, eat: 0.3 },
  { id: 'semut', name: 'SEMUT', state: 'BERBARIS', speed: 55, color: '#6d4c41', size: 9, eat: 0.12 },
  { id: 'keong', name: 'KEONG', state: 'MERAYAP', speed: 10, color: '#d7ccc8', size: 16, eat: 0.22 },
];

// 6 compost recipes: name, ingredients (crop id -> count), soil boost.
export const COMPOST = [
  { id: 'daun', name: 'KOMPOS DAUN', needs: { kangkung: 2, bayam: 1 }, boost: 20 },
  { id: 'buah', name: 'KOMPOS BUAH', needs: { tomat: 1, cabai: 1 }, boost: 25 },
  { id: 'akar', name: 'KOMPOS AKAR', needs: { wortel: 1, singkong: 1 }, boost: 25 },
  { id: 'padi', name: 'KOMPOS PADI', needs: { padi: 2, jagung: 1 }, boost: 30 },
  { id: 'campur', name: 'KOMPOS CAMPUR', needs: { sawi: 1, kacang: 1, terong: 1 }, boost: 30 },
  { id: 'super', name: 'KOMPOS SUPER', needs: { labu: 1, terong: 1, kacang: 1 }, boost: 40 },
];

// 8 feats (FEATS x/8 counter).
export const FEATS = [
  { id: 'panen1', name: 'PANEN PERTAMA', desc: 'Panen hasil pertama' },
  { id: 'kombo3', name: 'KOMBO x3', desc: 'Tiga panen beruntun' },
  { id: 'hama5', name: 'PEMBASMI HAMA', desc: 'Usir 5 hama' },
  { id: 'kompos1', name: 'PERACIK KOMPOS', desc: 'Buat kompos pertama' },
  { id: 'tanpa', name: 'TANPA LAYU', desc: 'Satu hari tanpa layu' },
  { id: 'hujan', name: 'RAJA HUJAN', desc: 'Panen 5 kangkung di musim hujan' },
  { id: 'pasar', name: 'JURAGAN PASAR', desc: 'Jual 10 panen dalam satu pagi' },
  { id: 'juara', name: 'PANEN RAYA', desc: 'Tamatkan 16 hari' },
];

export const SCORE = {
  harvestBase: 0, // coins come from the market price, not a flat score
  comboStep: 25, // extra coins per combo level on a harvest
  shoo: 15, // coins for shooing a pest
  wiltLose: 8, // wilts that end the game early
};

export const PALETTE = {
  skyTop: '#ffe082', // morning gold
  skyMid: '#ffca6b',
  skyLow: '#ff9e5e',
  horizon: '#ffb347',
  sun: '#fff176',
  sunGlow: '#ffca28',
  cloud: '#fff8e1',
  cloudShade: '#ffe0b2',
  hillFar: '#a5d6a7',
  hillNear: '#66bb6a',
  soil: '#96683a', // terracotta bed
  soilDark: '#744a26',
  soilWet: '#6b4423',
  furrow: '#6b4423',
  path: '#c9a06a',
  pathEdge: '#a67c52',
  fence: '#8d6e63',
  pond: '#4fc3f7',
  leaf: '#43a047',
  panel: '#2e1f14',
  panelEdge: '#ff9e5e',
  text: '#fff8e1',
  muted: '#d7ccc8',
  gold: '#ffd54f',
  red: '#ff5252',
  green: '#66bb6a',
  blue: '#4fc3f7',
  purple: '#ba68c8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'panen-raya.best';
