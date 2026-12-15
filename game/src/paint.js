// paint.js — every little thing that can appear on a postcard, drawn with
// Canvas 2D paths. One painter per kind of object; scenes.js places them.
// Item shape: { kind, x, y, s, color, flip } — (x, y) is the object's anchor
// (its base for things standing on the ground, its centre for sky things),
// s is a scale where 1 is roughly 60px tall, color its main paint.

const INK = 'rgba(43,33,24,0.55)';

function style(ctx, fill, width = 2) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  style(ctx, fill); ctx.fill(); ctx.stroke();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  style(ctx, fill); ctx.fill(); ctx.stroke();
}
function box(ctx, x, y, w, h, fill, r = 3) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  style(ctx, fill); ctx.fill(); ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  style(ctx, fill); ctx.fill(); ctx.stroke();
}
function strokePath(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
// Run fn in the item's local space: origin at anchor, scaled, maybe mirrored.
function local(ctx, item, fn) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale((item.flip ? -1 : 1) * item.s, item.s);
  fn();
  ctx.restore();
}

export const PAINTERS = {
  sun(ctx, it) {
    local(ctx, it, () => {
      ctx.strokeStyle = it.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36);
        ctx.stroke();
      }
      circle(ctx, 0, 0, 22, it.color);
      circle(ctx, -7, -3, 2.4, '#2b2118');
      circle(ctx, 7, -3, 2.4, '#2b2118');
      ctx.beginPath(); ctx.arc(0, 3, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2.2; ctx.stroke();
    });
  },
  moon(ctx, it) {
    local(ctx, it, () => {
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      style(ctx, it.color); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(11, -7, 20, 0, Math.PI * 2);
      ctx.fillStyle = it.sky || '#26355e'; ctx.fill();
      circle(ctx, -9, 6, 3.4, 'rgba(43,33,24,0.18)');
      circle(ctx, -13, -8, 2.4, 'rgba(43,33,24,0.18)');
    });
  },
  cloud(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, -20, 6, 22, 13, it.color);
      ellipse(ctx, 2, -4, 26, 17, it.color);
      ellipse(ctx, 24, 7, 20, 12, it.color);
      box(ctx, -34, 4, 70, 14, it.color, 7);
    });
  },
  bird(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, 0, 15, 10, it.color);
      circle(ctx, 13, -7, 7.5, it.color);
      poly(ctx, [[19, -8], [29, -5], [19, -2]], '#f2b544');
      poly(ctx, [[-13, -2], [-27, -10], [-24, 3], [-13, 4]], it.color);
      ellipse(ctx, -2, -1, 9, 5.5, 'rgba(255,255,255,0.45)');
      circle(ctx, 15, -8, 1.8, '#2b2118');
      strokePath(ctx, [[-2, 9], [-2, 16]], '#2b2118', 2);
      strokePath(ctx, [[5, 9], [5, 16]], '#2b2118', 2);
    });
  },
  gull(ctx, it) {
    local(ctx, it, () => {
      ctx.beginPath();
      ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-9, -9, 0, 0);
      ctx.quadraticCurveTo(9, -9, 20, 2);
      ctx.strokeStyle = it.color; ctx.lineWidth = 3.4;
      ctx.lineCap = 'round'; ctx.stroke();
    });
  },
  lighthouse(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-17, 0], [-11, -86], [11, -86], [17, 0]], '#fff7ea');
      poly(ctx, [[-14.6, -24], [14.6, -24], [13.2, -44], [-13.2, -44]], it.color);
      poly(ctx, [[-12.4, -62], [12.4, -62], [11.4, -80], [-11.4, -80]], it.color);
      box(ctx, -6, -34, 12, 15, '#ffe9a8', 2);
      box(ctx, -14, -92, 28, 8, '#2b2118', 2);
      box(ctx, -9, -108, 18, 17, '#ffe9a8', 2);
      poly(ctx, [[-13, -108], [0, -124], [13, -108]], it.color);
      box(ctx, -6, -16, 12, 16, '#5b4128', 5);
    });
  },
  house(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -30, -44, 60, 44, it.color, 2);
      poly(ctx, [[-37, -44], [0, -74], [37, -44]], it.roof || '#a63d2a');
      box(ctx, 16, -70, 10, 18, '#8a6a4a', 1);
      box(ctx, -8, -26, 16, 26, '#5b4128', 6);
      circle(ctx, 4, -13, 1.8, '#f2b544');
      box(ctx, -25, -36, 13, 13, '#ffe9a8', 2);
      box(ctx, 13, -36, 13, 13, '#ffe9a8', 2);
      strokePath(ctx, [[-18.5, -36], [-18.5, -23]], INK, 1.6);
      strokePath(ctx, [[19.5, -36], [19.5, -23]], INK, 1.6);
    });
  },
  boat(ctx, it) {
    local(ctx, it, () => {
      strokePath(ctx, [[0, -8], [0, -58]], '#5b4128', 3.4);
      poly(ctx, [[3, -56], [3, -14], [30, -14]], '#fff7ea');
      poly(ctx, [[-3, -50], [-3, -14], [-22, -14]], it.color);
      poly(ctx, [[0, -58], [15, -53], [0, -47]], '#c8432b');
      poly(ctx, [[-34, -12], [36, -12], [26, 4], [-24, 4]], it.color);
      box(ctx, -34, -15, 70, 6, '#5b4128', 2);
      circle(ctx, -14, -4, 3.4, '#ffe9a8');
      circle(ctx, 2, -4, 3.4, '#ffe9a8');
      circle(ctx, 18, -4, 3.4, '#ffe9a8');
    });
  },
  buoy(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-13, 0], [-7, -26], [7, -26], [13, 0]], it.color);
      box(ctx, -10.5, -17, 21, 7, '#fff7ea', 2);
      circle(ctx, 0, -31, 5, '#f2b544');
      ellipse(ctx, 0, 2, 17, 4, 'rgba(255,255,255,0.5)');
    });
  },
  lamp(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -3, -58, 6, 58, '#33524a', 2);
      box(ctx, -9, -4, 18, 5, '#33524a', 2);
      poly(ctx, [[-11, -70], [11, -70], [7, -56], [-7, -56]], '#33524a');
      box(ctx, -7, -70, 14, 15, it.color, 3);
      circle(ctx, 0, -62, 4, '#fff3c4');
    });
  },
  tree(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -5, -34, 10, 34, '#6e4f30', 3);
      circle(ctx, -20, -48, 21, it.color);
      circle(ctx, 20, -48, 21, it.color);
      circle(ctx, 0, -70, 26, it.color);
      circle(ctx, -12, -62, 3.2, '#c8432b');
      circle(ctx, 14, -78, 3.2, '#c8432b');
      circle(ctx, 6, -46, 3.2, '#c8432b');
      circle(ctx, -24, -40, 3.2, '#c8432b');
    });
  },
  pine(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -4, -16, 8, 16, '#6e4f30', 2);
      poly(ctx, [[-26, -12], [0, -52], [26, -12]], it.color);
      poly(ctx, [[-21, -38], [0, -74], [21, -38]], it.color);
      poly(ctx, [[-15, -62], [0, -94], [15, -62]], it.color);
    });
  },
  bush(ctx, it) {
    local(ctx, it, () => {
      circle(ctx, -16, -12, 15, it.color);
      circle(ctx, 14, -12, 16, it.color);
      circle(ctx, 0, -24, 18, it.color);
      circle(ctx, -10, -26, 2.8, '#f6c9d4');
      circle(ctx, 12, -18, 2.8, '#f6c9d4');
      circle(ctx, 2, -34, 2.8, '#fff7ea');
    });
  },
  flower(ctx, it) {
    local(ctx, it, () => {
      strokePath(ctx, [[0, 0], [0, -22]], '#3d7a4a', 3);
      ellipse(ctx, -7, -10, 7, 3.4, '#4c9a5f');
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        circle(ctx, Math.cos(a) * 8, -28 + Math.sin(a) * 8, 6.4, it.color);
      }
      circle(ctx, 0, -28, 5, '#f2b544');
    });
  },
  mushroom(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -6, -18, 12, 18, '#fff3dd', 4);
      ctx.beginPath(); ctx.arc(0, -16, 19, Math.PI, 0); ctx.closePath();
      style(ctx, it.color); ctx.fill(); ctx.stroke();
      circle(ctx, -8, -24, 3.4, '#fff7ea');
      circle(ctx, 6, -29, 2.8, '#fff7ea');
      circle(ctx, 11, -20, 2.2, '#fff7ea');
    });
  },
  tent(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-42, 0], [0, -52], [42, 0]], it.color);
      poly(ctx, [[-15, 0], [0, -34], [15, 0]], '#3a2c1e');
      poly(ctx, [[-15, 0], [0, -34], [-3, 0]], '#ffe9a8');
      strokePath(ctx, [[0, -52], [0, -64]], '#5b4128', 2.6);
      poly(ctx, [[0, -64], [14, -60], [0, -55]], '#c8432b');
      strokePath(ctx, [[-42, 0], [-54, 6]], INK, 1.8);
      strokePath(ctx, [[42, 0], [54, 6]], INK, 1.8);
    });
  },
  campfire(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, 0, 26, 7, '#8a8578');
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 24, Math.sin(a) * 5 - 2, 5, '#a49a88');
      }
      strokePath(ctx, [[-16, -4], [14, -12]], '#6e4f30', 6);
      strokePath(ctx, [[16, -4], [-14, -12]], '#7d5a38', 6);
      poly(ctx, [[-11, -8], [0, -40], [11, -8]], it.color);
      poly(ctx, [[-6, -8], [1, -28], [7, -8]], '#f6a83c');
      poly(ctx, [[-3, -8], [0, -18], [3.6, -8]], '#ffe9a8');
    });
  },
  logSeat(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -30, -16, 60, 16, it.color, 8);
      circle(ctx, -30, -8, 8, '#d9b98a');
      circle(ctx, -30, -8, 4.4, '#b98f5e');
      strokePath(ctx, [[-14, -13], [20, -13]], 'rgba(43,33,24,0.3)', 2);
    });
  },
  owl(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, 0, 15, 19, it.color);
      poly(ctx, [[-13, -14], [-7, -22], [-3, -14]], it.color);
      poly(ctx, [[13, -14], [7, -22], [3, -14]], it.color);
      ellipse(ctx, 0, 7, 9, 11, '#f3e2c2');
      circle(ctx, -6, -7, 5.6, '#fff7ea');
      circle(ctx, 6, -7, 5.6, '#fff7ea');
      circle(ctx, -6, -7, 2.6, '#2b2118');
      circle(ctx, 6, -7, 2.6, '#2b2118');
      poly(ctx, [[-3, -1], [3, -1], [0, 3.6]], '#f2b544');
      strokePath(ctx, [[-6, 18], [-6, 23]], '#f2b544', 2.4);
      strokePath(ctx, [[6, 18], [6, 23]], '#f2b544', 2.4);
    });
  },
  cat(ctx, it) {
    local(ctx, it, () => {
      ctx.beginPath();
      ctx.moveTo(16, -4); ctx.quadraticCurveTo(34, -8, 32, -30);
      ctx.strokeStyle = it.color; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
      ellipse(ctx, 0, -12, 19, 14, it.color);
      circle(ctx, -15, -28, 12, it.color);
      poly(ctx, [[-25, -34], [-24, -47], [-15, -39]], it.color);
      poly(ctx, [[-11, -39], [-4, -47], [-3, -34]], it.color);
      circle(ctx, -19, -29, 1.9, '#2b2118');
      circle(ctx, -11, -29, 1.9, '#2b2118');
      poly(ctx, [[-16.6, -24], [-13.4, -24], [-15, -21.4]], '#e58aa5');
      strokePath(ctx, [[-26, -22], [-33, -24]], INK, 1.4);
      strokePath(ctx, [[-4, -22], [3, -24]], INK, 1.4);
      box(ctx, -16, -6, 7, 7, it.color, 3);
      box(ctx, 6, -6, 7, 7, it.color, 3);
    });
  },
  kettle(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-20, 0], [-15, -30], [15, -30], [20, 0]], it.color);
      poly(ctx, [[15, -24], [32, -34], [34, -26], [19, -14]], it.color);
      ctx.beginPath(); ctx.arc(0, -30, 15, Math.PI, 0);
      ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3.4; ctx.stroke();
      box(ctx, -8, -36, 16, 7, '#2b2118', 3);
      circle(ctx, 0, -40, 4, '#c8432b');
      strokePath(ctx, [[-19, -10], [19, -10]], 'rgba(255,255,255,0.5)', 3);
    });
  },
  mug(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -13, -26, 26, 26, it.color, 4);
      ctx.beginPath(); ctx.arc(16, -13, 8, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = it.color; ctx.lineWidth = 5; ctx.stroke();
      ellipse(ctx, 0, -26, 13, 3.6, '#6e4f30');
      circle(ctx, 0, -13, 4.6, '#fff7ea');
    });
  },
  jar(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -13, -34, 26, 34, 'rgba(214,236,240,0.85)', 5);
      box(ctx, -10, -20, 20, 17, it.color, 4);
      box(ctx, -14, -41, 28, 8, '#a63d2a', 3);
      circle(ctx, -4, -12, 3, 'rgba(255,255,255,0.55)');
      circle(ctx, 5, -8, 2.4, 'rgba(255,255,255,0.55)');
    });
  },
  clock(ctx, it) {
    local(ctx, it, () => {
      circle(ctx, 0, 0, 24, it.color);
      circle(ctx, 0, 0, 19, '#fffaf0');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 15.5, Math.sin(a) * 15.5, 1.5, '#2b2118');
      }
      strokePath(ctx, [[0, 0], [0, -12]], '#2b2118', 3);
      strokePath(ctx, [[0, 0], [9, 5]], '#2b2118', 3.6);
      circle(ctx, 0, 0, 2.6, '#c8432b');
    });
  },
  plant(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-14, -20], [14, -20], [10, 0], [-10, 0]], '#b45a32');
      box(ctx, -15, -26, 30, 8, '#c96f42', 2);
      for (const [dx, dy, rot] of [[-13, -40, -0.7], [0, -50, 0], [13, -40, 0.7], [-6, -46, -0.35], [7, -47, 0.35]]) {
        ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
        ellipse(ctx, 0, 0, 6, 13, it.color);
        ctx.restore();
      }
    });
  },
  pan(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -3, -52, 6, 26, '#2b2118', 3);
      circle(ctx, 0, -8, 20, it.color);
      circle(ctx, 0, -8, 14.5, 'rgba(43,33,24,0.35)');
      circle(ctx, -4, -12, 4, 'rgba(255,255,255,0.35)');
    });
  },
  fruitBowl(ctx, it) {
    local(ctx, it, () => {
      circle(ctx, -13, -22, 10, '#c8432b');
      circle(ctx, 12, -22, 10, '#f2a03c');
      circle(ctx, 0, -30, 10.5, it.color);
      strokePath(ctx, [[0, -40], [3, -47]], '#3d7a4a', 2.6);
      ellipse(ctx, 8, -45, 6, 3, '#4c9a5f');
      ctx.beginPath(); ctx.arc(0, -18, 27, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath(); style(ctx, '#2e8b7a'); ctx.fill(); ctx.stroke();
      box(ctx, -11, -2, 22, 4, '#256f60', 2);
    });
  },
  stall(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -38, -34, 76, 34, '#8a6a4a', 2);
      box(ctx, -38, -40, 76, 9, '#6e4f30', 2);
      for (let i = 0; i < 5; i++) {
        const x = -40 + i * 16;
        poly(ctx, [[x, -40], [x + 8, -66], [x + 16, -40]], i % 2 ? '#fff7ea' : it.color);
      }
      strokePath(ctx, [[-40, -40], [40, -40]], INK, 2);
      circle(ctx, -24, -48, 6, '#f2b544');
      circle(ctx, -8, -48, 6, '#c8432b');
      circle(ctx, 8, -48, 6, '#7fb069');
      circle(ctx, 24, -48, 6, '#e58aa5');
      box(ctx, -30, -24, 16, 14, '#d9b98a', 2);
      box(ctx, 12, -24, 16, 14, '#d9b98a', 2);
    });
  },
  lantern(ctx, it) {
    local(ctx, it, () => {
      strokePath(ctx, [[0, -34], [0, -22]], '#2b2118', 2.4);
      ellipse(ctx, 0, 0, 15, 21, it.color);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 21, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
      box(ctx, -7, -24, 14, 5, '#2b2118', 2);
      box(ctx, -7, 19, 14, 5, '#2b2118', 2);
      strokePath(ctx, [[0, 24], [0, 34]], '#c8432b', 3);
      circle(ctx, 0, 0, 5, 'rgba(255,243,196,0.9)');
    });
  },
  balloon(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, -34, 19, 24, it.color);
      ellipse(ctx, -6, -44, 6, 10, 'rgba(255,255,255,0.45)');
      poly(ctx, [[-4, -11], [4, -11], [0, -5]], it.color);
      ctx.beginPath();
      ctx.moveTo(0, -5); ctx.quadraticCurveTo(7, 8, 0, 20);
      ctx.quadraticCurveTo(-6, 30, 0, 40);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    });
  },
  telescope(ctx, it) {
    local(ctx, it, () => {
      strokePath(ctx, [[-4, -34], [-20, 0]], '#5b4128', 4.4);
      strokePath(ctx, [[2, -34], [16, 0]], '#5b4128', 4.4);
      strokePath(ctx, [[-1, -34], [-1, 0]], '#6e4f30', 4);
      ctx.save(); ctx.translate(0, -44); ctx.rotate(-0.62);
      box(ctx, -34, -8, 62, 16, it.color, 6);
      box(ctx, 22, -10, 12, 20, '#f2b544', 3);
      box(ctx, -42, -5, 10, 10, '#2b2118', 3);
      ctx.restore();
    });
  },
  dome(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -38, -34, 76, 34, '#e8ddc8', 2);
      ctx.beginPath(); ctx.arc(0, -34, 38, Math.PI, 0); ctx.closePath();
      style(ctx, it.color); ctx.fill(); ctx.stroke();
      poly(ctx, [[6, -70], [26, -62], [14, -40], [2, -44]], '#26355e');
      box(ctx, -8, -22, 16, 22, '#5b4128', 6);
      box(ctx, -30, -26, 12, 12, '#ffe9a8', 2);
      box(ctx, 19, -26, 12, 12, '#ffe9a8', 2);
    });
  },
  rocket(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-12, -18], [-26, 2], [-11, 2]], '#c8432b');
      poly(ctx, [[12, -18], [26, 2], [11, 2]], '#c8432b');
      ctx.beginPath();
      ctx.moveTo(-13, 2); ctx.quadraticCurveTo(-14, -34, 0, -56);
      ctx.quadraticCurveTo(14, -34, 13, 2); ctx.closePath();
      style(ctx, it.color); ctx.fill(); ctx.stroke();
      circle(ctx, 0, -28, 7.5, '#a8d8e8');
      box(ctx, -13, -8, 26, 7, '#c8432b', 2);
      poly(ctx, [[-7, 4], [0, 24], [7, 4]], '#f6a83c');
      poly(ctx, [[-3.6, 4], [0, 15], [3.6, 4]], '#ffe9a8');
    });
  },
  planet(ctx, it) {
    local(ctx, it, () => {
      circle(ctx, 0, 0, 19, it.color);
      circle(ctx, -7, -5, 4.4, 'rgba(255,255,255,0.35)');
      circle(ctx, 8, 7, 3.2, 'rgba(43,33,24,0.18)');
      ctx.save(); ctx.rotate(-0.32);
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 9, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 5; ctx.stroke();
      ctx.restore();
    });
  },
  cactus(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-15, -18], [15, -18], [11, 0], [-11, 0]], '#b45a32');
      box(ctx, -16, -24, 32, 8, '#c96f42', 2);
      box(ctx, -8, -72, 16, 50, it.color, 8);
      box(ctx, -24, -56, 9, 22, it.color, 4.5);
      box(ctx, -24, -42, 17, 9, it.color, 4.5);
      box(ctx, 15, -64, 9, 24, it.color, 4.5);
      box(ctx, 7, -48, 17, 9, it.color, 4.5);
      circle(ctx, 0, -76, 5.4, '#e58aa5');
      circle(ctx, 0, -76, 2.2, '#f2b544');
    });
  },
  wateringCan(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -19, -30, 38, 30, it.color, 5);
      poly(ctx, [[-18, -24], [-40, -40], [-34, -46], [-15, -32]], it.color);
      ellipse(ctx, -38, -44, 7, 4.6, '#2b2118');
      ctx.beginPath(); ctx.arc(22, -16, 11, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = it.color; ctx.lineWidth = 5.4; ctx.stroke();
      box(ctx, -7, -38, 14, 9, '#2b2118', 3);
      circle(ctx, 0, -15, 5, 'rgba(255,255,255,0.5)');
    });
  },
  butterfly(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, -13, -8, 13, 9, it.color);
      ellipse(ctx, 13, -8, 13, 9, it.color);
      ellipse(ctx, -10, 7, 10, 7.4, it.color);
      ellipse(ctx, 10, 7, 10, 7.4, it.color);
      circle(ctx, -13, -8, 3, '#fff7ea');
      circle(ctx, 13, -8, 3, '#fff7ea');
      ellipse(ctx, 0, 0, 3.6, 13, '#2b2118');
      strokePath(ctx, [[0, -12], [-9, -22]], '#2b2118', 1.8);
      strokePath(ctx, [[0, -12], [9, -22]], '#2b2118', 1.8);
      circle(ctx, -9, -22, 2.2, '#2b2118');
      circle(ctx, 9, -22, 2.2, '#2b2118');
    });
  },
  beehive(ctx, it) {
    local(ctx, it, () => {
      strokePath(ctx, [[0, -46], [0, -34]], '#5b4128', 3);
      ellipse(ctx, 0, -6, 21, 27, it.color);
      for (const y of [-24, -13, -2, 9]) {
        ctx.beginPath();
        ctx.ellipse(0, y, 20 - Math.abs(y + 6) * 0.32, 6, 0, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.strokeStyle = 'rgba(43,33,24,0.4)'; ctx.lineWidth = 2.4; ctx.stroke();
      }
      ellipse(ctx, 0, 12, 6, 4.6, '#2b2118');
    });
  },
  barrel(ctx, it) {
    local(ctx, it, () => {
      poly(ctx, [[-17, 0], [-20, -22], [-17, -44], [17, -44], [20, -22], [17, 0]], it.color);
      box(ctx, -19, -36, 38, 5, '#5b4128', 2);
      box(ctx, -19, -13, 38, 5, '#5b4128', 2);
      ellipse(ctx, 0, -44, 17, 4.6, '#d9b98a');
    });
  },
  crate(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -22, -40, 44, 40, it.color, 2);
      strokePath(ctx, [[-22, -40], [22, 0]], 'rgba(43,33,24,0.4)', 3);
      strokePath(ctx, [[22, -40], [-22, 0]], 'rgba(43,33,24,0.4)', 3);
      box(ctx, -22, -40, 44, 40, 'rgba(0,0,0,0)', 2);
    });
  },
  signpost(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -3.4, -64, 7, 64, '#6e4f30', 2);
      poly(ctx, [[-3, -64], [34, -64], [42, -56], [34, -48], [-3, -48]], it.color);
      poly(ctx, [[3, -44], [-30, -44], [-38, -37], [-30, -30], [3, -30]], '#f2b544');
      circle(ctx, 0, -56, 2.4, '#2b2118');
      circle(ctx, 0, -37, 2.4, '#2b2118');
    });
  },
  crab(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, -10, 19, 12, it.color);
      circle(ctx, -24, -24, 9, it.color);
      circle(ctx, 24, -24, 9, it.color);
      poly(ctx, [[-24, -32], [-17, -25], [-26, -20]], '#fff7ea');
      poly(ctx, [[24, -32], [17, -25], [26, -20]], '#fff7ea');
      for (const s of [-1, 1]) {
        strokePath(ctx, [[s * 16, -4], [s * 30, 2]], it.color, 4);
        strokePath(ctx, [[s * 15, -10], [s * 31, -8]], it.color, 4);
      }
      strokePath(ctx, [[-6, -20], [-7, -29]], it.color, 3);
      strokePath(ctx, [[6, -20], [7, -29]], it.color, 3);
      circle(ctx, -7, -31, 3.4, '#fff7ea');
      circle(ctx, 7, -31, 3.4, '#fff7ea');
      circle(ctx, -7, -31, 1.7, '#2b2118');
      circle(ctx, 7, -31, 1.7, '#2b2118');
    });
  },
  duck(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, -10, 21, 13, it.color);
      poly(ctx, [[-18, -14], [-32, -24], [-26, -8]], it.color);
      circle(ctx, 16, -26, 10.5, it.color);
      ellipse(ctx, 29, -24, 8.6, 4.6, '#f28c28');
      circle(ctx, 19, -29, 2, '#2b2118');
      ellipse(ctx, -3, -12, 11, 6.4, 'rgba(255,255,255,0.4)');
      ellipse(ctx, 0, 2, 26, 4.4, 'rgba(255,255,255,0.45)');
    });
  },
  frog(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, -17, -4, 11, 6.4, it.color);
      ellipse(ctx, 17, -4, 11, 6.4, it.color);
      ellipse(ctx, 0, -13, 19, 14, it.color);
      ellipse(ctx, 0, -7, 11, 8.4, '#eef3c8');
      circle(ctx, -10, -27, 6.4, it.color);
      circle(ctx, 10, -27, 6.4, it.color);
      circle(ctx, -10, -28, 3.6, '#fff7ea');
      circle(ctx, 10, -28, 3.6, '#fff7ea');
      circle(ctx, -10, -28, 1.9, '#2b2118');
      circle(ctx, 10, -28, 1.9, '#2b2118');
      ctx.beginPath(); ctx.arc(0, -16, 8, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2; ctx.stroke();
      circle(ctx, -14, -15, 3.2, 'rgba(229,138,165,0.8)');
      circle(ctx, 14, -15, 3.2, 'rgba(229,138,165,0.8)');
    });
  },
  teapot(ctx, it) {
    local(ctx, it, () => {
      ellipse(ctx, 0, -17, 24, 18, it.color);
      poly(ctx, [[20, -22], [38, -34], [40, -26], [23, -12]], it.color);
      ctx.beginPath(); ctx.arc(-26, -18, 11, Math.PI / 2, Math.PI * 1.5);
      ctx.strokeStyle = it.color; ctx.lineWidth = 5.4; ctx.stroke();
      box(ctx, -10, -38, 20, 6, '#2b2118', 3);
      circle(ctx, 0, -42, 4.2, '#f2b544');
      circle(ctx, -8, -18, 3.4, '#fff7ea');
      circle(ctx, 6, -12, 2.8, '#fff7ea');
      circle(ctx, 9, -24, 2.4, '#fff7ea');
    });
  },
  books(ctx, it) {
    local(ctx, it, () => {
      box(ctx, -26, -12, 52, 12, it.color, 2);
      box(ctx, -22, -24, 46, 12, '#2e8b7a', 2);
      box(ctx, -17, -36, 38, 12, '#f2b544', 2);
      box(ctx, -20, -9, 8, 6, '#fff7ea', 1);
      box(ctx, 6, -21, 8, 6, '#fff7ea', 1);
      box(ctx, -4, -33, 8, 6, '#fff7ea', 1);
    });
  },
  guitar(ctx, it) {
    local(ctx, it, () => {
      ctx.save(); ctx.rotate(0.5);
      circle(ctx, 0, -12, 17, it.color);
      circle(ctx, 0, -30, 12.5, it.color);
      circle(ctx, 0, -26, 6, '#2b2118');
      box(ctx, -4, -74, 8, 36, '#6e4f30', 2);
      box(ctx, -6, -86, 12, 14, '#5b4128', 3);
      strokePath(ctx, [[0, -80], [0, -14]], 'rgba(255,247,234,0.8)', 1.4);
      ctx.restore();
    });
  },
};
