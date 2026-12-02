// PANEN RAYA — the engine (one job: the garden, fixed 1/60 s steps).
// The verb: plant seeds, water them, shoo pests, harvest, sell at the
// morning market before the crops wilt. A day is 24 s; 4 days a season;
// 4 seasons = 16 days = one game. Water + soil carry between days.
import { BEDS, CROPS, SEASONS, PESTS, COMPOST, FEATS, SCORE, DAY_LEN, DAYS_PER_SEASON, TOTAL_DAYS, GARDENER, PATH_Y } from './config.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_PEST = 8;
export const EVENT_DAY = 16;
export const EVENT_OVER = 32;
export const EVENT_WIN = 64;
export const EVENT_COMPOST = 128;
export const EVENT_MARKET = 256;

export function plotXY(i) {
  const row = Math.floor(i / BEDS.cols);
  const col = i % BEDS.cols;
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.plotGap),
    y: BEDS.rowY[row],
    w: BEDS.plotW,
    h: BEDS.rowH,
    cx: BEDS.x + col * (BEDS.plotW + BEDS.plotGap) + BEDS.plotW / 2,
    cy: BEDS.rowY[row] + BEDS.rowH / 2,
  };
}

export function createWorld(random) {
  const state = {
    time: 0,
    day: 1,
    dayT: 0,
    seasonIdx: 0,
    coins: 0,
    harvestTotal: 0,
    harvestToday: 0,
    soldToday: 0,
    soldCount: 0,
    soldTypes: 0, // distinct crops sold this morning (PANEN HARI INI summary)
    bestCombo: 0, // best harvest combo this game (combo resets each day)
    streak: 0, // consecutive mornings with sales (PANEN HARI INI summary)
    wilts: 0,
    wiltsToday: 0,
    combo: 0,
    comboTimer: 0,
    selectedSeed: 0,
    seeds: CROPS.map((c) => c.seed),
    harvest: CROPS.map(() => 0),
    water: 100,
    soil: 70,
    plots: [],
    pests: [],
    pestTimer: 7,
    pestsShooed: 0,
    kangkungRain: 0,
    compostMade: new Set(),
    compostCount: 0,
    feats: new Set(),
    log: [],
    banner: null,
    market: [],
    marketOpen: false,
    marketT: 0,
    gardener: { x: 640, y: PATH_Y, vx: 0, vy: 0, watering: 0, facing: 1, walkTarget: null },
    drops: [],
    rainDrops: [],
    over: false,
    won: false,
    overReason: null,
    shake: 0,
  };

  for (let i = 0; i < 12; i += 1) {
    state.plots.push({ crop: -1, growth: 0, moisture: 0, dryTime: 0, wilted: false });
  }

  function season() { return SEASONS[state.seasonIdx]; }

  function log(text) {
    state.log.unshift({ day: state.day, text });
    if (state.log.length > 5) state.log.length = 5;
  }

  function setBanner(text, sub, kind, life) {
    state.banner = { text, sub: sub || '', kind: kind || 'info', life: life || 2.2, maxLife: life || 2.2 };
  }

  function unlockFeat(id) {
    if (state.feats.has(id)) return;
    state.feats.add(id);
    const f = FEATS.find((x) => x.id === id);
    if (f) log(`FEAT! ${f.name}`);
  }

  function rollPrices() {
    const s = season();
    state.market = CROPS.map((c) => Math.max(5, Math.round(c.price * s.priceMul * (0.8 + random() * 0.5))));
  }

  function plotStage(p) {
    if (p.crop < 0) return 0;
    if (p.wilted) return 5;
    if (p.growth >= 1) return 4;
    if (p.growth >= 0.6) return 3;
    if (p.growth >= 0.25) return 2;
    return 1;
  }

  function nearestPlot(x, y) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < 12; i += 1) {
      const p = plotXY(i);
      const d = Math.hypot(p.cx - x, p.cy - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return { index: best, dist: bestD };
  }

  function addDrops(x, y, color, n, spread) {
    for (let i = 0; i < n; i += 1) {
      state.drops.push({
        x: x + (random() - 0.5) * (spread || 30),
        y,
        vx: (random() - 0.5) * 40,
        vy: 60 + random() * 80,
        life: 0.5 + random() * 0.3,
        maxLife: 0.8,
        color,
        size: 2 + random() * 2.5,
      });
    }
    if (state.drops.length > 240) state.drops.splice(0, state.drops.length - 240);
  }

  function doPlant(i) {
    const p = state.plots[i];
    if (p.crop >= 0) return 0;
    const c = state.selectedSeed;
    if (state.seeds[c] <= 0) {
      setBanner('BENIH HABIS!', `${CROPS[c].name} sudah habis — beli di pasar pagi`, 'hit', 1.6);
      log(`BENIH HABIS: ${CROPS[c].name}`);
      return 0;
    }
    state.seeds[c] -= 1;
    p.crop = c;
    p.growth = 0;
    p.moisture = 30;
    p.dryTime = 0;
    p.wilted = false;
    addDrops(plotXY(i).cx, plotXY(i).cy, '#7ed957', 10, 40);
    setBanner(`TANAM ${CROPS[c].name}`, `Panen dalam ${CROPS[c].days} hari`, 'plant', 1.4);
    log(`TANAM ${CROPS[c].name} bed ${i + 1} — panen ${CROPS[c].days} hari`);
    return EVENT_PLANT;
  }

  function doWater(i) {
    const p = state.plots[i];
    if (p.crop < 0 || p.wilted) return 0;
    if (p.moisture >= 100) return 0;
    if (state.water < 10) {
      setBanner('TANGKI KOSONG!', 'Air habis — tunggu pagi atau hujan', 'hit', 1.6);
      log('TANGKI AIR KOSONG');
      return 0;
    }
    state.water -= 10;
    p.moisture = 100;
    p.dryTime = 0;
    state.gardener.watering = 0.5;
    const xy = plotXY(i);
    addDrops(xy.cx, xy.cy - 20, '#4fc3f7', 18, 60);
    return EVENT_WATER;
  }

  function doHarvest(i) {
    const p = state.plots[i];
    if (p.crop < 0 || p.wilted || p.growth < 1) return 0;
    const c = p.crop;
    const crop = CROPS[c];
    let coins = state.market[c];
    state.combo += 1;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    state.comboTimer = 4;
    coins += (state.combo - 1) * SCORE.comboStep;
    state.coins += coins;
    state.harvest[c] += 1;
    state.harvestTotal += 1;
    state.harvestToday += 1;
    if (season().id === 'hujan' && crop.id === 'kangkung') state.kangkungRain += 1;
    const xy = plotXY(i);
    addDrops(xy.cx, xy.cy, '#ffd54f', 22, 70);
    setBanner(`PANEN! +${coins}`, `${crop.name} · KOMBO x${state.combo}`, 'harvest', 1.8);
    log(`PANEN ${crop.name} +${coins} · KOMBO x${state.combo}`);
    unlockFeat('panen1');
    if (state.combo >= 3) unlockFeat('kombo3');
    if (state.kangkungRain >= 5) unlockFeat('hujan');
    p.crop = -1;
    p.growth = 0;
    p.moisture = 0;
    p.dryTime = 0;
    return EVENT_HARVEST;
  }

  /** The one action key: plant an empty plot, water a thirsty one, harvest a ripe one. */
  function doAction() {
    const g = state.gardener;
    const near = nearestPlot(g.x, g.y);
    if (near.dist > GARDENER.reach + 220) return 0;
    const p = state.plots[near.index];
    if (p.crop < 0) return doPlant(near.index);
    if (p.wilted) {
      // Clear a wilted crop: pull it out, the bed is free again.
      log(`CABUT ${CROPS[p.crop].name} layu di bed ${near.index + 1}`);
      p.crop = -1; p.growth = 0; p.moisture = 0; p.dryTime = 0; p.wilted = false;
      return EVENT_PLANT;
    }
    if (p.growth >= 1) return doHarvest(near.index);
    return doWater(near.index);
  }

  function brewCompost() {
    for (const r of COMPOST) {
      if (state.compostMade.has(r.id)) continue;
      let ok = true;
      for (const [id, n] of Object.entries(r.needs)) {
        const ci = CROPS.findIndex((c) => c.id === id);
        if (state.harvest[ci] < n) { ok = false; break; }
      }
      if (!ok) continue;
      for (const [id, n] of Object.entries(r.needs)) {
        state.harvest[CROPS.findIndex((c) => c.id === id)] -= n;
      }
      state.compostMade.add(r.id);
      state.compostCount += 1;
      state.soil = Math.min(100, state.soil + r.boost);
      setBanner(`KOMPOS: ${r.name}!`, `Tanah +${r.boost} — tanaman tumbuh lebih cepat`, 'compost', 2.0);
      log(`KOMPOS ${r.name} dibuat (TANAH ${state.soil})`);
      unlockFeat('kompos1');
      return EVENT_COMPOST;
    }
    setBanner('BELUM BISA', 'Panen dulu bahan komposnya', 'info', 1.4);
    return 0;
  }

  function shooPest(pest) {
    const idx = state.pests.indexOf(pest);
    if (idx < 0) return 0;
    state.pests.splice(idx, 1);
    state.pestsShooed += 1;
    state.coins += SCORE.shoo;
    addDrops(pest.x, pest.y, '#ffd54f', 12, 30);
    log(`USIR ${pest.name} +${SCORE.shoo} (HAMA ${state.pestsShooed}/8)`);
    if (state.pestsShooed >= 5) unlockFeat('hama5');
    return EVENT_PEST;
  }

  function spawnPest() {
    if (state.pests.length >= 4) return;
    const planted = [];
    for (let i = 0; i < 12; i += 1) if (state.plots[i].crop >= 0 && !state.plots[i].wilted) planted.push(i);
    if (planted.length === 0) return;
    const type = PESTS[Math.floor(random() * PESTS.length)];
    const target = planted[Math.floor(random() * planted.length)];
    const xy = plotXY(target);
    const fromLeft = random() < 0.5;
    state.pests.push({
      type: type.id,
      name: type.name,
      stateLabel: type.state,
      x: fromLeft ? -20 : 1300,
      y: xy.cy + (random() - 0.5) * 30,
      vx: 0, vy: 0,
      target,
      speed: type.speed,
      size: type.size,
      color: type.color,
      eat: type.eat,
      hopT: 0,
      eatT: 0,
    });
    log(`HAMA! ${type.name} ${type.state} di bed ${target + 1} — semprot!`);
  }

  function endDay() {
    // Sell the day's harvest at this morning's prices.
    let sold = 0;
    let count = 0;
    let types = 0;
    for (let c = 0; c < 12; c += 1) {
      if (state.harvest[c] > 0) {
        sold += state.harvest[c] * state.market[c];
        count += state.harvest[c];
        types += 1;
        state.harvest[c] = 0;
      }
    }
    state.coins += sold;
    state.soldToday = sold;
    state.soldCount = count;
    state.soldTypes = types;
    state.streak = count > 0 ? state.streak + 1 : 0;
    if (count >= 10) unlockFeat('pasar');
    if (state.wiltsToday === 0) unlockFeat('tanpa');
    state.wiltsToday = 0;
    state.harvestToday = 0;
    state.combo = 0;

    state.day += 1;
    state.dayT = 0;
    state.seasonIdx = Math.min(3, Math.floor((state.day - 1) / DAYS_PER_SEASON));
    state.water = season().rain ? 100 : Math.min(100, state.water + 40);
    rollPrices();
    state.marketOpen = true;
    state.marketT = 3.2;
    if (count > 0) {
      setBanner(`PASAR PAGI! +${sold}`, `Terjual ${count} panen — harga hari ini diperbarui`, 'market', 3.0);
      log(`PASAR: ${count} panen (${types} jenis) +${sold} koin`);
    } else {
      setBanner(`HARI ${state.day} — ${season().name}`, season().objective, 'day', 2.4);
      log(`HARI ${state.day} — ${season().name}`);
    }
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      state.won = true;
      unlockFeat('juara');
      setBanner('PANEN RAYA!', `16 hari selesai — skor akhir ${state.coins}`, 'win', 9999);
      log(`PANEN RAYA! Skor akhir ${state.coins}`);
      return EVENT_DAY | EVENT_WIN | EVENT_OVER;
    }
    return EVENT_DAY | EVENT_MARKET;
  }

  function reset() {
    state.time = 0;
    state.day = 1;
    state.dayT = 0;
    state.seasonIdx = 0;
    state.coins = 0;
    state.harvestTotal = 0;
    state.harvestToday = 0;
    state.soldToday = 0;
    state.soldCount = 0;
    state.soldTypes = 0;
    state.bestCombo = 0;
    state.streak = 0;
    state.wilts = 0;
    state.wiltsToday = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.selectedSeed = 0;
    state.seeds = CROPS.map((c) => c.seed);
    state.harvest = CROPS.map(() => 0);
    state.water = 100;
    state.soil = 70;
    for (const p of state.plots) { p.crop = -1; p.growth = 0; p.moisture = 0; p.dryTime = 0; p.wilted = false; }
    state.pests = [];
    state.pestTimer = 7;
    state.pestsShooed = 0;
    state.kangkungRain = 0;
    state.compostMade = new Set();
    state.compostCount = 0;
    state.feats = new Set();
    state.log = [];
    state.banner = null;
    state.marketOpen = false;
    state.marketT = 0;
    state.gardener = { x: 640, y: PATH_Y, vx: 0, vy: 0, watering: 0, facing: 1, walkTarget: null };
    state.drops = [];
    state.rainDrops = [];
    state.over = false;
    state.won = false;
    state.overReason = null;
    state.shake = 0;
    rollPrices();
    setBanner('HARI 1 — KEMARAU', season().objective, 'day', 2.4);
    log('Tanam hari ini, panen besok — jual sebelum layu');
    log('Pilih benih (Q/E), tanam (SPACE), siram (SPACE)');
  }

  function step(dt, input, demo) {
    if (state.over) return 0;
    state.time += dt;
    let events = 0;
    const g = state.gardener;
    const s = season();

    // --- Gardener movement (arrows/WASD, pointer drag, or walk-to target).
    let mx = 0;
    let my = 0;
    if (input) {
      const dir = input.direction();
      mx = dir.x;
      my = dir.y;
      if (dir.pointer) {
        const dx = dir.pointer.x - g.x;
        const dy = dir.pointer.y - g.y;
        const d = Math.hypot(dx, dy);
        if (d > 12) { mx = dx / d; my = dy / d; }
      }
    }
    if (g.walkTarget && !input) { mx = 0; my = 0; }
    if (g.walkTarget) {
      const dx = g.walkTarget.x - g.x;
      const dy = g.walkTarget.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d > 10) { mx = dx / d; my = dy / d; }
      else {
        const act = doAction();
        events |= act;
        g.walkTarget = null;
      }
    }
    const sp = GARDENER.speed;
    g.vx = mx * sp;
    g.vy = my * sp;
    g.x = Math.min(1240, Math.max(40, g.x + g.vx * dt));
    g.y = Math.min(668, Math.max(290, g.y + g.vy * dt));
    if (mx !== 0) g.facing = mx > 0 ? 1 : -1;
    if (g.watering > 0) g.watering -= dt;

    // --- Day clock.
    state.dayT += dt;
    if (state.dayT >= DAY_LEN) {
      events |= endDay();
      if (state.over) return events;
    }

    // --- Market panel timer.
    if (state.marketOpen) {
      state.marketT -= dt;
      if (state.marketT <= 0) state.marketOpen = false;
    }

    // --- Combo timer.
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    // --- Crops: growth while moist, wilt while dry.
    const soilMul = 0.8 + (state.soil / 100) * 0.4;
    for (let i = 0; i < 12; i += 1) {
      const p = state.plots[i];
      if (p.crop < 0 || p.wilted) continue;
      const crop = CROPS[p.crop];
      if (s.rain) p.moisture = Math.min(100, p.moisture + 5 * dt);
      if (p.moisture > 0) {
        const rainBoost = s.id === 'hujan' && crop.id === 'kangkung' ? 2 : 1;
        p.growth = Math.min(1, p.growth + (dt / (crop.days * DAY_LEN)) * rainBoost * soilMul);
        p.moisture = Math.max(0, p.moisture - s.drain * 2.2 * dt);
        p.dryTime = 0;
      } else {
        p.dryTime += dt;
        if (p.dryTime > 8) {
          p.wilted = true;
          state.wilts += 1;
          state.wiltsToday += 1;
          setBanner('LAYU!', `${crop.name} di bed ${i + 1} layu — 2 hari tanpa air`, 'hit', 1.8);
          log(`LAYU: ${crop.name} bed ${i + 1} — siram + kompos!`);
          if (state.wilts >= SCORE.wiltLose) {
            state.over = true;
            state.overReason = {
              crop: crop.name,
              where: `bed ${i + 1}`,
              why: '2 hari tanpa air + hama',
              tip: 'Siram setiap hari — tangki isi ulang tiap pagi, hujan mengisi penuh.',
            };
            return events | EVENT_OVER;
          }
        }
      }
    }

    // --- Pests: spawn, march, eat; gardener contact shoos them.
    state.pestTimer -= dt;
    if (state.pestTimer <= 0) {
      spawnPest();
      state.pestTimer = (season().id === 'pancaroba' ? 5 : 8) + random() * 4;
    }
    for (const pest of state.pests) {
      const xy = plotXY(pest.target);
      const dx = xy.cx - pest.x;
      const dy = xy.cy - pest.y;
      const d = Math.hypot(dx, dy) || 1;
      pest.vx = (dx / d) * pest.speed;
      pest.vy = (dy / d) * pest.speed;
      pest.x += pest.vx * dt;
      pest.y += pest.vy * dt;
      pest.hopT += dt;
      // Gardener contact shoos the pest.
      if (Math.hypot(pest.x - g.x, pest.y - g.y) < 46) {
        events |= shooPest(pest);
        continue;
      }
      // Eating: at the plot, it drains growth once a second.
      if (d < 60) {
        pest.eatT += dt;
        if (pest.eatT >= 1) {
          pest.eatT = 0;
          const p = state.plots[pest.target];
          if (p.crop >= 0 && !p.wilted) {
            p.growth = Math.max(0, p.growth - pest.eat);
            if (p.growth <= 0) {
              log(`${pest.name} memakan ${CROPS[p.crop].name} bed ${pest.target + 1}!`);
              p.crop = -1;
            } else {
              log(`${pest.name} menggigit ${CROPS[p.crop].name} bed ${pest.target + 1}`);
            }
          }
        }
      }
    }

    // --- Rain particles (HUJAN season).
    if (s.rain) {
      for (let i = 0; i < 3; i += 1) {
        state.rainDrops.push({ x: random() * 1280, y: -10, vy: 420 + random() * 200, life: 1.6 });
      }
    }
    for (const r of state.rainDrops) { r.y += r.vy * dt; r.life -= dt; }
    state.rainDrops = state.rainDrops.filter((r) => r.y < 720 && r.life > 0);
    if (state.rainDrops.length > 300) state.rainDrops.splice(0, state.rainDrops.length - 300);

    // --- Banner + shake + droplets decay.
    if (state.banner && state.banner.life < 9999) {
      state.banner.life -= dt;
      if (state.banner.life <= 0) state.banner = null;
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
    for (const d of state.drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 160 * dt; d.life -= dt; }
    state.drops = state.drops.filter((d) => d.life > 0);

    return events;
  }

  /** Click handling: a pest is shooed; a plot gets a walk-to + action; a seed chip selects. */
  function clickAt(x, y) {
    for (const pest of state.pests) {
      if (Math.hypot(pest.x - x, pest.y - y) < 34) return shooPest(pest);
    }
    // Seed strip (bottom, y 676-716): pick the seed under the click.
    if (y >= 676 && y <= 716) {
      const idx = Math.floor((x - 24) / 56);
      if (idx >= 0 && idx < 12) {
        state.selectedSeed = idx;
        return EVENT_PLANT;
      }
      return 0;
    }
    const near = nearestPlot(x, y);
    if (near.dist < 260) {
      const xy = plotXY(near.index);
      state.gardener.walkTarget = { x: xy.cx, y: xy.cy + 40 };
      return 0;
    }
    return 0;
  }

  function selectSeed(delta) {
    state.selectedSeed = (state.selectedSeed + delta + 12) % 12;
  }

  function selectSeedIndex(i) {
    if (i >= 0 && i < 12) state.selectedSeed = i;
  }

  reset();

  return {
    state,
    step,
    reset,
    doAction,
    brewCompost,
    clickAt,
    selectSeed,
    selectSeedIndex,
    plotStage,
    plotXY,
    season,
    log,
    setBanner,
  };
}
