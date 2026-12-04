// FLIPWORDS game state: one small state machine. Screens: title,
// playing, over. A round shows one word; the player types its twin
// (the same letters backwards, a different real word) before the timer
// runs out. Correct answers pay by word length, speed and streak;
// a wrong answer or a timeout costs a life.
import { CFG } from './config.js';
import { dealGame } from './words.js';
import { makeRng } from './random.js';

export function newWorld(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    seed,
    screen: 'title',
    showHow: true,
    paused: false,
    muted: false,
    best: 0,
    // Per-game state, filled by startGame().
    puzzles: [],
    round: 0,
    lives: CFG.lives,
    score: 0,
    streak: 0,
    bestStreak: 0,
    found: [],
    wrong: 0,
    // Per-round state.
    puzzle: null,
    input: '',
    timeLeft: CFG.secondsPerRound,
    hintsUsed: 0,
    revealed: [],
    feedback: null,
    feedbackTimer: 0,
    // Juice: tile-flip and shake animations, in seconds.
    flipT: 0,
    shakeT: 0,
    elapsed: 0,
  };
}

export function loadBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('flipwords-best') || '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    window.localStorage.setItem('flipwords-best', String(score));
  } catch {
    // Storage unavailable (sandboxed iframe): best score just is not kept.
  }
}

export function startGame(world) {
  world.puzzles = dealGame(world.rng, CFG.roundsPerGame);
  world.round = 1;
  world.lives = CFG.lives;
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.found = [];
  world.wrong = 0;
  world.screen = 'playing';
  world.paused = false;
  nextRound(world);
}

export function nextRound(world) {
  world.puzzle = world.puzzles[world.round - 1];
  world.input = '';
  world.timeLeft = CFG.secondsPerRound;
  world.hintsUsed = 0;
  world.revealed = [];
  world.feedback = null;
  world.feedbackTimer = 0;
  world.flipT = 0;
  world.shakeT = 0;
}

export function typeLetter(world, ch) {
  if (world.screen !== 'playing' || world.feedback || world.paused) return;
  if (!/^[a-z]$/i.test(ch)) return;
  if (world.input.length >= world.puzzle.answer.length) return;
  world.input += ch.toUpperCase();
}

export function backspace(world) {
  if (world.screen !== 'playing' || world.feedback || world.paused) return;
  world.input = world.input.slice(0, -1);
}

// A hint reveals the next unrevealed letter of the answer, in place,
// and costs points (the score never drops below zero).
export function useHint(world) {
  if (world.screen !== 'playing' || world.feedback || world.paused) return false;
  if (world.hintsUsed >= CFG.maxHintsPerRound) return false;
  const answer = world.puzzle.answer;
  for (let i = 0; i < answer.length; i++) {
    if (!world.revealed.includes(i)) {
      world.revealed.push(i);
      world.hintsUsed++;
      world.score = Math.max(0, world.score - CFG.hintCost);
      return true;
    }
  }
  return false;
}

export function submitAnswer(world) {
  if (world.screen !== 'playing' || world.feedback || world.paused) return;
  if (world.input.length === 0) return;
  const guess = world.input.toUpperCase();
  const answer = world.puzzle.answer;
  if (guess === answer) {
    const wordPoints = CFG.pointsPerLetter * answer.length;
    const speedPoints = CFG.pointsPerSecondLeft * Math.ceil(world.timeLeft);
    const streakPoints = CFG.pointsPerStreak * world.streak;
    const points = wordPoints + speedPoints + streakPoints;
    world.score += points;
    world.streak += 1;
    world.bestStreak = Math.max(world.bestStreak, world.streak);
    world.found.push({ word: world.puzzle.word, answer, points });
    world.feedback = {
      kind: 'correct',
      points,
      breakdown: `word ${wordPoints} + speed ${speedPoints} + streak ${streakPoints}`,
    };
    world.flipT = 0.55;
    world.feedbackTimer = CFG.feedbackSeconds;
  } else {
    world.lives -= 1;
    world.streak = 0;
    world.wrong += 1;
    world.feedback = { kind: 'wrong', points: 0, breakdown: `the twin was ${answer}` };
    world.shakeT = 0.45;
    world.feedbackTimer = CFG.feedbackSeconds;
  }
}

function timeOut(world) {
  world.lives -= 1;
  world.streak = 0;
  world.wrong += 1;
  world.feedback = {
    kind: 'timeout',
    points: 0,
    breakdown: `time ran out — the twin was ${world.puzzle.answer}`,
  };
  world.shakeT = 0.45;
  world.feedbackTimer = CFG.feedbackSeconds;
}

function endGame(world, completed) {
  world.screen = 'over';
  world.completed = completed;
  world.feedback = null;
  if (world.score > world.best) {
    world.best = world.score;
    saveBest(world.score);
  }
}

export function advance(world) {
  if (world.lives <= 0) {
    endGame(world, false);
    return;
  }
  if (world.round >= CFG.roundsPerGame) {
    endGame(world, true);
    return;
  }
  world.round += 1;
  nextRound(world);
}

export function step(world, dt) {
  world.elapsed += dt;
  if (world.flipT > 0) world.flipT = Math.max(0, world.flipT - dt);
  if (world.shakeT > 0) world.shakeT = Math.max(0, world.shakeT - dt);
  if (world.screen !== 'playing' || world.paused) return;
  if (world.feedback) {
    world.feedbackTimer -= dt;
    if (world.feedbackTimer <= 0) advance(world);
    return;
  }
  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    timeOut(world);
  }
}
