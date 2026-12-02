// PANEN RAYA — main loop (one job: screens, the 60fps loop, wiring).
// Screens: title → play → (paused) → over. The engine is the garden; this
// file only feeds it inputs, plays sounds for its events, and draws it.
// ?shot=cover|market|panen stages a frozen real moment for screenshots;
// ?shot=title shows the title screen; ?seed=N sets the engine seed.
// Staged shots set window.__shotReady once painted, for the screenshot tool.
import { createRandom } from './random.js';
import { createWorld, EVENT_PLANT, EVENT_WATER, EVENT_HARVEST, EVENT_PEST, EVENT_DAY, EVENT_OVER, EVENT_WIN, EVENT_COMPOST, EVENT_MARKET } from './world.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_PAUSED } from './render.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_MUTE } from './input.js';
import { createSound } from './audio.js';
import { applyShot } from './shots.js';
import { STEP, BEST_KEY } from './config.js';

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const sound = createSound();
const world = createWorld(createRandom(seed));

let screen = SCREEN_TITLE;
let best = readBest();
let frozen = false;
let shotFrames = 0;
let lastTime = 0;
let acc = 0;

function readBest() {
  try {
    return parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

if (shot === 'title') {
  screen = SCREEN_TITLE;
} else if (shot) {
  const staged = applyShot(world, shot);
  frozen = !!staged.frozen;
  screen = staged.screen || SCREEN_PLAY;
}

function startGame() {
  world.reset();
  screen = SCREEN_PLAY;
  frozen = false;
  sound.ensure();
  sound.market();
}

function endGame() {
  screen = SCREEN_OVER;
  if (world.state.coins > best) {
    best = world.state.coins;
    saveBest(best);
  }
}

function playEventSounds(events) {
  if (events & EVENT_HARVEST) sound.harvest();
  else if (events & EVENT_PLANT) sound.plant();
  else if (events & EVENT_WATER) sound.water();
  else if (events & EVENT_PEST) sound.pest();
  else if (events & EVENT_MARKET) sound.market();
  else if (events & EVENT_COMPOST) sound.click();
  else if (events & EVENT_DAY) sound.market();
}

function stepOnce() {
  if (frozen) return;
  const polled = input.poll();
  if (input.consumePressed('KeyM')) sound.toggleMute();
  // Seed selection (Q/E cycle, 1-9/0/-/ = pick directly).
  if (input.consumePressed('KeyQ')) world.selectSeed(-1);
  if (input.consumePressed('KeyE')) world.selectSeed(1);
  const seedKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
  for (let i = 0; i < seedKeys.length; i += 1) {
    if (input.consumePressed(seedKeys[i])) world.selectSeedIndex(i);
  }
  if (input.consumePressed('KeyC')) {
    const ev = world.brewCompost();
    if (ev) playEventSounds(ev);
  }
  if (screen === SCREEN_TITLE) {
    if (input.consumePressed('Enter') || polled.click) startGame();
    world.step(STEP, { direction: () => ({ x: 0, y: 0, pointer: null }) }, true);
    return;
  }
  if (screen === SCREEN_OVER) {
    if (input.consumePressed('Enter') || polled.click) startGame();
    if (input.consumePressed('Escape')) screen = SCREEN_TITLE;
    return;
  }
  if (screen === SCREEN_PAUSED) {
    if (input.consumePressed('KeyP') || input.consumePressed('Enter')) screen = SCREEN_PLAY;
    return;
  }
  // SCREEN_PLAY
  if (input.consumePressed('KeyP') || input.consumePressed('Escape')) {
    screen = SCREEN_PAUSED;
    return;
  }
  if (polled.click) {
    const ev = world.clickAt(polled.click.x, polled.click.y);
    if (ev) playEventSounds(ev);
  }
  if (input.consumePressed('Space')) {
    const ev = world.doAction();
    if (ev) playEventSounds(ev);
  }
  const events = world.step(STEP, input, false);
  if (events) playEventSounds(events);
  if (events & (EVENT_OVER | EVENT_WIN)) endGame();
}

function frame(t) {
  requestAnimationFrame(frame);
  if (!lastTime) lastTime = t;
  let dt = t - lastTime;
  lastTime = t;
  if (dt > 250) dt = 250;
  acc += dt;
  const STEP_MS = 1000 / 60;
  let stepped = false;
  while (acc >= STEP_MS) {
    acc -= STEP_MS;
    stepOnce();
    stepped = true;
  }
  if (!stepped && frozen) {
    // Frozen staged shot: keep the banner at full opacity for the shot.
    if (world.state.banner) world.state.banner.life = 9999;
    if (world.state.marketOpen) world.state.marketT = 9999;
  }
  renderer.draw(world.state, screen, best);
  if (shot) {
    shotFrames += 1;
    if (shotFrames >= 4 && !window.__shotReady) window.__shotReady = true;
  }
}

// Leaving the tab pauses a running game rather than letting crops wilt unseen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
});

requestAnimationFrame(frame);
