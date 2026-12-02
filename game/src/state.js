// Sunpatch Garden — game state: crops, beds, seasons, tools, economy.
// One clear job: hold the whole garden model and the rules that change it.

const CROPS = {
  tomato:     { name: 'Tomato',     color: '#e2483d', leaf: '#3f9e4d', days: 3, value: 9,  icon: '🍅' },
  carrot:     { name: 'Carrot',     color: '#f07f1f', leaf: '#4da34a', days: 2, value: 6,  icon: '🥕' },
  pumpkin:    { name: 'Pumpkin',    color: '#f59a1b', leaf: '#2f7d32', days: 4, value: 14, icon: '🎃' },
  sunflower:  { name: 'Sunflower',  color: '#ffc93c', leaf: '#4a8f3c', days: 3, value: 8,  icon: '🌻' },
  strawberry: { name: 'Strawberry', color: '#e83e6b', leaf: '#3d8b40', days: 2, value: 7,  icon: '🍓' },
  lettuce:    { name: 'Lettuce',    color: '#7ec850', leaf: '#5aa843', days: 1, value: 4,  icon: '🥬' },
};
const CROP_KEYS = ['tomato', 'carrot', 'pumpkin', 'sunflower', 'strawberry', 'lettuce'];

const SEASONS = [
  { name: 'Spring', color: '#8fd694', bonus: 'lettuce',    sky: '#bfe8ff', motto: 'Sow fast, grow faster' },
  { name: 'Summer', color: '#ffd23f', bonus: 'tomato',     sky: '#aee3ff', motto: 'Tomatoes pay double' },
  { name: 'Autumn', color: '#f59a1b', bonus: 'pumpkin',    sky: '#ffe3b3', motto: 'Pumpkins are worth gold' },
  { name: 'Winter', color: '#9fd8ff', bonus: 'strawberry', sky: '#dfeefc', motto: 'Greenhouse strawberries' },
];
const DAYS_PER_SEASON = 7;
const SEASON_GOAL = 120;

const BED_NAMES = ['Sunny Bed', 'Herb Row', 'Berry Patch', 'Pumpkin Patch', 'Flower Border'];
const BED_CROPS = [
  ['tomato', 'tomato', 'carrot', 'lettuce'],
  ['lettuce', 'carrot', 'strawberry', 'lettuce'],
  ['strawberry', 'sunflower', 'strawberry', 'carrot'],
  ['pumpkin', 'pumpkin', 'tomato', 'sunflower'],
  ['sunflower', 'lettuce', 'strawberry', 'tomato'],
];

const TOOLS = [
  { id: 'can',    name: 'Watering Can', icon: '🚿', count: 1 },
  { id: 'trowel', name: 'Trowel',       icon: '🪏', count: 1 },
  { id: 'basket', name: 'Harvest Basket', icon: '🧺', count: 1 },
  { id: 'shears', name: 'Shears',       icon: '✂️', count: 1 },
];

function newPlot(crop, growth, water) {
  return { crop: crop || null, growth: growth || 0, water: water == null ? 40 : water };
}

function newGardenState() {
  const beds = BED_NAMES.map((name, i) => ({
    name,
    plots: BED_CROPS[i].map((c) => newPlot(c, 0, 40)),
  }));
  const seeds = {};
  const harvest = {};
  for (const k of CROP_KEYS) { seeds[k] = 6; harvest[k] = 0; }
  seeds.tomato = 8; seeds.lettuce = 9; seeds.strawberry = 7;
  return {
    season: 1, day: 4, coins: 86, score: 1240,
    beds, seeds, harvest,
    selectedSeed: 'tomato', selectedTool: 'can',
    gardener: { x: 430, y: 300, facing: 1, watering: true },
    weather: 'Sunny', tempC: 27,
    medals: [{ season: 'Spring', medal: 'Gold', coins: 132 }],
    message: 'Water the thirsty beds — tomatoes pay double in Summer!',
    dayLog: ['Day 3: harvested 4 tomatoes (+36 coins)', 'Day 2: planted sunflowers in Flower Border'],
    waterTank: 78, compost: 12, bees: 3,
  };
}

