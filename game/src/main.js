// main.js — boot and wiring: DOM, mouse, keyboard, the render loop, and
// deterministic ?shot= staging used to take the entry's screenshots of the
// real game (same code paths a player uses, clock held still).

import { TwinPostcards, formatTime } from './game.js';
import { PANEL_W, PANEL_H } from './scenes.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('panel-left');
const rightCanvas = $('panel-right');
const stage = $('stage');

let overlayAction = null;

const game = new TwinPostcards({
  onHud(hud) {
    $('level-name').textContent = hud.levelName;
    $('remain-count').textContent = hud.remaining;
    $('found-count').textContent = `${hud.found} / ${hud.total}`;
    $('timer-text').textContent = formatTime(hud.timeLeft);
    const bar = $('timer-bar');
    bar.style.width = `${Math.max(0, (hud.timeLeft / hud.timeTotal) * 100)}%`;
    bar.classList.toggle('low', hud.timeLeft <= 20);
    $('score').textContent = hud.score;
    $('mistakes').textContent = hud.mistakes;
    $('hints-left').textContent = hud.hintsLeft;
    $('hint-btn').disabled = hud.hintsLeft <= 0;
  },
  onOverlay(overlay) {
    const box = $('overlay');
    if (!overlay) {
      box.classList.add('hidden');
      overlayAction = null;
      return;
    }
    $('overlay-title').textContent = overlay.title;
    $('overlay-text').textContent = overlay.text;
    $('overlay-btn').textContent = overlay.button;
    overlayAction = overlay.action;
    box.classList.remove('hidden');
  },
});

function showTitle() {
  game.status = 'title';
  game.onOverlay({
    title: 'Two postcards, one little lie',
    text: 'Each pair of postcards looks identical — but the copy has been ' +
      'quietly tampered with. Find every difference before the clock runs ' +
      'out: five postcards, from a sleepy harbor to a busy greenhouse, ' +
      'with more lies hiding in each. Click either picture to accuse a spot.',
    button: 'Start hunting',
    action: () => { sound.unlock(); sound.click(); game.startGame(); },
  });
}

$('overlay-btn').addEventListener('click', () => {
  sound.unlock();
  if (overlayAction) overlayAction();
});
$('hint-btn').addEventListener('click', () => game.useHint());
$('pause-btn').addEventListener('click', () => game.togglePause());
$('restart-btn').addEventListener('click', () => { sound.click(); game.restartLevel(); });
$('mute-btn').addEventListener('click', (event) => {
  const muted = sound.toggleMute();
  event.currentTarget.textContent = muted ? 'Sound off' : 'Sound on';
});

// Mouse / touch: convert a click on either canvas to panel coordinates.
function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
for (const canvas of [leftCanvas, rightCanvas]) {
  canvas.addEventListener('pointerdown', (event) => {
    const before = game.mistakes;
    const point = panelPoint(canvas, event);
    game.guess(point.x, point.y);
    if (game.mistakes > before) {
      stage.classList.remove('shake');
      void stage.offsetWidth; // restart the animation
      stage.classList.add('shake');
    }
  });
}

// Keyboard: brass reticle + shortcuts, so the hunt is fully playable
// without a mouse.
const held = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  sound.unlock();
  if (key === 'h') game.useHint();
  else if (key === 'p') game.togglePause();
  else if (key === 'r') game.restartLevel();
  else if (key === 'm') $('mute-btn').click();
  else if (key === 'enter' || key === ' ') {
    if (game.status === 'playing' && game.reticle.visible) {
      game.guess(game.reticle.x, game.reticle.y);
    } else if (overlayAction) overlayAction();
  } else held.add(key);
});
window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));

function pollReticleKeys() {
  const step = held.has('shift') ? 3 : 7;
  let dx = 0, dy = 0;
  if (held.has('arrowleft') || held.has('a')) dx -= step;
  if (held.has('arrowright') || held.has('d')) dx += step;
  if (held.has('arrowup') || held.has('w')) dy -= step;
  if (held.has('arrowdown') || held.has('s')) dy += step;
  if (dx || dy) game.moveReticle(dx, dy);
}

// Screenshot staging: ?shot=cover|hint|kitchen|greenhouse&seed=N puts the
// real game into a mid-hunt state (some finds ringed, clock frozen) so the
// entry's screenshots show actual play, not a mock-up.
function stageShot(name, seed) {
  const plan = {
    cover: { level: 0, found: 2, timeLeft: 107, score: 220 },
    hint: { level: 1, found: 2, timeLeft: 96, score: 460, hint: true },
    kitchen: { level: 2, found: 3, timeLeft: 88, score: 820 },
    greenhouse: { level: 4, found: 6, timeLeft: 54, score: 2140 },
  }[name];
  if (!plan) return false;
  game.startGame(seed);
  game.loadLevel(plan.level, seed + plan.level * 977);
  game.status = 'playing';
  game.frozen = true;
  game.score = plan.score;
  game.timeLeft = plan.timeLeft;
  game.mistakes = plan.level; // a believable trail of earlier slips
  const now = performance.now();
  game.differences.slice(0, plan.found).forEach((diff, i) => {
    diff.found = true;
    diff.foundAt = now - 4000 - i * 1000; // settled rings, no floating points
  });
  if (plan.hint) {
    game.hintsLeft = 2;
    const open = game.differences.find((d) => !d.found);
    game.hintMark = { diff: open, until: now + 60_000 };
  }
  game.onOverlay(null);
  game.emitHud();
  return true;
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 20261215;
if (!shot || !stageShot(shot, seed)) showTitle();

// Render loop: clock, reticle, both postcards every frame.
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  pollReticleKeys();
  game.tick(dt);
  game.draw(leftCtx, 'left', now);
  game.draw(rightCtx, 'right', now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
