// Embergrove — the garden's state: plots, tools, coins, quests, days.
// A plot holds one crop (or nothing), its soil moisture, whether it was
// fed, weeds and pests. The state is plain JSON so it saves to
// localStorage and so a screenshot can build one by hand.

import {
  BED_COLS, BED_ROWS, CROP_BY_ID, EXTRA_BED_PRICE, MAX_BEDS,
  SEASON_GOALS, START_COINS, START_SEEDS,
} from './config.js';
import { chance, intBetween, makeRng, pick } from './random.js';
import { growthRate, rollForecast, rollWeather, seasonOf, weatherInfo } from './seasons.js';
import { QUESTS } from './config.js';

export const SAVE_KEY = 'embergove-save-v1';

export function newPlot() {
  return {
    tilled: false, crop: null, growth: 0, moisture: 0,
    fed: false, weed: false, pest: null, ready: false, wateredToday: false,
  };
}

export function newGame(seed) {
  const rng = makeRng(seed ?? (Date.now() % 2147483647));
  const beds = [];
  for (let b = 0; b < BED_ROWS; b++) {
    const bed = [];
    for (let c = 0; c < BED_COLS; c++) bed.push(newPlot());
    beds.push(bed);
  }
  const state = {
    seed: seed ?? 1,
    day: 1,
    coins: START_COINS,
    lifetimeEarned: 0,
    lifetimeHarvest: 0,
    beds,
    bedsOwned: BED_ROWS,
    seeds: { ...START_SEEDS },
    harvest: {},
    fertiliser: 2,
    spray: 1,
    tool: 'can',
    selectedCrop: 'radish',
    weather: 'sunny',
    forecast: [],
    quests: [],
    questProgress: {},
    seasonEarned: 0,
    seasonHarvest: 0,
    seasonMoonbeans: 0,
    weedsPulled: 0,
    pestsSprayed: 0,
    wateredCount: 0,
    grownCrops: {},
    log: [],
    muted: false,
    over: false,
    yearSummary: null,
    rngState: 0,
  };
  state.forecast = rollForecast(rng, 1);
  state.weather = state.forecast[0];
  state.rngState = Math.floor(rng() * 2147483647);
  dealQuests(state, rng);
  return state;
}

function dealQuests(state, rng) {
  const pool = [...QUESTS];
  state.quests = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const q = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    state.quests.push({ ...q, done: false });
    state.questProgress[q.id] = 0;
  }
}

export function cropOf(plot) {
  return plot.crop ? CROP_BY_ID[plot.crop] : null;
}

// A plot can be planted when it is tilled, empty and weed-free.
export function canPlant(plot) {
  return plot.tilled && !plot.crop && !plot.weed;
}

// Growth stage 0..stages-1 for drawing, from growth 0..1.
export function stageOf(plot) {
  const crop = cropOf(plot);
  if (!crop) return 0;
  return Math.min(crop.stages - 1, Math.floor(plot.growth * crop.stages));
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}

export function questTick(state, kind, amount, cropId) {
  for (const q of state.quests) {
    if (q.done) continue;
    if (q.kind !== kind) continue;
    if (q.kind === 'grow' && q.crop !== cropId) continue;
    state.questProgress[q.id] = (state.questProgress[q.id] ?? 0) + amount;
    if (state.questProgress[q.id] >= q.target) {
      q.done = true;
      state.coins += q.reward;
      state.seeds[q.seed] = (state.seeds[q.seed] ?? 0) + 3;
      addLog(state, `Quest done: ${q.text} — +${q.reward} coins, +3 ${CROP_BY_ID[q.seed].name} seeds!`);
    }
  }
}

export function checkCoinQuests(state) {
  for (const q of state.quests) {
    if (q.done) continue;
    if (q.kind === 'coins' && state.coins >= q.target) {
      q.done = true;
      state.coins += q.reward;
      state.seeds[q.seed] = (state.seeds[q.seed] ?? 0) + 3;
      addLog(state, `Quest done: ${q.text} — +${q.reward} coins!`);
    }
    if (q.kind === 'variety' && Object.keys(state.grownCrops).length >= q.target) {
      q.done = true;
      state.coins += q.reward;
      state.seeds[q.seed] = (state.seeds[q.seed] ?? 0) + 3;
      addLog(state, `Quest done: ${q.text} — +${q.reward} coins!`);
    }
  }
}

// ---- player actions, one function per tool ----

export function tillPlot(state, plot) {
  if (plot.tilled || plot.weed) return 'Already tilled — or weeded over.';
  plot.tilled = true;
  plot.moisture = 1;
  return null;
}

