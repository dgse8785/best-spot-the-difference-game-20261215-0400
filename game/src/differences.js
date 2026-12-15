// differences.js — how the copy postcard is made to lie. Given a scene and
// a count, pick that many objects and quietly change each one in a single
// fair way: repaint it, remove it, grow or shrink it, nudge it sideways,
// mirror it — or slip one extra object into an empty corner. Returns the
// right panel's object list plus the difference records used for hit tests.

import { ALT_COLORS, seededRandom } from './scenes.js';

const MIRRORABLE = new Set(['boat', 'cat', 'bird', 'duck', 'signpost', 'guitar', 'wateringCan', 'teapot', 'kettle']);

function shuffled(list, rnd) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Which mutations make sense for this object?
function mutationsFor(item) {
  const kinds = ['recolour', 'remove', 'resize', 'nudge'];
  if (MIRRORABLE.has(item.kind) && !item.flip) kinds.push('mirror');
  if (item.kind === 'sun' || item.kind === 'moon' || item.kind === 'lighthouse') {
    return ['recolour', 'resize'];
  }
  if (item.kind === 'house' || item.kind === 'tent' || item.kind === 'stall' || item.kind === 'dome') {
    return ['recolour', 'nudge', 'resize'];
  }
  return kinds;
}

function applyMutation(item, mutation, rnd) {
  const changed = { ...item };
  switch (mutation) {
    case 'recolour': {
      const options = (ALT_COLORS[item.kind] || []).filter((c) => c !== item.color);
      if (options.length) changed.color = options[Math.floor(rnd() * options.length)];
      if (item.roof) changed.roof = ['#2e8b7a', '#7a4a8c', '#a63d2a', '#33477a']
        .find((c) => c !== item.roof);
      break;
    }
    case 'resize':
      changed.s = item.s * (rnd() < 0.5 ? 1.38 : 0.68);
      break;
    case 'nudge':
      changed.x = item.x + (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 14);
      changed.y = item.y + (rnd() - 0.5) * 10;
      break;
    case 'mirror':
      changed.flip = !item.flip;
      break;
    default:
      break;
  }
  return changed;
}

/**
 * Build one round.
 * @returns {{ rightItems: object[], differences: object[] }}
 *   Each difference: { id, x, y, r, kind, mutation, found } — (x, y) is the
 *   spot to click on either panel (midpoint for nudges), r its tolerance.
 */
export function buildRound(scene, seed) {
  const rnd = seededRandom(seed);
  const count = scene.diffs;
  // At most one "extra object" per round; the rest change existing ones.
  const useExtra = rnd() < 0.75;
  const changeCount = useExtra ? count - 1 : count;

  const candidates = shuffled(scene.items.map((item, index) => index), rnd);
  const chosen = [];
  for (const index of candidates) {
    if (chosen.length >= changeCount) break;
    const item = scene.items[index];
    // Keep differences spread out so two never hide inside one click.
    if (chosen.some((c) => Math.hypot(scene.items[c].x - item.x, scene.items[c].y - item.y) < 86)) continue;
    chosen.push(index);
  }

  const rightItems = scene.items.map((item) => ({ ...item }));
  const differences = [];
  chosen.forEach((index, n) => {
    const item = scene.items[index];
    const options = mutationsFor(item);
    const mutation = options[Math.floor(rnd() * options.length)];
    if (mutation === 'remove') {
      rightItems[index] = null;
      differences.push({ id: n, x: item.x, y: item.y - item.r * 0.35, r: item.r, kind: item.kind, mutation, found: false });
    } else {
      const changed = applyMutation(item, mutation, rnd);
      rightItems[index] = changed;
      differences.push({
        id: n,
        x: (item.x + changed.x) / 2,
        y: (item.y + changed.y) / 2 - item.r * 0.35,
        r: Math.max(item.r, Math.abs(changed.x - item.x) / 2 + item.r * 0.72),
        kind: item.kind, mutation, found: false,
      });
    }
  });

  if (useExtra && scene.extras.length) {
    const extra = scene.extras[Math.floor(rnd() * scene.extras.length)];
    rightItems.push({ ...extra });
    differences.push({
      id: differences.length, x: extra.x, y: extra.y - extra.r * 0.35,
      r: extra.r, kind: extra.kind, mutation: 'extra', found: false,
    });
  }

  return { rightItems: rightItems.filter(Boolean), differences };
}
