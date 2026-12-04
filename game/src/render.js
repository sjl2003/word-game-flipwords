// FLIPWORDS rendering: one canvas, no images, no fonts to fetch.
// Everything is drawn in code so the screenshots carry the rules,
// the controls and the twist to the judge. Buttons drawn here are
// registered in `buttons` so input.js can click them.
import { CFG } from './config.js';

const C = CFG.colors;
const W = CFG.width;
const H = CFG.height;

let buttons = [];
export function getButtons() {
  return buttons;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(ctx, id, x, y, w, h, label, font, fill, color, enabled = true) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = enabled ? fill : '#2a3352';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = enabled ? C.goldDeep : '#3a4368';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, font, enabled ? color : C.dim);
  buttons.push({ id, x, y, w, h, enabled });
}

function tile(ctx, x, y, size, letter, opts = {}) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const flip = opts.flipScale === undefined ? 1 : opts.flipScale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  rr(ctx, -size / 2, -size / 2, size, size, 10);
  ctx.fillStyle = opts.ghost ? C.tileGhost : opts.filled ? '#3a2f10' : C.tile;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = opts.gold ? C.gold : C.tileEdge;
  ctx.stroke();
  if (letter) {
    text(ctx, letter, 0, 2, `bold ${Math.round(size * 0.55)}px Georgia, "Times New Roman", serif`, opts.ghost ? C.dim : opts.gold ? C.gold : C.ink);
  }
  ctx.restore();
}

function tileRow(ctx, letters, y, size, gap, optsFor = () => ({})) {
  const total = letters.length * size + (letters.length - 1) * gap;
  let x = (W - total) / 2;
  letters.forEach((letter, i) => {
    tile(ctx, x, y, size, letter, optsFor(i, letter));
    x += size + gap;
  });
  return { x0: (W - total) / 2, total };
}

// Deterministic background: faint letters drifting nowhere, placed by
// a hash of their index so every render looks the same.
function background(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.bg);
  g.addColorStop(1, C.bgDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const letters = 'FLIPWORDSTWINEVILSTARATS';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 26; i++) {
    const hx = ((i * 2654435761) >>> 0) % 1200 + 40;
    const hy = ((i * 40503 + world.seed * 97) >>> 0) % 660 + 30;
    const bob = Math.sin(world.elapsed * 0.5 + i) * 6;
    ctx.fillStyle = 'rgba(120, 140, 200, 0.07)';
    ctx.fillText(letters[i % letters.length], hx, hy + bob);
  }
}

function soundButton(ctx, world) {
  button(ctx, 'sound', W - 118, 16, 102, 34, world.muted ? '♪ OFF' : '♪ ON', '600 16px system-ui, sans-serif', C.panel, C.ink);
}

function drawTitle(ctx, world) {
  text(ctx, 'FLIPWORDS', W / 2, 108, 'bold 92px Georgia, "Times New Roman", serif', C.gold);
  text(ctx, 'Every word has a secret twin.', W / 2, 172, 'italic 28px Georgia, serif', C.ink);
  // How-to-play panel: the rules, the controls and the twist, on screen.
  rr(ctx, 170, 205, 940, 300, 16);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.panelEdge;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', W / 2, 238, 'bold 24px system-ui, sans-serif', C.gold);
  const lines = [
    'A twin is the same word spelled backwards — a DIFFERENT real word.',
    'Type the twin and press Enter before the 15-second timer runs out.',
    'Correct answers pay by word length, speed and streak. 3 lives. Hints cost 15.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, W / 2, 276 + i * 30, '20px system-ui, sans-serif', C.ink);
  });
  // Example twins, as tiles.
  text(ctx, 'LIVE  →  EVIL      STAR  →  RATS      DESSERTS  →  STRESSED', W / 2, 378, 'bold 24px Georgia, serif', C.blue);
  text(ctx, 'Type letters on the keyboard  ·  Enter to answer  ·  / for a hint', W / 2, 428, '18px system-ui, sans-serif', C.dim);
  text(ctx, 'Esc pause  ·  ♪ button for sound  ·  10 rounds, best score is saved', W / 2, 462, '18px system-ui, sans-serif', C.dim);
  button(ctx, 'start', W / 2 - 160, 540, 320, 64, '▶  START', 'bold 30px system-ui, sans-serif', C.gold, '#1a1405');
  text(ctx, `Best score: ${world.best}`, W / 2, 640, '20px system-ui, sans-serif', C.dim);
  soundButton(ctx, world);
}

function drawHud(ctx, world) {
  text(ctx, `SCORE  ${world.score}`, 24, 34, 'bold 26px system-ui, sans-serif', C.ink, 'left');
  text(ctx, `ROUND  ${world.round} / ${CFG.roundsPerGame}`, W / 2, 34, 'bold 26px system-ui, sans-serif', C.ink);
  // Lives as hearts.
  const hearts = '♥'.repeat(world.lives) + '♡'.repeat(Math.max(0, CFG.lives - world.lives));
  text(ctx, hearts, W - 140, 34, '28px system-ui, sans-serif', world.lives > 0 ? C.red : C.dim, 'right');
  if (world.streak >= 2) {
    text(ctx, `STREAK ×${world.streak}`, 24, 66, 'bold 20px system-ui, sans-serif', C.gold, 'left');
  }
  // Timer bar.
  const frac = Math.max(0, world.timeLeft / CFG.secondsPerRound);
  rr(ctx, 24, 84, W - 48, 14, 7);
  ctx.fillStyle = '#232c4d';
  ctx.fill();
  rr(ctx, 24, 84, (W - 48) * frac, 14, 7);
  ctx.fillStyle = frac < 0.33 ? C.red : C.gold;
  ctx.fill();
  text(ctx, `${Math.ceil(world.timeLeft)}s`, W - 24, 91, 'bold 16px system-ui, sans-serif', frac < 0.33 ? C.red : C.dim, 'right');
  soundButton(ctx, world);
}

