// Seeded scenery: every tree, house, rock and flower patch in the valley, plus the
// collectibles and wardens. Same seed, same valley, on every machine.
import { WORLD } from './config.js';
import { DISTRICTS, LANDMARKS, RIVER, districtRect } from './world-data.js';

export function createRandom(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PROP_KINDS = {
  frostspire: ['pineSnow', 'pineSnow', 'rock', 'rock', 'shardRock'],
  pinewatch: ['pine', 'pine', 'pine', 'rock', 'mushroom'],
  mirrorlake: ['willow', 'reed', 'rock', 'flower'],
  saltflats: ['cactus', 'rockRed', 'rockRed', 'bones'],
  meadow: ['oak', 'oak', 'flower', 'haystack', 'fence'],
  brinehaven: ['house', 'house', 'crate', 'barrel', 'oak'],
  mistfen: ['deadTree', 'reed', 'reed', 'mushroom', 'rock'],
  bloomfields: ['flower', 'flower', 'flower', 'oak', 'hive'],
  ruins: ['pillar', 'pillar', 'rubble', 'deadTree', 'rock'],
};

export function nearRiver(x, y, pad) {
  for (let i = 0; i < RIVER.length - 1; i += 1) {
    const [ax, ay] = RIVER[i]; const [bx, by] = RIVER[i + 1];
    const dx = bx - ax; const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const px = ax + dx * t; const py = ay + dy * t;
    if ((x - px) ** 2 + (y - py) ** 2 < pad * pad) return true;
  }
  return false;
}

export function generateScenery(seed) {
  const rnd = createRandom(seed);
  const props = [];
  const patches = [];
  for (const d of DISTRICTS) {
    const r = districtRect(d);
    for (let i = 0; i < 46; i += 1) {
      patches.push({ x: r.x + rnd() * r.w, y: r.y + rnd() * r.h, rx: 90 + rnd() * 240, ry: 50 + rnd() * 130, tone: rnd() });
    }
    const kinds = PROP_KINDS[d.id];
    const count = d.id === 'brinehaven' ? 120 : 150;
    for (let i = 0; i < count; i += 1) {
      const x = r.x + 50 + rnd() * (r.w - 100);
      const y = r.y + 50 + rnd() * (r.h - 100);
      if (nearRiver(x, y, 95)) continue;
      if (LANDMARKS.some((l) => (l.x - x) ** 2 + (l.y - y) ** 2 < 215 ** 2)) continue;
      const kind = kinds[Math.floor(rnd() * kinds.length)];
      props.push({ kind, x, y, s: 0.75 + rnd() * 0.7, tone: rnd(), district: d.id });
    }
    // A village cluster near each district centre so every district feels lived in.
    const cx = r.x + r.w / 2; const cy = r.y + r.h / 2;
    const houses = d.id === 'brinehaven' ? 9 : d.id === 'meadow' ? 7 : 4;
    for (let i = 0; i < houses; i += 1) {
      const a = (i / houses) * Math.PI * 2 + rnd() * 0.5;
      const dist = 300 + rnd() * 260;
      const x = cx + Math.cos(a) * dist; const y = cy + Math.sin(a) * dist * 0.72;
      if (nearRiver(x, y, 130)) continue;
      if (LANDMARKS.some((l) => (l.x - x) ** 2 + (l.y - y) ** 2 < 320 ** 2)) continue;
      props.push({ kind: 'house', x, y, s: 0.9 + rnd() * 0.45, tone: rnd(), district: d.id });
    }
  }
  // Road lantern posts: small lights strung along every road between district centres.
  const posts = [];
  const centres = DISTRICTS.map((d) => ({ x: d.col * 1600 + 800, y: d.row * 1200 + 600, id: d.id }));
  for (const a of centres) {
    for (const b of centres) {
      if (a.id >= b.id) continue;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist > 2100) continue;
      const steps = Math.floor(dist / 260);
      for (let i = 1; i < steps; i += 1) {
        const t = i / steps;
        posts.push({ x: a.x + (b.x - a.x) * t + (i % 2 ? 46 : -46), y: a.y + (b.y - a.y) * t + (i % 2 ? -30 : 30), a: a.id, b: b.id });
      }
    }
  }
  return { props, patches, posts };
}

export function generateCollectibles(seed) {
  const rnd = createRandom(seed ^ 0x9e3779b9);
  const shards = [];
  for (let i = 0; i < 72; i += 1) {
    shards.push({ x: 120 + rnd() * (WORLD.width - 240), y: 120 + rnd() * (WORLD.height - 240), taken: false, bob: rnd() * 6.28 });
  }
  // Nine torn map pieces, one hidden by a non-lantern landmark in each district.
  const mapPieces = DISTRICTS.map((d, i) => {
    const spots = LANDMARKS.filter((l) => l.district === d.id && !l.great);
    const spot = spots[i % spots.length];
    return { x: spot.x + 90, y: spot.y + 70, district: d.id, taken: false };
  });
  return { shards, mapPieces };
}

export function generateWardens(seed) {
  const rnd = createRandom(seed ^ 0x51ed27);
  const haunts = ['pinewatch', 'mistfen', 'ruins', 'saltflats', 'frostspire', 'bloomfields'];
  const wardens = [];
  for (let i = 0; i < 18; i += 1) {
    const d = DISTRICTS.find((x) => x.id === haunts[i % haunts.length]);
    const r = districtRect(d);
    const x = r.x + 200 + rnd() * (r.w - 400);
    const y = r.y + 200 + rnd() * (r.h - 400);
    wardens.push({ x, y, homeX: x, homeY: y, hp: 3, phase: rnd() * 6.28, hurt: 0, alive: true, respawn: 0 });
  }
  return wardens;
}

export const SOLID_KINDS = new Set(['pine', 'pineSnow', 'oak', 'willow', 'deadTree', 'bigtree', 'house', 'rock', 'rockRed', 'pillar', 'cactus']);
