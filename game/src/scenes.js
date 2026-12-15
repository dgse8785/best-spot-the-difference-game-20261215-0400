// scenes.js — the five postcards. Each scene is a painted backdrop plus a
// list of placed objects (paint.js kinds). The copy on the right is the same
// list with a few objects quietly changed by differences.js. Backdrop
// scatter (stars, grass, waves) uses a seeded RNG so both panels match
// exactly — only the listed objects may differ.

export const PANEL_W = 600;
export const PANEL_H = 450;

// Deterministic little RNG so backdrop scatter is identical on both panels.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Shorthand for placing an object: kind, anchor, scale, main colour, hit radius.
function put(kind, x, y, s, color, r, extra = {}) {
  return { kind, x, y, s, color, r, ...extra };
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function hill(ctx, baseY, amp, color, seed) {
  const rnd = seededRandom(seed);
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= PANEL_W; x += 60) {
    ctx.quadraticCurveTo(x + 30, baseY - amp * (0.5 + rnd()), x + 60, baseY);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function scatterStars(ctx, seed, count, maxY) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W, y = rnd() * maxY, r = 1 + rnd() * 1.9;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,243,196,${0.45 + rnd() * 0.55})`;
    ctx.fill();
  }
}
function scatterGrass(ctx, seed, count, minY, color) {
  const rnd = seededRandom(seed);
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W, y = minY + rnd() * (PANEL_H - minY - 6);
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * 0.4, y - 7, x + dx, y - 11 - rnd() * 5);
      ctx.stroke();
    }
  }
}
function scatterWaves(ctx, seed, count, minY) {
  const rnd = seededRandom(seed);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = 14 + rnd() * (PANEL_W - 50), y = minY + rnd() * (PANEL_H - minY - 12);
    const w = 16 + rnd() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    ctx.stroke();
  }
}
function planks(ctx, x, y, w, h, color, gap) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 2;
  for (let px = x + gap; px < x + w; px += gap) {
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(43,33,24,0.55)';
  ctx.strokeRect(x, y, w, h);
}

const harborBackdrop = (ctx) => {
  skyGradient(ctx, [[0, '#ffd9a0'], [0.45, '#ffeec9'], [0.62, '#cfe8dd']]);
  hill(ctx, 268, 26, '#9db98a', 11);
  // the sea
  const sea = ctx.createLinearGradient(0, 292, 0, PANEL_H);
  sea.addColorStop(0, '#4fa8a0'); sea.addColorStop(1, '#2e7d8c');
  ctx.fillStyle = sea; ctx.fillRect(0, 292, PANEL_W, PANEL_H - 292);
  scatterWaves(ctx, 21, 26, 306);
  // sandy shore + wooden pier
  ctx.fillStyle = '#ecd3a3'; ctx.fillRect(0, 272, 330, 30);
  planks(ctx, 36, 356, 330, 20, '#a97c50', 34);
  ctx.fillStyle = '#7d5a38';
  for (const px of [58, 150, 242, 334]) ctx.fillRect(px, 376, 12, 52);
  // rocks under the lighthouse
  ctx.fillStyle = '#8a8578';
  for (const [x, y, r] of [[492, 330, 44], [545, 342, 38], [452, 348, 30], [580, 322, 30]]) {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
  }
};

const forestBackdrop = (ctx) => {
  skyGradient(ctx, [[0, '#1f4d4a'], [0.5, '#3d7a6a'], [0.75, '#7fb069']]);
  scatterStars(ctx, 31, 46, 190);
  // far pine silhouettes
  const rnd = seededRandom(41);
  ctx.fillStyle = '#26544a';
  for (let x = -20; x < PANEL_W + 20; x += 44) {
    const h = 120 + rnd() * 70;
    ctx.beginPath();
    ctx.moveTo(x, 300); ctx.lineTo(x + 26, 300 - h); ctx.lineTo(x + 52, 300);
    ctx.closePath(); ctx.fill();
  }
  hill(ctx, 308, 16, '#4c8a52', 51);
  ctx.fillStyle = '#3d7a4a'; ctx.fillRect(0, 372, PANEL_W, PANEL_H - 372);
  scatterGrass(ctx, 61, 60, 330, '#2f6b3c');
  // a little pond, bottom right
  ctx.beginPath(); ctx.ellipse(492, 424, 96, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7fc4bd'; ctx.fill();
  ctx.strokeStyle = 'rgba(43,33,24,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  scatterWaves(ctx, 71, 6, 408);
};

const kitchenBackdrop = (ctx) => {
  skyGradient(ctx, [[0, '#f7e3c2'], [1, '#efd3ac']]);
  // checked wallpaper dots
  const rnd = seededRandom(81);
  ctx.fillStyle = 'rgba(180,120,70,0.16)';
  for (let x = 18; x < PANEL_W; x += 42) {
    for (let y = 16; y < 330; y += 42) {
      ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * 3, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // window with morning outside
  ctx.fillStyle = '#bfe3ea'; ctx.fillRect(398, 42, 158, 168);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(508, 92, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9db98a';
  ctx.beginPath(); ctx.ellipse(470, 212, 110, 30, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 7; ctx.strokeRect(398, 42, 158, 168);
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(477, 42); ctx.lineTo(477, 210); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(398, 126); ctx.lineTo(556, 126); ctx.stroke();
  // curtains
  ctx.fillStyle = '#c8432b';
  ctx.beginPath(); ctx.moveTo(398, 42); ctx.lineTo(438, 42);
  ctx.quadraticCurveTo(424, 130, 434, 196); ctx.lineTo(398, 196); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(556, 42); ctx.lineTo(516, 42);
  ctx.quadraticCurveTo(530, 130, 520, 196); ctx.lineTo(556, 196); ctx.closePath(); ctx.fill();
  // shelves
  planks(ctx, 36, 128, 300, 10, '#a97c50', 60);
  planks(ctx, 36, 216, 240, 10, '#a97c50', 60);
  // counter + stove
  ctx.fillStyle = '#2e8b7a'; ctx.fillRect(0, 336, PANEL_W, PANEL_H - 336);
  planks(ctx, 0, 326, PANEL_W, 14, '#d9b98a', 74);
  ctx.fillStyle = '#3a3a42'; ctx.fillRect(420, 336, 150, 114);
  ctx.fillStyle = '#22222a';
  for (const [x, y] of [[458, 352], [528, 352]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.strokeRect(440, 380, 110, 52);
  // rug
  ctx.beginPath(); ctx.ellipse(190, 428, 150, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c96f42'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(190, 428, 108, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8a87c'; ctx.fill();
};

const marketBackdrop = (ctx) => {
  skyGradient(ctx, [[0, '#1c2748'], [0.55, '#33477a'], [0.8, '#5b5f8f']]);
  scatterStars(ctx, 91, 130, 300);
  hill(ctx, 330, 20, '#3a3f63', 101);
  ctx.fillStyle = '#4a4368'; ctx.fillRect(0, 384, PANEL_W, PANEL_H - 384);
  // cobblestones
  const rnd = seededRandom(111);
  ctx.strokeStyle = 'rgba(255,243,196,0.18)'; ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const x = rnd() * PANEL_W, y = 392 + rnd() * 52;
    ctx.beginPath(); ctx.ellipse(x, y, 17 + rnd() * 13, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // festoon wires the lanterns hang from
  ctx.strokeStyle = 'rgba(20,16,12,0.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-6, 66); ctx.quadraticCurveTo(300, 138, 606, 58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 150); ctx.quadraticCurveTo(300, 214, 606, 142); ctx.stroke();
};

const greenhouseBackdrop = (ctx) => {
  skyGradient(ctx, [[0, '#cfeecf'], [0.6, '#eef6d8'], [1, '#f7ecc8']]);
  // glass panes
  ctx.strokeStyle = 'rgba(90,140,110,0.4)'; ctx.lineWidth = 4;
  for (let x = 0; x <= PANEL_W; x += 100) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 340); ctx.stroke();
  }
  for (let y = 0; y <= 340; y += 85) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.quadraticCurveTo(300, -52, 600, 64);
  ctx.strokeStyle = 'rgba(90,140,110,0.65)'; ctx.lineWidth = 6; ctx.stroke();
  // hanging vines
  const rnd = seededRandom(121);
  for (let i = 0; i < 9; i++) {
    const x = 36 + i * 66 + rnd() * 18, len = 44 + rnd() * 66;
    ctx.strokeStyle = '#4c9a5f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 9, len / 2, x - 4, len); ctx.stroke();
    ctx.fillStyle = '#5fae6d';
    for (let y = 14; y < len; y += 17) {
      ctx.beginPath(); ctx.ellipse(x + (rnd() - 0.5) * 14, y, 7, 4, rnd(), 0, Math.PI * 2); ctx.fill();
    }
  }
  // potting bench + floor
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(0, 356, PANEL_W, 16);
  ctx.fillStyle = '#6e4f30';
  for (const px of [40, 290, 540]) ctx.fillRect(px, 372, 16, 78);
  ctx.fillStyle = '#cdb894'; ctx.fillRect(0, 402, PANEL_W, PANEL_H - 402);
  scatterGrass(ctx, 131, 26, 406, '#9aa86a');
};

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    diffs: 5,
    seconds: 150,
    backdrop: harborBackdrop,
    items: [
      put('sun', 96, 78, 1.05, '#ffb84d', 42),
      put('cloud', 268, 62, 1.0, '#fff7ea', 44),
      put('cloud', 468, 96, 0.8, '#ffedd6', 38),
      put('gull', 196, 128, 1.0, '#5b6b7a', 26),
      put('gull', 352, 152, 0.8, '#5b6b7a', 22),
      put('gull', 540, 52, 0.9, '#5b6b7a', 24),
      put('house', 78, 286, 0.95, '#f2d5a0', 46, { roof: '#a63d2a' }),
      put('house', 178, 292, 0.8, '#bfe3ea', 40, { roof: '#2e8b7a' }),
      put('house', 262, 288, 0.68, '#f6c9d4', 36, { roof: '#7a4a8c' }),
      put('tree', 326, 296, 0.85, '#4c9a5f', 44),
      put('lighthouse', 508, 330, 1.12, '#c8432b', 52),
      put('boat', 128, 392, 1.0, '#2e8b7a', 44),
      put('boat', 330, 414, 0.82, '#c8432b', 40, { flip: true }),
      put('boat', 452, 386, 0.62, '#f2b544', 34),
      put('buoy', 238, 428, 0.9, '#e4572e', 26),
      put('buoy', 552, 424, 0.75, '#2e8b7a', 24),
      put('lamp', 66, 356, 0.95, '#ffe9a8', 30),
      put('lamp', 352, 356, 0.95, '#ffe9a8', 30),
      put('barrel', 116, 356, 0.9, '#a97c50', 30),
      put('crate', 292, 356, 0.85, '#c49a68', 30),
      put('cat', 196, 354, 0.9, '#e58a3c', 32),
      put('bird', 248, 340, 0.85, '#4a90c4', 26),
      put('crab', 430, 438, 0.8, '#d9534a', 30),
      put('signpost', 42, 332, 0.82, '#2e8b7a', 32),
      put('flower', 140, 306, 0.8, '#e58aa5', 22),
      put('flower', 300, 310, 0.7, '#f2b544', 20),
    ],
    extras: [
      put('duck', 196, 446, 0.85, '#f6d743', 30),
      put('balloon', 412, 120, 0.9, '#c8432b', 30),
      put('butterfly', 150, 196, 0.85, '#7a4a8c', 26),
    ],
  },
  {
    id: 'forest',
    name: 'Forest Camp',
    diffs: 6,
    seconds: 145,
    backdrop: forestBackdrop,
    items: [
      put('moon', 516, 66, 1.0, '#ffeeb8', 36, { sky: '#1f4d4a' }),
      put('pine', 52, 330, 1.25, '#2f6b4a', 48),
      put('pine', 556, 336, 1.15, '#2f6b4a', 46),
      put('pine', 128, 318, 0.9, '#35755a', 40),
      put('tree', 452, 330, 1.0, '#3d8a52', 50),
      put('owl', 452, 238, 0.95, '#8a6a4a', 30),
      put('tent', 168, 386, 1.15, '#e4572e', 56),
      put('campfire', 330, 404, 1.1, '#e4572e', 40),
      put('logSeat', 252, 428, 1.0, '#8a6a4a', 36),
      put('logSeat', 414, 430, 0.9, '#7d5a38', 34, { flip: true }),
      put('guitar', 96, 404, 0.95, '#c98a4b', 36),
      put('kettle', 386, 392, 0.8, '#4a90c4', 30),
      put('mug', 296, 426, 0.8, '#c8432b', 22),
      put('lantern', 330, 300, 0.95, '#f2b544', 30),
      put('beehive', 128, 238, 0.9, '#f2b544', 32),
      put('mushroom', 66, 424, 0.95, '#c8432b', 28),
      put('mushroom', 478, 386, 0.75, '#e58aa5', 24),
      put('flower', 214, 436, 0.85, '#e58aa5', 22),
      put('flower', 520, 352, 0.8, '#f6d743', 22),
      put('bush', 262, 352, 0.95, '#35755a', 36),
      put('bush', 44, 372, 0.85, '#2f6b4a', 34),
      put('butterfly', 240, 210, 0.9, '#f2a03c', 26),
      put('frog', 452, 432, 0.85, '#7fb069', 28),
      put('cat', 168, 356, 0.8, '#5b5b6b', 30),
      put('signpost', 566, 428, 0.85, '#c8432b', 32),
      put('bird', 356, 176, 0.85, '#e4572e', 26),
    ],
    extras: [
      put('duck', 540, 430, 0.8, '#f6d743', 28),
      put('balloon', 196, 120, 0.9, '#4a90c4', 30),
      put('mushroom', 330, 446, 0.8, '#7a4a8c', 24),
    ],
  },
  {
    id: 'kitchen',
    name: 'The Cozy Kitchen',
    diffs: 7,
    seconds: 140,
    backdrop: kitchenBackdrop,
    items: [
      put('clock', 84, 60, 1.0, '#c8432b', 32),
      put('jar', 78, 128, 0.95, '#e4572e', 28),
      put('jar', 140, 128, 0.85, '#7fb069', 26),
      put('jar', 198, 128, 1.0, '#f2b544', 28),
      put('mug', 262, 128, 0.9, '#2e8b7a', 24),
      put('mug', 312, 128, 0.85, '#c8432b', 24),
      put('books', 92, 216, 0.95, '#a63d2a', 34),
      put('teapot', 190, 216, 0.95, '#4a90c4', 36),
      put('plant', 262, 216, 0.9, '#4c9a5f', 32),
      put('pan', 330, 150, 0.95, '#3a3a42', 32),
      put('pan', 352, 236, 0.8, '#8a4a2b', 28),
      put('kettle', 458, 340, 1.0, '#c8432b', 36),
      put('fruitBowl', 150, 330, 1.05, '#a63d2a', 40),
      put('mug', 262, 330, 0.95, '#f2a03c', 24),
      put('jar', 322, 330, 0.9, '#e58aa5', 26),
      put('cat', 70, 416, 1.0, '#e58a3c', 34),
      put('flower', 372, 330, 0.9, '#e58aa5', 24),
      put('plant', 560, 330, 0.85, '#35755a', 30),
      put('bird', 452, 104, 0.8, '#4a90c4', 24),
      put('butterfly', 300, 70, 0.85, '#e58aa5', 26),
      put('books', 330, 420, 0.9, '#2e5a8c', 32),
      put('mug', 250, 420, 0.85, '#7a4a8c', 24),
    ],
    extras: [
      put('kettle', 70, 330, 0.85, '#2e8b7a', 32),
      put('flower', 196, 420, 0.85, '#f6d743', 22),
      put('owl', 352, 66, 0.85, '#8a6a4a', 28),
    ],
  },
  {
    id: 'market',
    name: 'Night Market Observatory',
    diffs: 8,
    seconds: 135,
    backdrop: marketBackdrop,
    items: [
      put('moon', 74, 70, 1.0, '#ffeeb8', 36, { sky: '#1c2748' }),
      put('planet', 520, 84, 0.95, '#e58aa5', 44),
      put('lantern', 120, 104, 0.95, '#e4572e', 30),
      put('lantern', 238, 128, 0.95, '#f2b544', 30),
      put('lantern', 356, 124, 0.95, '#2e8b7a', 30),
      put('lantern', 468, 100, 0.95, '#e58aa5', 30),
      put('lantern', 176, 196, 0.85, '#4a90c4', 28),
      put('lantern', 300, 212, 0.85, '#e4572e', 28),
      put('lantern', 424, 192, 0.85, '#f2b544', 28),
      put('dome', 96, 392, 1.05, '#7a8cb8', 56),
      put('telescope', 196, 396, 1.0, '#c98a4b', 42),
      put('stall', 330, 404, 1.05, '#c8432b', 54),
      put('stall', 492, 404, 1.0, '#2e8b7a', 52),
      put('rocket', 262, 392, 0.9, '#e8e4da', 40),
      put('balloon', 566, 262, 0.95, '#f2b544', 30),
      put('balloon', 40, 252, 0.9, '#e4572e', 30),
      put('cat', 330, 438, 0.85, '#3a3a42', 30),
      put('crate', 428, 438, 0.85, '#c49a68', 30),
      put('barrel', 540, 438, 0.85, '#a97c50', 28),
      put('owl', 196, 300, 0.9, '#8a6a4a', 28),
      put('signpost', 566, 356, 0.8, '#f2b544', 30),
      put('flower', 140, 438, 0.8, '#e58aa5', 22),
      put('mushroom', 64, 440, 0.8, '#7a4a8c', 24),
      put('butterfly', 330, 286, 0.85, '#a8d8e8', 26),
    ],
    extras: [
      put('duck', 238, 440, 0.8, '#f6d743', 28),
      put('balloon', 300, 150, 0.85, '#7fb069', 28),
      put('frog', 492, 440, 0.8, '#7fb069', 26),
    ],
  },
  {
    id: 'greenhouse',
    name: 'Greenhouse Morning',
    diffs: 9,
    seconds: 130,
    backdrop: greenhouseBackdrop,
    items: [
      put('sun', 524, 72, 0.95, '#ffb84d', 40),
      put('cloud', 130, 66, 0.9, '#ffffff', 42),
      put('tree', 78, 356, 1.05, '#4c9a5f', 50),
      put('cactus', 196, 356, 1.0, '#3d8a52', 38),
      put('plant', 282, 356, 1.05, '#35755a', 36),
      put('flower', 352, 356, 1.0, '#e58aa5', 28),
      put('plant', 420, 356, 0.9, '#7fb069', 34),
      put('cactus', 500, 356, 0.85, '#2f6b4a', 34),
      put('wateringCan', 140, 432, 0.95, '#2e8b7a', 38),
      put('cat', 300, 428, 0.95, '#e58a3c', 32),
      put('frog', 452, 434, 0.9, '#7fb069', 28),
      put('mushroom', 66, 436, 0.9, '#c8432b', 26),
      put('butterfly', 236, 150, 0.95, '#f2a03c', 28),
      put('butterfly', 408, 190, 0.85, '#7a4a8c', 26),
      put('beehive', 330, 128, 0.9, '#f2b544', 32),
      put('bird', 150, 210, 0.9, '#4a90c4', 28),
      put('bird', 486, 238, 0.8, '#e4572e', 26, { flip: true }),
      put('flower', 540, 436, 0.9, '#f6d743', 24),
      put('flower', 216, 440, 0.8, '#c8432b', 22),
      put('bush', 556, 360, 0.9, '#4c9a5f', 36),
      put('books', 386, 434, 0.9, '#a63d2a', 32),
      put('teapot', 462, 356, 0.78, '#c8432b', 30),
      put('lantern', 64, 150, 0.9, '#f2b544', 28),
      put('owl', 78, 252, 0.85, '#8a6a4a', 28),
    ],
    extras: [
      put('duck', 368, 440, 0.8, '#f6d743', 28),
      put('balloon', 452, 110, 0.85, '#e58aa5', 28),
      put('mushroom', 262, 442, 0.75, '#e58aa5', 22),
    ],
  },
];

// Plausible alternate paints per kind, for recolour differences.
export const ALT_COLORS = {
  sun: ['#ff8c42', '#f6d743'],
  moon: ['#f6d743', '#e8e4da'],
  cloud: ['#f6c9d4', '#cfe3f2'],
  bird: ['#e4572e', '#7fb069', '#7a4a8c'],
  gull: ['#2b2118', '#a63d2a'],
  lighthouse: ['#2e8b7a', '#33477a'],
  house: ['#f6c9d4', '#bfe3ea', '#f2d5a0', '#cfe8c8'],
  boat: ['#c8432b', '#2e8b7a', '#f2b544', '#7a4a8c'],
  buoy: ['#2e8b7a', '#e4572e', '#f2b544'],
  lamp: ['#ffb84d', '#a8d8e8'],
  tree: ['#e58a3c', '#35755a', '#c96f42'],
  pine: ['#35755a', '#1f4d4a'],
  bush: ['#7fb069', '#2f6b4a'],
  flower: ['#c8432b', '#f6d743', '#7a4a8c', '#e58aa5'],
  mushroom: ['#7a4a8c', '#c8432b', '#e58aa5'],
  tent: ['#2e8b7a', '#f2b544', '#4a90c4'],
  campfire: ['#f2a03c', '#e4572e'],
  logSeat: ['#7d5a38', '#8a6a4a'],
  owl: ['#5b5b6b', '#a63d2a'],
  cat: ['#5b5b6b', '#e8e4da', '#2b2118'],
  kettle: ['#2e8b7a', '#4a90c4', '#f2b544'],
  mug: ['#c8432b', '#2e8b7a', '#f2a03c', '#7a4a8c'],
  jar: ['#e4572e', '#7fb069', '#f2b544', '#e58aa5'],
  clock: ['#2e8b7a', '#33477a'],
  plant: ['#7fb069', '#35755a'],
  pan: ['#8a4a2b', '#3a3a42'],
  fruitBowl: ['#f2a03c', '#7fb069'],
  stall: ['#2e8b7a', '#c8432b', '#f2b544'],
  lantern: ['#e4572e', '#f2b544', '#2e8b7a', '#e58aa5', '#4a90c4'],
  balloon: ['#c8432b', '#f2b544', '#4a90c4', '#7fb069'],
  telescope: ['#33477a', '#a63d2a'],
  dome: ['#a63d2a', '#2e8b7a'],
  rocket: ['#f2b544', '#a8d8e8'],
  planet: ['#7fb069', '#4a90c4'],
  cactus: ['#7fb069', '#2f6b4a'],
  wateringCan: ['#c8432b', '#f2b544'],
  butterfly: ['#f2a03c', '#7a4a8c', '#e58aa5', '#4a90c4'],
  beehive: ['#e58a3c', '#f2b544'],
  barrel: ['#7d5a38', '#a97c50'],
  crate: ['#a97c50', '#c49a68'],
  signpost: ['#c8432b', '#2e8b7a', '#f2b544'],
  crab: ['#e58a3c', '#d9534a'],
  duck: ['#ffffff', '#f6d743'],
  frog: ['#4c9a5f', '#a8c256'],
  teapot: ['#c8432b', '#2e8b7a', '#f2b544'],
  books: ['#2e5a8c', '#a63d2a', '#35755a'],
  guitar: ['#a63d2a', '#c98a4b'],
};
