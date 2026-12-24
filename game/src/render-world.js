// Painting the valley: district ground, glowing roads, river and bridges, scenery,
// landmarks, people, mounts, wardens, day-night light and weather.
import { VIEW, WORLD } from './config.js';
import { BRIDGES, DISTRICTS, LANDMARKS, RIVER, ROADS, districtById, districtCenter } from './world-data.js';

export function cameraFor(state) {
  const p = state.player;
  const lead = 90;
  const cx = Math.max(VIEW.width / 2, Math.min(WORLD.width - VIEW.width / 2, p.x + Math.cos(p.angle) * lead));
  const cy = Math.max(VIEW.height / 2, Math.min(WORLD.height - VIEW.height / 2, p.y + Math.sin(p.angle) * lead));
  return { x: cx - VIEW.width / 2, y: cy - VIEW.height / 2 };
}

function roadPath(ctx, a, b, cam) {
  const ca = districtCenter(districtById(a));
  const cb = districtCenter(districtById(b));
  const mx = (ca.x + cb.x) / 2 + ((a.length * 37 + b.length * 91) % 220) - 110;
  const my = (ca.y + cb.y) / 2 + ((a.length * 53 + b.length * 29) % 180) - 90;
  ctx.beginPath();
  ctx.moveTo(ca.x - cam.x, ca.y - cam.y);
  ctx.quadraticCurveTo(mx - cam.x, my - cam.y, cb.x - cam.x, cb.y - cam.y);
}

function drawGround(ctx, state, cam) {
  for (const d of DISTRICTS) {
    const x = d.col * WORLD.districtW - cam.x;
    const y = d.row * WORLD.districtH - cam.y;
    if (x > VIEW.width || y > VIEW.height || x + WORLD.districtW < 0 || y + WORLD.districtH < 0) continue;
    const grad = ctx.createLinearGradient(x, y, x + WORLD.districtW, y + WORLD.districtH);
    grad.addColorStop(0, d.ground);
    grad.addColorStop(1, d.ground2);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, WORLD.districtW, WORLD.districtH);
  }
  for (const patch of state.patches) {
    const x = patch.x - cam.x; const y = patch.y - cam.y;
    if (x < -300 || y < -200 || x > VIEW.width + 300 || y > VIEW.height + 200) continue;
    ctx.fillStyle = patch.tone > 0.5 ? 'rgba(255,255,240,0.045)' : 'rgba(20,40,20,0.05)';
    ctx.beginPath(); ctx.ellipse(x, y, patch.rx, patch.ry, patch.tone * 3, 0, 6.29); ctx.fill();
  }
  // District name carved faintly into the land itself.
  ctx.textAlign = 'center';
  for (const d of DISTRICTS) {
    const c = districtCenter(d);
    const x = c.x - cam.x; const y = c.y - 430 - cam.y;
    if (x < -400 || x > VIEW.width + 400 || y < -60 || y > VIEW.height + 60) continue;
    ctx.font = '700 44px Georgia, serif';
    ctx.fillStyle = 'rgba(255,250,235,0.20)';
    ctx.fillText(d.name.toUpperCase(), x, y);
  }
}

