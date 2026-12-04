// Deterministic screenshot scenes: ?shot=start|play|combo|end&seed=N
// stages a fixed scene with a seeded RNG, so the same seed always
// renders the same frame. No wall-clock time is used here.
import { CFG } from './config.js';
import { newWorld, startGame } from './world.js';

function baseWorld(seed) {
  const world = newWorld(seed);
  world.best = 1250;
  world.elapsed = 3;
  return world;
}

export function stageShot(name, seed) {
  if (name === 'play') {
    const world = baseWorld(seed);
    startGame(world);
    world.round = 3;
    world.score = 320;
    world.streak = 2;
    world.bestStreak = 2;
    world.puzzle = { word: 'LIVE', answer: 'EVIL' };
    world.input = 'EV';
    world.timeLeft = 9.4;
    world.found = [
      { word: 'STAR', answer: 'RATS', points: 95 },
      { word: 'STOP', answer: 'POTS', points: 110 },
    ];
    return { world, screen: 'playing' };
  }
  if (name === 'combo') {
    const world = baseWorld(seed);
    startGame(world);
    world.round = 6;
    world.score = 1180;
    world.streak = 5;
    world.bestStreak = 5;
    world.puzzle = { word: 'DESSERTS', answer: 'STRESSED' };
    world.input = 'STRESSED';
    world.timeLeft = 11.2;
    world.feedback = {
      kind: 'correct',
      points: 145,
      breakdown: 'word 80 + speed 40 + streak 25',
    };
    world.feedbackTimer = 1.2;
    world.flipT = 0.2;
    world.found = [
      { word: 'STAR', answer: 'RATS', points: 95 },
      { word: 'LIVE', answer: 'EVIL', points: 120 },
      { word: 'SLEEP', answer: 'PEELS', points: 140 },
      { word: 'LEVER', answer: 'REVEL', points: 150 },
      { word: 'DRAWER', answer: 'REWARD', points: 165 },
    ];
    return { world, screen: 'playing' };
  }
  if (name === 'end') {
    const world = baseWorld(seed);
    startGame(world);
    world.screen = 'over';
    world.completed = true;
    world.score = 1470;
    world.best = 1470;
    world.bestStreak = 5;
    world.found = [
      { word: 'STAR', answer: 'RATS', points: 95 },
      { word: 'LIVE', answer: 'EVIL', points: 120 },
      { word: 'SLEEP', answer: 'PEELS', points: 140 },
      { word: 'LEVER', answer: 'REVEL', points: 150 },
      { word: 'DRAWER', answer: 'REWARD', points: 165 },
      { word: 'DESSERTS', answer: 'STRESSED', points: 210 },
      { word: 'FLOW', answer: 'WOLF', points: 115 },
      { word: 'TIME', answer: 'EMIT', points: 105 },
    ];
    world.wrong = 2;
    world.feedback = null;
    return { world, screen: 'over' };
  }
  // start: the title screen with the how-to-play panel.
  const world = baseWorld(seed);
  world.screen = 'title';
  world.showHow = true;
  return { world, screen: 'title' };
}

export function shotFromUrl(url) {
  const q = new URL(url).searchParams;
  const shot = q.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(q.get('seed') || '1', 10) || 1;
  return stageShot(shot, seed);
}
