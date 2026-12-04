// FLIPWORDS input: keyboard and mouse. Clicks are matched against
// the button rects render.js registered on the last frame.
import { backspace, startGame, submitAnswer, typeLetter, useHint } from './world.js';
import { getButtons } from './render.js';
import { setMuted, isMuted, soundClick, soundCorrect, soundWrong } from './audio.js';

export function attachInput(canvas, world, hooks) {
  function buttonAt(x, y) {
    for (const b of getButtons()) {
      if (b.enabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
    }
    return null;
  }

  function clickButton(id) {
    if (id === 'start' || id === 'again') {
      soundClick();
      world.best = Math.max(world.best, hooks.loadBest());
      startGame(world);
      if (id === 'again') hooks.onRestart && hooks.onRestart();
    } else if (id === 'hint') {
      if (useHint(world)) soundClick();
    } else if (id === 'submit') {
      const before = world.feedback;
      submitAnswer(world);
      if (!before && world.feedback) {
        if (world.feedback.kind === 'correct') soundCorrect();
        else soundWrong();
      }
    } else if (id === 'sound') {
      setMuted(!isMuted());
      world.muted = isMuted();
      soundClick();
    } else if (id === 'resume') {
      world.paused = false;
      soundClick();
    }
  }

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    const id = buttonAt(x, y);
    if (id) clickButton(id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (world.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        clickButton('start');
      } else if (key === 'm' || key === 'M') {
        clickButton('sound');
      }
      return;
    }
    if (world.screen === 'over') {
      if (key === 'r' || key === 'R' || key === 'Enter') {
        clickButton('again');
      } else if (key === 'm' || key === 'M') {
        clickButton('sound');
      }
      return;
    }
    // Playing. Letters always type — a twin can start with any of them,
    // so no letter doubles as a command key (P used to pause the game
    // instead of typing P). Commands live on keys that are never letters:
    // / hints, Escape pauses, Enter submits, Backspace deletes.
    if (key === 'Escape') {
      world.paused = !world.paused;
      soundClick();
      return;
    }
    if (world.paused) return;
    if (key === 'Enter') {
      const before = world.feedback;
      submitAnswer(world);
      if (!before && world.feedback) {
        if (world.feedback.kind === 'correct') soundCorrect();
        else soundWrong();
      }
    } else if (key === 'Backspace') {
      backspace(world);
    } else if (key === '/') {
      if (useHint(world)) soundClick();
    } else if (/^[a-zA-Z]$/.test(key)) {
      typeLetter(world, key);
    }
  });

  return { clickButton };
}