function drawRoadsAndRiver(ctx, state, cam) {
  ctx.lineCap = 'round';
  for (const [a, b] of ROADS) {
    const lit = state.lit[a] && state.lit[b];
    roadPath(ctx, a, b, cam);
    ctx.strokeStyle = 'rgba(84,62,40,0.55)'; ctx.lineWidth = 46; ctx.stroke();
    roadPath(ctx, a, b, cam);
    ctx.strokeStyle = lit ? '#e8c98a' : '#c9b18a'; ctx.lineWidth = 34; ctx.stroke();
    if (lit) {
      roadPath(ctx, a, b, cam);
      ctx.strokeStyle = 'rgba(255,180,84,0.85)'; ctx.lineWidth = 7;
      ctx.setLineDash([26, 20]); ctx.lineDashOffset = -state.time * 60; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Mirror Lake itself, holding its second sky.
  const lakeX = 4250 - cam.x; const lakeY = 520 - cam.y;
  if (lakeX > -520 && lakeY > -400 && lakeX < VIEW.width + 520 && lakeY < VIEW.height + 400) {
    ctx.fillStyle = '#4e93bd';
    ctx.beginPath(); ctx.ellipse(lakeX, lakeY, 440, 308, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#5da8cf';
    ctx.beginPath(); ctx.ellipse(lakeX, lakeY, 408, 278, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(230,248,255,0.5)';
    ctx.beginPath(); ctx.ellipse(lakeX - 110, lakeY - 80, 230, 110, -0.3, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i += 1) {
      const wy = lakeY - 150 + i * 72;
      const wx = lakeX + Math.sin(state.time * 0.9 + i * 1.7) * 46;
      ctx.beginPath(); ctx.ellipse(wx, wy, 90 - i * 9, 13, 0, 0.2, 2.9); ctx.stroke();
    }
  }
  // River over the roads, bridges back over the river.
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x - cam.x, y - cam.y); else ctx.lineTo(x - cam.x, y - cam.y); });
  ctx.strokeStyle = '#3f7fa8'; ctx.lineWidth = 118; ctx.stroke();
  ctx.strokeStyle = '#5da8cf'; ctx.lineWidth = 92; ctx.stroke();
  ctx.strokeStyle = 'rgba(220,245,255,0.5)'; ctx.lineWidth = 8;
  ctx.setLineDash([40, 56]); ctx.lineDashOffset = -state.time * 46; ctx.stroke(); ctx.setLineDash([]);
  for (const [bx, by] of BRIDGES) {
    const x = bx - cam.x; const y = by - cam.y;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-95, -30, 190, 60);
    ctx.fillStyle = '#a87c48';
    for (let i = -4; i <= 4; i += 1) ctx.fillRect(i * 21 - 8, -30, 15, 60);
    ctx.fillStyle = '#6e4c28'; ctx.fillRect(-95, -38, 190, 9); ctx.fillRect(-95, 29, 190, 9);
    ctx.restore();
  }
  // Road lantern posts: dark until their road is lit, then a string of small suns.
  for (const post of state.posts) {
    const x = post.x - cam.x; const y = post.y - cam.y;
    if (x < -60 || y < -80 || x > VIEW.width + 60 || y > VIEW.height + 60) continue;
    const lit = state.lit[post.a] && state.lit[post.b];
    ctx.fillStyle = '#4a3826'; ctx.fillRect(x - 3, y - 34, 6, 36);
    if (lit) {
      const glow = ctx.createRadialGradient(x, y - 42, 2, x, y - 42, 58);
      glow.addColorStop(0, 'rgba(255,190,90,0.75)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 42, 58, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffd98a' : '#5a6274';
    ctx.beginPath(); ctx.arc(x, y - 42, 8, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#33261a'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(20,26,18,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.36, 0, 0, 6.29); ctx.fill();
}

function drawProp(ctx, prop, cam, time) {
  const x = prop.x - cam.x; const y = prop.y - cam.y;
  if (x < -160 || y < -220 || x > VIEW.width + 160 || y > VIEW.height + 160) return;
  const s = prop.s;
  const sway = Math.sin(time * 1.3 + prop.x * 0.01) * 2;
  shadow(ctx, x, y + 6 * s, 30 * s);
  if (prop.kind === 'pine' || prop.kind === 'pineSnow') {
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 5 * s, y - 26 * s, 10 * s, 30 * s);
    const greens = prop.kind === 'pineSnow' ? ['#4d7a72', '#5d8a7e', '#e8f2f8'] : ['#2c5a38', '#35704a', '#41855a'];
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = greens[i];
      const w = (52 - i * 13) * s; const top = y - (96 - i * 4) * s + i * 26 * s;
      ctx.beginPath();
      ctx.moveTo(x + sway * i * 0.4, top);
      ctx.lineTo(x - w / 2, top + 52 * s); ctx.lineTo(x + w / 2, top + 52 * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (prop.kind === 'oak' || prop.kind === 'willow') {
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(x - 7 * s, y - 34 * s, 14 * s, 38 * s);
    const leaf = prop.kind === 'willow' ? '#7fae6a' : '#4c8a44';
    for (const [ox, oy, r] of [[-22, -58, 28], [22, -58, 28], [0, -80, 33], [0, -48, 30]]) {
      ctx.fillStyle = leaf;
      ctx.beginPath(); ctx.arc(x + ox * s + sway, y + oy * s, r * s, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,220,0.20)';
    ctx.beginPath(); ctx.arc(x - 10 * s + sway, y - 76 * s, 18 * s, 0, 6.29); ctx.fill();
  } else if (prop.kind === 'deadTree') {
    ctx.strokeStyle = '#4c4238'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway, y - 74 * s);
    ctx.moveTo(x + sway * 0.6, y - 46 * s); ctx.lineTo(x - 34 * s, y - 78 * s);
    ctx.moveTo(x + sway * 0.8, y - 58 * s); ctx.lineTo(x + 36 * s, y - 90 * s); ctx.stroke();
  } else if (prop.kind === 'house') {
    const w = 104 * s; const h = 74 * s;
    ctx.fillStyle = prop.tone > 0.5 ? '#f2e2c4' : '#e8d3ae';
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = ['#b5533c', '#8a5a8e', '#4e7a9b', '#c98f4e'][Math.floor(prop.tone * 4) % 4];
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 14 * s, y - h); ctx.lineTo(x, y - h - 48 * s); ctx.lineTo(x + w / 2 + 14 * s, y - h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(x - 11 * s, y - 40 * s, 22 * s, 40 * s);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x - w / 2 + 14 * s, y - h + 18 * s, 18 * s, 18 * s);
    ctx.fillRect(x + w / 2 - 32 * s, y - h + 18 * s, 18 * s, 18 * s);
    ctx.strokeStyle = 'rgba(90,64,40,0.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(x - w / 2 + 14 * s, y - h + 18 * s, 18 * s, 18 * s);
    ctx.strokeRect(x + w / 2 - 32 * s, y - h + 18 * s, 18 * s, 18 * s);
  } else if (prop.kind === 'rock' || prop.kind === 'rockRed' || prop.kind === 'rubble') {
    ctx.fillStyle = prop.kind === 'rockRed' ? '#b06a48' : '#8d94a0';
    ctx.beginPath();
    ctx.moveTo(x - 34 * s, y); ctx.lineTo(x - 18 * s, y - 34 * s); ctx.lineTo(x + 12 * s, y - 46 * s);
    ctx.lineTo(x + 36 * s, y - 12 * s); ctx.lineTo(x + 30 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(x - 18 * s, y - 34 * s); ctx.lineTo(x + 12 * s, y - 46 * s); ctx.lineTo(x + 6 * s, y - 18 * s); ctx.closePath(); ctx.fill();
  } else if (prop.kind === 'flower') {
    const cols = ['#ff9ecb', '#ffd166', '#c39bff', '#ffffff', '#ff8a7a'];
    for (let i = 0; i < 11; i += 1) {
      const a = i * 2.4 + prop.tone * 6;
      const rr = (8 + ((i * 37) % 26)) * s;
      const fx = x + Math.cos(a) * rr; const fy = y + Math.sin(a) * rr * 0.55;
      ctx.fillStyle = cols[(i + Math.floor(prop.tone * 5)) % cols.length];
      ctx.beginPath(); ctx.arc(fx, fy - 6 * s, 6.5 * s, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(fx, fy - 6 * s, 2.4 * s, 0, 6.29); ctx.fill();
    }
  } else if (prop.kind === 'cactus') {
    ctx.fillStyle = '#4c8a5a';
    ctx.beginPath(); ctx.ellipse(x, y - 40 * s, 15 * s, 44 * s, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 26 * s, y - 44 * s, 9 * s, 24 * s, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 26 * s, y - 56 * s, 9 * s, 28 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ff9ecb'; ctx.beginPath(); ctx.arc(x, y - 86 * s, 7 * s, 0, 6.29); ctx.fill();
  } else if (prop.kind === 'pillar') {
    ctx.fillStyle = '#cfc3a4'; ctx.fillRect(x - 14 * s, y - 92 * s, 28 * s, 92 * s);
    ctx.fillStyle = '#b8a888'; ctx.fillRect(x - 20 * s, y - 104 * s, 40 * s, 14 * s); ctx.fillRect(x - 20 * s, y - 12 * s, 40 * s, 12 * s);
    ctx.strokeStyle = 'rgba(110,96,70,0.7)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(x - 14 * s, y - i * 24 * s); ctx.lineTo(x + 14 * s, y - i * 24 * s); ctx.stroke(); }
  } else if (prop.kind === 'reed' || prop.kind === 'mushroom' || prop.kind === 'haystack' || prop.kind === 'crate'
    || prop.kind === 'barrel' || prop.kind === 'hive' || prop.kind === 'fence' || prop.kind === 'bones' || prop.kind === 'shardRock') {
    if (prop.kind === 'reed') {
      ctx.strokeStyle = '#6d9c6c'; ctx.lineWidth = 4 * s;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath(); ctx.moveTo(x + i * 10 * s, y);
        ctx.quadraticCurveTo(x + i * 13 * s + sway, y - 34 * s, x + i * 16 * s + sway * 2, y - 58 * s); ctx.stroke();
      }
    } else if (prop.kind === 'mushroom') {
      ctx.fillStyle = '#e8dcc4'; ctx.fillRect(x - 5 * s, y - 20 * s, 10 * s, 20 * s);
      ctx.fillStyle = '#c5534a'; ctx.beginPath(); ctx.ellipse(x, y - 22 * s, 24 * s, 14 * s, 0, 3.14, 6.29); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 9 * s, y - 28 * s, 3.4 * s, 0, 6.29); ctx.arc(x + 8 * s, y - 24 * s, 2.6 * s, 0, 6.29); ctx.fill();
    } else if (prop.kind === 'haystack') {
      ctx.fillStyle = '#e3c46a'; ctx.beginPath(); ctx.ellipse(x, y - 22 * s, 42 * s, 30 * s, 0, 3.14, 6.29); ctx.fill();
      ctx.strokeStyle = '#c9a84e'; ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(x + i * 16 * s, y - 46 * s); ctx.lineTo(x + i * 20 * s, y); ctx.stroke(); }
    } else if (prop.kind === 'crate') {
      ctx.fillStyle = '#a8763e'; ctx.fillRect(x - 24 * s, y - 44 * s, 48 * s, 44 * s);
      ctx.strokeStyle = '#7a5528'; ctx.lineWidth = 4; ctx.strokeRect(x - 24 * s, y - 44 * s, 48 * s, 44 * s);
      ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 44 * s); ctx.lineTo(x + 24 * s, y); ctx.stroke();
    } else if (prop.kind === 'barrel') {
      ctx.fillStyle = '#8a6238'; ctx.beginPath(); ctx.ellipse(x, y - 24 * s, 20 * s, 26 * s, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, y - 36 * s, 20 * s, 7 * s, 0, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y - 12 * s, 20 * s, 7 * s, 0, 0, 6.29); ctx.stroke();
    } else if (prop.kind === 'hive') {
      ctx.fillStyle = '#f2c94c';
      for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.ellipse(x, y - 14 * s - i * 18 * s, (26 - i * 5) * s, 13 * s, 0, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#5d4020'; ctx.beginPath(); ctx.arc(x, y - 16 * s, 5 * s, 0, 6.29); ctx.fill();
    } else if (prop.kind === 'fence') {
      ctx.fillStyle = '#8a6a44';
      for (let i = -2; i <= 2; i += 1) ctx.fillRect(x + i * 26 * s - 4 * s, y - 38 * s, 8 * s, 38 * s);
      ctx.fillRect(x - 62 * s, y - 32 * s, 124 * s, 7 * s); ctx.fillRect(x - 62 * s, y - 16 * s, 124 * s, 7 * s);
    } else if (prop.kind === 'bones') {
      ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath(); ctx.moveTo(x - 30 * s, y - i * 6 * s);
        ctx.quadraticCurveTo(x, y - 44 * s - i * 4 * s, x + 32 * s, y - i * 6 * s); ctx.stroke();
      }
    } else { // shardRock: a crystal that hums with ember light
      ctx.fillStyle = '#7a6a9b';
      ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.lineTo(x - 4 * s, y - 58 * s); ctx.lineTo(x + 14 * s, y - 30 * s); ctx.lineTo(x + 22 * s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,170,80,0.85)';
      ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 58 * s); ctx.lineTo(x + 6 * s, y - 26 * s); ctx.lineTo(x - 8 * s, y - 22 * s); ctx.closePath(); ctx.fill();
    }
  }
}

function drawLandmark(ctx, state, l, cam) {
  const x = l.x - cam.x; const y = l.y - cam.y;
  if (x < -260 || y < -340 || x > VIEW.width + 260 || y > VIEW.height + 200) return;
  const time = state.time;
  shadow(ctx, x, y + 8, l.great ? 64 : 78);
  if (l.kind === 'lantern') {
    const lit = state.lit[l.district];
    if (lit) {
      const glow = ctx.createRadialGradient(x, y - 180, 10, x, y - 180, 300);
      glow.addColorStop(0, 'rgba(255,190,90,0.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 180, 300, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,180,84,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y + 4, 120 + Math.sin(time * 2) * 8, 34, 0, 0, 6.29); ctx.stroke();
    }
    ctx.fillStyle = '#6a5a48'; ctx.fillRect(x - 52, y - 26, 104, 28); // stone base
    ctx.fillStyle = '#4a3826'; ctx.fillRect(x - 12, y - 150, 24, 128); // post
    ctx.strokeStyle = '#33261a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 52, y - 48); ctx.lineTo(x, y - 120); ctx.lineTo(x + 52, y - 48); ctx.stroke();
    // The great glass itself.
    const flicker = lit ? 1 + Math.sin(time * 7 + l.index) * 0.08 : 1;
    ctx.fillStyle = lit ? '#ffab4a' : '#46506a';
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 152); ctx.lineTo(x + 36, y - 152); ctx.lineTo(x + 25, y - 208); ctx.lineTo(x - 25, y - 208);
    ctx.closePath(); ctx.fill();
    if (lit) {
      ctx.fillStyle = `rgba(255,243,208,${0.95 * flicker})`;
      ctx.beginPath(); ctx.ellipse(x, y - 178, 9, 16 * flicker, 0, 0, 6.29); ctx.fill();
    }
    ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#8a3b2e';
    ctx.beginPath(); ctx.moveTo(x - 54, y - 208); ctx.lineTo(x, y - 246); ctx.lineTo(x + 54, y - 208); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, y - 252, 8, 0, 6.29); ctx.fill();
  } else if (l.kind === 'windmill') {
    ctx.fillStyle = '#f2e2c4';
    ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x - 34, y - 190); ctx.lineTo(x + 34, y - 190); ctx.lineTo(x + 52, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5533c';
    ctx.beginPath(); ctx.moveTo(x - 48, y - 188); ctx.lineTo(x, y - 248); ctx.lineTo(x + 48, y - 188); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(x - 14, y - 52, 28, 52);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 11, y - 140, 22, 26);
    ctx.save(); ctx.translate(x, y - 196); ctx.rotate(time * 0.55 + l.index);
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(250,244,226,0.95)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -128); ctx.lineTo(44, -128); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#5d4020'; ctx.beginPath(); ctx.arc(x, y - 196, 11, 0, 6.29); ctx.fill();
  } else if (l.kind === 'lighthouse' || l.kind === 'tower') {
    const h = l.kind === 'lighthouse' ? 280 : 210;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? '#f4ecd8' : '#c5534a';
      const w0 = 62 - i * 7; const w1 = 62 - (i + 1) * 7;
      ctx.beginPath();
      ctx.moveTo(x - w0, y - i * (h / 5)); ctx.lineTo(x - w1, y - (i + 1) * (h / 5));
      ctx.lineTo(x + w1, y - (i + 1) * (h / 5)); ctx.lineTo(x + w0, y - i * (h / 5));
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#33261a'; ctx.fillRect(x - 34, y - h - 16, 68, 16);
    const beam = Math.sin(time * 0.7) * 0.5;
    if (l.kind === 'lighthouse') {
      ctx.save(); ctx.translate(x, y - h - 34); ctx.rotate(beam);
      const g = ctx.createLinearGradient(0, 0, 420, 0);
      g.addColorStop(0, 'rgba(255,230,160,0.5)'); g.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(420, -52); ctx.lineTo(420, 52); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - h - 34, 17, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#33261a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#8a3b2e';
    ctx.beginPath(); ctx.moveTo(x - 36, y - h - 48); ctx.lineTo(x, y - h - 92); ctx.lineTo(x + 36, y - h - 48); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'inn' || l.kind === 'market' || l.kind === 'hall' || l.kind === 'chapel' || l.kind === 'hut' || l.kind === 'camp') {
    const w = l.kind === 'hall' ? 230 : 180; const h = l.kind === 'chapel' ? 130 : 108;
    ctx.fillStyle = l.kind === 'chapel' ? '#cfd6e0' : '#f2e2c4';
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = l.kind === 'market' ? '#4e9bb5' : '#b5533c';
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 22, y - h); ctx.lineTo(x, y - h - 74); ctx.lineTo(x + w / 2 + 22, y - h); ctx.closePath(); ctx.fill();
    if (l.kind === 'chapel') {
      ctx.fillStyle = '#8d94a0'; ctx.fillRect(x - 20, y - h - 150, 40, 92);
      ctx.fillStyle = '#5d6a7a';
      ctx.beginPath(); ctx.moveTo(x - 30, y - h - 148); ctx.lineTo(x, y - h - 208); ctx.lineTo(x + 30, y - h - 148); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, y - h - 112, 13, 0, 6.29); ctx.fill();
    }
    if (l.kind === 'market') {
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = ['#e5534b', '#f2c94c', '#4e9bb5', '#7ee2a0'][i];
        ctx.beginPath();
        ctx.moveTo(x - w / 2 + i * (w / 4), y - 58); ctx.lineTo(x - w / 2 + (i + 0.5) * (w / 4), y - 92);
        ctx.lineTo(x - w / 2 + (i + 1) * (w / 4), y - 58); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(x - 17, y - 62, 34, 62);
    ctx.fillStyle = '#ffd98a';
    for (const ox of [-w / 2 + 26, w / 2 - 52]) ctx.fillRect(x + ox, y - h + 26, 26, 30);
    if (l.kind === 'inn') {
      ctx.fillStyle = '#4a3826'; ctx.fillRect(x + 56, y - 118, 8, 70);
      ctx.fillStyle = '#8a3b2e'; ctx.fillRect(x + 40, y - 150, 74, 36);
      ctx.fillStyle = '#ffe9a8'; ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('INN', x + 77, y - 126);
    }
  } else if (l.kind === 'peak' || l.kind === 'mesa') {
    ctx.fillStyle = l.kind === 'peak' ? '#aebfd2' : '#b06a48';
    ctx.beginPath();
    ctx.moveTo(x - 210, y); ctx.lineTo(x - 60, y - 300); ctx.lineTo(x + 40, y - 210); ctx.lineTo(x + 190, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = l.kind === 'peak' ? '#ffffff' : '#c98a5e';
    ctx.beginPath(); ctx.moveTo(x - 60, y - 300); ctx.lineTo(x - 16, y - 238); ctx.lineTo(x - 44, y - 224); ctx.lineTo(x - 78, y - 244); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.moveTo(x - 60, y - 300); ctx.lineTo(x + 40, y - 210); ctx.lineTo(x + 10, y - 120); ctx.lineTo(x - 44, y - 224); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'bigtree') {
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 22, y - 150, 44, 150);
    for (const [ox, oy, r] of [[-110, -210, 92], [110, -210, 92], [0, -300, 118], [-60, -150, 76], [70, -150, 76]]) {
      ctx.fillStyle = '#2c5a38';
      ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,220,0.18)';
    ctx.beginPath(); ctx.arc(x - 40, y - 300, 62, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 7; i += 1) {
      const a = i * 0.9 + time * 0.4;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 130, y - 210 + Math.sin(a * 1.7) * 60, 4, 0, 6.29); ctx.fill();
    }
  } else if (l.kind === 'arch' || l.kind === 'gate') {
    ctx.fillStyle = l.kind === 'gate' ? '#8a7a5c' : '#b8c8d8';
    ctx.fillRect(x - 120, y - 220, 44, 220); ctx.fillRect(x + 76, y - 220, 44, 220);
    ctx.beginPath(); ctx.ellipse(x, y - 220, 142, 62, 0, 3.14, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, y - 268, 13, 0, 6.29); ctx.fill();
    if (l.kind === 'arch') { // the frozen bell
      ctx.fillStyle = '#d9b36c';
      ctx.beginPath(); ctx.moveTo(x - 26, y - 196); ctx.lineTo(x + 26, y - 196); ctx.lineTo(x + 36, y - 140); ctx.lineTo(x - 36, y - 140); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(220,240,255,0.75)';
      ctx.beginPath(); ctx.moveTo(x - 26, y - 196); ctx.lineTo(x + 4, y - 196); ctx.lineTo(x - 6, y - 140); ctx.lineTo(x - 36, y - 140); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'aqueduct') {
    ctx.fillStyle = '#b8a888';
    for (let i = -2; i <= 2; i += 1) ctx.fillRect(x + i * 110 - 18, y - 190, 36, 190);
    ctx.fillRect(x - 300, y - 226, 600, 40);
    ctx.fillStyle = '#5da8cf'; ctx.fillRect(x - 300, y - 222, 600, 12);
    ctx.strokeStyle = 'rgba(110,96,70,0.8)'; ctx.lineWidth = 4;
    for (let i = -2; i < 2; i += 1) {
      ctx.beginPath(); ctx.ellipse(x + i * 110 + 55, y - 120, 52, 72, 0, 3.14, 6.29); ctx.stroke();
    }
  } else if (l.kind === 'jetty' || l.kind === 'boardwalk') {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 30, y - 190, 60, 220);
    ctx.fillStyle = '#a87c48';
    for (let i = 0; i < 9; i += 1) ctx.fillRect(x - 30, y - 190 + i * 25, 60, 16);
    ctx.fillStyle = '#6e4c28';
    for (const ox of [-38, 30]) for (let i = 0; i < 4; i += 1) ctx.fillRect(x + ox, y - 180 + i * 58, 9, 44);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x + 44, y - 196, 9, 0, 6.29); ctx.fill();
  } else if (l.kind === 'shrine' || l.kind === 'stones' || l.kind === 'milestone' || l.kind === 'bell' || l.kind === 'hives' || l.kind === 'garden' || l.kind === 'hollow' || l.kind === 'wreck' || l.kind === 'crack') {
    if (l.kind === 'stones') {
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * 6.28;
        const sx = x + Math.cos(a) * 110; const sy = y + Math.sin(a) * 44;
        ctx.fillStyle = '#8d94a0'; ctx.fillRect(sx - 18, sy - 110, 36, 110);
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(sx - 18, sy - 110, 14, 110);
      }
    } else if (l.kind === 'shrine') {
      ctx.fillStyle = '#cfc3a4'; ctx.fillRect(x - 70, y - 60, 140, 60);
      ctx.fillStyle = '#b5533c';
      ctx.beginPath(); ctx.moveTo(x - 92, y - 96); ctx.lineTo(x, y - 156); ctx.lineTo(x + 92, y - 96); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a3826'; ctx.fillRect(x - 62, y - 96, 12, 38); ctx.fillRect(x + 50, y - 96, 12, 38);
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 82, 15, 0, 6.29); ctx.fill();
    } else if (l.kind === 'milestone') {
      ctx.fillStyle = '#b8a888';
      ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 34, y - 96); ctx.quadraticCurveTo(x, y - 138, x + 34, y - 96); ctx.lineTo(x + 34, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d4c30'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('0', x, y - 62);
      ctx.font = '700 15px Georgia, serif'; ctx.fillText('EMBERVALE', x, y - 34);
    } else if (l.kind === 'bell') {
      ctx.fillStyle = '#4a3826'; ctx.fillRect(x - 66, y - 200, 14, 200); ctx.fillRect(x + 52, y - 200, 14, 200);
      ctx.fillRect(x - 80, y - 216, 160, 18);
      ctx.fillStyle = '#d9b36c';
      ctx.beginPath(); ctx.moveTo(x - 40, y - 196); ctx.lineTo(x + 40, y - 196); ctx.lineTo(x + 56, y - 108); ctx.lineTo(x - 56, y - 108); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(x - 40, y - 196); ctx.lineTo(x - 6, y - 196); ctx.lineTo(x - 18, y - 108); ctx.lineTo(x - 56, y - 108); ctx.closePath(); ctx.fill();
    } else if (l.kind === 'hives') {
      for (let i = 0; i < 5; i += 1) {
        const hx = x - 130 + i * 64; const hy = y - (i % 2) * 26;
        ctx.fillStyle = '#f2c94c';
        for (let j = 0; j < 3; j += 1) { ctx.beginPath(); ctx.ellipse(hx, hy - 20 - j * 26, 34 - j * 7, 18, 0, 0, 6.29); ctx.fill(); }
      }
      ctx.fillStyle = '#5d4020';
      for (let i = 0; i < 8; i += 1) {
        const a = time * 2.4 + i * 0.8;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 120, y - 90 + Math.sin(a * 2.1) * 34, 4, 0, 6.29); ctx.fill();
      }
    } else if (l.kind === 'garden') {
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(x, y - 10, 170, 62, 0, 0, 6.29); ctx.stroke();
      const cols = ['#ff9ecb', '#ffd166', '#c39bff', '#ff8a7a', '#ffffff'];
      for (let i = 0; i < 26; i += 1) {
        const a = i * 2.399; const r = 26 + (i % 7) * 20;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 14 + Math.sin(a) * r * 0.36, 9, 0, 6.29); ctx.fill();
      }
    } else if (l.kind === 'hollow') {
      ctx.fillStyle = '#3c4a42';
      ctx.beginPath(); ctx.ellipse(x, y - 16, 150, 52, 0, 0, 6.29); ctx.fill();
      for (let i = 0; i < 9; i += 1) {
        const a = time * 0.8 + i * 0.7;
        const gx = x + Math.cos(a) * (60 + (i % 3) * 36);
        const gy = y - 60 + Math.sin(a * 1.6) * 34;
        const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 30);
        g.addColorStop(0, 'rgba(170,255,220,0.9)'); g.addColorStop(1, 'rgba(170,255,220,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 30, 0, 6.29); ctx.fill();
      }
    } else if (l.kind === 'wreck') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.24);
      ctx.fillStyle = '#7a5a38'; ctx.fillRect(-86, -66, 172, 62);
      ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 5; ctx.strokeRect(-86, -66, 172, 62);
      ctx.beginPath(); ctx.arc(-52, 6, 26, 0, 6.29); ctx.arc(56, 2, 26, 0, 6.29); ctx.stroke();
      ctx.restore();
    } else if (l.kind === 'crack') {
      ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 190, y + 30); ctx.lineTo(x - 70, y - 26); ctx.lineTo(x + 30, y + 16); ctx.lineTo(x + 180, y - 40); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,180,84,0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 190, y + 30); ctx.lineTo(x - 70, y - 26); ctx.lineTo(x + 30, y + 16); ctx.lineTo(x + 180, y - 40); ctx.stroke();
    }
  }
  // Name plate for landmarks near the camera, so screenshots label the world.
  const d2 = (l.x - state.player.x) ** 2 + (l.y - state.player.y) ** 2;
  if (d2 < 780 ** 2) {
    ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(l.name).width + 26;
    ctx.fillStyle = 'rgba(16,18,30,0.62)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + 18, w, 30, 15); ctx.fill();
    ctx.fillStyle = l.great ? '#ffd98a' : '#fff6e3';
    ctx.fillText(l.name, x, y + 39);
  }
}

