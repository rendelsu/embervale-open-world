// Screenshot scenes behind ?shot=cover|map|port|bloom. Each stages real game state —
// lit lanterns, a ridden horse, an open map, a conversation — then the real renderer
// paints it. Nothing is composited; these are frames of the game itself.
import { landmarkByName } from './world-data.js';
import { updateGame } from './state.js';

function settle(state, seconds) {
  for (let i = 0; i < seconds * 60; i += 1) updateGame(state, 1 / 60, { x: 0, y: 0, sprint: false });
}

export function stageShot(name, state) {
  const p = state.player;
  state.banner = null; state.bannerT = 0; state.toast = null; state.toastT = 0;
  if (name === 'map') {
    // Mid-story: five districts lit, routes glowing, quest pointing north-west.
    for (const id of ['meadow', 'brinehaven', 'pinewatch', 'bloomfields', 'mirrorlake']) state.lit[id] = true;
    for (const id of ['meadow', 'brinehaven', 'pinewatch', 'bloomfields', 'mirrorlake', 'saltflats', 'ruins']) state.discovered[id] = true;
    state.questIndex = 8; state.questsDone = 8;
    p.x = 3050; p.y = 1750; p.coins = 214; p.shards = 6;
    state.dayT = 0.3;
    settle(state, 1.2);
    state.mapOpen = true;
    state.banner = null; state.toast = null; state.floaters = [];
    return;
  }
  if (name === 'port') {
    // Dusk in Brinehaven: lit lantern, lighthouse beam, lamplighter conversation.
    for (const id of ['meadow', 'brinehaven']) state.lit[id] = true;
    state.discovered.brinehaven = true;
    state.questIndex = 4; state.questsDone = 4;
    const liss = state.people.find((x) => x.name === 'Liss the Lamplighter');
    p.x = liss.homeX + 150; p.y = liss.homeY + 210; p.angle = -2.2;
    p.coins = 96; p.shards = 4;
    state.dayT = 0.56; // dusk
    settle(state, 1.2);
    state.dialog = { name: liss.name, line: liss.line };
    state.banner = null; state.toast = null; state.floaters = [];
    return;
  }
  if (name === 'bloom') {
    // Bloomfields at golden hour: petals, beehives, wardens at the field edge.
    for (const id of ['meadow', 'bloomfields', 'pinewatch']) state.lit[id] = true;
    state.discovered.bloomfields = true;
    state.questIndex = 17; state.questsDone = 17;
    const lantern = landmarkByName('Great Lantern of the Bloomfields');
    p.x = lantern.x - 290; p.y = lantern.y + 100; p.angle = -0.7;
    p.coins = 168; p.shards = 7; p.hp = 82;
    state.dayT = 0.34;
    settle(state, 1.6);
    state.banner = null; state.toast = null; state.floaters = [];
    return;
  }
  // Cover: golden morning at the Ember Meadow crossroads, riding Briar past the lit
  // great lantern, windmill behind, inn and villagers in frame, route glowing east.
  for (const id of ['meadow', 'brinehaven']) state.lit[id] = true;
  state.discovered.brinehaven = true;
  state.questIndex = 5; state.questsDone = 5;
  const lantern = landmarkByName('Great Lantern of Ember Meadow');
  p.x = lantern.x + 230; p.y = lantern.y + 85; p.angle = 2.85;
  p.coins = 128; p.shards = 5;
  const briar = state.mounts[0];
  briar.x = p.x; briar.y = p.y; briar.angle = p.angle;
  state.riding = 0;
  state.dayT = 0.45;
  settle(state, 1.4);
  p.angle = 2.85; briar.angle = 2.85; briar.x = p.x; briar.y = p.y;
  state.banner = null; state.toast = null; state.floaters = [];
}
