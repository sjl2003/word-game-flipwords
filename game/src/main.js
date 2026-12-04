// FLIPWORDS entry point: the loop, the screens and the test hooks.
// With ?shot=start|play|combo|end&seed=N the game stages one fixed
// scene and renders it once, for screenshots; without it, it plays.
import { CFG } from './config.js';
import { newWorld, loadBest, step } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { shotFromUrl } from './shots.js';
import { setMuted, soundFanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CFG.width * dpr;
  canvas.height = CFG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const staged = shotFromUrl(window.location.href);
const seed = staged ? staged.world.seed : (Date.now() % 2147483647);
const world = staged ? staged.world : newWorld(seed);
// A staged scene carries its own best score; a real game loads the saved one.
if (!staged) world.best = loadBest();
world.muted = false;
setMuted(false);

const input = attachInput(canvas, world, {
  loadBest,
  onRestart: () => {
    world.best = loadBest();
  },
});

fitCanvas();
window.addEventListener('resize', fitCanvas);

let lastScreen = world.screen;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged) {
    step(world, dt);
    if (world.screen !== lastScreen) {
      if (world.screen === 'over' && world.completed) soundFanfare();
      lastScreen = world.screen;
    }
  }
  render(ctx, world);
  if (!staged) requestAnimationFrame(frame);
}

if (staged) {
  render(ctx, world);
} else {
  requestAnimationFrame(frame);
}

// Test hooks: the play-test drives the game through these.
window.__game = {
  world,
  input,
  version: 'flipwords-1.0.0',
};