function drawPerson(ctx, x, y, colour, phase, time, label) {
  shadow(ctx, x, y + 4, 22);
  const bob = Math.sin(time * 3 + phase) * 2;
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 10, y - 44 + bob); ctx.lineTo(x + 10, y - 44 + bob); ctx.lineTo(x + 16, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - 56 + bob, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y - 66 + bob, 17, 8, 0, 3.14, 6.29); ctx.fill();
  ctx.fillRect(x - 17, y - 68 + bob, 34, 5);
  if (label) {
    ctx.font = '600 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(16,18,30,0.6)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 104 + bob, w, 25, 12); ctx.fill();
    ctx.fillStyle = '#fff6e3'; ctx.fillText(label, x, y - 87 + bob);
  }
}

function drawMount(ctx, m, cam, time, ridden) {
  const x = m.x - cam.x; const y = m.y - cam.y;
  if (x < -200 || y < -200 || x > VIEW.width + 200 || y > VIEW.height + 200) return;
  shadow(ctx, x, y + 8, 52);
  const flip = Math.cos(m.angle) < 0 ? -1 : 1;
  const trot = ridden ? Math.sin(time * 11) * 5 : Math.sin(time * 1.6 + m.index) * 1.6;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  if (m.kind === 'horse' || m.kind === 'camel') {
    ctx.strokeStyle = m.colour; ctx.lineWidth = 11; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-34, 0], [-22, 3.14], [30, 3.14], [42, 0]]) {
      ctx.beginPath(); ctx.moveTo(lx, -34);
      ctx.lineTo(lx + Math.sin(time * (ridden ? 11 : 1.6) + ph) * (ridden ? 13 : 2), 2); ctx.stroke();
    }
    ctx.fillStyle = m.colour;
    ctx.beginPath(); ctx.ellipse(0, -52 + trot * 0.3, 58, 27, 0, 0, 6.29); ctx.fill();
    if (m.kind === 'camel') {
      ctx.beginPath(); ctx.ellipse(-8, -82 + trot * 0.3, 26, 20, 0, 3.14, 6.29); ctx.fill();
      ctx.strokeStyle = m.colour; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(46, -62); ctx.quadraticCurveTo(74, -96, 84, -118); ctx.stroke();
      ctx.fillStyle = m.colour; ctx.beginPath(); ctx.ellipse(94, -120, 19, 11, 0.3, 0, 6.29); ctx.fill();
    } else {
      ctx.strokeStyle = m.colour; ctx.lineWidth = 21;
      ctx.beginPath(); ctx.moveTo(44, -62); ctx.quadraticCurveTo(72, -88, 84, -104); ctx.stroke();
      ctx.fillStyle = m.colour; ctx.beginPath(); ctx.ellipse(96, -104, 23, 12, 0.45, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#4a3020';
      ctx.beginPath(); ctx.moveTo(40, -84); ctx.lineTo(78, -122); ctx.lineTo(88, -104); ctx.lineTo(54, -66); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-56, -64); ctx.quadraticCurveTo(-84, -40, -78, -6); ctx.lineTo(-62, -10); ctx.quadraticCurveTo(-64, -40, -48, -52); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#8a3b2e'; ctx.fillRect(-22, -84 + trot * 0.3, 46, 17); // saddle blanket
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-22, -70 + trot * 0.3, 46, 5);
  } else if (m.kind === 'cart') {
    ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-34, -24, 26, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(38, -20, 20, 0, 6.29); ctx.stroke();
    ctx.fillStyle = m.colour; ctx.fillRect(-72, -84, 144, 52);
    ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 4; ctx.strokeRect(-72, -84, 144, 52);
    ctx.fillStyle = '#f2e2c4';
    ctx.beginPath(); ctx.ellipse(0, -84, 74, 30, 0, 3.14, 6.29); ctx.fill(); // canvas hood
    ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(i * 30, -112); ctx.lineTo(i * 34, -84); ctx.stroke(); }
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(80, -70, 8, 0, 6.29); ctx.fill();
  } else if (m.kind === 'sled') {
    ctx.strokeStyle = '#8d94a0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(66, 0); ctx.quadraticCurveTo(92, -2, 96, -24); ctx.stroke();
    ctx.fillStyle = m.colour; ctx.fillRect(-64, -40, 128, 30);
    ctx.fillStyle = '#f2e2c4'; ctx.fillRect(-64, -52, 90, 16);
    ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 5;
    for (const lx of [-44, 0, 44]) { ctx.beginPath(); ctx.moveTo(lx, -10); ctx.lineTo(lx, -38); ctx.stroke(); }
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(74, -48, 8, 0, 6.29); ctx.fill();
  } else if (m.kind === 'boat') {
    ctx.fillStyle = m.colour;
    ctx.beginPath();
    ctx.moveTo(-84, -34); ctx.lineTo(84, -34); ctx.lineTo(58, 6); ctx.lineTo(-58, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a87c48'; ctx.fillRect(-84, -44, 168, 13);
    ctx.strokeStyle = '#5d4020'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -138); ctx.stroke();
    ctx.fillStyle = 'rgba(250,244,226,0.96)';
    ctx.beginPath(); ctx.moveTo(4, -134); ctx.lineTo(4, -52); ctx.lineTo(64, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e5534b';
    ctx.beginPath(); ctx.moveTo(0, -138); ctx.lineTo(34, -128); ctx.lineTo(0, -118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(-72, -58, 8, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  const d2 = (m.x - cam.x - VIEW.width / 2) ** 2 + (m.y - cam.y - VIEW.height / 2) ** 2;
  if (!ridden && d2 < 640 ** 2) {
    ctx.font = '600 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    const label = `${m.name} · F`;
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(16,18,30,0.6)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 158, w, 25, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, x, y - 141);
  }
}

function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x; const y = p.y - cam.y;
  const riding = state.riding !== null && state.riding !== undefined;
  const lift = riding ? 78 : 0;
  shadow(ctx, x, y + 6, 24);
  const bob = Math.abs(Math.sin(p.walkPhase)) * (riding ? 3 : 5);
  const legSwing = Math.sin(p.walkPhase) * 13;
  if (!riding) {
    ctx.strokeStyle = '#3a3f5c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 7, y - 26 - bob); ctx.lineTo(x - 7 + legSwing, y - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 7, y - 26 - bob); ctx.lineTo(x + 7 - legSwing, y - 2); ctx.stroke();
  }
  // Cloak: the lamplighter's teal, bright enough to find at thumbnail size.
  ctx.fillStyle = p.hurt > 0.55 ? '#e5534b' : '#1f7a8c';
  ctx.beginPath();
  ctx.moveTo(x - 19, y - lift - bob); ctx.lineTo(x - 12, y - 52 - lift - bob);
  ctx.lineTo(x + 12, y - 52 - lift - bob); ctx.lineTo(x + 19, y - lift - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 13, y - 34 - lift - bob, 26, 6); // belt
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - 66 - lift - bob, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#14586a';
  ctx.beginPath(); ctx.ellipse(x, y - 76 - lift - bob, 19, 10, 0, 3.14, 6.29); ctx.fill();
  ctx.fillRect(x - 19, y - 78 - lift - bob, 38, 6);
  ctx.fillStyle = '#ff9a3d'; ctx.beginPath(); ctx.arc(x, y - 84 - lift - bob, 6, 0, 6.29); ctx.fill();
  // The hand lantern, and its swing arc.
  const hx = x + Math.cos(p.angle) * 30;
  const hy = y - 40 - lift - bob + Math.sin(p.angle) * 16;
  if (p.swing > 0) {
    ctx.strokeStyle = 'rgba(255,205,110,0.9)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 40 - lift, 74, p.angle - 1.15, p.angle + 0.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 40 - lift, 88, p.angle - 1.0, p.angle + 0.35); ctx.stroke();
  }
  const glow = ctx.createRadialGradient(hx, hy, 2, hx, hy, state.upgrades.lantern ? 190 : 140);
  glow.addColorStop(0, 'rgba(255,200,100,0.5)'); glow.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, state.upgrades.lantern ? 190 : 140, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a5a1e'; ctx.fillRect(hx - 9, hy - 14, 18, 26);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(hx - 5, hy - 9, 10, 16);
}

function drawWardensAndPickups(ctx, state, cam) {
  for (const s of state.shards) {
    if (s.taken) continue;
    const x = s.x - cam.x; const y = s.y - cam.y;
    if (x < -50 || y < -50 || x > VIEW.width + 50 || y > VIEW.height + 50) continue;
    const bob = Math.sin(state.time * 2.6 + s.bob) * 6;
    const g = ctx.createRadialGradient(x, y - 22 + bob, 1, x, y - 22 + bob, 34);
    g.addColorStop(0, 'rgba(255,170,80,0.8)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 22 + bob, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath();
    ctx.moveTo(x, y - 42 + bob); ctx.lineTo(x + 11, y - 20 + bob); ctx.lineTo(x, y - 4 + bob); ctx.lineTo(x - 11, y - 20 + bob);
    ctx.closePath(); ctx.fill();
  }
  for (const piece of state.mapPieces) {
    if (piece.taken) continue;
    const x = piece.x - cam.x; const y = piece.y - cam.y;
    if (x < -50 || y < -50 || x > VIEW.width + 50 || y > VIEW.height + 50) continue;
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x - 17, y - 34, 34, 26);
    ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 3; ctx.strokeRect(x - 17, y - 34, 34, 26);
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 11, y - 26); ctx.lineTo(x + 11, y - 26); ctx.moveTo(x - 11, y - 17); ctx.lineTo(x + 6, y - 17); ctx.stroke();
  }
  for (const w of state.wardens) {
    if (!w.alive) continue;
    const x = w.x - cam.x; const y = w.y - cam.y;
    if (x < -90 || y < -140 || x > VIEW.width + 90 || y > VIEW.height + 90) continue;
    shadow(ctx, x, y + 6, 28);
    const hover = Math.sin(state.time * 2.2 + w.phase) * 7;
    ctx.fillStyle = w.hurt > 0 ? '#8a7aff' : '#2c2f4a';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 8 + hover);
    ctx.quadraticCurveTo(x - 30, y - 78 + hover, x, y - 96 + hover);
    ctx.quadraticCurveTo(x + 30, y - 78 + hover, x + 24, y - 8 + hover);
    ctx.lineTo(x + 12, y - 22 + hover); ctx.lineTo(x, y - 6 + hover); ctx.lineTo(x - 12, y - 22 + hover);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8c8ff';
    ctx.beginPath(); ctx.arc(x - 9, y - 70 + hover, 4.5, 0, 6.29); ctx.arc(x + 9, y - 70 + hover, 4.5, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(16,18,30,0.65)'; ctx.fillRect(x - 24, y - 118 + hover, 48, 8);
    ctx.fillStyle = '#b8c8ff'; ctx.fillRect(x - 24, y - 118 + hover, 48 * (w.hp / 3), 8);
  }
}

