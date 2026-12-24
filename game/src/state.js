// The living game: player, mounts, quests, lanterns, wardens, day-night and weather.
// updateGame advances one fixed step; everything the renderer draws lives in state.
import { DAY_SECONDS, PLAYER, SAVE_KEY, START, WORLD } from './config.js';
import {
  DISTRICTS, LANDMARKS, MOUNTS, PEOPLE, QUESTS, SHOP,
  districtAt, districtById, districtCenter, landmarkByName, personByName,
} from './world-data.js';
import { SOLID_KINDS, generateCollectibles, generateScenery, generateWardens, nearRiver } from './world-gen.js';

export function createGame(seed) {
  const scenery = generateScenery(seed);
  const { shards, mapPieces } = generateCollectibles(seed);
  const state = {
    seed, time: 0, dayT: 0.36, // start in golden morning
    player: {
      x: START.x, y: START.y, vx: 0, vy: 0, angle: -Math.PI / 2, hp: PLAYER.maxHp,
      stamina: PLAYER.maxStamina, coins: 40, shards: 3, potions: 1, swing: 0, hurt: 0, walkPhase: 0,
    },
    lit: {}, discovered: { meadow: true }, questIndex: 0, questProgress: 0, questsDone: 0,
    people: PEOPLE.map((p) => ({ ...p })),
    mounts: MOUNTS.map((m) => ({ ...m })),
    riding: null, wardens: generateWardens(seed), shards, mapPieces,
    props: scenery.props, patches: scenery.patches, posts: scenery.posts,
    upgrades: {}, dialog: null, toast: null, toastT: 0, banner: null, bannerT: 0,
    mapOpen: false, logOpen: false, shopOpen: false, helpOpen: false,
    kills: 0, mapPiecesFound: 0, landmarksSeen: {}, paused: false, won: false,
    prompt: '', weather: 'clear', particles: [], floaters: [],
  };
  return state;
}

export function litCount(state) { return DISTRICTS.filter((d) => state.lit[d.id]).length; }
export function activeQuest(state) { return QUESTS[state.questIndex] || null; }

export function questTarget(state) {
  const q = activeQuest(state);
  if (!q) return null;
  if (q.kind === 'light') {
    const l = LANDMARKS.find((x) => x.district === q.target && x.great);
    return { x: l.x, y: l.y, label: l.name };
  }
  if (q.kind === 'visit') { const l = landmarkByName(q.target); return { x: l.x, y: l.y, label: l.name }; }
  if (q.kind === 'talk' || q.kind === 'deliver') { const p = state.people.find((x) => x.name === q.target); return { x: p.x, y: p.y, label: p.name }; }
  if (q.kind === 'collect') {
    let best = null; let bd = 1e18;
    for (const s of state.shards) {
      if (s.taken) continue;
      const d = (s.x - state.player.x) ** 2 + (s.y - state.player.y) ** 2;
      if (d < bd) { bd = d; best = s; }
    }
    return best ? { x: best.x, y: best.y, label: 'Ember shard' } : null;
  }
  if (q.kind === 'defeat') {
    let best = null; let bd = 1e18;
    for (const w of state.wardens) {
      if (!w.alive) continue;
      const d = (w.x - state.player.x) ** 2 + (w.y - state.player.y) ** 2;
      if (d < bd) { bd = d; best = w; }
    }
    return best ? { x: best.x, y: best.y, label: 'Road warden' } : null;
  }
  return null;
}

function toast(state, text) { state.toast = text; state.toastT = 4.2; }
function banner(state, title, sub) { state.banner = { title, sub }; state.bannerT = 4.5; }
function floater(state, x, y, text, colour) { state.floaters.push({ x, y, text, colour, t: 0 }); }

function completeQuest(state) {
  const q = activeQuest(state);
  if (!q) return;
  state.player.coins += q.reward;
  state.questsDone += 1;
  floater(state, state.player.x, state.player.y - 70, `Quest complete  +${q.reward} coins`, '#ffd166');
  toast(state, `✔ ${q.title} — +${q.reward} coins`);
  state.questIndex += 1;
  state.questProgress = 0;
  const next = activeQuest(state);
  if (next) banner(state, `Quest ${state.questIndex + 1} of ${QUESTS.length}: ${next.title}`, next.text);
  else { state.won = true; banner(state, 'THE VALLEY IS OPEN', 'Nine districts lit, every road glowing. Free-roam the whole valley.'); }
  saveGame(state);
}