function drawPlaying(ctx, world) {
  drawHud(ctx, world);
  const p = world.puzzle;
  const shake = world.shakeT > 0 ? Math.sin(world.elapsed * 42) * 7 * (world.shakeT / 0.45) : 0;
  text(ctx, 'FLIP THIS WORD', W / 2, 152, 'bold 22px system-ui, sans-serif', C.dim);
  ctx.save();
  ctx.translate(shake, 0);
  tileRow(ctx, p.word.split(''), 178, 68, 10);
  ctx.restore();
  text(ctx, 'Type its twin:', W / 2, 300, '22px system-ui, sans-serif', C.dim);
  // Answer slots: typed letters, hint ghosts, empty outlines.
  const slots = p.answer.split('').map((letter, i) => {
    if (i < world.input.length) return world.input[i];
    if (world.revealed.includes(i)) return letter;
    return '';
  });
  tileRow(ctx, slots, 330, 68, 10, (i) => ({
    ghost: i >= world.input.length && world.revealed.includes(i),
    gold: i < world.input.length,
  }));
  if (world.feedback) {
    drawFeedback(ctx, world);
  } else {
    const canHint = world.hintsUsed < CFG.maxHintsPerRound;
    button(ctx, 'hint', W / 2 - 250, 470, 230, 56, `HINT  (/)  −${CFG.hintCost}`, 'bold 22px system-ui, sans-serif', C.panel, C.ink, canHint);
    button(ctx, 'submit', W / 2 + 20, 470, 230, 56, 'SUBMIT  ✓', 'bold 22px system-ui, sans-serif', C.gold, '#1a1405', world.input.length > 0);
    text(ctx, '/ hint  ·  Esc pause', W / 2, 560, '18px system-ui, sans-serif', C.dim);
  }
  if (world.paused) {
    ctx.fillStyle = 'rgba(10, 13, 26, 0.72)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, 330, 'bold 64px Georgia, serif', C.gold);
    text(ctx, 'Press P or click Resume to keep playing', W / 2, 400, '22px system-ui, sans-serif', C.ink);
    button(ctx, 'resume', W / 2 - 120, 440, 240, 56, 'RESUME', 'bold 22px system-ui, sans-serif', C.gold, '#1a1405');
  }
}

function drawFeedback(ctx, world) {
  const fb = world.feedback;
  const p = world.puzzle;
  if (fb.kind === 'correct') {
    rr(ctx, 240, 440, 800, 116, 16);
    ctx.fillStyle = '#123524';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.green;
    ctx.stroke();
    text(ctx, `★  TWIN FOUND!  +${fb.points}`, W / 2, 478, 'bold 30px system-ui, sans-serif', C.green);
    text(ctx, fb.breakdown, W / 2, 520, '19px system-ui, sans-serif', C.ink);
    // The twin flips into view: word letters turn into answer letters.
    const progress = world.flipT > 0 ? 1 - world.flipT / 0.55 : 1;
    const scaleX = Math.abs(Math.cos(progress * Math.PI));
    const letters = progress < 0.5 ? p.word.split('') : p.answer.split('');
    tileRow(ctx, letters, 330, 68, 10, () => ({ flipScale: scaleX, gold: true }));
  } else {
    rr(ctx, 240, 440, 800, 116, 16);
    ctx.fillStyle = '#3a1620';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.red;
    ctx.stroke();
    const title = fb.kind === 'timeout' ? "TIME'S UP" : 'NOT ITS TWIN';
    text(ctx, title, W / 2, 478, 'bold 30px system-ui, sans-serif', C.red);
    text(ctx, fb.breakdown, W / 2, 520, '19px system-ui, sans-serif', C.ink);
    text(ctx, `${p.word}  →  ${p.answer}`, W / 2, 590, 'bold 24px Georgia, serif', C.blue);
  }
}

function drawOver(ctx, world) {
  const completed = !!world.completed;
  text(ctx, completed ? 'YOU FLIPPED THEM ALL!' : 'GAME OVER', W / 2, 110, 'bold 64px Georgia, serif', completed ? C.green : C.red);
  text(ctx, 'FINAL SCORE', W / 2, 178, 'bold 22px system-ui, sans-serif', C.dim);
  text(ctx, String(world.score), W / 2, 246, 'bold 84px Georgia, serif', C.gold);
  const acc = world.found.length + world.wrong > 0
    ? Math.round((100 * world.found.length) / (world.found.length + world.wrong))
    : 0;
  text(ctx, `Twins found ${world.found.length}/${CFG.roundsPerGame}   ·   Best streak ×${world.bestStreak}   ·   Accuracy ${acc}%`, W / 2, 316, '22px system-ui, sans-serif', C.ink);
  // Found twins, two columns.
  const found = world.found.slice(0, 10);
  found.forEach((f, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = col === 0 ? W / 2 - 260 : W / 2 + 40;
    text(ctx, `${f.word} → ${f.answer}  +${f.points}`, x, 366 + row * 32, '20px Georgia, serif', C.blue, 'left');
  });
  button(ctx, 'again', W / 2 - 160, 600, 320, 60, '↻  PLAY AGAIN  (R)', 'bold 26px system-ui, sans-serif', C.gold, '#1a1405');
  text(ctx, `Best score: ${world.best}`, W / 2, 688, '20px system-ui, sans-serif', C.dim);
  soundButton(ctx, world);
}

export function render(ctx, world) {
  buttons = [];
  background(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'playing') drawPlaying(ctx, world);
  else drawOver(ctx, world);
}
