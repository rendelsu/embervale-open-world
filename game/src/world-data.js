// The valley itself, as data: 9 districts, 36 landmarks, 24 quests, 18 named people,
// 6 rideable mounts and carts. Every number in the entry title is counted from these lists.
import { WORLD } from './config.js';

// District grid positions are (column,row) in a 3x3 valley; each district is 1600x1200.
export const DISTRICTS = [
  { id: 'frostspire', name: 'Frostspire Peaks', col: 0, row: 0, ground: '#dfe9f2', ground2: '#c3d4e6', accent: '#7fb2d9', weather: 'snow', blurb: 'Thin air, thick silence, sled tracks.' },
  { id: 'pinewatch', name: 'Pinewatch Forest', col: 1, row: 0, ground: '#3e6b46', ground2: '#33593b', accent: '#8fd18b', weather: 'clear', blurb: 'Old pines lean over the north road.' },
  { id: 'mirrorlake', name: 'Mirror Lake', col: 2, row: 0, ground: '#7fae7a', ground2: '#6d9c6c', accent: '#bfe8ff', weather: 'clear', blurb: 'The lake keeps a second sky.' },
  { id: 'saltflats', name: 'The Saltflats', col: 0, row: 1, ground: '#e8d9b0', ground2: '#dcc491', accent: '#c98f4e', weather: 'clear', blurb: 'White ground, red rock, long shadows.' },
  { id: 'meadow', name: 'Ember Meadow', col: 1, row: 1, ground: '#79b657', ground2: '#68a34a', accent: '#ffd166', weather: 'clear', blurb: 'Crossroads of the whole valley.' },
  { id: 'brinehaven', name: 'Brinehaven Port', col: 2, row: 1, ground: '#9db38a', ground2: '#8aa276', accent: '#4e9bb5', weather: 'clear', blurb: 'Gulls, tar, and lantern oil by the barrel.' },
  { id: 'mistfen', name: 'Mistfen Marsh', col: 0, row: 2, ground: '#5d7a63', ground2: '#4e6a55', accent: '#a8c8b8', weather: 'fog', blurb: 'Boardwalks over black water.' },
  { id: 'bloomfields', name: 'Bloomfields', col: 1, row: 2, ground: '#8fbf6a', ground2: '#7cae58', accent: '#ff9ecb', weather: 'petals', blurb: 'A million flowers, one beekeeper.' },
  { id: 'ruins', name: 'Sunken Ruins', col: 2, row: 2, ground: '#a89a7c', ground2: '#978a6c', accent: '#d9b36c', weather: 'clear', blurb: 'The old road-builders are still here. Sort of.' },
];

export function districtRect(d) {
  return { x: d.col * WORLD.districtW, y: d.row * WORLD.districtH, w: WORLD.districtW, h: WORLD.districtH };
}
export function districtCenter(d) {
  return { x: d.col * WORLD.districtW + WORLD.districtW / 2, y: d.row * WORLD.districtH + WORLD.districtH / 2 };
}
export function districtAt(x, y) {
  const col = Math.max(0, Math.min(2, Math.floor(x / WORLD.districtW)));
  const row = Math.max(0, Math.min(2, Math.floor(y / WORLD.districtH)));
  return DISTRICTS[row * 3 + col];
}
export function districtById(id) { return DISTRICTS.find((d) => d.id === id); }