export function lightDistrict(state, districtId) {
  if (state.lit[districtId]) return false;
  state.lit[districtId] = true;
  const d = districtById(districtId);
  banner(state, `${d.name} is lit`, `${litCount(state)} of 9 great lanterns burning — its roads now glow on your map.`);
  for (let i = 0; i < 42; i += 1) {
    const c = districtCenter(d);
    state.particles.push({
      x: c.x + (Math.random() - 0.5) * 60, y: c.y - 60, vx: (Math.random() - 0.5) * 130,
      vy: -60 - Math.random() * 150, t: 0, life: 1.4 + Math.random(), colour: '#ffb35c', size: 3 + Math.random() * 4,
    });
  }
  const q = activeQuest(state);
  if (q && q.kind === 'light' && q.target === districtId) completeQuest(state);
  saveGame(state);
  return true;
}

export function interact(state) {
  const p = state.player;
  if (state.dialog) { state.dialog = null; return; }
  if (state.shopOpen) { state.shopOpen = false; return; }
  // Great lanterns first: the heart of the game.
  for (const l of LANDMARKS) {
    if (!l.great || state.lit[l.district]) continue;
    if ((l.x - p.x) ** 2 + (l.y - p.y) ** 2 < 120 ** 2) {
      if (p.shards >= 1) { p.shards -= 1; lightDistrict(state, l.district); }
      else toast(state, 'The great lantern needs 1 ember shard. Gather shards by the roads.');
      return;
    }
  }
  for (const person of state.people) {
    if ((person.x - p.x) ** 2 + (person.y - p.y) ** 2 < 105 ** 2) {
      state.dialog = { name: person.name, line: person.line };
      const q = activeQuest(state);
      if (q && (q.kind === 'talk' || q.kind === 'deliver') && q.target === person.name) completeQuest(state);
      if (person.name === 'Captain Odo' || person.name === 'Innkeeper Marta') state.shopOpen = true;
      return;
    }
  }
  for (const piece of state.mapPieces) {
    if (!piece.taken && (piece.x - p.x) ** 2 + (piece.y - p.y) ** 2 < 80 ** 2) {
      piece.taken = true; state.mapPiecesFound += 1;
      toast(state, `Torn map piece found (${state.mapPiecesFound}/9) — ${districtById(piece.district).name} is fully mapped.`);
      state.discovered[piece.district] = true;
      return;
    }
  }
}

export function toggleMount(state) {
  const p = state.player;
  if (state.riding) {
    const m = state.mounts[state.riding];
    m.x = p.x + 44; m.y = p.y + 10;
    state.riding = null;
    toast(state, `You step down from ${m.name}.`);
    return;
  }
  let best = null; let bd = 130 ** 2;
  for (const m of state.mounts) {
    const d = (m.x - p.x) ** 2 + (m.y - p.y) ** 2;
    if (d < bd) { bd = d; best = m; }
  }
  if (best) {
    state.riding = best.index;
    toast(state, `Riding ${best.name}. ${best.note}`);
  }
}

export function swing(state, aimAngle) {
  const p = state.player;
  if (p.swing > 0) return;
  p.swing = PLAYER.swingSeconds;
  if (aimAngle !== null && aimAngle !== undefined) p.angle = aimAngle;
  const range = PLAYER.swingRange * (state.upgrades.lantern ? 1.35 : 1);
  for (const w of state.wardens) {
    if (!w.alive) continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y);
    if (d < range + 26) {
      const a = Math.atan2(w.y - p.y, w.x - p.x);
      let diff = Math.abs(a - p.angle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < 1.25) {
        w.hp -= state.upgrades.lantern ? 2 : 1;
        w.hurt = 0.25;
        w.x += Math.cos(a) * 46; w.y += Math.sin(a) * 46;
        floater(state, w.x, w.y - 44, '✦', '#ffd166');
        if (w.hp <= 0) {
          w.alive = false; w.respawn = 90; state.kills += 1;
          p.coins += 15; p.shards += 1;
          floater(state, w.x, w.y - 60, 'Warden scattered  +15 coins  +1 shard', '#ffd166');
          const q = activeQuest(state);
          if (q && q.kind === 'defeat') {
            state.questProgress += 1;
            if (state.questProgress >= Number(q.target)) completeQuest(state);
            else toast(state, `Wardens driven off: ${state.questProgress}/${q.target}`);
          }
        }
      }
    }
  }
}

export function buyItem(state, index) {
  const item = SHOP[index];
  const p = state.player;
  if (!item) return;
  if (item.id !== 'potion' && state.upgrades[item.id]) { toast(state, 'Already yours.'); return; }
  if (p.coins < item.price) { toast(state, `Not enough coins for ${item.name} (${item.price}).`); return; }
  p.coins -= item.price;
  if (item.id === 'potion') p.potions += 1;
  else state.upgrades[item.id] = true;
  toast(state, `Bought ${item.name}. ${item.note}`);
  saveGame(state);
}