export function plantSeed(state, plot) {
  if (!canPlant(plot)) return 'Till the soil first, and pull any weeds.';
  const cropId = state.selectedCrop;
  const crop = CROP_BY_ID[cropId];
  if ((state.seeds[cropId] ?? 0) < 1) return `No ${crop.name} seeds left — buy more at the market.`;
  const season = seasonOf(state.day);
  if (growthRate(crop, season, state.weather) === 0) {
    return `${crop.name} will not grow in ${season}. Plant it in ${crop.season}.`;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.ready = false;
  plot.fed = false;
  return null;
}

export function waterPlot(state, plot) {
  if (!plot.tilled) return 'Till the soil first.';
  if (plot.moisture >= 3) return 'This bed is soaked already.';
  plot.moisture = Math.min(3, plot.moisture + 1);
  plot.wateredToday = true;
  state.wateredCount += 1;
  questTick(state, 'water', 1);
  return null;
}

export function feedPlot(state, plot) {
  if (!plot.crop) return 'Nothing growing here to feed.';
  if (plot.fed) return 'Already fed today.';
  if (state.fertiliser < 1) return 'Out of fertiliser — buy more at the market.';
  state.fertiliser -= 1;
  plot.fed = true;
  plot.growth = Math.min(1, plot.growth + 0.25);
  return null;
}

export function harvestPlot(state, plot) {
  if (!plot.crop || !plot.ready) return 'Nothing ripe here yet.';
  const crop = cropOf(plot);
  let amount = crop.yield;
  if (plot.pest) amount = Math.max(1, amount - 1);
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + amount;
  state.lifetimeHarvest += 1;
  state.seasonHarvest += 1;
  if (crop.id === 'moonbean') state.seasonMoonbeans = (state.seasonMoonbeans ?? 0) + 1;
  state.grownCrops[crop.id] = true;
  questTick(state, 'harvest', 1);
  questTick(state, 'grow', 1, crop.id);
  checkCoinQuests(state);
  addLog(state, `Harvested ${amount} ${crop.name}${amount > 1 ? 's' : ''}.`);
  plot.crop = null;
  plot.growth = 0;
  plot.ready = false;
  plot.fed = false;
  plot.pest = null;
  return null;
}

export function sprayPlot(state, plot) {
  if (!plot.pest) return 'No pests on this bed.';
  if (state.spray < 1) return 'Out of bug spray — buy more at the market.';
  state.spray -= 1;
  plot.pest = null;
  state.pestsSprayed += 1;
  questTick(state, 'pest', 1);
  addLog(state, 'Pests sprayed away. The leaves sigh with relief.');
  return null;
}

export function pullWeed(state, plot) {
  if (!plot.weed) return 'No weeds here.';
  plot.weed = false;
  state.weedsPulled += 1;
  questTick(state, 'weed', 1);
  return null;
}

export function buyExtraBed(state) {
  if (state.bedsOwned >= MAX_BEDS) return 'The garden is as big as it gets.';
  if (state.coins < EXTRA_BED_PRICE) return `A new bed costs ${EXTRA_BED_PRICE} coins.`;
  state.coins -= EXTRA_BED_PRICE;
  const bed = [];
  for (let c = 0; c < BED_COLS; c++) bed.push(newPlot());
  state.beds.push(bed);
  state.bedsOwned += 1;
  addLog(state, `A new bed is dug! ${state.bedsOwned} beds now.`);
  return null;
}

// ---- the day turns over ----

export function endDay(state) {
  const rng = makeRng(state.rngState || 1);
  const season = seasonOf(state.day);
  const weather = weatherInfo(state.weather);
  const nextDay = state.day + 1;
  const nextSeason = seasonOf(nextDay);

  for (const bed of state.beds) {
    for (const plot of bed) {
      plot.wateredToday = false;
      plot.fed = false;
      if (!plot.crop) {
        // Empty tilled beds can sprout weeds overnight.
        if (plot.tilled && !plot.weed && chance(rng, 0.08)) plot.weed = true;
        continue;
      }
      const crop = cropOf(plot);
      const rate = growthRate(crop, season, state.weather);
      const thirsty = plot.moisture < crop.water;
      if (rate > 0 && !thirsty && weather.growth > 0) {
        plot.growth = Math.min(1, plot.growth + (rate * weather.growth) / crop.days);
      }
      if (plot.growth >= 1) plot.ready = true;
      // Pests love ripe, unsprayed crops.
      if (plot.ready && !plot.pest && chance(rng, 0.12)) {
        plot.pest = pick(rng, ['aphid', 'slug']);
      }
      // A storm can snap a stem.
      if (state.weather === 'storm' && plot.crop && chance(rng, 0.1)) {
        addLog(state, `The storm snapped a ${crop.name}!`);
        plot.crop = null;
        plot.growth = 0;
        plot.ready = false;
      }
      // Soil dries out by the weather's dry rate.
      plot.moisture = Math.max(0, plot.moisture - weather.dry);
    }
  }

  // Season goal check at the season's end.
  if (nextSeason !== season) {
    const goal = SEASON_GOALS[season];
    const met = season === 'Spring' ? state.seasonEarned >= goal.target
      : season === 'Summer' ? state.seasonHarvest >= goal.target
      : season === 'Autumn' ? state.coins >= goal.target
      : (state.seasonMoonbeans ?? 0) >= goal.target;
    if (met) {
      state.coins += goal.reward;
      addLog(state, `${season} goal met: ${goal.text} — +${goal.reward} coins!`);
    } else {
      addLog(state, `${season} goal missed: ${goal.text}. Next year!`);
    }
    state.seasonEarned = 0;
    state.seasonHarvest = 0;
    state.seasonMoonbeans = 0;
    if (nextDay % 28 === 1) {
      state.yearSummary = `Year ${Math.floor(state.day / 28)} complete — ${state.lifetimeHarvest} crops harvested, ${state.lifetimeEarned} coins earned.`;
      state.over = false; // endless: a new year begins
    }
  }

  state.day = nextDay;
  state.weather = rollWeather(rng, nextDay);
  state.forecast = rollForecast(rng, nextDay);
  state.rngState = Math.floor(rng() * 2147483647);
  if (state.weather === 'rain') {
    for (const bed of state.beds) for (const plot of bed) {
      if (plot.tilled) plot.moisture = Math.min(3, plot.moisture + 1);
    }
    addLog(state, 'Rain fell overnight — every bed is watered.');
  }
  // Fresh quests when the board is empty of open ones.
  if (state.quests.every((q) => q.done)) dealQuests(state, rng);
  checkCoinQuests(state);
  return state;
}

export function saveGame(state) {
  try {
    const copy = { ...state, log: state.log.slice(0, 6) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // Storage may be unavailable; the game still plays.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || !Array.isArray(state.beds)) return null;
    return state;
  } catch {
    return null;
  }
}
