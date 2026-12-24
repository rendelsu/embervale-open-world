// Boot and the one loop: fixed 1/60 s simulation steps, DPR capped at 2, the world
// painted under the HUD. ?shot=cover|map|port|bloom stages a screenshot scene and
// sets window.__shotReady; otherwise the saved valley loads and play begins at once —
// first screen is gameplay, one clear quest on the tracker.
import { STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { cameraFor, drawWorld } from './render-world.js';
import { drawBigMap, drawDialogAndShop, drawHelp, drawHud, drawQuestLog } from './render-hud.js';
import { stageShot } from './shots.js';
import {
  buyItem, createGame, drinkPotion, interact, loadGame, swing, toggleMount, updateGame,
} from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261224;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const state = createGame(seed);

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * dpr);
  canvas.height = Math.round(VIEW.height * scale * dpr);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.round((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - VIEW.height * scale) / 2)}px`;
  canvas.style.position = 'fixed';
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function draw() {
  drawWorld(ctx, state, cameraFor(state));
  if (!state.mapOpen && !state.logOpen && !state.helpOpen) drawHud(ctx, state);
  drawDialogAndShop(ctx, state);
  if (state.mapOpen) drawBigMap(ctx, state);
  if (state.logOpen) drawQuestLog(ctx, state);
  if (state.helpOpen) drawHelp(ctx, state);
}

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const hadSave = loadGame(state);
  const input = createInput(canvas);
  status.textContent = hadSave
    ? 'Embervale. Your saved valley is loaded. Follow the quest arrow.'
    : 'Embervale. Light the Great Lantern of Ember Meadow: gather a shard, press E at the lantern.';
  if (!hadSave) {
    state.banner = { title: 'EMBERVALE', sub: 'Nine districts have gone dark. Light their great lanterns and the roads open. WASD to walk, H for help.' };
    state.bannerT = 6;
  }
  let accumulator = 0;
  let last = performance.now();
  function handlePressed() {
    for (const key of input.takePressed()) {
      if (key === 'm') { state.mapOpen = !state.mapOpen; state.logOpen = false; }
      else if (key === 'q') { state.logOpen = !state.logOpen; state.mapOpen = false; }
      else if (key === 'h') state.helpOpen = !state.helpOpen;
      else if (key === 'escape') { state.mapOpen = false; state.logOpen = false; state.helpOpen = false; state.dialog = null; state.shopOpen = false; }
      else if (key === 'e') interact(state);
      else if (key === 'f') toggleMount(state);
      else if (key === ' ' || key === 'click') swing(state, key === 'click' ? input.aimAngle() : null);
      else if (key === '1' && !state.shopOpen) drinkPotion(state);
      else if (state.shopOpen && ['1', '2', '3', '4'].includes(key)) buyItem(state, Number(key) - 1);
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    handlePressed();
    const overlay = state.mapOpen || state.logOpen || state.helpOpen;
    while (accumulator >= STEP) {
      if (!overlay) updateGame(state, STEP, input.direction());
      accumulator -= STEP;
    }
    draw();
  }
  requestAnimationFrame(frame);
}
