// Sunpatch Garden — rendering: garden, crops, gardener, HUD, calendar, annotations.
// One clear job: draw the whole frame from state. No game rules here.

const W = 1280, H = 720;
const GARDEN = { x: 8, y: 62, w: 864, h: 596 };
const PANEL = { x: 880, y: 62, w: 392, h: 596 };
const BED_H = 88, BED_GAP = 10, PLOT_W = 140, PLOT_H = 66;

function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

function bedRect(bed) {
  return { x: GARDEN.x + 96, y: GARDEN.y + 74 + bed * (BED_H + BED_GAP), w: 4 * PLOT_W + 30, h: BED_H };
}
function plotRect(bed, plot) {
  const b = bedRect(bed);
  return { x: b.x + 8 + plot * PLOT_W, y: b.y + 12, w: PLOT_W - 12, h: PLOT_H };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panelBox(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = stroke || '#8a6d3b'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color; ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

function drawSky(ctx, season, t) {
  const sky = SEASONS[season].sky;
  const g = ctx.createLinearGradient(0, GARDEN.y, 0, GARDEN.y + 120);
  g.addColorStop(0, sky); g.addColorStop(1, '#e8f7d8');
  ctx.fillStyle = g; ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, 120);
  // Sun with rays
  const sx = GARDEN.x + 90, sy = GARDEN.y + 52;
  ctx.fillStyle = '#ffd93b';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.05;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 34, sy + Math.sin(a) * 34);
    ctx.lineTo(sx + Math.cos(a) * 48, sy + Math.sin(a) * 48); ctx.lineTo(sx + Math.cos(a + 0.12) * 34, sy + Math.sin(a + 0.12) * 34);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sx - 8, sy - 8, 12, 0, Math.PI * 2); ctx.fill();
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [cx, cy, s] of [[300, 30, 1], [560, 22, 0.8], [760, 38, 0.9]]) {
    const ox = ((t * 6 + cx) % 900);
    ctx.beginPath();
    ctx.arc(GARDEN.x + ox, GARDEN.y + cy, 18 * s, 0, Math.PI * 2);
    ctx.arc(GARDEN.x + ox + 20, GARDEN.y + cy + 4, 14 * s, 0, Math.PI * 2);
    ctx.arc(GARDEN.x + ox - 20, GARDEN.y + cy + 5, 13 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass field
  const gg = ctx.createLinearGradient(0, GARDEN.y + 110, 0, GARDEN.y + GARDEN.h);
  gg.addColorStop(0, '#7ec850'); gg.addColorStop(1, '#4da34a');
  ctx.fillStyle = gg; ctx.fillRect(GARDEN.x, GARDEN.y + 110, GARDEN.w, GARDEN.h - 110);
  // Grass blades + wildflowers (deterministic texture)
  for (let i = 0; i < 260; i++) {
    const gx = GARDEN.x + hash2(i, 7) * GARDEN.w;
    const gy = GARDEN.y + 120 + hash2(i, 13) * (GARDEN.h - 130);
    ctx.strokeStyle = hash2(i, 3) > 0.5 ? '#5cb85c' : '#3f9e4d';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 7); ctx.stroke();
    if (hash2(i, 21) > 0.93) {
      ctx.fillStyle = ['#ff6b9d', '#ffd23f', '#ffffff', '#c084fc'][i % 4];
      ctx.beginPath(); ctx.arc(gx, gy - 9, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawPondAndShed(ctx, t) {
  // Pond, bottom-right of the garden (clear of the beds, which end at x 694)
  const px = GARDEN.x + GARDEN.w - 172, py = GARDEN.y + GARDEN.h - 84;
  ctx.fillStyle = '#4db2e8'; roundRect(ctx, px, py, 150, 76, 34); ctx.fill();
  ctx.fillStyle = '#7ccbf5'; roundRect(ctx, px + 10, py + 8, 130, 26, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px + 45, py + 42, 14 + Math.sin(t * 2) * 2, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + 100, py + 48, 10 + Math.cos(t * 2) * 2, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '💧 Pond — refill can', px + 75, py + 66, 11, '#0b4f6c', 'bold', 'center');
  // Toolshed, top-right of the garden
  const sx = GARDEN.x + GARDEN.w - 118, sy = GARDEN.y + 118;
  ctx.fillStyle = '#b07a45'; ctx.fillRect(sx, sy, 96, 74);
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.moveTo(sx - 8, sy); ctx.lineTo(sx + 48, sy - 30); ctx.lineTo(sx + 104, sy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4423'; ctx.fillRect(sx + 34, sy + 30, 28, 44);
  text(ctx, '🛖 Shed', sx + 48, sy + 88, 11, '#5b3a1a', 'bold', 'center');
}

function drawScarecrow(ctx, t) {
  const x = GARDEN.x + GARDEN.w - 60, y = GARDEN.y + 250;
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 78); ctx.moveTo(x - 26, y + 22); ctx.lineTo(x + 26, y + 22); ctx.stroke();
  ctx.fillStyle = '#f59a1b'; ctx.beginPath(); ctx.arc(x, y - 6, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y - 14); ctx.lineTo(x, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3f7d44'; ctx.fillRect(x - 26, y + 12, 52, 34);
  ctx.fillStyle = '#e8c33c'; ctx.fillRect(x - 26, y + 46, 52, 8);
  text(ctx, 'Scarecrow Sam', x, y + 92, 11, '#2f4a1e', 'bold', 'center');
  // Bees circling
  for (let i = 0; i < 3; i++) {
    const a = t * 1.4 + (i * Math.PI * 2) / 3;
    const bx = x - 70 + Math.cos(a) * 18, by = y - 30 + Math.sin(a) * 12;
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - 2, by - 3); ctx.lineTo(bx + 2, by - 3); ctx.stroke();
  }
}

function drawBed(ctx, state, bed, t) {
  const b = bedRect(bed);
  const bedDef = state.beds[bed];
  // Bed frame + soil
  ctx.fillStyle = '#8a5a2b'; roundRect(ctx, b.x - 6, b.y - 4, b.w + 12, b.h + 8, 8); ctx.fill();
  const sg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  sg.addColorStop(0, '#6b4423'); sg.addColorStop(1, '#4a2f16');
  ctx.fillStyle = sg; roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
  // Soil speckles
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = hash2(bed * 100 + i, 5) > 0.5 ? '#7a5230' : '#3d2812';
    ctx.beginPath(); ctx.arc(b.x + hash2(i, bed) * b.w, b.y + hash2(i, bed + 9) * b.h, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Bed name tag (kept inside the 96 px gutter so the bed frame never covers it)
  ctx.fillStyle = '#fff8e1'; roundRect(ctx, GARDEN.x + 2, b.y + 22, 84, 56, 8); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1.5; ctx.stroke();
  const words = bedDef.name.split(' ');
  text(ctx, words[0], GARDEN.x + 44, b.y + 36, 12, '#5b3a1a', 'bold', 'center');
  text(ctx, words[1] || '', GARDEN.x + 44, b.y + 54, 12, '#5b3a1a', 'bold', 'center');
  text(ctx, `Bed ${bed + 1}`, GARDEN.x + 44, b.y + 70, 9, '#8a6d3b', 'bold', 'center');
  for (let p = 0; p < 4; p++) drawPlot(ctx, state, bed, p, t);
}

function drawPlot(ctx, state, bed, plot, t) {
  const r = plotRect(bed, plot);
  const p = state.beds[bed].plots[plot];
  // Plot soil
  ctx.fillStyle = p.water <= 30 ? '#a97c50' : '#5d3d22';
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  ctx.strokeStyle = '#3d2812'; ctx.lineWidth = 1; ctx.stroke();
  // Water shimmer
  if (p.water > 60) {
    ctx.fillStyle = 'rgba(120,190,255,0.25)';
    roundRect(ctx, r.x + 4, r.y + r.h - 14, r.w - 8, 8, 4); ctx.fill();
  }
  if (!p.crop) {
    ctx.fillStyle = '#8a6d3b';
    text(ctx, 'empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2, 11, '#d8c49a', 'bold', 'center');
    return;
  }
  const crop = CROPS[p.crop];
  const cx = r.x + r.w / 2, base = r.y + r.h - 8;
  if (p.growth === 0) {
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath(); ctx.moveTo(cx, base - 6); ctx.lineTo(cx - 4, base - 14); ctx.lineTo(cx + 4, base - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx - 12 + i * 12, base - 2, 2.5, 0, Math.PI * 2); ctx.fill(); }
    text(ctx, 'seed', cx, r.y + 12, 10, '#d8c49a', 'bold', 'center');
  } else if (p.growth === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 18); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 8, base - 16, 9, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8, base - 16, 9, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'sprout', cx, r.y + 12, 10, '#cfe8b0', 'bold', 'center');
  } else if (p.growth === 2) {
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 16, base - 18 + Math.sin(a) * 10, 13, 8, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#2f7d32'; ctx.beginPath(); ctx.arc(cx, base - 16, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'growing', cx, r.y + 12, 10, '#cfe8b0', 'bold', 'center');
  } else {
    // Mature: bush + fruits + sparkle
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 20, base - 20 + Math.sin(a) * 12, 15, 9, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    const fruits = [[-16, -22], [10, -28], [18, -12], [-4, -32], [2, -14]];
    for (const [fx, fy] of fruits) { ctx.beginPath(); ctx.arc(cx + fx, base + fy, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(cx + fx - 2, base + fy - 2, 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = crop.color; }
    const tw = 1 + Math.sin(t * 3 + bed + plot) * 0.3;
    ctx.fillStyle = '#fff7ae'; ctx.beginPath(); ctx.arc(cx + 26, r.y + 14, 3 * tw, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'READY!', cx, r.y + 12, 11, '#ffe14d', 'bold', 'center');
  }
  // Water meter under each plot
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(ctx, r.x + 6, r.y + r.h - 6, r.w - 12, 4, 2); ctx.fill();
  ctx.fillStyle = p.water <= 30 ? '#ff7043' : '#4db2e8';
  roundRect(ctx, r.x + 6, r.y + r.h - 6, (r.w - 12) * (p.water / 100), 4, 2); ctx.fill();
}

function drawGardener(ctx, state, t) {
  const g = state.gardener;
  const bob = Math.sin(t * 2) * 1.5;
  const x = g.x, y = g.y + bob;
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 42, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs + overalls
  ctx.fillStyle = '#3f7d44'; ctx.fillRect(x - 12, y + 12, 10, 28); ctx.fillRect(x + 2, y + 12, 10, 28);
  ctx.fillStyle = '#5b3a1a'; ctx.fillRect(x - 13, y + 38, 12, 6); ctx.fillRect(x + 1, y + 38, 12, 6);
  // Body
  ctx.fillStyle = '#2e7d32'; roundRect(ctx, x - 16, y - 14, 32, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 16, y + 2, 32, 4);
  // Arms — one holds the watering can
  ctx.strokeStyle = '#f2c184'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 14, y - 6); ctx.lineTo(x - 26, y + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 30 * g.facing, y + 6); ctx.stroke();
  // Watering can in hand
  const canX = x + 34 * g.facing, canY = y + 10;
  ctx.fillStyle = '#4db2e8'; roundRect(ctx, canX - 12, canY - 8, 24, 18, 4); ctx.fill();
  ctx.strokeStyle = '#2f7d9e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(canX + 10 * g.facing, canY - 2); ctx.lineTo(canX + 24 * g.facing, canY - 12); ctx.stroke();
  ctx.beginPath(); ctx.arc(canX - 10, canY - 6, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  // Water droplets when watering
  if (g.watering) {
    ctx.fillStyle = '#7ccbf5';
    for (let i = 0; i < 8; i++) {
      const dx = canX + (26 + i * 7) * g.facing;
      const dy = canY - 8 + i * 6 + Math.sin(t * 6 + i) * 2;
      ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Head + straw hat
  ctx.fillStyle = '#f2c184'; ctx.beginPath(); ctx.arc(x, y - 24, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c33c'; ctx.beginPath(); ctx.ellipse(x, y - 30, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d4a017'; ctx.beginPath(); ctx.arc(x, y - 32, 9, Math.PI, 0); ctx.fill();
  text(ctx, 'Mira the Gardener', x, y + 58, 11, '#ffffff', 'bold', 'center');
}

function drawButterflies(ctx, t) {
  for (let i = 0; i < 4; i++) {
    const bx = 120 + ((t * 22 + i * 190) % 700);
    const by = 150 + Math.sin(t * 1.5 + i * 2) * 22 + i * 26;
    const flap = Math.sin(t * 10 + i) * 0.5;
    ctx.fillStyle = ['#ff8fb3', '#c084fc', '#ffd23f', '#7ccbf5'][i];
    ctx.beginPath(); ctx.ellipse(bx - 5, by, 6, 4 + flap * 3, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 5, by, 6, 4 + flap * 3, 0.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e4a1e'; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 54, W, 4);
  text(ctx, '🌻 SUNPATCH GARDEN', 16, 20, 22, '#ffd23f', 'bold');
  text(ctx, '5 beds · 6 crops · 4 seasons', 16, 42, 12, '#cfe8b0', 'bold');
  text(ctx, `🪙 ${state.coins} coins`, 330, 27, 18, '#ffffff', 'bold');
  text(ctx, `⭐ Score ${state.score}`, 480, 27, 15, '#ffffff', 'bold');
  const s = SEASONS[state.season];
  text(ctx, `${s.name} · Day ${state.day}/7`, 640, 20, 16, s.color, 'bold');
  text(ctx, `${state.weather} ${state.tempC}°C`, 640, 42, 12, '#e8f7d8', 'bold');
  text(ctx, `💧 Tank ${state.waterTank}%`, 800, 27, 15, '#7ccbf5', 'bold');
  text(ctx, `🐝 ${state.bees} bees`, 930, 27, 13, '#ffd23f', 'bold');
  // End Day button
  ctx.fillStyle = '#ff7043'; roundRect(ctx, 1060, 10, 110, 34, 8); ctx.fill();
  text(ctx, '⏭ End Day (E)', 1115, 28, 14, '#ffffff', 'bold', 'center');
  ctx.fillStyle = '#4da34a'; roundRect(ctx, 1180, 10, 88, 34, 8); ctx.fill();
  text(ctx, '🔊 Sound', 1224, 28, 13, '#ffffff', 'bold', 'center');
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#2e4a1e'; ctx.fillRect(0, 664, W, 56);
  text(ctx, state.message, 16, 682, 14, '#ffe14d', 'bold');
  text(ctx, 'WASD / arrows move · Click a plot to plant / water / harvest · 1–6 pick a seed · C water can · E end day', 16, 706, 12, '#cfe8b0');
  const ready = readyCount(state), thirsty = thirstyCount(state);
  text(ctx, `✅ ${ready} ready to harvest   💧 ${thirsty} thirsty beds`, 900, 694, 14, '#ffffff', 'bold');
}

function drawCalendar(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 8, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 118, '#fff8e1');
  text(ctx, '📅 SEASON CALENDAR — 4 seasons, 7 days each', x + 12, y + 16, 12, '#5b3a1a', 'bold');
  const cw = (w - 24) / 4;
  SEASONS.forEach((s, i) => {
    const cx = x + 12 + i * cw;
    const cur = i === state.season;
    ctx.fillStyle = cur ? s.color : '#e8e0c8';
    roundRect(ctx, cx, y + 30, cw - 6, 30, 6); ctx.fill();
    if (cur) { ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, s.name, cx + (cw - 6) / 2, y + 45, 12, cur ? '#3d2812' : '#6d5c3d', 'bold', 'center');
    text(ctx, `★ ${s.bonus}`, cx + (cw - 6) / 2, y + 72, 10, '#8a6d3b', 'bold', 'center');
  });
  // Day dots for the current season
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const dx = x + 16 + d * ((w - 32) / DAYS_PER_SEASON);
    ctx.fillStyle = d < state.day ? SEASONS[state.season].color : '#d8cdb2';
    ctx.beginPath(); ctx.arc(dx + 12, y + 100, d + 1 === state.day ? 9 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, String(d + 1), dx + 12, y + 100, 9, '#3d2812', 'bold', 'center');
  }
}

function drawSeedInventory(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 134, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 104, '#e8f7d8');
  text(ctx, '🌱 SEED INVENTORY — press 1–6 to pick', x + 12, y + 15, 12, '#2e4a1e', 'bold');
  CROP_KEYS.forEach((k, i) => {
    const cx = x + 12 + i * ((w - 24) / 6);
    const sel = state.selectedSeed === k;
    ctx.fillStyle = sel ? '#ffd23f' : '#ffffff';
    roundRect(ctx, cx, y + 28, 54, 66, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, CROPS[k].icon, cx + 27, y + 48, 20, '#000', 'bold', 'center');
    text(ctx, CROPS[k].name, cx + 27, y + 68, 9, '#2e4a1e', 'bold', 'center');
    text(ctx, `×${state.seeds[k]}`, cx + 27, y + 84, 11, '#b71c1c', 'bold', 'center');
  });
}

function drawHarvestInventory(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 246, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 104, '#fff3e0');
  text(ctx, `🧺 HARVEST INVENTORY — ${totalHarvest(state)} crops picked`, x + 12, y + 15, 12, '#5b3a1a', 'bold');
  CROP_KEYS.forEach((k, i) => {
    const cx = x + 12 + i * ((w - 24) / 6);
    ctx.fillStyle = '#ffffff'; roundRect(ctx, cx, y + 28, 54, 66, 8); ctx.fill();
    ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, CROPS[k].icon, cx + 27, y + 48, 20, '#000', 'bold', 'center');
    text(ctx, CROPS[k].name, cx + 27, y + 68, 9, '#5b3a1a', 'bold', 'center');
    text(ctx, `×${state.harvest[k]}`, cx + 27, y + 84, 11, '#2e7d32', 'bold', 'center');
  });
}

function drawToolBelt(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 358, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 66, '#e3f2fd');
  text(ctx, '🧰 TOOL BELT — watering can in hand', x + 12, y + 14, 12, '#0b4f6c', 'bold');
  TOOLS.forEach((tool, i) => {
    const cx = x + 12 + i * ((w - 24) / 4);
    const sel = state.selectedTool === tool.id;
    ctx.fillStyle = sel ? '#ffd23f' : '#ffffff';
    roundRect(ctx, cx, y + 26, 82, 32, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, `${tool.icon} ${tool.name}`, cx + 41, y + 42, 11, '#0b4f6c', 'bold', 'center');
  });
}

function drawObjectiveAndMedals(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 432, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 82, '#f3e5f5');
  text(ctx, `🎯 OBJECTIVE — earn ${SEASON_GOAL} coins in ${SEASONS[state.season].name}`, x + 12, y + 14, 12, '#4a148c', 'bold');
  const pct = Math.min(1, state.coins / SEASON_GOAL);
  ctx.fillStyle = '#d8cdb2'; roundRect(ctx, x + 12, y + 30, w - 24, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd23f'; roundRect(ctx, x + 12, y + 30, (w - 24) * pct, 12, 6); ctx.fill();
  text(ctx, `${state.coins}/${SEASON_GOAL} coins (${Math.round(pct * 100)}%)`, x + 12, y + 56, 11, '#4a148c', 'bold');
  const medals = state.medals.map((m) => `${m.season} ${m.medal === 'Gold' ? '🥇' : m.medal === 'Silver' ? '🥈' : '🥉'}`).join('  ·  ');
  text(ctx, medals || 'No medals yet — finish a season!', x + 12, y + 72, 11, '#4a148c', 'bold');
}

function drawMinimapAndLegend(ctx, state) {
  const x = PANEL.x + 12, y = PANEL.y + 522, w = PANEL.w - 24;
  panelBox(ctx, x, y, w, 66, '#ffffff');
  text(ctx, '🗺️ GARDEN MAP', x + 12, y + 13, 11, '#2e4a1e', 'bold');
  for (let b = 0; b < 5; b++) {
    for (let p = 0; p < 4; p++) {
      const plot = state.beds[b].plots[p];
      ctx.fillStyle = !plot.crop ? '#d8cdb2' : plot.growth >= 3 ? '#ffd23f' : plot.growth === 2 ? '#4da34a' : plot.growth === 1 ? '#8fd694' : '#c9a86a';
      ctx.fillRect(x + 12 + p * 12, y + 22 + b * 7, 10, 5);
    }
  }
  text(ctx, '■ ready  ■ growing  ■ sprout  ■ empty', x + 80, y + 32, 10, '#5b3a1a', 'bold');
  text(ctx, 'Legend: 🟡 ready to pick · 💧 blue bar = water · 🐝 bees help pollinate', x + 12, y + 61, 9, '#5b3a1a', 'bold');
}

function drawAnnotations(ctx, state, shot) {
  const callout = (tx, ty, bx, by, lines, color) => {
    const w = 168, h = 18 + lines.length * 15;
    ctx.fillStyle = 'rgba(255,248,225,0.96)';
    roundRect(ctx, bx, by, w, h, 8); ctx.fill();
    ctx.strokeStyle = color || '#b71c1c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = color || '#b71c1c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 12, by + h); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = color || '#b71c1c';
    ctx.beginPath(); ctx.arc(tx, ty, 4, 0, Math.PI * 2); ctx.fill();
    lines.forEach((ln, i) => text(ctx, ln, bx + 10, by + 16 + i * 15, 11, '#3d2812', 'bold'));
  };
  if (shot === 0) {
    const r0 = plotRect(0, 0);
    callout(r0.x + 70, r0.y + 20, r0.x + 130, r0.y - 52, ['Tomato — READY to pick!', '+9 coins, double in Summer'], '#b71c1c');
    const r1 = plotRect(1, 2);
    callout(r1.x + 70, r1.y + 20, r1.x + 90, r1.y + 78, ['Strawberry — thirsty!', 'Water bar is red — press C'], '#1565c0');
    const r2 = plotRect(3, 0);
    callout(r2.x + 70, r2.y + 20, r2.x + 120, r2.y - 52, ['Pumpkin — 14 coins', 'Slowest crop, biggest pay'], '#e65100');
    const r3 = plotRect(4, 1);
    callout(r3.x + 70, r3.y + 20, r3.x + 60, r3.y + 78, ['Lettuce — grows in 1 day', 'Fast cash for Spring'], '#2e7d32');
  } else if (shot === 1) {
    const r = plotRect(0, 0);
    callout(r.x + 70, r.y + 20, r.x + 130, r.y - 52, ['Fresh seed — day 1', 'Water it to sprout'], '#2e7d32');
    const r2 = plotRect(2, 1);
    callout(r2.x + 70, r2.y + 20, r2.x + 90, r2.y + 78, ['Sunflower sprout', 'Grows tall by day 3'], '#e65100');
  } else if (shot === 2) {
    const r = plotRect(3, 0);
    callout(r.x + 70, r.y + 20, r.x + 130, r.y - 52, ['Pumpkin harvest rush!', '6 pumpkins × 14 coins'], '#e65100');
    const r2 = plotRect(0, 1);
    callout(r2.x + 70, r2.y + 20, r2.x + 90, r2.y + 78, ['Carrots — all ready', 'Basket is overflowing'], '#2e7d32');
  } else {
    const r = plotRect(2, 0);
    callout(r.x + 70, r.y + 20, r.x + 130, r.y - 52, ['Greenhouse strawberry', 'Winter bonus crop ×2'], '#1565c0');
    const r2 = plotRect(3, 1);
    callout(r2.x + 70, r2.y + 20, r2.x + 90, r2.y + 78, ['Pumpkin — slow in cold', 'Keep the soil warm'], '#e65100');
  }
}

function drawWinterOverlay(ctx, state) {
  if (state.season !== 3) return;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 60; i++) {
    const fx = GARDEN.x + hash2(i, 31) * GARDEN.w;
    const fy = GARDEN.y + hash2(i, 47) * GARDEN.h;
    ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFrame(ctx, state, shot, t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#2e4a1e'; ctx.fillRect(0, 0, W, H);
  drawSky(ctx, state.season, t);
  drawPondAndShed(ctx, t);
  drawScarecrow(ctx, t);
  for (let b = 0; b < 5; b++) drawBed(ctx, state, b, t);
  drawGardener(ctx, state, t);
  drawButterflies(ctx, t);
  drawWinterOverlay(ctx, state);
  drawAnnotations(ctx, state, shot);
  // Side panel background
  ctx.fillStyle = '#f5f0dc'; roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.fill();
  drawCalendar(ctx, state);
  drawSeedInventory(ctx, state);
  drawHarvestInventory(ctx, state);
  drawToolBelt(ctx, state);
  drawObjectiveAndMedals(ctx, state);
  drawMinimapAndLegend(ctx, state);
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
}