// Stage a fixed, dense scene for a screenshot. No randomness: same shot, same pixels.
function applyShotPreset(state, shot) {
  const set = (bed, plot, crop, growth, water) => {
    state.beds[bed].plots[plot] = newPlot(crop, growth, water);
  };
  if (shot === 0) {
    // Cover: Summer day 4 — every growth stage visible at once, can in hand.
    state.season = 1; state.day = 4; state.coins = 86;
    set(0, 0, 'tomato', 3, 55); set(0, 1, 'tomato', 2, 90); set(0, 2, 'carrot', 3, 40); set(0, 3, 'lettuce', 1, 95);
    set(1, 0, 'lettuce', 0, 85); set(1, 1, 'carrot', 2, 70); set(1, 2, 'strawberry', 3, 30); set(1, 3, 'lettuce', 2, 88);
    set(2, 0, 'strawberry', 1, 92); set(2, 1, 'sunflower', 2, 60); set(2, 2, 'strawberry', 3, 45); set(2, 3, 'carrot', 0, 80);
    set(3, 0, 'pumpkin', 3, 50); set(3, 1, 'pumpkin', 2, 75); set(3, 2, 'tomato', 1, 90); set(3, 3, 'sunflower', 3, 35);
    set(4, 0, 'sunflower', 0, 82); set(4, 1, 'lettuce', 3, 48); set(4, 2, 'strawberry', 2, 68); set(4, 3, 'tomato', 3, 58);
    state.harvest.tomato = 5; state.harvest.carrot = 3; state.harvest.strawberry = 4; state.harvest.lettuce = 2;
    state.gardener = { x: 430, y: 300, facing: 1, watering: true };
    state.message = 'Water the thirsty beds — tomatoes pay double in Summer!';
  } else if (shot === 1) {
    // Spring day 1 — fresh sowing, sprouts everywhere, seed pouch open.
    state.season = 0; state.day = 1; state.coins = 24; state.score = 310;
    for (let b = 0; b < 5; b++) for (let p = 0; p < 4; p++) state.beds[b].plots[p] = newPlot(BED_CROPS[b][p], p % 2 === 0 ? 0 : 1, 90);
    state.harvest = Object.fromEntries(CROP_KEYS.map((k) => [k, 0]));
    state.gardener = { x: 300, y: 430, facing: 1, watering: false };
    state.selectedSeed = 'lettuce';
    state.message = 'Spring Day 1 — sow lettuce first, it pays in a single day!';
    state.medals = [];
  } else if (shot === 2) {
    // Autumn day 6 — harvest rush, pumpkins ripe, basket overflowing.
    state.season = 2; state.day = 6; state.coins = 214; state.score = 2890;
    set(0, 0, 'tomato', 3, 45); set(0, 1, 'carrot', 3, 50); set(0, 2, 'carrot', 3, 42); set(0, 3, 'lettuce', 3, 60);
    set(1, 0, 'lettuce', 3, 55); set(1, 1, 'carrot', 3, 48); set(1, 2, 'strawberry', 3, 40); set(1, 3, 'lettuce', 2, 70);
    set(2, 0, 'strawberry', 3, 44); set(2, 1, 'sunflower', 3, 52); set(2, 2, 'strawberry', 3, 38); set(2, 3, 'carrot', 3, 46);
    set(3, 0, 'pumpkin', 3, 55); set(3, 1, 'pumpkin', 3, 48); set(3, 2, 'pumpkin', 3, 51); set(3, 3, 'sunflower', 3, 43);
    set(4, 0, 'sunflower', 3, 47); set(4, 1, 'lettuce', 3, 58); set(4, 2, 'strawberry', 3, 41); set(4, 3, 'tomato', 3, 49);
    state.harvest.tomato = 11; state.harvest.carrot = 9; state.harvest.pumpkin = 6; state.harvest.strawberry = 8; state.harvest.sunflower = 5; state.harvest.lettuce = 7;
    state.gardener = { x: 620, y: 330, facing: -1, watering: false };
    state.selectedTool = 'basket';
    state.message = 'Autumn harvest rush! Pumpkins are worth 14 coins each.';
    state.medals = [
      { season: 'Spring', medal: 'Gold', coins: 132 },
      { season: 'Summer', medal: 'Gold', coins: 148 },
    ];
  } else {
    // Winter day 2 — snow-dusted beds, greenhouse glow, season medals on show.
    state.season = 3; state.day = 2; state.coins = 268; state.score = 3410;
    set(0, 0, 'strawberry', 2, 70); set(0, 1, 'tomato', 1, 65); set(0, 2, 'carrot', 2, 60); set(0, 3, 'lettuce', 0, 75);
    set(1, 0, 'lettuce', 1, 72); set(1, 1, 'carrot', 2, 68); set(1, 2, 'strawberry', 3, 55); set(1, 3, 'lettuce', 1, 70);
    set(2, 0, 'strawberry', 3, 58); set(2, 1, 'sunflower', 1, 62); set(2, 2, 'strawberry', 2, 66); set(2, 3, 'carrot', 1, 71);
    set(3, 0, 'pumpkin', 1, 64); set(3, 1, 'pumpkin', 2, 59); set(3, 2, 'tomato', 2, 63); set(3, 3, 'sunflower', 0, 74);
    set(4, 0, 'sunflower', 2, 61); set(4, 1, 'lettuce', 1, 69); set(4, 2, 'strawberry', 3, 57); set(4, 3, 'tomato', 1, 67);
    state.harvest.tomato = 14; state.harvest.carrot = 12; state.harvest.pumpkin = 9; state.harvest.strawberry = 11; state.harvest.sunflower = 8; state.harvest.lettuce = 10;
    state.gardener = { x: 500, y: 380, facing: 1, watering: true };
    state.weather = 'Light snow'; state.tempC = 2;
    state.message = 'Winter: greenhouse strawberries pay double — keep them watered!';
    state.medals = [
      { season: 'Spring', medal: 'Gold', coins: 132 },
      { season: 'Summer', medal: 'Gold', coins: 148 },
      { season: 'Autumn', medal: 'Silver', coins: 121 },
    ];
  }
  return state;
}

