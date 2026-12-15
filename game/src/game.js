// game.js — the hunt itself: levels, timer, scoring, hints, markers.
// Rendering both postcards lives here too; main.js only wires DOM events.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { PAINTERS } from './paint.js';
import { buildRound } from './differences.js';
import { sound } from './audio.js';

export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_GAME = 3;

export class TwinPostcards {
  constructor({ onHud, onOverlay }) {
    this.onHud = onHud;
    this.onOverlay = onOverlay;
    this.status = 'title'; // title | playing | paused | levelClear | timeUp | gameClear
    this.levelIndex = 0;
    this.score = 0;
    this.hintsLeft = HINTS_PER_GAME;
    this.mistakes = 0;
    this.streak = 0;
    this.frozen = false; // screenshot mode: clock held still
    this.reticle = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
    this.wrongMarks = []; // {x, y, at}
    this.hintMark = null; // {diff, until}
    this.lastWholeSecond = null;
    this.loadLevel(0, 1);
  }

  get scene() { return SCENES[this.levelIndex]; }
  get foundCount() { return this.differences.filter((d) => d.found).length; }
  get remaining() { return this.differences.length - this.foundCount; }

  loadLevel(index, seed) {
    this.levelIndex = index;
    const round = buildRound(this.scene, seed);
    this.rightItems = round.rightItems;
    this.differences = round.differences;
    this.timeLeft = this.scene.seconds;
    this.levelMistakes = 0;
    this.levelStartedAt = performance.now();
    this.wrongMarks = [];
    this.hintMark = null;
    this.lastWholeSecond = null;
    this.emitHud();
  }

  startGame(seed = (Math.random() * 1e9) | 0) {
    this.score = 0;
    this.hintsLeft = HINTS_PER_GAME;
    this.mistakes = 0;
    this.streak = 0;
    this.seed = seed;
    this.loadLevel(0, seed);
    this.status = 'playing';
    this.onOverlay(null);
    this.emitHud();
  }

  restartLevel() {
    if (this.status === 'title') return;
    this.loadLevel(this.levelIndex, (Math.random() * 1e9) | 0);
    this.status = 'playing';
    this.onOverlay(null);
    this.emitHud();
  }

  togglePause() {
    if (this.status === 'playing') {
      this.status = 'paused';
      this.onOverlay({
        title: 'Paused',
        text: 'The postcards are not going anywhere. Neither are the differences.',
        button: 'Keep hunting',
        action: () => this.togglePause(),
      });
    } else if (this.status === 'paused') {
      this.status = 'playing';
      this.onOverlay(null);
    }
  }

  // One guess at panel coordinates (either postcard — they share coordinates).
  guess(x, y) {
    if (this.status !== 'playing') return;
    sound.unlock();
    const hit = this.differences.find(
      (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r,
    );
    if (hit) {
      hit.found = true;
      hit.foundAt = performance.now();
      this.streak += 1;
      const gained = 100 + Math.min(this.streak - 1, 5) * 20;
      this.score += gained;
      hit.gained = gained;
      if (this.hintMark && this.hintMark.diff === hit) this.hintMark = null;
      sound.found(this.streak);
      if (this.remaining === 0) this.finishLevel();
    } else {
      this.streak = 0;
      this.mistakes += 1;
      this.levelMistakes += 1;
      this.timeLeft = Math.max(0, this.timeLeft - WRONG_PENALTY_SECONDS);
      this.wrongMarks.push({ x, y, at: performance.now() });
      sound.wrong();
      if (this.timeLeft <= 0) this.timeUp();
    }
    this.emitHud();
  }

  useHint() {
    if (this.status !== 'playing' || this.hintsLeft <= 0) return;
    const open = this.differences.filter((d) => !d.found);
    if (!open.length) return;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 30);
    const diff = open[Math.floor(Math.random() * open.length)];
    this.hintMark = { diff, until: performance.now() + 2600 };
    sound.hint();
    this.emitHud();
  }

  finishLevel() {
    const timeBonus = Math.round(this.timeLeft) * 2;
    this.score += timeBonus;
    const last = this.levelIndex === SCENES.length - 1;
    if (last) {
      this.status = 'gameClear';
      sound.gameClear();
      this.onOverlay({
        title: 'Every postcard, solved!',
        text: `All five pairs hunted clean. Final score ${this.score} — ` +
          `${this.mistakes} wrong guess${this.mistakes === 1 ? '' : 'es'} along the way. ` +
          'The copyist has officially retired.',
        button: 'Hunt again',
        action: () => this.startGame(),
      });
    } else {
      this.status = 'levelClear';
      sound.levelClear();
      const stars = this.levelMistakes === 0 ? '★★★' : this.levelMistakes <= 2 ? '★★☆' : '★☆☆';
      this.onOverlay({
        title: `${this.scene.name} — solved! ${stars}`,
        text: `Every difference found with ${formatTime(this.timeLeft)} to spare ` +
          `(+${timeBonus} time bonus). Score so far: ${this.score}. ` +
          `Next postcard: ${SCENES[this.levelIndex + 1].name}, ` +
          `${SCENES[this.levelIndex + 1].diffs} differences hiding in it.`,
        button: 'Next postcard',
        action: () => {
          this.loadLevel(this.levelIndex + 1, (Math.random() * 1e9) | 0);
          this.status = 'playing';
          this.onOverlay(null);
          this.emitHud();
        },
      });
    }
    this.emitHud();
  }

