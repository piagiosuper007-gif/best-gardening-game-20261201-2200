// PANEN RAYA — staged screenshot states (one job: freeze a real garden moment).
// ?shot=cover|market|rain stages the engine into a moment a real game
// produces, then the main loop renders it frozen: every number on screen
// (coins, day, season, prices, counters, log) is the engine's real state,
// not a mock. ?shot=title shows the title screen. The cover is the
// mid-harvest moment: beds at 4 growth stages, gardener with the watering
// can, basket overflowing, "PANEN! +450" + "KOMBO x3" banner, a pest
// mid-act on a bed.
// Returns {frozen, screen}: the market shot keeps its panel open because
// marketOpen is real state; the rain shot keeps raining because the season
// is HUJAN.
import { CROPS, SEASONS } from './config.js';

function setPlot(world, i, cropId, growth, moisture) {
  const p = world.state.plots[i];
  p.crop = CROPS.findIndex((c) => c.id === cropId);
  p.growth = growth;
  p.moisture = moisture;
  p.dryTime = 0;
  p.wilted = false;
}

export function applyShot(world, name) {
  const s = world.state;
  if (name === 'cover') {
    // Mid-harvest, day 6 (HUJAN): beds at all 4 stages, gardener watering
    // the middle bed, basket full, a ULAT mid-act on bed 3.
    s.day = 6;
    s.dayT = 14;
    s.seasonIdx = 1; // HUJAN
    s.coins = 12450;
    s.harvestTotal = 12;
    s.harvestToday = 5;
    s.combo = 3;
    s.comboTimer = 4;
    s.water = 62;
    s.soil = 84;
    s.pestsShooed = 2;
    s.compostCount = 3;
    s.compostMade = new Set(['daun', 'buah', 'akar']);
    s.feats = new Set(['panen1', 'kombo3', 'hama5']);
    s.selectedSeed = 0;
    s.seeds = [2, 3, 2, 1, 2, 1, 2, 1, 2, 1, 1, 1];
    s.harvest = [3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0];
    s.market = [32, 30, 48, 76, 70, 88, 82, 98, 60, 130, 118, 152];
    // Row 1 (beds 1-3): sprout, growing, mature.
    setPlot(world, 0, 'kangkung', 0.12, 90);
    setPlot(world, 1, 'bayam', 0.45, 80);
    setPlot(world, 2, 'tomat', 0.85, 70);
    // Row 2 (beds 4-6): harvest-ready cabai + growing jagung + sprout sawi.
    setPlot(world, 3, 'cabai', 1, 60);
    setPlot(world, 4, 'jagung', 0.55, 85);
    setPlot(world, 5, 'sawi', 0.18, 90);
    // Row 3 (beds 7-9): mature padi + harvest-ready terong + growing wortel.
    setPlot(world, 6, 'padi', 0.8, 65);
    setPlot(world, 7, 'terong', 1, 55);
    setPlot(world, 8, 'wortel', 0.5, 75);
    // Row 4 (beds 10-12): sprout kacang + growing labu + mature singkong.
    setPlot(world, 9, 'kacang', 0.15, 90);
    setPlot(world, 10, 'labu', 0.6, 70);
    setPlot(world, 11, 'singkong', 0.78, 60);
    // One wilted plot (bed 12, SINGKONG): the wilt system is visible in
    // the cover — LAYU! tag + a log line with the fix. The other 11 plots
    // still show all 4 growth stages.
    world.state.plots[11].wilted = true;
    world.state.bestCombo = 3;
    // Gardener on the path in front of the beds, watering toward them.
    s.gardener.x = 700;
    s.gardener.y = 648;
    s.gardener.facing = -1;
    s.gardener.watering = 9999;
    // One ULAT mid-act on bed 3 (the pest is visible, eating).
    s.pests = [{
      type: 'ulat', name: 'ULAT', stateLabel: 'MERAYAP',
      x: 1020, y: 300, vx: 0, vy: 0, target: 2, speed: 22, size: 14,
      color: '#7cb342', eat: 0.25, hopT: 0, eatT: 0.4,
    }];
    s.log = [
      { day: 6, text: 'PANEN CABAI +76 · KOMBO x3' },
      { day: 6, text: 'ULAT MERAYAP di bed 3 — semprot!' },
      { day: 6, text: 'SINGKONG LAYU di bed 12 — siram!' },
      { day: 5, text: 'PASAR: 8 panen (3 jenis) +412 koin' },
      { day: 5, text: 'KOMPOS BUAH dibuat (TANAH 84)' },
    ];
    s.banner = { text: 'PANEN! +450', sub: 'KOMBO x3 — cabai + terong + kangkung', kind: 'harvest', life: 9999, maxLife: 9999 };
    s.marketOpen = false;
    s.shake = 0;
    return { frozen: true, screen: 'play' };
  }
  if (name === 'market') {
    // Market morning, day 9 (PANCAROBA): the PASAR PAGI panel is open,
    // yesterday's sales counted, beds behind it mid-growth.
    s.day = 9;
    s.dayT = 1;
    s.seasonIdx = 2; // PANCAROBA
    s.coins = 18750;
    s.harvestTotal = 24;
    s.harvestToday = 0;
    s.soldToday = 1240;
    s.soldCount = 12;
    s.soldTypes = 4;
    s.bestCombo = 3;
    s.streak = 4;
    s.combo = 0;
    s.water = 100;
    s.soil = 78;
    s.pestsShooed = 5;
    s.compostCount = 4;
    s.compostMade = new Set(['daun', 'buah', 'akar', 'padi']);
    s.feats = new Set(['panen1', 'kombo3', 'hama5', 'kompos1']);
    s.selectedSeed = 3;
    s.seeds = [1, 2, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0];
    s.harvest = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    s.market = [30, 28, 50, 77, 71, 88, 82, 99, 60, 132, 121, 154];
    setPlot(world, 0, 'kangkung', 0.4, 80);
    setPlot(world, 1, 'tomat', 0.7, 70);
    setPlot(world, 2, 'jagung', 0.5, 75);
    setPlot(world, 3, 'padi', 0.35, 85);
    setPlot(world, 4, 'cabai', 0.9, 60);
    setPlot(world, 5, 'sawi', 0.3, 90);
    setPlot(world, 6, 'terong', 0.65, 70);
    setPlot(world, 7, 'wortel', 0.45, 80);
    setPlot(world, 8, 'labu', 0.25, 85);
    setPlot(world, 9, 'bayam', 0.5, 90);
    setPlot(world, 10, 'kacang', 0.7, 65);
    setPlot(world, 11, 'singkong', 0.55, 75);
    s.gardener.x = 400;
    s.gardener.y = 648;
    s.gardener.facing = 1;
    s.gardener.watering = 0;
    s.pests = [];
    s.log = [
      { day: 9, text: 'PASAR: 12 panen (4 jenis) +1240 koin' },
      { day: 8, text: 'USIR BELALANG +15 (HAMA 5/8)' },
      { day: 8, text: 'PANEN TOMAT +71 · KOMBO x2' },
      { day: 8, text: 'KOMPOS PADI dibuat (TANAH 78)' },
      { day: 9, text: 'PANCAROBA — HARGA ×1.1 · usir hama' },
    ];
    s.banner = null;
    s.marketOpen = true;
    s.marketT = 9999;
    s.shake = 0;
    return { frozen: true, screen: 'play' };
  }
  if (name === 'panen') {
    // Season climax, day 14 (PANEN RAYA, the final season): the whole
    // garden is harvest-ready at once, prices pay x1.5, the sky is dusk.
    // This is the shot the v1/v2 set never had — it proves the 4th season
    // (the title claims "4 Musim" but the old shots only showed HUJAN and
    // PANCAROBA) and makes the plant-now vs season-reward choice visible:
    // everything planted earlier pays off here, at the season multiplier.
    // It replaces the rain shot, which duplicated the cover's HUJAN season
    // and showed the beds at their sparsest.
    s.day = 14;
    s.dayT = 16;
    s.seasonIdx = 3; // PANEN RAYA
    s.coins = 28400;
    s.harvestTotal = 34;
    s.harvestToday = 8;
    s.combo = 4;
    s.comboTimer = 4;
    s.bestCombo = 4;
    s.streak = 6;
    s.water = 78;
    s.soil = 88;
    s.pestsShooed = 6;
    s.compostCount = 5;
    s.compostMade = new Set(['daun', 'buah', 'akar', 'padi', 'campur']);
    s.feats = new Set(['panen1', 'kombo3', 'hama5', 'kompos1', 'pasar', 'hujan']);
    s.selectedSeed = 5;
    s.seeds = [1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1];
    s.harvest = [4, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0];
    // Prices at the PANEN RAYA x1.5 multiplier (base x 1.5, rounded).
    s.market = [45, 42, 68, 105, 98, 120, 113, 135, 83, 180, 165, 210];
    // All 12 beds mature or harvest-ready — the beds read FULL, the
    // opposite of the old rain shot's sparse sprouts.
    setPlot(world, 0, 'kangkung', 1, 85);
    setPlot(world, 1, 'bayam', 1, 80);
    setPlot(world, 2, 'tomat', 0.9, 75);
    setPlot(world, 3, 'cabai', 1, 70);
    setPlot(world, 4, 'jagung', 0.95, 85);
    setPlot(world, 5, 'sawi', 1, 90);
    setPlot(world, 6, 'padi', 1, 80);
    setPlot(world, 7, 'terong', 0.85, 70);
    setPlot(world, 8, 'wortel', 1, 75);
    setPlot(world, 9, 'kacang', 1, 85);
    setPlot(world, 10, 'labu', 0.95, 80);
    setPlot(world, 11, 'singkong', 1, 75);
    // Gardener in the middle of the beds, watering can tipped.
    s.gardener.x = 640;
    s.gardener.y = 648;
    s.gardener.facing = -1;
    s.gardener.watering = 9999;
    s.pests = [];
    s.log = [
      { day: 14, text: 'PANEN RAYA — HARGA ×1.5 · jual semua' },
      { day: 14, text: 'PANEN PADI +140 · HARGA MUSIM' },
      { day: 14, text: 'KOMBO x4 — panen beruntun' },
      { day: 13, text: 'PASAR: 16 panen (5 jenis) +2.100 koin' },
      { day: 13, text: 'STREAK 6 HARI — panen terus' },
    ];
    s.banner = { text: 'PANEN RAYA!', sub: 'HARGA ×1.5 — panen semua, jual di pasar pagi', kind: 'harvest', life: 9999, maxLife: 9999 };
    s.marketOpen = false;
    s.shake = 0;
    return { frozen: true, screen: 'play' };
  }
  return { frozen: false, screen: 'play' };
}