function stageOf(plot) { return plot.crop ? plot.growth : -1; }

function plantSeed(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  const key = state.selectedSeed;
  if (p.crop || state.seeds[key] <= 0) return false;
  p.crop = key; p.growth = 0; p.water = 80;
  state.seeds[key]--;
  state.message = `Planted ${CROPS[key].name} in ${state.beds[bed].name}.`;
  return true;
}

function waterPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (state.waterTank <= 0) { state.message = 'Water tank empty — refill at the pond!'; return false; }
  p.water = 100; state.waterTank = Math.max(0, state.waterTank - 4);
  state.message = `Watered ${state.beds[bed].name} — soil is soaked.`;
  return true;
}

function harvestPlot(state, bed, plot) {
  const p = state.beds[bed].plots[plot];
  if (!p.crop || p.growth < 3) return false;
  const crop = CROPS[p.crop];
  const bonus = SEASONS[state.season].bonus === p.crop ? 2 : 1;
  const earned = crop.value * bonus;
  state.coins += earned; state.score += earned * 10;
  state.harvest[p.crop]++;
  state.message = `Harvested ${crop.name} (+${earned} coins${bonus === 2 ? ' — season bonus!' : ''})`;
  state.beds[bed].plots[plot] = newPlot(null, 0, 55);
  return true;
}

function endDay(state) {
  let grown = 0, thirsty = 0;
  for (const bed of state.beds) for (const p of bed.plots) {
    if (!p.crop) continue;
    if (p.water > 30 && p.growth < 3) { p.growth++; grown++; }
    if (p.water <= 30) thirsty++;
    p.water = Math.max(0, p.water - 35);
  }
  state.dayLog.unshift(`Day ${state.day}: ${grown} crops grew, ${thirsty} beds thirsty`);
  state.dayLog = state.dayLog.slice(0, 3);
  state.day++;
  if (state.day > DAYS_PER_SEASON) {
    const earned = state.coins;
    const medal = earned >= SEASON_GOAL ? 'Gold' : earned >= 80 ? 'Silver' : 'Bronze';
    state.medals.push({ season: SEASONS[state.season].name, medal, coins: earned });
    state.season = (state.season + 1) % 4;
    state.day = 1;
    state.message = `${SEASONS[state.season].name} begins — ${SEASONS[state.season].motto}.`;
  } else {
    state.message = `Day ${state.day} of ${SEASONS[state.season].name} — ${grown} crops grew overnight.`;
  }
  state.waterTank = Math.min(100, state.waterTank + 20);
  return state;
}

function seasonCoins(state) { return state.coins; }
function totalHarvest(state) { return CROP_KEYS.reduce((s, k) => s + state.harvest[k], 0); }
function readyCount(state) {
  let n = 0;
  for (const bed of state.beds) for (const p of bed.plots) if (p.crop && p.growth >= 3) n++;
  return n;
}
function thirstyCount(state) {
  let n = 0;
  for (const bed of state.beds) for (const p of bed.plots) if (p.crop && p.water <= 30) n++;
  return n;
}