  timeUp() {
    this.status = 'timeUp';
    sound.timeUp();
    this.onOverlay({
      title: 'Out of time!',
      text: `${this.remaining} difference${this.remaining === 1 ? '' : 's'} still hiding in ` +
        `${this.scene.name}. Wrong guesses cost ${WRONG_PENALTY_SECONDS} seconds each — ` +
        'hunt slowly, click surely.',
      button: 'Try this postcard again',
      action: () => this.restartLevel(),
    });
    this.emitHud();
  }

  // Advance the clock; dt in seconds.
  tick(dt) {
    if (this.status !== 'playing' || this.frozen) return;
    this.timeLeft -= dt;
    const whole = Math.ceil(this.timeLeft);
    if (whole !== this.lastWholeSecond) {
      this.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
      this.emitHud();
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.timeUp();
    }
  }

  moveReticle(dx, dy) {
    this.reticle.visible = true;
    this.reticle.x = clamp(this.reticle.x + dx, 8, PANEL_W - 8);
    this.reticle.y = clamp(this.reticle.y + dy, 8, PANEL_H - 8);
  }

  emitHud() {
    this.onHud({
      levelName: `Postcard ${this.levelIndex + 1} of ${SCENES.length} · ${this.scene.name}`,
      remaining: this.remaining,
      found: this.foundCount,
      total: this.differences.length,
      timeLeft: Math.max(0, this.timeLeft),
      timeTotal: this.scene.seconds,
      score: this.score,
      mistakes: this.mistakes,
      hintsLeft: this.hintsLeft,
    });
  }

  // ---- drawing -----------------------------------------------------------

  draw(ctx, side, now) {
    const items = side === 'left' ? this.scene.items : this.rightItems;
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    this.scene.backdrop(ctx);
    for (const item of items) {
      const painter = PAINTERS[item.kind];
      if (painter) painter(ctx, item);
    }
    for (const diff of this.differences) {
      if (diff.found) drawFoundMarker(ctx, diff, now);
    }
    if (this.hintMark && now < this.hintMark.until) {
      drawHintPulse(ctx, this.hintMark.diff, now);
    }
    this.wrongMarks = this.wrongMarks.filter((m) => now - m.at < 650);
    for (const mark of this.wrongMarks) drawWrongMark(ctx, mark, now);
    if (this.reticle.visible && this.status === 'playing') {
      drawReticle(ctx, this.reticle);
    }
    if (this.status === 'paused') {
      ctx.fillStyle = 'rgba(43,33,24,0.45)';
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    }
  }
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// The satisfying bit: a green ring pops around each find, on both postcards,
// with a little check badge and the points floating up.
function drawFoundMarker(ctx, diff, now) {
  const age = Math.min(1, (now - (diff.foundAt || 0)) / 320);
  const pop = 1 + Math.sin(age * Math.PI) * 0.22;
  const radius = Math.max(27, diff.r * 0.92) * pop;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,250,240,0.92)'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 4.6; ctx.stroke();
  // check badge
  const bx = diff.x + radius * 0.72, by = diff.y - radius * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2e9e5b'; ctx.fill();
  ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 0.5); ctx.lineTo(bx - 1.4, by + 4.4); ctx.lineTo(bx + 5.4, by - 4.4);
  ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  // floating points, first second only
  const floatAge = (now - (diff.foundAt || 0)) / 1000;
  if (diff.gained && floatAge < 1.1) {
    ctx.globalAlpha = 1 - floatAge / 1.1;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f7a44';
    ctx.fillText(`+${diff.gained}`, diff.x, diff.y - radius - 8 - floatAge * 22);
    ctx.globalAlpha = 1;
  }
}

function drawHintPulse(ctx, diff, now) {
  const phase = (now % 900) / 900;
  for (const offset of [0, 0.5]) {
    const p = (phase + offset) % 1;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, 14 + p * 46, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(242,181,68,${0.95 * (1 - p)})`;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(diff.x, diff.y, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b544'; ctx.fill();
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2; ctx.stroke();
}

function drawWrongMark(ctx, mark, now) {
  const age = (now - mark.at) / 650;
  ctx.globalAlpha = 1 - age;
  ctx.strokeStyle = '#c8432b';
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  const r = 13;
  ctx.beginPath();
  ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
  ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawReticle(ctx, reticle) {
  ctx.beginPath(); ctx.arc(reticle.x, reticle.y, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(reticle.x, reticle.y, 17, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.lineWidth = 6;
  ctx.setLineDash([4, 7]); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(reticle.x - 25, reticle.y); ctx.lineTo(reticle.x - 10, reticle.y);
  ctx.moveTo(reticle.x + 10, reticle.y); ctx.lineTo(reticle.x + 25, reticle.y);
  ctx.moveTo(reticle.x, reticle.y - 25); ctx.lineTo(reticle.x, reticle.y - 10);
  ctx.moveTo(reticle.x, reticle.y + 10); ctx.lineTo(reticle.x, reticle.y + 25);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(reticle.x, reticle.y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#b8860b'; ctx.fill();
}
