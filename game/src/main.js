// Sunpatch Garden — entry: input, game loop, screenshot staging (?shot=).
// One clear job: wire state + render + sound together and run the frame loop.

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const SHOT_MODE = shotParam !== null;
const shotIndex = SHOT_MODE ? (parseInt(shotParam, 10) || 0) : 0;

let state = newGardenState();
if (SHOT_MODE) applyShotPreset(state, shotIndex);

const keys = {};
let mouse = { x: 0, y: 0, down: false };

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

function plotAt(mx, my) {
  for (let b = 0; b < 5; b++) for (let p = 0; p < 4; p++) {
    const r = plotRect(b, p);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return { bed: b, plot: p };
  }
  return null;
}

function usePlot(bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (state.selectedTool === 'basket' || p.crop) {
    if (p.crop && p.growth >= 3) { if (harvestPlot(state, bed, plot)) playHarvest(); else playError(); return; }
    if (p.crop && state.selectedTool === 'can') { if (waterPlot(state, bed, plot)) playWater(); else playError(); return; }
    if (p.crop) { if (waterPlot(state, bed, plot)) playWater(); else playError(); return; }
  }
  if (plantSeed(state, bed, plot)) playPlant(); else playError();
}

canvas.addEventListener('mousemove', (e) => { mouse = canvasPos(e); });
canvas.addEventListener('click', (e) => {
  ensureAudio();
  const pos = canvasPos(e);
  // End Day button
  if (pos.x >= 1060 && pos.x <= 1170 && pos.y >= 10 && pos.y <= 44) { endDay(state); playDayEnd(); return; }
  // Sound toggle
  if (pos.x >= 1180 && pos.x <= 1268 && pos.y >= 10 && pos.y <= 44) { toggleSound(); return; }
  // Seed picker in the side panel
  const px = PANEL.x + 12, py = PANEL.y + 134;
  if (pos.y >= py + 28 && pos.y <= py + 94) {
    const idx = Math.floor((pos.x - (px + 12)) / ((PANEL.w - 24) / 6));
    if (idx >= 0 && idx < 6) { state.selectedSeed = CROP_KEYS[idx]; state.selectedTool = 'trowel'; return; }
  }
  // Tool belt
  const ty = PANEL.y + 358;
  if (pos.y >= ty + 26 && pos.y <= ty + 58) {
    const idx = Math.floor((pos.x - (px + 12)) / ((PANEL.w - 24) / 4));
    if (idx >= 0 && idx < 4) { state.selectedTool = TOOLS[idx].id; return; }
  }
  const hit = plotAt(pos.x, pos.y);
  if (hit) {
    state.gardener.x = Math.max(120, Math.min(840, pos.x - 40));
    state.gardener.y = Math.max(200, Math.min(600, pos.y - 60));
    state.gardener.facing = pos.x >= state.gardener.x ? 1 : -1;
    state.gardener.watering = state.selectedTool === 'can';
    usePlot(hit.bed, hit.plot);
  }
});

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6') { state.selectedSeed = CROP_KEYS[parseInt(k, 10) - 1]; state.selectedTool = 'trowel'; }
  if (k === 'c') { state.selectedTool = 'can'; state.gardener.watering = true; }
  if (k === 'b') state.selectedTool = 'basket';
  if (k === 'e') { endDay(state); playDayEnd(); }
  if (k === 'm') toggleSound();
});

function moveGardener(dt) {
  const speed = 260 * dt;
  let moved = false;
  if (keys['w'] || keys['arrowup']) { state.gardener.y -= speed; moved = true; }
  if (keys['s'] || keys['arrowdown']) { state.gardener.y += speed; moved = true; }
  if (keys['a'] || keys['arrowleft']) { state.gardener.x -= speed; state.gardener.facing = -1; moved = true; }
  if (keys['d'] || keys['arrowright']) { state.gardener.x += speed; state.gardener.facing = 1; moved = true; }
  state.gardener.x = Math.max(60, Math.min(850, state.gardener.x));
  state.gardener.y = Math.max(180, Math.min(620, state.gardener.y));
  if (moved) state.gardener.watering = false;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = SHOT_MODE ? 1.2 : now / 1000;
  if (!SHOT_MODE) moveGardener(dt);
  drawFrame(ctx, state, shotIndex, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