export function drinkPotion(state) {
  const p = state.player;
  if (p.potions > 0 && p.hp < PLAYER.maxHp) {
    p.potions -= 1;
    p.hp = Math.min(PLAYER.maxHp, p.hp + 60);
    floater(state, p.x, p.y - 60, '+60 HP', '#7ee2a0');
  }
}

function roadGlowAt(state, x, y) {
  // Lit roads carry you: +25% speed while near a glowing route between lit districts.
  const here = districtAt(x, y);
  if (!state.lit[here.id]) return 1;
  return 1.25;
}

export function updateGame(state, dt, input) {
  const p = state.player;
  state.time += dt;
  state.dayT = (state.dayT + dt / DAY_SECONDS) % 1;
  if (state.toastT > 0) state.toastT -= dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  if (p.swing > 0) p.swing -= dt;
  if (p.hurt > 0) p.hurt -= dt;

  const here = districtAt(p.x, p.y);
  state.weather = here.weather;
  if (!state.discovered[here.id]) {
    state.discovered[here.id] = true;
    banner(state, here.name, here.blurb);
  }
  for (const l of LANDMARKS) {
    if (!state.landmarksSeen[l.index] && (l.x - p.x) ** 2 + (l.y - p.y) ** 2 < 340 ** 2) {
      state.landmarksSeen[l.index] = true;
      if (!l.great) toast(state, `Landmark discovered: ${l.name}`);
    }
  }

  // Movement: walk, sprint on stamina, or ride at the mount's own pace.
  let mx = input.x; let my = input.y;
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }
  const sprinting = input.sprint && p.stamina > 1 && mag > 0.1 && !state.riding;
  if (sprinting) p.stamina = Math.max(0, p.stamina - 26 * dt);
  else p.stamina = Math.min(PLAYER.maxStamina, p.stamina + 20 * dt);
  let speed;
  if (state.riding !== null && state.riding !== undefined) {
    const m = state.mounts[state.riding];
    speed = m.speed * (state.upgrades.saddle ? 1.15 : 1) * roadGlowAt(state, p.x, p.y);
  } else {
    speed = (sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed) * (state.upgrades.boots ? 1.12 : 1);
  }
  const inWater = nearRiver(p.x, p.y, 62);
  const onBoat = state.riding !== null && state.riding !== undefined && state.mounts[state.riding].kind === 'boat';
  if (inWater && !onBoat) speed *= 0.45;
  if (onBoat && !inWater) speed *= 0.55; // a skiff dragged overland is honest work
  const ease = state.riding !== null && state.riding !== undefined ? 3.2 : 10;
  p.vx += (mx * speed - p.vx) * Math.min(1, ease * dt);
  p.vy += (my * speed - p.vy) * Math.min(1, ease * dt);
  let nx = Math.max(36, Math.min(WORLD.width - 36, p.x + p.vx * dt));
  let ny = Math.max(36, Math.min(WORLD.height - 36, p.y + p.vy * dt));
  for (const prop of state.props) {
    if (!SOLID_KINDS.has(prop.kind)) continue;
    const dx = nx - prop.x; const dy = ny - prop.y;
    if (Math.abs(dx) > 90 || Math.abs(dy) > 90) continue;
    const rr = (prop.kind === 'house' ? 62 : 26) * prop.s + PLAYER.radius;
    const d2 = dx * dx + dy * dy;
    if (d2 < rr * rr && d2 > 0.01) {
      const d = Math.sqrt(d2);
      nx = prop.x + (dx / d) * rr;
      ny = prop.y + (dy / d) * rr;
    }
  }
  p.x = nx; p.y = ny;
  const moving = Math.hypot(p.vx, p.vy);
  if (moving > 24) {
    p.angle = Math.atan2(p.vy, p.vx);
    p.walkPhase += dt * moving * 0.045;
  }
  if (state.riding !== null && state.riding !== undefined) {
    const m = state.mounts[state.riding];
    m.x = p.x; m.y = p.y; m.angle = p.angle;
  }

  // People wander a little around home; wardens drift toward you on dark roads.
  for (const person of state.people) {
    person.x = person.homeX + Math.sin(state.time * 0.24 + person.phase) * 46;
    person.y = person.homeY + Math.cos(state.time * 0.19 + person.phase) * 30;
  }
  const night = state.dayT > 0.78 || state.dayT < 0.22;
  for (const w of state.wardens) {
    if (!w.alive) { w.respawn -= dt; if (w.respawn <= 0) { w.alive = true; w.hp = 3; w.x = w.homeX; w.y = w.homeY; } continue; }
    if (w.hurt > 0) w.hurt -= dt;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const bold = night && !state.lit[districtAt(w.x, w.y).id] ? 1.35 : 0.8;
    if (d < 430 && d > 54) {
      w.x += ((p.x - w.x) / d) * 96 * bold * dt;
      w.y += ((p.y - w.y) / d) * 96 * bold * dt;
    } else {
      w.x = w.homeX + Math.sin(state.time * 0.4 + w.phase) * 90;
      w.y = w.homeY + Math.cos(state.time * 0.33 + w.phase) * 70;
    }
    if (d < 56 && p.hurt <= 0) {
      p.hp -= 9; p.hurt = 0.9;
      floater(state, p.x, p.y - 58, '-9 HP', '#ff6b6b');
      if (p.hp <= 0) {
        p.hp = PLAYER.maxHp; p.x = START.x; p.y = START.y; p.vx = 0; p.vy = 0;
        if (state.riding !== null && state.riding !== undefined) toggleMount(state);
        banner(state, 'The lantern carries you home', 'You wake at the Ember Meadow crossroads, coins intact.');
      }
    }
  }

  // Pickups and quest checks that happen by arriving.
  for (const s of state.shards) {
    if (!s.taken && (s.x - p.x) ** 2 + (s.y - p.y) ** 2 < 52 ** 2) {
      s.taken = true; p.shards += 1;
      floater(state, p.x, p.y - 56, '+1 ember shard', '#ffb35c');
      const q = activeQuest(state);
      if (q && q.kind === 'collect') {
        state.questProgress += 1;
        if (state.questProgress >= Number(q.target)) completeQuest(state);
        else toast(state, `Ember shards gathered: ${state.questProgress}/${q.target}`);
      }
    }
  }
  const q = activeQuest(state);
  if (q && q.kind === 'visit') {
    const l = landmarkByName(q.target);
    if ((l.x - p.x) ** 2 + (l.y - p.y) ** 2 < 150 ** 2) completeQuest(state);
  }
  if (q && q.kind === 'light' && state.lit[q.target]) completeQuest(state);

  // Context prompt, read by the HUD.
  state.prompt = '';
  if (state.dialog) state.prompt = 'E — close';
  else if (state.shopOpen) state.prompt = '1-4 buy · E close shop';
  else {
    for (const l of LANDMARKS) {
      if (l.great && !state.lit[l.district] && (l.x - p.x) ** 2 + (l.y - p.y) ** 2 < 120 ** 2) {
        state.prompt = `E — light the ${l.name} (1 shard)`;
        break;
      }
    }
    if (!state.prompt) {
      for (const person of state.people) {
        if ((person.x - p.x) ** 2 + (person.y - p.y) ** 2 < 105 ** 2) { state.prompt = `E — talk to ${person.name}`; break; }
      }
    }
    if (!state.prompt) {
      if (state.riding !== null && state.riding !== undefined) state.prompt = 'F — dismount';
      else for (const m of state.mounts) {
        if ((m.x - p.x) ** 2 + (m.y - p.y) ** 2 < 130 ** 2) { state.prompt = `F — ride ${m.name}`; break; }
      }
    }
  }

  for (const part of state.particles) { part.t += dt; part.x += part.vx * dt; part.y += part.vy * dt; part.vy += 60 * dt; }
  state.particles = state.particles.filter((part) => part.t < part.life);
  for (const f of state.floaters) { f.t += dt; f.y -= 34 * dt; }
  state.floaters = state.floaters.filter((f) => f.t < 2.2);
}

export function saveGame(state) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      lit: state.lit, questIndex: state.questIndex, questsDone: state.questsDone,
      coins: state.player.coins, shards: state.player.shards, upgrades: state.upgrades,
      discovered: state.discovered, mapPiecesFound: state.mapPiecesFound, kills: state.kills,
    }));
  } catch { /* storage may be off; the valley still plays */ }
}

export function loadGame(state) {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    state.lit = s.lit || {}; state.questIndex = s.questIndex || 0; state.questsDone = s.questsDone || 0;
    state.player.coins = s.coins ?? 40; state.player.shards = s.shards ?? 3;
    state.upgrades = s.upgrades || {}; state.discovered = s.discovered || { meadow: true };
    state.mapPiecesFound = s.mapPiecesFound || 0; state.kills = s.kills || 0;
    return true;
  } catch { return false; }
}