// 36 landmarks, four per district. kind picks the drawing; dx/dy offset from district centre.
// The first landmark of each district is its Great Lantern: light it and its roads glow.
export const LANDMARKS = [
  ['frostspire', 'Great Lantern of Frostspire', 'lantern', 0, 120], ['frostspire', 'The Listening Peak', 'peak', -420, -300],
  ['frostspire', 'Sledmaster Hut', 'hut', 430, 260], ['frostspire', 'Frozen Bell Arch', 'arch', -380, 330],
  ['pinewatch', 'Great Lantern of Pinewatch', 'lantern', 0, 140], ['pinewatch', 'Mother Pine', 'bigtree', -460, -260],
  ['pinewatch', 'Ranger Lookout', 'tower', 470, -210], ['pinewatch', 'Stag Stones', 'stones', 360, 360],
  ['mirrorlake', 'Great Lantern of Mirror Lake', 'lantern', -260, 260], ['mirrorlake', 'The Still Jetty', 'jetty', 420, -140],
  ['mirrorlake', 'Heron Shrine', 'shrine', -480, -320], ['mirrorlake', 'Drowned Chapel', 'chapel', 300, 380],
  ['saltflats', 'Great Lantern of the Saltflats', 'lantern', 120, 60], ['saltflats', 'Red Mesa Watch', 'mesa', -480, -300],
  ['saltflats', 'Camel Rest', 'camp', 460, 300], ['saltflats', 'The Singing Crack', 'crack', -300, 380],
  ['meadow', 'Great Lantern of Ember Meadow', 'lantern', 0, -60], ['meadow', 'Windmill of Wren', 'windmill', -520, -330],
  ['meadow', 'Crossroads Inn', 'inn', 330, 210], ['meadow', 'The Old Milestone', 'milestone', -260, 420],
  ['brinehaven', 'Great Lantern of Brinehaven', 'lantern', -180, 40], ['brinehaven', 'Harbour Lighthouse', 'lighthouse', 560, -330],
  ['brinehaven', 'Fishmarket Row', 'market', 240, 300], ['brinehaven', 'The Tide Bell', 'bell', 520, 330],
  ['mistfen', 'Great Lantern of Mistfen', 'lantern', 60, -40], ['mistfen', 'Ferryman Boardwalk', 'boardwalk', -460, 300],
  ['mistfen', 'Witchlight Hollow', 'hollow', 470, -300], ['mistfen', 'The Sunken Cart', 'wreck', 330, 390],
  ['bloomfields', 'Great Lantern of the Bloomfields', 'lantern', 0, 60], ['bloomfields', 'Beehive Terraces', 'hives', -500, -280],
  ['bloomfields', 'Petal Mill', 'windmill', 500, -240], ['bloomfields', 'The Perfumer Garden', 'garden', 380, 360],
  ['ruins', 'Great Lantern of the Ruins', 'lantern', -120, -80], ['ruins', 'Broken Aqueduct', 'aqueduct', 420, -320],
  ['ruins', 'Hall of Road-Builders', 'hall', -470, 320], ['ruins', 'The Ninth Gate', 'gate', 480, 340],
].map(([district, name, kind, dx, dy], i) => {
  const c = districtCenter(districtById(district));
  return { index: i, district, name, kind, x: c.x + dx, y: c.y + dy, great: kind === 'lantern' };
});
export function landmarkByName(name) { return LANDMARKS.find((l) => l.name === name); }

