// Everything the player reads: title plate, quest tracker with its route arrow, bars,
// minimap, the big valley map with lit and dead roads, quest log, dialog and shop.
import { FONT, FONT_UI, INK, PLAYER, VIEW, WORLD } from './config.js';
import { DISTRICTS, LANDMARKS, QUESTS, RIVER, ROADS, SHOP, districtAt, districtById, districtCenter } from './world-data.js';
import { activeQuest, litCount, questTarget } from './state.js';
import { daylightAt } from './render-world.js';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = INK.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = INK.panelEdge; ctx.lineWidth = 2; ctx.stroke();
}

function clockLabel(dayT) {
  const hours = Math.floor(((dayT + 0.25) % 1) * 24);
  const mins = Math.floor((((dayT + 0.25) % 1) * 24 - hours) * 60);
  const name = hours < 5 ? 'deep night' : hours < 7 ? 'dawn' : hours < 11 ? 'morning'
    : hours < 14 ? 'midday' : hours < 17 ? 'afternoon' : hours < 19 ? 'golden hour'
    : hours < 21 ? 'dusk' : 'night';
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} · ${name}`;
}

export function drawMap(ctx, state, x, y, w, h, big) {
  panel(ctx, x - 8, y - 8, w + 16, h + 16, 18);
  const sx = w / WORLD.width; const sy = h / WORLD.height;
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.ground;
    ctx.fillRect(x + d.col * WORLD.districtW * sx, y + d.row * WORLD.districtH * sy, WORLD.districtW * sx, WORLD.districtH * sy);
    if (!state.discovered[d.id] && !big) {
      ctx.fillStyle = 'rgba(16,18,30,0.28)';
      ctx.fillRect(x + d.col * WORLD.districtW * sx, y + d.row * WORLD.districtH * sy, WORLD.districtW * sx, WORLD.districtH * sy);
    }
  }
  ctx.fillStyle = '#5da8cf';
  ctx.beginPath(); ctx.ellipse(x + 4250 * sx, y + 520 * sy, 430 * sx, 300 * sy, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(220,245,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x + 4150 * sx, y + 450 * sy, 240 * sx, 130 * sy, -0.3, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(63,127,168,0.9)'; ctx.lineWidth = big ? 10 : 5; ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => {
    if (i === 0) ctx.moveTo(x + rx * sx, y + ry * sy); else ctx.lineTo(x + rx * sx, y + ry * sy);
  });
  ctx.stroke();
  for (const [a, b] of ROADS) {
    const ca = districtCenter(districtById(a));
    const cb = districtCenter(districtById(b));
    const lit = state.lit[a] && state.lit[b];
    ctx.strokeStyle = lit ? INK.route : INK.routeDead;
    ctx.lineWidth = lit ? (big ? 7 : 4) : (big ? 4 : 2.4);
    if (lit) { ctx.setLineDash([big ? 16 : 9, big ? 11 : 7]); ctx.lineDashOffset = -state.time * 40; }
    ctx.beginPath();
    ctx.moveTo(x + ca.x * sx, y + ca.y * sy);
    ctx.lineTo(x + cb.x * sx, y + cb.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const lx = x + l.x * sx; const ly = y + l.y * sy;
    if (l.great) {
      ctx.fillStyle = state.lit[l.district] ? '#ffb35c' : '#2c3048';
      ctx.beginPath(); ctx.arc(lx, ly, big ? 11 : 6, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 2; ctx.stroke();
      if (state.lit[l.district]) {
        ctx.fillStyle = 'rgba(255,190,90,0.35)';
        ctx.beginPath(); ctx.arc(lx, ly, big ? 26 : 13, 0, 6.29); ctx.fill();
      }
    } else if (big && state.landmarksSeen[l.index]) {
      ctx.fillStyle = '#fff6e3';
      ctx.beginPath(); ctx.arc(lx, ly, 4, 0, 6.29); ctx.fill();
    }
  }
  if (big) {
    ctx.textAlign = 'center';
    for (const d of DISTRICTS) {
      const c = districtCenter(d);
      ctx.font = `700 21px ${FONT}`;
      ctx.fillStyle = 'rgba(16,18,30,0.72)';
      const label = state.lit[d.id] ? `✦ ${d.name}` : d.name;
      const tw = ctx.measureText(label).width + 22;
      ctx.beginPath(); ctx.roundRect(x + c.x * sx - tw / 2, y + (c.y - 470) * sy - 17, tw, 32, 16); ctx.fill();
      ctx.fillStyle = state.lit[d.id] ? '#ffd98a' : '#e8ecf6';
      ctx.fillText(label, x + c.x * sx, y + (c.y - 470) * sy + 6);
    }
  }
  const target = questTarget(state);
  if (target) {
    const tx = x + target.x * sx; const ty = y + target.y * sy;
    const pulse = 1 + Math.sin(state.time * 4) * 0.25;
    ctx.fillStyle = '#ff5c7a';
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.PI / 4);
    const s = (big ? 13 : 8) * pulse;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx, ty, (big ? 20 : 12) * pulse, 0, 6.29); ctx.stroke();
  }
  const px = x + state.player.x * sx; const py = y + state.player.y * sy;
  ctx.fillStyle = '#1f7a8c';
  ctx.beginPath(); ctx.arc(px, py, big ? 11 : 7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(px + Math.cos(state.player.angle) * (big ? 24 : 15), py + Math.sin(state.player.angle) * (big ? 24 : 15));
  ctx.lineTo(px + Math.cos(state.player.angle + 2.5) * 10, py + Math.sin(state.player.angle + 2.5) * 10);
  ctx.lineTo(px + Math.cos(state.player.angle - 2.5) * 10, py + Math.sin(state.player.angle - 2.5) * 10);
  ctx.closePath(); ctx.fill();
}

function drawQuestTracker(ctx, state) {
  const q = activeQuest(state);
  panel(ctx, 22, 96, 392, q ? 128 : 92);
  ctx.textAlign = 'left';
  if (!q) {
    ctx.fillStyle = INK.gold; ctx.font = `700 24px ${FONT}`;
    ctx.fillText('✦ The valley is open', 42, 134);
    ctx.fillStyle = INK.text; ctx.font = `500 18px ${FONT_UI}`;
    ctx.fillText('All 24 quests done. Free-roam nine districts.', 42, 164);
    return;
  }
  ctx.fillStyle = INK.gold; ctx.font = `700 16px ${FONT_UI}`;
  ctx.fillText(`QUEST ${state.questIndex + 1}/${QUESTS.length} · ${q.reward} coins`, 42, 124);
  ctx.fillStyle = INK.text; ctx.font = `700 25px ${FONT}`;
  ctx.fillText(q.title, 42, 154);
  ctx.fillStyle = INK.muted; ctx.font = `500 17.5px ${FONT_UI}`;
  wrapText(ctx, q.text, 42, 180, 356, 21, 2);
  const target = questTarget(state);
  if (target) {
    const dist = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
    const angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
    // Route arrow at the tracker's right edge, always pointing at the objective.
    ctx.save(); ctx.translate(382, 128); ctx.rotate(angle);
    ctx.fillStyle = '#ff5c7a';
    ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-10, -10); ctx.lineTo(-4, 0); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffb3c2'; ctx.font = `700 16px ${FONT_UI}`; ctx.textAlign = 'right';
    ctx.fillText(`${dist} m`, 400, 160);
    ctx.textAlign = 'left';
  }
  if (q.kind === 'collect' || q.kind === 'defeat') {
    ctx.fillStyle = INK.gold; ctx.font = `700 17px ${FONT_UI}`;
    ctx.fillText(`Progress ${state.questProgress}/${q.target}`, 42, 214);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = ''; let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1; line = word;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

export function drawHud(ctx, state) {
  const p = state.player;
  const here = districtAt(p.x, p.y);
  // Title plate.
  panel(ctx, 22, 18, 392, 66);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK.gold; ctx.font = `700 31px ${FONT}`;
  ctx.fillText('EMBERVALE', 42, 52);
  ctx.fillStyle = INK.muted; ctx.font = `600 15px ${FONT_UI}`;
  ctx.fillText(`✦ ${litCount(state)}/9 lanterns lit · ${here.name} · ${clockLabel(state.dayT)}`, 42, 74);

  drawQuestTracker(ctx, state);

  // Minimap, top right: the whole valley, lit roads glowing.
  drawMap(ctx, state, VIEW.width - 262, 26, 224, 168, false);
  ctx.fillStyle = INK.text; ctx.font = `700 15px ${FONT_UI}`; ctx.textAlign = 'center';
  ctx.fillText('M — valley map', VIEW.width - 150, 222);

  // Bars and purse, bottom left.
  panel(ctx, 22, VIEW.height - 122, 362, 100);
  ctx.textAlign = 'left'; ctx.font = `700 16px ${FONT_UI}`;
  ctx.fillStyle = INK.text; ctx.fillText('HP', 42, VIEW.height - 88);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(82, VIEW.height - 102, 220, 17, 8); ctx.fill();
  ctx.fillStyle = INK.hp;
  ctx.beginPath(); ctx.roundRect(82, VIEW.height - 102, 220 * Math.max(0, p.hp / PLAYER.maxHp), 17, 8); ctx.fill();
  ctx.fillStyle = INK.text; ctx.fillText('RUN', 42, VIEW.height - 58);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(82, VIEW.height - 72, 220, 13, 6); ctx.fill();
  ctx.fillStyle = INK.stamina;
  ctx.beginPath(); ctx.roundRect(82, VIEW.height - 72, 220 * (p.stamina / PLAYER.maxStamina), 13, 6); ctx.fill();
  ctx.font = `700 19px ${FONT_UI}`; ctx.fillStyle = INK.gold;
  ctx.fillText(`● ${p.coins} coins   ◆ ${p.shards} shards   ✚ ${p.potions} tonic`, 42, VIEW.height - 32);

  // Controls, bottom right.
  panel(ctx, VIEW.width - 442, VIEW.height - 86, 420, 64);
  ctx.fillStyle = INK.text; ctx.font = `600 16.5px ${FONT_UI}`;
  ctx.fillText('WASD move · Shift sprint · E talk/light · F ride', VIEW.width - 420, VIEW.height - 56);
  ctx.fillStyle = INK.muted;
  ctx.fillText('Click/Space swing · M map · Q quests · H help', VIEW.width - 420, VIEW.height - 32);

  if (state.prompt) {
    ctx.font = `700 21px ${FONT_UI}`;
    const w = ctx.measureText(state.prompt).width + 44;
    panel(ctx, VIEW.width / 2 - w / 2, VIEW.height - 150, w, 46, 23);
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
    ctx.fillText(state.prompt, VIEW.width / 2, VIEW.height - 120);
  }
  if (state.toast && state.toastT > 0) {
    ctx.globalAlpha = Math.min(1, state.toastT);
    ctx.font = `700 21px ${FONT}`;
    const w = ctx.measureText(state.toast).width + 48;
    panel(ctx, VIEW.width / 2 - w / 2, 26, w, 48, 24);
    ctx.fillStyle = INK.text; ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, 57);
    ctx.globalAlpha = 1;
  }
  if (state.banner && state.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerT / 1.2);
    ctx.textAlign = 'center';
    ctx.font = `700 46px ${FONT}`;
    ctx.fillStyle = 'rgba(16,18,30,0.55)';
    const w = Math.max(ctx.measureText(state.banner.title).width, 420) + 70;
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - w / 2, 238, w, 104, 20); ctx.fill();
    ctx.strokeStyle = INK.panelEdge; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.gold;
    ctx.fillText(state.banner.title, VIEW.width / 2, 288);
    ctx.fillStyle = INK.text; ctx.font = `500 19px ${FONT_UI}`;
    wrapTextCentered(ctx, state.banner.sub, VIEW.width / 2, 318, w - 60);
    ctx.globalAlpha = 1;
  }
  const light = daylightAt(state.dayT);
  if (light < 0.3 && !state.lit[here.id]) {
    ctx.fillStyle = 'rgba(200,212,255,0.85)'; ctx.font = `600 16px ${FONT_UI}`; ctx.textAlign = 'center';
    ctx.fillText('Dark road: wardens grow bold where no lantern burns.', VIEW.width / 2, VIEW.height - 168);
  }
}

function wrapTextCentered(ctx, text, cx, y, maxWidth) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, cx, y); return; }
    line = test;
  }
  ctx.fillText(line, cx, y);
}

export function drawBigMap(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK.gold; ctx.font = `700 40px ${FONT}`;
  ctx.fillText('THE VALLEY OF EMBERVALE', VIEW.width / 2, 58);
  ctx.fillStyle = INK.text; ctx.font = `600 19px ${FONT_UI}`;
  ctx.fillText(`9 districts · 36 landmarks · ${litCount(state)}/9 great lanterns lit — lit roads glow gold, dead roads wait grey`, VIEW.width / 2, 88);
  drawMap(ctx, state, 190, 112, 900, 540, true);
  ctx.fillStyle = INK.muted; ctx.font = `600 17px ${FONT_UI}`;
  ctx.fillText('◆ quest route   ✦ lit lantern   ● you   —   M or Esc to close', VIEW.width / 2, 692);
}

export function drawQuestLog(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 240, 52, 800, 616, 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK.gold; ctx.font = `700 36px ${FONT}`;
  ctx.fillText('The Road Story — 24 quests', 282, 104);
  ctx.fillStyle = INK.muted; ctx.font = `600 17px ${FONT_UI}`;
  ctx.fillText(`${state.questsDone} done · ${litCount(state)}/9 lanterns · ${state.mapPiecesFound}/9 map pieces · ${state.kills} wardens scattered`, 282, 132);
  const start = Math.max(0, Math.min(QUESTS.length - 12, state.questIndex - 3));
  for (let i = start; i < Math.min(QUESTS.length, start + 12); i += 1) {
    const q = QUESTS[i];
    const y = 176 + (i - start) * 40;
    const done = i < state.questIndex;
    const active = i === state.questIndex;
    if (active) {
      ctx.fillStyle = 'rgba(255,180,84,0.16)';
      ctx.beginPath(); ctx.roundRect(268, y - 27, 744, 38, 10); ctx.fill();
    }
    ctx.fillStyle = done ? '#7ee2a0' : active ? INK.gold : INK.muted;
    ctx.font = `700 20px ${FONT_UI}`;
    ctx.fillText(done ? '✔' : active ? '◆' : '·', 284, y);
    ctx.fillStyle = done ? INK.muted : INK.text;
    ctx.font = `${active ? '700' : '500'} 20px ${FONT}`;
    ctx.fillText(`${i + 1}. ${q.title}`, 318, y);
    ctx.fillStyle = INK.muted; ctx.font = `500 16.5px ${FONT_UI}`; ctx.textAlign = 'right';
    ctx.fillText(done ? 'done' : `${q.reward} coins`, 992, y);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = INK.muted; ctx.font = `600 16px ${FONT_UI}`;
  ctx.fillText('Q or Esc to close', 282, 648);
}

export function drawDialogAndShop(ctx, state) {
  if (state.dialog) {
    panel(ctx, 240, VIEW.height - 238, 800, 118, 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK.gold; ctx.font = `700 26px ${FONT}`;
    ctx.fillText(state.dialog.name, 282, VIEW.height - 192);
    ctx.fillStyle = INK.text; ctx.font = `italic 500 21px ${FONT}`;
    wrapText(ctx, `“${state.dialog.line}”`, 282, VIEW.height - 158, 716, 27, 2);
  }
  if (state.shopOpen) {
    panel(ctx, 330, 120, 620, 330, 22);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK.gold; ctx.font = `700 32px ${FONT}`;
    ctx.fillText('Road supplies', 372, 172);
    ctx.fillStyle = INK.text; ctx.font = `700 19px ${FONT_UI}`;
    ctx.fillText(`You hold ${state.player.coins} coins`, 372, 202);
    SHOP.forEach((item, i) => {
      const y = 248 + i * 50;
      const owned = item.id !== 'potion' && state.upgrades[item.id];
      ctx.fillStyle = owned ? INK.muted : INK.text;
      ctx.font = `700 21px ${FONT_UI}`;
      ctx.fillText(`${i + 1}  ${item.name}`, 372, y);
      ctx.fillStyle = INK.muted; ctx.font = `500 16.5px ${FONT_UI}`;
      ctx.fillText(item.note, 372, y + 22);
      ctx.textAlign = 'right';
      ctx.fillStyle = owned ? '#7ee2a0' : INK.gold; ctx.font = `700 20px ${FONT_UI}`;
      ctx.fillText(owned ? 'owned' : `${item.price} ●`, 908, y);
      ctx.textAlign = 'left';
    });
  }
}

export function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 290, 84, 700, 552, 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK.gold; ctx.font = `700 38px ${FONT}`;
  ctx.fillText('How to open the valley', 340, 146);
  const lines = [
    'The nine great lanterns have gone dark, and the roads with them.',
    'Gather ember shards, light each district\'s lantern with E, and',
    'its roads glow gold on your map — lit roads carry you faster',
    'and keep the road wardens thin.',
    '',
    'WASD / arrows — walk        Shift — sprint',
    'E — talk, light lanterns     F — ride / dismount (6 mounts & carts)',
    'Click / Space — lantern-swing at wardens',
    'M — valley map   Q — quest log (24 quests)   1 — drink tonic',
    'Buy supplies from Captain Odo (port) or Marta (inn).',
    'Find 9 torn map pieces by the landmarks. Progress saves itself.',
  ];
  ctx.fillStyle = INK.text; ctx.font = `500 21px ${FONT_UI}`;
  lines.forEach((line, i) => ctx.fillText(line, 340, 196 + i * 34));
  ctx.fillStyle = INK.muted; ctx.font = `600 17px ${FONT_UI}`;
  ctx.fillText('H or Esc to close', 340, 606);
}