export function daylightAt(dayT) {
  // 0 dawn, 0.25 noon, 0.5 dusk, 0.75 midnight.
  const sun = Math.sin(dayT * Math.PI * 2);
  return Math.max(0, Math.min(1, sun * 0.5 + 0.55));
}

function drawLightAndWeather(ctx, state, cam) {
  const light = daylightAt(state.dayT);
  const dusk = Math.max(0, 1 - Math.abs(light - 0.42) * 3.2);
  if (dusk > 0.03) {
    ctx.fillStyle = `rgba(255,140,70,${(dusk * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (light < 0.92) {
    ctx.fillStyle = `rgba(14,20,52,${((0.92 - light) * 0.52).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Stars come out over the whole valley.
    if (light < 0.45) {
      ctx.fillStyle = 'rgba(255,250,230,0.8)';
      for (let i = 0; i < 70; i += 1) {
        const sx = (i * 173 + 41) % VIEW.width;
        const sy = (i * 97 + 23) % (VIEW.height * 0.6);
        ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
        ctx.fillRect(sx, sy, 2.4, 2.4);
      }
      ctx.globalAlpha = 1;
    }
  }
  const t = state.time;
  if (state.weather === 'snow' || state.weather === 'petals' || state.weather === 'fog') {
    const count = state.weather === 'fog' ? 26 : 90;
    for (let i = 0; i < count; i += 1) {
      const speed = state.weather === 'fog' ? 14 : 52;
      const x = ((i * 211 + t * speed * (1 + (i % 5) * 0.16)) % (VIEW.width + 80)) - 40;
      const y = state.weather === 'fog'
        ? (i * 83) % VIEW.height
        : ((i * 149 + t * (38 + (i % 7) * 9)) % (VIEW.height + 40)) - 20;
      if (state.weather === 'fog') {
        const g = ctx.createRadialGradient(x, y, 4, x, y, 150);
        g.addColorStop(0, 'rgba(225,238,232,0.20)'); g.addColorStop(1, 'rgba(225,238,232,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 150, 0, 6.29); ctx.fill();
      } else {
        ctx.fillStyle = state.weather === 'snow' ? 'rgba(255,255,255,0.9)' : 'rgba(255,170,205,0.85)';
        ctx.beginPath();
        ctx.ellipse(x + Math.sin(t * 2 + i) * 12, y, state.weather === 'snow' ? 3 : 6, state.weather === 'snow' ? 3 : 3.4, i, 0, 6.29);
        ctx.fill();
      }
    }
  }
  for (const part of state.particles) {
    const x = part.x - cam.x; const y = part.y - cam.y;
    ctx.globalAlpha = Math.max(0, 1 - part.t / part.life);
    ctx.fillStyle = part.colour;
    ctx.beginPath(); ctx.arc(x, y, part.size, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Soft vignette so the eye stays on the road.
  const v = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.52, VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.98);
  v.addColorStop(0, 'rgba(10,12,24,0)'); v.addColorStop(1, 'rgba(10,12,24,0.30)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawWorld(ctx, state, cam) {
  drawGround(ctx, state, cam);
  drawRoadsAndRiver(ctx, state, cam);
  // Everything with height, painted back to front.
  const drawables = [];
  for (const prop of state.props) {
    if (prop.x > cam.x - 220 && prop.x < cam.x + VIEW.width + 220 && prop.y > cam.y - 260 && prop.y < cam.y + VIEW.height + 220) {
      drawables.push({ y: prop.y, draw: () => drawProp(ctx, prop, cam, state.time) });
    }
  }
  for (const l of LANDMARKS) drawables.push({ y: l.y, draw: () => drawLandmark(ctx, state, l, cam) });
  for (const person of state.people) {
    const near = (person.x - state.player.x) ** 2 + (person.y - state.player.y) ** 2 < 760 ** 2;
    drawables.push({ y: person.y, draw: () => drawPerson(ctx, person.x - cam.x, person.y - cam.y, person.colour, person.phase, state.time, near ? person.name : null) });
  }
  for (const m of state.mounts) {
    const ridden = state.riding === m.index;
    drawables.push({ y: m.y, draw: () => drawMount(ctx, m, cam, state.time, ridden) });
  }
  drawables.push({ y: state.player.y + 2, draw: () => drawPlayer(ctx, state, cam) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  drawWardensAndPickups(ctx, state, cam);
  drawLightAndWeather(ctx, state, cam);
  ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 2.2);
    ctx.fillStyle = 'rgba(16,18,30,0.55)';
    const w = ctx.measureText(f.text).width + 22;
    ctx.beginPath(); ctx.roundRect(f.x - cam.x - w / 2, f.y - cam.y - 22, w, 30, 15); ctx.fill();
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1;
}
