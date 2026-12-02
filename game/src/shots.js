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
  if (name === 'rain') {
    // Rain season, day 6 (HUJAN): rain streaks, wet soil, kangkung growing
    // at double speed, tank full, gardener watching the rain.
    s.day = 6;
    s.dayT = 8;
    s.seasonIdx = 1; // HUJAN
    s.coins = 9800;
    s.harvestTotal = 9;
    s.harvestToday = 2;
    s.combo = 1;
    s.bestCombo = 2;
    s.water = 100;
    s.soil = 80;
    s.pestsShooed = 1;
    s.compostCount = 2;
    s.compostMade = new Set(['daun', 'buah']);
    s.feats = new Set(['panen1', 'kombo3']);
    s.selectedSeed = 0;
    s.seeds = [3, 3, 2, 2, 1, 1, 2, 1, 2, 1, 1, 1];
    s.harvest = [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    s.market = [32, 30, 48, 76, 70, 88, 82, 98, 60, 130, 118, 152];
    setPlot(world, 0, 'kangkung', 0.7, 100);
    setPlot(world, 1, 'kangkung', 0.55, 100);
    setPlot(world, 2, 'bayam', 0.6, 100);
    setPlot(world, 3, 'sawi', 0.4, 100);
    setPlot(world, 4, 'tomat', 0.5, 100);
    setPlot(world, 5, 'cabai', 0.35, 100);
    setPlot(world, 6, 'jagung', 0.3, 100);
    setPlot(world, 7, 'wortel', 0.45, 100);
    setPlot(world, 8, 'padi', 0.2, 100);
    setPlot(world, 9, 'terong', 0.5, 100);
    setPlot(world, 10, 'kacang', 0.65, 100);
    setPlot(world, 11, 'labu', 0.3, 100);
    s.gardener.x = 880;
    s.gardener.y = 648;
    s.gardener.facing = -1;
    s.gardener.watering = 0;
    s.pests = [];
    // A few rain streaks frozen mid-fall.
    s.rainDrops = [];
    for (let i = 0; i < 60; i += 1) {
      s.rainDrops.push({ x: (i * 211) % 1280, y: (i * 137) % 700, vy: 500, life: 9999 });
    }
    s.log = [
      { day: 6, text: 'HUJAN! Tangki penuh, tanah basah' },
      { day: 6, text: 'KANGKUNG tumbuh ×2 di musim hujan' },
      { day: 6, text: 'PANEN KANGKUNG +32 · KOMBO x2' },
      { day: 5, text: 'PASAR: 6 panen (2 jenis) +280 koin' },
      { day: 5, text: 'TANAM SAWI bed 4 — panen 2 hari' },
    ];
    s.banner = { text: 'HUJAN! AIR +100', sub: 'Kangkung tumbuh ×2 — tanam sekarang', kind: 'day', life: 9999, maxLife: 9999 };
    s.marketOpen = false;
    s.shake = 0;
    return { frozen: true, screen: 'play' };
  }
  return { frozen: false, screen: 'play' };
}