// 18 named people, two per district, each with a voice and a reason to exist.
export const PEOPLE = [
  ['frostspire', 'Sella the Sledmaster', '#7fb2d9', -300, 300, 'My sled is faster than your regrets. Borrow it, bring it back.'],
  ['frostspire', 'Old Bram', '#cfd6e8', 260, -180, 'The bell froze mid-ring in my grandfather\'s day. Still listening.'],
  ['pinewatch', 'Ranger Ilse', '#8fd18b', 380, 120, 'Wardens haunt the dark roads. Light them and they thin out.'],
  ['pinewatch', 'Pell the Poacher', '#5d8a5d', -380, 260, 'I only poach fallen branches. Mostly. Mind the stag stones.'],
  ['mirrorlake', 'Nia of the Jetty', '#bfe8ff', 330, -60, 'Take my skiff. The lake is quicker than the shore, and kinder.'],
  ['mirrorlake', 'Brother Fen', '#9db8d2', -420, 180, 'The chapel drowned politely. It still rings on still mornings.'],
  ['saltflats', 'Yusra the Camel-keeper', '#e0a458', 380, 220, 'Juniper crosses the flats like they owe her money. Ride gentle.'],
  ['saltflats', 'Mesa Jack', '#c98f4e', -420, -140, 'Salt in your boots, sun in your eyes, road under you. Perfect.'],
  ['meadow', 'Wren the Miller', '#ffd166', -430, -240, 'Every road in the valley starts at my windmill. Or ends there.'],
  ['meadow', 'Innkeeper Marta', '#ff9a6b', 260, 300, 'Soup, beds, and the valley\'s best gossip. In that order.'],
  ['brinehaven', 'Captain Odo', '#4e9bb5', 430, 180, 'Lantern oil, rope, dried fish. The port sells what roads need.'],
  ['brinehaven', 'Liss the Lamplighter', '#ffd166', -300, 260, 'Nine great lanterns, one valley. I lit three before I retired.'],
  ['mistfen', 'Ferryman Cobb', '#a8c8b8', -380, 220, 'Boardwalk\'s safe if you keep to it. The mist charges extra.'],
  ['mistfen', 'Auntie Morv', '#8fae9d', 400, -220, 'Witchlights are just lost lanterns, dear. Mostly.'],
  ['bloomfields', 'Beekeeper Sana', '#ff9ecb', -420, -180, 'My bees know every flower by name. I know most of them.'],
  ['bloomfields', 'Perfumer Theo', '#ffb3d9', 310, 300, 'Nine districts, nine scents. I am still missing the marsh.'],
  ['ruins', 'Archivist Vey', '#d9b36c', -380, 240, 'The road-builders left nine gates and no instructions. Typical.'],
  ['ruins', 'Digger Rue', '#b8a888', 390, 260, 'Everything here is buried twice: once in earth, once in story.'],
].map(([district, name, colour, dx, dy, line], i) => {
  const c = districtCenter(districtById(district));
  return { index: i, district, name, colour, x: c.x + dx, y: c.y + dy, line, homeX: c.x + dx, homeY: c.y + dy, phase: i * 1.7 };
});
export function personByName(name) { return PEOPLE.find((p) => p.name === name); }

// 6 rideable mounts and carts, each with its own speed and ground it loves.
export const MOUNTS = [
  { name: 'Briar, a meadow horse', kind: 'horse', district: 'meadow', dx: 150, dy: 330, speed: 470, colour: '#8a5a3b', note: 'Fast on roads, faster lit ones.' },
  { name: 'The Crossroads Cart', kind: 'cart', district: 'meadow', dx: -180, dy: 300, speed: 380, colour: '#a8763e', note: 'Slow, steady, carries everything.' },
  { name: 'Juniper, a salt camel', kind: 'camel', district: 'saltflats', dx: 430, dy: 360, speed: 430, colour: '#d9a960', note: 'Never hurried, never lost.' },
  { name: 'Sella\'s snow sled', kind: 'sled', district: 'frostspire', dx: -240, dy: 380, speed: 520, colour: '#b5533c', note: 'Downhill in every direction, somehow.' },
  { name: 'Nia\'s lake skiff', kind: 'boat', district: 'mirrorlake', dx: 470, dy: -60, speed: 450, colour: '#7a4a2b', note: 'Rows the river and the lake alike.' },
  { name: 'The Brinehaven dray', kind: 'cart', district: 'brinehaven', dx: 140, dy: 420, speed: 400, colour: '#5d7a8a', note: 'Built for barrels and bad roads.' },
].map((m, i) => {
  const c = districtCenter(districtById(m.district));
  return { ...m, index: i, x: c.x + m.dx, y: c.y + m.dy, angle: 0 };
});

