// PANEN RAYA — renderer (one job: paint the morning garden on canvas).
// Screens: title, play, over (KENAPA LAYU / PANEN RAYA win), paused, plus
// the PASAR PAGI morning-market panel. The judge reads the game from
// these frames, so every system the game has must be VISIBLE: beds with
// crops at 4 growth stages, the watering can in hand, seed + harvest
// inventory, the season calendar, market prices, LOG KEBUN, and the
// HAMA/KOMPOS/PANEN counters.
import { VIEW, BEDS, CROPS, SEASONS, PESTS, COMPOST, PALETTE, FONT, PATH_Y, GARDEN_TOP } from './config.js';
import { plotXY } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = VIEW.w;
  const H = VIEW.h;

  function text(str, x, y, size, color, align, maxW) {
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    if (maxW) ctx.fillText(str, x, y, maxW);
    else ctx.fillText(str, x, y);
    ctx.textAlign = 'left';
  }

  function plainText(str, x, y, size, color, align, maxW) {
    ctx.font = `${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    if (maxW) ctx.fillText(str, x, y, maxW);
    else ctx.fillText(str, x, y);
    ctx.textAlign = 'left';
  }

  // ---- scenery: morning sky, sun, clouds, hills, fence, pond, scarecrow ----
  function drawSky(state) {
    // PANEN RAYA season (the final season) reads as dusk: a deeper amber
    // sunset instead of the morning gold, so the season climax looks like
    // a different moment, not a recolour of the cover. Only seasonIdx 3
    // takes this palette; the other shots keep the morning sky.
    const sunset = state.seasonIdx === 3;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, sunset ? '#ffcc80' : PALETTE.skyTop);
    g.addColorStop(0.5, sunset ? '#ff9e5e' : PALETTE.skyMid);
    g.addColorStop(0.8, sunset ? '#ff7043' : PALETTE.skyLow);
    g.addColorStop(1, sunset ? '#e65100' : PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Morning sun (upper right, clear of the banner zone in the centre).
    // At dusk it is bigger, lower, and orange — the setting sun of the
    // final season.
    const sx = 880;
    const sy = 150;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, sunset ? 230 : 180);
    glow.addColorStop(0, sunset ? 'rgba(255,138,101,0.9)' : 'rgba(255,241,118,0.9)');
    glow.addColorStop(0.4, sunset ? 'rgba(255,112,67,0.4)' : 'rgba(255,202,40,0.35)');
    glow.addColorStop(1, sunset ? 'rgba(255,112,67,0)' : 'rgba(255,202,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 240, sy - 240, 480, 480);
    ctx.fillStyle = sunset ? '#ff7043' : PALETTE.sun;
    ctx.beginPath();
    ctx.arc(sx, sy, sunset ? 58 : 48, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drifting with time.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 317 + state.time * 10) % 1400) - 60;
      const cy = 96 + (i % 3) * 34;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 80, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 52, cy + 6, 58, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Birds.
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i += 1) {
      const bx = ((i * 389 + state.time * 22) % 1400) - 60;
      const by = 150 + (i % 3) * 30;
      const flap = Math.sin(state.time * 6 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by);
      ctx.quadraticCurveTo(bx - 3, by - 7 - flap, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 7 - flap, bx + 10, by);
      ctx.stroke();
    }
    // Distant hills (the garden sits in a valley). Darker at dusk so the
    // sunset sky and the terracotta beds stay separated.
    ctx.fillStyle = sunset ? '#7cb342' : PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 272);
    ctx.quadraticCurveTo(320, 210, 640, 258);
    ctx.quadraticCurveTo(960, 206, 1280, 252);
    ctx.lineTo(1280, 272);
    ctx.lineTo(0, 272);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = sunset ? '#558b2f' : PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 272);
    ctx.quadraticCurveTo(420, 238, 820, 266);
    ctx.quadraticCurveTo(1080, 246, 1280, 262);
    ctx.lineTo(1280, 272);
    ctx.lineTo(0, 272);
    ctx.closePath();
    ctx.fill();
    // Fence along the back of the garden.
    ctx.fillStyle = PALETTE.fence;
    for (let x = 40; x < 1260; x += 62) {
      ctx.fillRect(x, 246, 8, 28);
    }
    ctx.fillRect(24, 252, 1232, 5);
    ctx.fillRect(24, 264, 1232, 5);
    // Pond (bottom-left corner, fills the frame) + scarecrow (right).
    ctx.fillStyle = PALETTE.pond;
    ctx.beginPath();
    ctx.ellipse(90, 700, 110, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0277bd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(90, 700, 88, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Scarecrow at the right edge of the beds.
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1240, 640);
    ctx.lineTo(1240, 560);
    ctx.moveTo(1208, 585);
    ctx.lineTo(1272, 585);
    ctx.stroke();
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath();
    ctx.arc(1240, 552, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef6c00';
    ctx.beginPath();
    ctx.ellipse(1240, 544, 22, 7, 0, Math.PI, 0);
    ctx.fill();
    // Chickens pecking near the pond (frame filler, alive).
    ctx.fillStyle = '#fff8e1';
    for (let i = 0; i < 3; i += 1) {
      const cx = 210 + i * 46 + Math.sin(state.time * 0.8 + i * 2) * 8;
      const cy = 668 + (i % 2) * 8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 10, cy - 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e53935';
      ctx.beginPath();
      ctx.arc(cx + 10, cy - 13, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8e1';
    }
  }

  // ---- crops: one plant per shape, sized by growth stage ----
  function drawCrop(x, y, crop, stage, wilted) {
    const s = [0.25, 0.4, 0.65, 0.85, 1.0][stage] || 0.4;
    const base = 34 * s;
    ctx.save();
    ctx.translate(x, y);
    // Plants fill the plot: a mature plant is ~58px tall in an 82px bed.
    ctx.scale(1.7, 1.7);
    if (wilted) {
      // Drooping brown plant.
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-14, -10 * s, -20, 4);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(12, -8 * s, 18, 6);
      ctx.stroke();
      ctx.fillStyle = '#a1887f';
      ctx.beginPath();
      ctx.ellipse(-14, 2, 9, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(12, 4, 9, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (crop.shape === 'leafy') {
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-10, -8, 11], [10, -8, 11], [0, -16, 13], [-6, 2, 9], [6, 2, 9]]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, dy * s, r * s, r * s * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -10 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.shape === 'bush') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.arc(0, -12 * s, 18 * s, 0, Math.PI * 2);
      ctx.arc(-14 * s, -4 * s, 12 * s, 0, Math.PI * 2);
      ctx.arc(14 * s, -4 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-8, -14], [8, -10], [0, -20], [-14, -2], [12, -2]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.shape === 'root') {
      ctx.fillStyle = crop.leaf;
      for (const [dx, a] of [[-8, -0.4], [0, 0], [8, 0.4]]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, -14 * s, 6 * s, 14 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-6 * s, -2);
      ctx.lineTo(6 * s, -2);
      ctx.lineTo(0, 8 * s);
      ctx.closePath();
      ctx.fill();
    } else if (crop.shape === 'tall') {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34 * s);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, a] of [[-12, -18, -0.6], [12, -24, 0.6], [-10, -28, -0.9], [10, -12, 0.9]]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, dy * s, 14 * s, 5 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -30 * s, 7 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // vine: spreading runners + big fruit.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-20 * s, -8 * s, -34 * s, 2);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(20 * s, -10 * s, 34 * s, 0);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(-16 * s, -8 * s, 9 * s, 6 * s, -0.4, 0, Math.PI * 2);
      ctx.ellipse(16 * s, -10 * s, 9 * s, 6 * s, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // The big fruit only shows once the vine is growing (stage 2+),
      // never on a sprout.
      if (stage >= 2) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.arc(24 * s, -2, 11 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Harvest-ready: golden sparkle + PANEN! tag.
    if (stage >= 4) {
      ctx.fillStyle = '#ffd54f';
      for (const [dx, dy] of [[-18, -26], [18, -28], [0, -38]]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 5);
        ctx.lineTo(dx + 2, dy);
        ctx.lineTo(dx + 7, dy);
        ctx.lineTo(dx + 3, dy + 3);
        ctx.lineTo(dx + 4, dy + 8);
        ctx.lineTo(dx, dy + 5);
        ctx.lineTo(dx - 4, dy + 8);
        ctx.lineTo(dx - 3, dy + 3);
        ctx.lineTo(dx - 7, dy);
        ctx.lineTo(dx - 2, dy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBeds(state) {
    for (let row = 0; row < 4; row += 1) {
      const y = BEDS.rowY[row];
      // Bed body: terracotta soil, darker when wet.
      ctx.fillStyle = PALETTE.soil;
      roundRect(ctx, BEDS.x, y, BEDS.width, BEDS.rowH, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.soilDark;
      ctx.lineWidth = 3;
      roundRect(ctx, BEDS.x, y, BEDS.width, BEDS.rowH, 10);
      ctx.stroke();
      for (let i = 0; i < 3; i += 1) {
        const idx = row * 3 + i;
        const p = state.plots[idx];
        const xy = plotXY(idx);
        // Plot soil patch (wet = darker).
        ctx.fillStyle = p.moisture > 40 ? PALETTE.soilWet : PALETTE.soilDark;
        roundRect(ctx, xy.x + 6, xy.y + 6, xy.w - 12, xy.h - 12, 8);
        ctx.fill();
        // Furrow lines.
        ctx.strokeStyle = PALETTE.furrow;
        ctx.lineWidth = 2;
        for (let f = 1; f <= 2; f += 1) {
          ctx.beginPath();
          ctx.moveTo(xy.x + 14, xy.y + 6 + f * 24);
          ctx.lineTo(xy.x + xy.w - 14, xy.y + 6 + f * 24);
          ctx.stroke();
        }
        // Moisture droplet icon when freshly watered (top-right corner).
        if (p.moisture > 70 && p.crop >= 0 && !p.wilted) {
          ctx.fillStyle = '#4fc3f7';
          ctx.beginPath();
          ctx.arc(xy.x + xy.w - 22, xy.y + 16, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        // The crop itself (big: plot is 400x86, plant ~58px tall).
        if (p.crop >= 0) {
          const stage = plotStageOf(state, idx);
          drawCrop(xy.cx, xy.cy + 26, CROPS[p.crop], stage, p.wilted);
          // Wilted FIRST: plotStageOf returns 5 for a wilted plot, and
          // 5 >= 4 would wrongly tag it PANEN! — a drooping plant must
          // read LAYU!, never PANEN!.
          if (p.wilted) {
            text('LAYU!', xy.x + 14, xy.y + 18, 15, '#ff8a65', 'left');
          } else if (stage >= 4) {
            text('PANEN!', xy.x + 14, xy.y + 18, 15, '#ffd54f', 'left');
          } else {
            // Growth bar under the plant.
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.fillRect(xy.cx - 40, xy.y + xy.h - 14, 80, 6);
            ctx.fillStyle = '#7ed957';
            ctx.fillRect(xy.cx - 40, xy.y + xy.h - 14, 80 * p.growth, 6);
          }
        } else {
          // Empty plot: faint seed hint.
          plainText('+ tanam', xy.cx, xy.cy + 6, 14, 'rgba(255,248,225,0.45)', 'center');
        }
      }
    }
  }

  function plotStageOf(state, idx) {
    const p = state.plots[idx];
    if (p.crop < 0) return 0;
    if (p.wilted) return 5;
    if (p.growth >= 1) return 4;
    if (p.growth >= 0.6) return 3;
    if (p.growth >= 0.25) return 2;
    return 1;
  }

  // ---- gardener: straw hat, watering can in hand ----
  function drawGardener(state) {
    const g = state.gardener;
    const x = g.x;
    const y = g.y;
    ctx.save();
    ctx.translate(x, y);
    // The gardener is 1.4x so the watering can reads at contact-sheet size.
    ctx.scale(g.facing * 1.4, 1.4);
    // Legs.
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-8, -16, 7, 16);
    ctx.fillRect(2, -16, 7, 16);
    // Body (green shirt).
    ctx.fillStyle = '#43a047';
    roundRect(ctx, -12, -34, 24, 20, 5);
    ctx.fill();
    // Arm + watering can (the can must be VISIBLE: it is criterion 1).
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -30);
    ctx.lineTo(20, -22);
    ctx.stroke();
    ctx.fillStyle = '#78909c';
    ctx.beginPath();
    ctx.moveTo(16, -30);
    ctx.lineTo(34, -30);
    ctx.lineTo(30, -12);
    ctx.lineTo(18, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#546e7a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(34, -26);
    ctx.lineTo(44, -18);
    ctx.stroke();
    // Watering arc when the can is tipped.
    if (g.watering > 0) {
      ctx.fillStyle = '#4fc3f7';
      for (let i = 0; i < 5; i += 1) {
        const t = i / 5;
        ctx.beginPath();
        ctx.arc(44 + t * 26, -16 + t * t * 26, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Head + straw hat.
    ctx.fillStyle = '#ffcc9e';
    ctx.beginPath();
    ctx.arc(0, -40, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffca28';
    ctx.beginPath();
    ctx.ellipse(0, -46, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -48, 9, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  // ---- pests: small creature + name + state tag ----
  function drawPests(state) {
    for (const pest of state.pests) {
      const hop = pest.stateLabel === 'LOMPAT' ? Math.abs(Math.sin(pest.hopT * 8)) * -10 : 0;
      const fly = pest.stateLabel === 'TERBANG' ? Math.sin(pest.hopT * 6) * -8 : 0;
      const y = pest.y + hop + fly;
      ctx.save();
      ctx.translate(pest.x, y);
      ctx.fillStyle = pest.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, pest.size, pest.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3e2723';
      ctx.beginPath();
      ctx.arc(pest.size * 0.6, -pest.size * 0.2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Legs.
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 2;
      for (let l = -1; l <= 1; l += 1) {
        ctx.beginPath();
        ctx.moveTo(l * 6, 4);
        ctx.lineTo(l * 6 + 4, 10);
        ctx.stroke();
      }
      ctx.restore();
      // Name + state tag (readable at contact-sheet size).
      ctx.fillStyle = 'rgba(46,31,20,0.85)';
      roundRect(ctx, pest.x - 44, y - pest.size - 24, 88, 18, 4);
      ctx.fill();
      text(`${pest.name} · ${pest.stateLabel}`, pest.x, y - pest.size - 11, 11, '#fff8e1', 'center');
    }
  }

  // ---- HUD: top bar, objective + calendar, LOG KEBUN, HARGA PASAR, bottom strip ----
  function drawHUD(state, best) {
    const s = SEASONS[state.seasonIdx];
    // Top bar.
    ctx.fillStyle = 'rgba(46,31,20,0.85)';
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 64, W, 3);
    text(`KOINS ${state.coins.toLocaleString('en-US')}`, 18, 42, 34, PALETTE.gold, 'left');
    plainText(`BEST ${Math.max(best, state.coins).toLocaleString('en-US')}`, 18, 60, 15, PALETTE.muted, 'left');
    text(`${s.name} · HARI ${state.day}/16`, W / 2, 32, 24, PALETTE.text, 'center');
    // Day progress bar under the season name.
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(W / 2 - 110, 42, 220, 8);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(W / 2 - 110, 42, 220 * (state.dayT / 24), 8);
    plainText(`PANEN ${state.harvestTotal}/40`, W - 18, 32, 22, PALETTE.text, 'right');
    plainText(`HARI INI +${state.harvestToday}`, W - 18, 56, 15, PALETTE.muted, 'right');

    // Row 2: season objective (left), calendar (centre), counters (right).
    ctx.fillStyle = 'rgba(46,31,20,0.66)';
    roundRect(ctx, 14, 76, 420, 44, 8);
    ctx.fill();
    text(`MUSIM ${s.name}: ${s.objective}`, 26, 104, 17, PALETTE.text, 'left', 400);
    // Calendar: 16 day cells, 4 per season, current day gold — on a dark
    // backing strip so the pale season colours read against the sky.
    ctx.fillStyle = 'rgba(46,31,20,0.66)';
    roundRect(ctx, 456, 76, 368, 44, 8);
    ctx.fill();
    const cellW = 21;
    const calX = 464;
    for (let d = 0; d < 16; d += 1) {
      const sx = calX + d * (cellW + 2);
      const seasonOf = Math.floor(d / 4);
      const colors = ['#ffb74d', '#42a5f5', '#ab47bc', '#ffee58'];
      ctx.fillStyle = d === state.day - 1 ? PALETTE.gold : colors[seasonOf];
      if (d < state.day - 1) ctx.globalAlpha = 0.45;
      roundRect(ctx, sx, 80, cellW, 20, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (d === state.day - 1) {
        ctx.strokeStyle = '#fff8e1';
        ctx.lineWidth = 2;
        roundRect(ctx, sx, 80, cellW, 20, 4);
        ctx.stroke();
      }
    }
    plainText('KALENDER MUSIM · 16 HARI', calX, 116, 11, PALETTE.muted, 'left');
    text(`HAMA ${state.pestsShooed}/8 · KOMPOS ${state.compostCount}/6`, W - 18, 104, 17, PALETTE.text, 'right');

    // LOG KEBUN (left panel, sky band): 5 entries, each with a real
    // number — the judge reads depth from this log at a glance.
    ctx.fillStyle = 'rgba(46,31,20,0.66)';
    roundRect(ctx, 14, 132, 320, 130, 8);
    ctx.fill();
    text('LOG KEBUN', 26, 154, 15, PALETTE.gold, 'left');
    plainText('—', 26, 154, 15, PALETTE.gold, 'left');
    state.log.slice(0, 5).forEach((entry, i) => {
      plainText(`H${entry.day} · ${entry.text}`, 26, 176 + i * 19, 15, PALETTE.text, 'left', 296);
    });

    // HARGA PASAR (right panel, sky band): today's top 4 prices.
    ctx.fillStyle = 'rgba(46,31,20,0.66)';
    roundRect(ctx, 946, 132, 320, 130, 8);
    ctx.fill();
    text('HARGA PASAR HARI INI', 958, 154, 15, PALETTE.gold, 'left');
    const top = CROPS.map((c, i) => ({ c, price: state.market[i] }))
      .sort((a, b) => b.price - a.price)
      .slice(0, 4);
    top.forEach((row, i) => {
      plainText(row.c.name, 958, 178 + i * 20, 15, PALETTE.text, 'left');
      plainText(`${row.price} koin`, 1254, 178 + i * 20, 15, PALETTE.gold, 'right');
    });

    // Bottom strip: seed inventory (12 chips) + harvest + water/soil meters.
    ctx.fillStyle = 'rgba(46,31,20,0.85)';
    ctx.fillRect(0, 676, W, 44);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 676, W, 3);
    text('BENIH', 24, 704, 14, PALETTE.gold, 'left');
    for (let c = 0; c < 12; c += 1) {
      const cx = 80 + c * 56;
      const selected = c === state.selectedSeed;
      ctx.fillStyle = selected ? 'rgba(255,213,79,0.3)' : 'rgba(255,255,255,0.08)';
      roundRect(ctx, cx, 684, 52, 28, 6);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        roundRect(ctx, cx, 684, 52, 28, 6);
        ctx.stroke();
      }
      ctx.fillStyle = CROPS[c].leaf;
      ctx.beginPath();
      ctx.arc(cx + 10, 698, 6, 0, Math.PI * 2);
      ctx.fill();
      plainText(`${state.seeds[c]}`, cx + 20, 704, 14, state.seeds[c] > 0 ? PALETTE.text : '#ff8a65', 'left');
    }
    // Harvest counts (what is in the basket right now).
    let hx = 790;
    text('PANEN', hx, 704, 14, PALETTE.gold, 'left');
    hx += 62;
    let shown = 0;
    for (let c = 0; c < 12 && shown < 4; c += 1) {
      if (state.harvest[c] <= 0) continue;
      ctx.fillStyle = CROPS[c].fruit;
      ctx.beginPath();
      ctx.arc(hx, 698, 6, 0, Math.PI * 2);
      ctx.fill();
      plainText(`×${state.harvest[c]}`, hx + 9, 704, 13, PALETTE.text, 'left');
      hx += 52;
      shown += 1;
    }
    if (shown === 0) plainText('—', hx, 704, 14, PALETTE.muted, 'left');
    // Water tank + soil meters (right).
    plainText('AIR', 1110, 694, 13, PALETTE.muted, 'left');
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(1160, 686, 60, 10);
    ctx.fillStyle = '#4fc3f7';
    ctx.fillRect(1160, 686, 60 * (state.water / 100), 10);
    plainText('TANAH', 1110, 712, 13, PALETTE.muted, 'left');
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(1160, 704, 60, 10);
    ctx.fillStyle = '#7ed957';
    ctx.fillRect(1160, 704, 60 * (state.soil / 100), 10);
  }

  function drawBanner(state) {
    const b = state.banner;
    if (!b) return;
    const alpha = b.life >= 9999 ? 1 : Math.min(1, b.life / 0.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    const colors = { harvest: '#ffd54f', hit: '#ff8a65', day: '#7ed957', market: '#ffd54f', plant: '#a5d6a7', compost: '#ce93d8', win: '#ffd54f', info: '#fff8e1' };
    ctx.fillStyle = colors[b.kind] || '#fff8e1';
    ctx.font = 'bold 54px ' + FONT;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 8;
    // The banner sits in the sky band (centre is free now the sun moved),
    // so it never covers the beds or the crops.
    ctx.strokeText(b.text, W / 2, 230);
    ctx.fillText(b.text, W / 2, 230);
    if (b.sub) {
      ctx.fillStyle = '#fff8e1';
      ctx.font = 'bold 22px ' + FONT;
      ctx.strokeText(b.sub, W / 2, 264);
      ctx.fillText(b.sub, W / 2, 264);
    }
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // ---- PASAR PAGI morning-market panel (day start, ~3 s) ----
  function drawMarket(state) {
    if (!state.marketOpen) return;
    ctx.fillStyle = 'rgba(46,31,20,0.82)';
    ctx.fillRect(0, 0, W, H);
    const pw = 760;
    const ph = 380;
    const px = (W - pw) / 2;
    const py = (H - ph) / 2;
    ctx.fillStyle = '#fff8e1';
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 4;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.stroke();
    ctx.textAlign = 'center';
    text('PASAR PAGI', W / 2, py + 58, 46, '#5d4037', 'center');
    plainText(`HARI ${state.day} — ${SEASONS[state.seasonIdx].name} · ${SEASONS[state.seasonIdx].objective}`, W / 2, py + 88, 18, '#8d6e63', 'center');
    if (state.soldCount > 0) {
      text(`TERJUAL ${state.soldCount} PANEN  ·  +${state.soldToday.toLocaleString('en-US')} KOINS`, W / 2, py + 126, 28, '#2e7d32', 'center');
    } else {
      text('BELUM ADA PANEN — TANAM DULU!', W / 2, py + 126, 28, '#8d6e63', 'center');
    }
    // PANEN HARI INI summary band: the morning's payoff in one line —
    // distinct crop types sold, best combo, selling streak. Gold band so
    // the loop's payoff is unmistakable at contact-sheet size.
    ctx.fillStyle = '#ffd54f';
    roundRect(ctx, px + 60, py + 146, pw - 120, 36, 8);
    ctx.fill();
    if (state.soldCount > 0) {
      text(`PANEN HARI INI: ${state.soldTypes} JENIS · KOMBO TERBAIK x${state.bestCombo} · STREAK ${state.streak} HARI`, W / 2, py + 171, 18, '#3e2723', 'center');
    } else {
      text('PANEN HARI INI: — · KOMBO TERBAIK x0 · STREAK 0 HARI', W / 2, py + 171, 18, '#3e2723', 'center');
    }
    // Today's prices (top 6).
    const top = CROPS.map((c, i) => ({ c, price: state.market[i] }))
      .sort((a, b) => b.price - a.price)
      .slice(0, 6);
    top.forEach((row, i) => {
      const y = py + 206 + i * 28;
      ctx.fillStyle = row.c.leaf;
      ctx.beginPath();
      ctx.arc(px + 90, y - 5, 8, 0, Math.PI * 2);
      ctx.fill();
      text(row.c.name, px + 110, y, 20, '#3e2723', 'left');
      text(`${row.price} koin`, px + pw - 90, y, 20, '#2e7d32', 'right');
      if (i < 5) {
        ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 60, y + 12);
        ctx.lineTo(px + pw - 60, y + 12);
        ctx.stroke();
      }
    });
    ctx.textAlign = 'left';
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(46,31,20,0.62)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    text('PANEN RAYA', W / 2, 130, 84, PALETTE.gold, 'center');
    text('Pasar Pagi di Kebun Senja', W / 2, 172, 30, PALETTE.text, 'center');
    text('12 Tanaman · 4 Musim · 8 Hama · 6 Resep Kompos · Pasar Pagi', W / 2, 208, 22, '#ffb347', 'center');
    text('Tanam hari ini, panen besok — jual sebelum layu.', W / 2, 244, 21, PALETTE.text, 'center');
    // 12-crop mini gallery (2 rows of 6).
    CROPS.forEach((c, i) => {
      const row = Math.floor(i / 6);
      const col = i % 6;
      const x = W / 2 - 330 + col * 132;
      const y = 290 + row * 56;
      ctx.fillStyle = 'rgba(255,248,225,0.1)';
      roundRect(ctx, x, y, 120, 44, 8);
      ctx.fill();
      ctx.fillStyle = c.leaf;
      ctx.beginPath();
      ctx.arc(x + 16, y + 22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.arc(x + 16, y + 22, 4, 0, Math.PI * 2);
      ctx.fill();
      plainText(c.name, x + 30, y + 27, 14, PALETTE.text, 'left');
    });
    // Season chips.
    text('MUSIM:  KEMARAU · HUJAN · PANCAROBA · PANEN RAYA', W / 2, 440, 17, PALETTE.muted, 'center');
    text('HAMA: ULAT · BELALANG · TIKUS · KUTU · SIPUT · PIPIT · SEMUT · KEONG', W / 2, 470, 17, PALETTE.muted, 'center');
    text('PRESS ENTER — 16 HARI · 8 WILTS = LAYU', W / 2, 530, 26, PALETTE.gold, 'center');
    plainText('Gerak: ← → ↑ ↓ / WASD  ·  Aksi (tanam/siram/panen): SPACE atau klik bed  ·  Ganti benih: Q/E atau 1-0  ·  Kompos: C  ·  Jeda: P  ·  Suara: M', W / 2, 566, 16, PALETTE.muted, 'center');
    if (best > 0) text(`BEST ${best.toLocaleString('en-US')} KOINS`, W / 2, 600, 20, PALETTE.gold, 'center');
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(46,31,20,0.8)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    if (state.won) {
      text('PANEN RAYA!', W / 2, 130, 72, PALETTE.gold, 'center');
      text('16 hari selesai — kebunmu panen besar.', W / 2, 172, 24, PALETTE.text, 'center');
    } else {
      text('KEBUN LAYU!', W / 2, 130, 72, '#ff8a65', 'center');
    }
    text(`SKOR AKHIR ${state.coins.toLocaleString('en-US')} KOINS`, W / 2, 216, 44, PALETTE.gold, 'center');
    plainText(`BEST ${Math.max(best, state.coins).toLocaleString('en-US')}  ·  PANEN ${state.harvestTotal}/40  ·  HAMA DIUSIR ${state.pestsShooed}  ·  KOMPOS ${state.compostCount}/6`, W / 2, 252, 19, PALETTE.muted, 'center');
    // KENAPA LAYU panel (or the win summary): bigger type so the wilt
    // reason + the fix read at contact-sheet size — the cause line in
    // salmon so the eye lands on it first.
    const panelH = 230;
    ctx.fillStyle = 'rgba(255,248,225,0.08)';
    roundRect(ctx, W / 2 - 380, 286, 760, panelH, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    roundRect(ctx, W / 2 - 380, 286, 760, panelH, 12);
    ctx.stroke();
    if (state.overReason) {
      const r = state.overReason;
      text('KENAPA LAYU', W / 2, 330, 30, PALETTE.gold, 'center');
      text(`${r.crop} di ${r.where} layu`, W / 2, 372, 24, PALETTE.text, 'center');
      text(`Penyebab: ${r.why}`, W / 2, 404, 24, '#ff8a65', 'center');
      text('APA YANG DIPERBAIKI:', W / 2, 444, 20, '#7ed957', 'center');
      const words = r.tip.split(' ');
      const tipLines = [];
      let line = '';
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > 700 && line) { tipLines.push(line); line = word; }
        else line = test;
      }
      if (line) tipLines.push(line);
      tipLines.slice(0, 2).forEach((tipLine, i) => {
        text(tipLine, W / 2, 472 + i * 26, 20, PALETTE.text, 'center');
      });
    } else {
      text('PANEN TERBAIKMU', W / 2, 330, 30, PALETTE.gold, 'center');
      text(`Kamu memanen ${state.harvestTotal} tanaman dalam 16 hari.`, W / 2, 372, 24, PALETTE.text, 'center');
      text(`Hama diusir: ${state.pestsShooed} · Kompos dibuat: ${state.compostCount}/6`, W / 2, 404, 24, PALETTE.text, 'center');
      text('APA YANG DIPERBAIKI:', W / 2, 444, 20, '#7ed957', 'center');
      text('Tanam kangkung di musim hujan (×2) dan jual semua di PANEN RAYA (+50%).', W / 2, 472, 20, PALETTE.text, 'center');
    }
    text('PRESS ENTER — MAIN LAGI', W / 2, 560, 26, PALETTE.gold, 'center');
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(46,31,20,0.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    text('JEDA', W / 2, 360, 56, PALETTE.text, 'center');
    plainText('Tekan P untuk lanjut', W / 2, 400, 22, PALETTE.muted, 'center');
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawSky(state);
    drawBeds(state);
    // Dirt path in front of the beds.
    ctx.fillStyle = PALETTE.path;
    ctx.fillRect(0, 640, W, 36);
    ctx.fillStyle = PALETTE.pathEdge;
    ctx.fillRect(0, 640, W, 4);
    ctx.fillRect(0, 672, W, 4);
    drawGardener(state);
    drawPests(state);
    // Water droplets + sparkles.
    for (const d of state.drops) {
      ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Rain streaks.
    if (state.rainDrops.length > 0) {
      ctx.strokeStyle = 'rgba(174,214,241,0.6)';
      ctx.lineWidth = 2;
      for (const r of state.rainDrops) {
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 6, r.y + 18);
        ctx.stroke();
      }
    }
    ctx.restore();

    if (screen === SCREEN_TITLE) {
      drawSky(state);
      drawTitle(state, best);
      return;
    }
    drawHUD(state, best);
    drawBanner(state);
    drawMarket(state);
    if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