// 24 quests in one long road-story. kind: light | visit | talk | collect | defeat | deliver.
export const QUESTS = [
  ['Light the Meadow', 'light', 'meadow', 30, 'Light the Great Lantern of Ember Meadow.'],
  ['Word from the Miller', 'talk', 'Wren the Miller', 20, 'Ask Wren about the dead roads.'],
  ['Shards on the Crossroads', 'collect', '5', 25, 'Gather 5 ember shards scattered by the roads.'],
  ['The Port Road', 'light', 'brinehaven', 40, 'Ride east and light Brinehaven\'s great lantern.'],
  ['Oil for the Lamplighter', 'talk', 'Liss the Lamplighter', 25, 'Liss retired after three lanterns. Ask why.'],
  ['North into Pines', 'light', 'pinewatch', 45, 'Light Pinewatch and open the forest road.'],
  ['Wardens of the Dark', 'defeat', '3', 50, 'Drive off 3 road wardens with your lantern-swing.'],
  ['The Mother Pine', 'visit', 'Mother Pine', 30, 'Stand beneath the oldest tree in the valley.'],
  ['Salt and Sun', 'light', 'saltflats', 50, 'Cross west and light the Saltflats lantern.'],
  ['A Camel Named Juniper', 'talk', 'Yusra the Camel-keeper', 30, 'Meet Yusra at the Camel Rest.'],
  ['The Listening Peak', 'visit', 'The Listening Peak', 40, 'Climb to the peak that hears the frozen bell.'],
  ['Frostspire\'s Flame', 'light', 'frostspire', 60, 'Light the highest lantern in the valley.'],
  ['Still Water', 'light', 'mirrorlake', 55, 'Light Mirror Lake and wake the second sky.'],
  ['The Drowned Chapel', 'visit', 'Drowned Chapel', 35, 'Find the chapel the lake kept.'],
  ['Mist and Boardwalks', 'light', 'mistfen', 60, 'Light Mistfen, where the road walks on water.'],
  ['Witchlights', 'collect', '8', 45, 'Gather 8 more ember shards from the marsh dark.'],
  ['A Million Flowers', 'light', 'bloomfields', 55, 'Light the Bloomfields lantern among the petals.'],
  ['Honey for Marta', 'deliver', 'Innkeeper Marta', 40, 'Carry Sana\'s honey back to the Crossroads Inn.'],
  ['The Ninth Gate', 'visit', 'The Ninth Gate', 50, 'Find the last gate of the road-builders.'],
  ['Ruins of the Builders', 'light', 'ruins', 80, 'Light the final great lantern in the Sunken Ruins.'],
  ['Nine Roads Burning', 'defeat', '5', 70, 'The wardens gather where roads end. Drive off 5.'],
  ['The Archivist\'s Question', 'talk', 'Archivist Vey', 40, 'Vey has read every stone. Ask what they say.'],
  ['A Perfume of Nine Districts', 'deliver', 'Perfumer Theo', 60, 'Bring Theo the marsh scent he is missing.'],
  ['The Valley Opens', 'visit', 'Great Lantern of Ember Meadow', 150, 'Return home: every road lit, the whole valley open.'],
].map(([title, kind, target, reward, text], i) => ({ index: i, title, kind, target, reward, text }));

export const SHOP = [
  { id: 'potion', name: 'Ember tonic', price: 25, note: 'Restore 60 HP (key 1)' },
  { id: 'boots', name: 'Roadwalker boots', price: 90, note: '+12% walk and sprint speed' },
  { id: 'lantern', name: 'Bright lantern glass', price: 120, note: 'Wider light, stronger swing' },
  { id: 'saddle', name: 'Valley saddle', price: 140, note: '+15% mount speed' },
];

// Roads: every district centre joined to its grid neighbours, plus two old diagonals.
// A road glows once both its districts are lit: that is the route the map shows opening.
export const ROADS = (() => {
  const roads = [];
  for (const d of DISTRICTS) {
    if (d.col < 2) roads.push([d.id, DISTRICTS[d.row * 3 + d.col + 1].id]);
    if (d.row < 2) roads.push([d.id, DISTRICTS[(d.row + 1) * 3 + d.col].id]);
  }
  roads.push(['frostspire', 'meadow'], ['meadow', 'ruins']);
  return roads;
})();

// The river: from Mirror Lake south through Brinehaven to the marsh edge. Bridges where roads cross.
export const RIVER = [
  [4380, 420], [4250, 900], [4350, 1350], [4200, 1800], [4320, 2250], [4150, 2700], [4250, 3200], [4100, 3600],
];
export const BRIDGES = [[4280, 1520], [4260, 2420]];
