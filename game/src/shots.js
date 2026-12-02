// Embergrove — deterministic screenshot states.
// Each shot builds a full game state by hand (no gameplay, no random
// drift) so the screenshots are exact renders of the game's own code
// and look the same every time they are taken.

import { gardenGeometry } from './input.js';
import { newGame } from './state.js';

function setPlot(state, bed, col, patch) {
  Object.assign(state.beds[bed][col], { tilled: true, ...patch });
}

function stockUp(state) {
  state.seeds = {
    radish: 6, pea: 4, lettuce: 5, strawberry: 3,
    tomato: 5, corn: 4, chilli: 3, sunmelon: 2,
    carrot: 4, cabbage: 3, pumpkin: 2, moonbean: 3,
  };
  state.fertiliser = 4;
  state.spray = 3;
}

function mouseOverPlot(bed, col, bedsOwned) {
  const geo = gardenGeometry(880, 600, bedsOwned);
  return {
    x: geo.marginX + col * (geo.bedW + geo.gapX) + geo.bedW / 2,
    y: geo.top + bed * (geo.bedH + geo.gapY) + geo.bedH / 2,
  };
}

// The cover: a Summer garden at its busiest — crops at every stage,
// the watering can in hand over a thirsty tomato, a full inventory.
function shotCover() {
  const state = newGame(11);
  state.day = 12; // Summer, day 5
  state.weather = 'sunny';
  state.forecast = ['sunny', 'rain', 'sunny'];
  state.coins = 186;
  state.lifetimeEarned = 214;
  state.lifetimeHarvest = 23;
  stockUp(state);
  state.harvest = { radish: 4, lettuce: 2, strawberry: 3 };
  state.tool = 'can';
  state.selectedCrop = 'tomato';
  setPlot(state, 0, 0, { crop: 'radish', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 0, 1, { crop: 'radish', growth: 0.6, moisture: 2 });
  setPlot(state, 0, 2, { crop: 'pea', growth: 0.3, moisture: 1 });
  setPlot(state, 0, 3, { crop: 'lettuce', growth: 0.8, moisture: 3 });
  setPlot(state, 0, 4, { crop: 'strawberry', growth: 0.55, moisture: 2 });
  setPlot(state, 0, 5, { crop: 'strawberry', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 1, 0, { crop: 'tomato', growth: 0.7, moisture: 0 });
  setPlot(state, 1, 1, { crop: 'tomato', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 1, 2, { crop: 'tomato', growth: 0.4, moisture: 2 });
  setPlot(state, 1, 3, { crop: 'corn', growth: 0.85, moisture: 2 });
  setPlot(state, 1, 4, { crop: 'corn', growth: 0.35, moisture: 1 });
  setPlot(state, 1, 5, { crop: 'chilli', growth: 0.9, moisture: 2, pest: 'aphid' });
  setPlot(state, 2, 0, { crop: 'sunmelon', growth: 0.5, moisture: 3, fed: true });
  setPlot(state, 2, 1, { crop: 'sunmelon', growth: 0.15, moisture: 2 });
  setPlot(state, 2, 2, { crop: 'tomato', growth: 0.2, moisture: 1 });
  setPlot(state, 2, 3, { weed: true });
  setPlot(state, 2, 4, { crop: 'pea', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 2, 5, { crop: 'lettuce', growth: 0.45, moisture: 0 });
  setPlot(state, 3, 0, { crop: 'corn', growth: 0.6, moisture: 2 });
  setPlot(state, 3, 1, { crop: 'chilli', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 3, 2, { crop: 'radish', growth: 0.1, moisture: 1 });
  setPlot(state, 3, 5, { crop: 'sunmelon', growth: 0.75, moisture: 2 });
  state.log = [
    'Harvested 3 Strawberries.',
    'Quest done: Harvest 6 crops — +25 coins, +3 Radish seeds!',
    'Rain fell overnight — every bed is watered.',
  ];
  state.questProgress = { harvest6: 6, earn150: 84, weed5: 2 };
  markQuestDone(state, 'harvest6');
  return { state, mouse: mouseOverPlot(1, 0, 4), openMarket: false, toast: 'Summer Day 5 — the tomatoes are thirsty. Water them, then harvest what is READY.' };
}

// The market: an Autumn harvest day with the shop open and a basket
// full of pumpkins and carrots to sell.
function shotMarket() {
  const state = newGame(23);
  state.day = 18; // Autumn, day 4
  state.weather = 'cloudy';
  state.forecast = ['cloudy', 'rain', 'sunny'];
  state.coins = 342;
  state.lifetimeEarned = 512;
  state.lifetimeHarvest = 41;
  stockUp(state);
  state.harvest = { pumpkin: 3, carrot: 8, cabbage: 2, tomato: 4 };
  state.tool = 'shears';
  state.selectedCrop = 'pumpkin';
  setPlot(state, 0, 0, { crop: 'pumpkin', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 0, 1, { crop: 'pumpkin', growth: 0.7, moisture: 1 });
  setPlot(state, 0, 2, { crop: 'carrot', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 0, 3, { crop: 'carrot', growth: 0.5, moisture: 2 });
  setPlot(state, 0, 4, { crop: 'cabbage', growth: 0.8, moisture: 3 });
  setPlot(state, 0, 5, { crop: 'cabbage', growth: 0.3, moisture: 1 });
  setPlot(state, 1, 0, { crop: 'tomato', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 1, 1, { crop: 'tomato', growth: 0.6, moisture: 2 });
  setPlot(state, 1, 2, { crop: 'pumpkin', growth: 0.4, moisture: 2 });
  setPlot(state, 1, 3, { crop: 'carrot', growth: 0.9, moisture: 2, pest: 'slug' });
  setPlot(state, 1, 4, { crop: 'corn', growth: 0.2, moisture: 0 });
  setPlot(state, 1, 5, { weed: true });
  setPlot(state, 2, 0, { crop: 'pumpkin', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 2, 1, { crop: 'carrot', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 2, 2, { crop: 'cabbage', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 2, 4, { crop: 'pumpkin', growth: 0.55, moisture: 2 });
  setPlot(state, 2, 5, { crop: 'carrot', growth: 0.35, moisture: 1 });
  setPlot(state, 3, 0, { crop: 'tomato', growth: 0.75, moisture: 2 });
  setPlot(state, 3, 3, { crop: 'pumpkin', growth: 0.9, moisture: 2 });
  setPlot(state, 3, 5, { crop: 'carrot', growth: 0.65, moisture: 2 });
  state.log = [
    'Sold 6 Carrots for 66 coins.',
    'Harvested 2 Pumpkins.',
    'A slug is nibbling the carrots!',
  ];
  state.questProgress = { harvest12: 9, earn400: 210, pumpkin1: 1 };
  markQuestDone(state, 'pumpkin1');
  return { state, mouse: mouseOverPlot(0, 0, 4), openMarket: true, toast: 'Autumn harvest day — sell the pumpkins while the price is good.' };
}

// Autumn dusk: pumpkins ripe, a weed and a slug to deal with, the
// Autumn goal on the calendar.
function shotAutumn() {
  const state = newGame(37);
  state.day = 20; // Autumn, day 6
  state.weather = 'rain';
  state.forecast = ['rain', 'cloudy', 'sunny'];
  state.coins = 428;
  state.lifetimeEarned = 640;
  state.lifetimeHarvest = 55;
  stockUp(state);
  state.harvest = { pumpkin: 5, carrot: 6, cabbage: 4 };
  state.tool = 'can';
  state.selectedCrop = 'carrot';
  setPlot(state, 0, 0, { crop: 'pumpkin', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 0, 1, { crop: 'pumpkin', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 0, 2, { crop: 'pumpkin', growth: 0.6, moisture: 3 });
  setPlot(state, 0, 3, { crop: 'carrot', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 0, 4, { crop: 'carrot', growth: 0.7, moisture: 3 });
  setPlot(state, 0, 5, { crop: 'cabbage', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 1, 0, { crop: 'cabbage', growth: 0.5, moisture: 3 });
  setPlot(state, 1, 1, { crop: 'carrot', growth: 0.3, moisture: 2 });
  setPlot(state, 1, 2, { crop: 'pumpkin', growth: 0.85, moisture: 3, pest: 'aphid' });
  setPlot(state, 1, 3, { weed: true });
  setPlot(state, 1, 4, { crop: 'carrot', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 1, 5, { crop: 'cabbage', growth: 0.9, moisture: 3 });
  setPlot(state, 2, 0, { crop: 'pumpkin', growth: 0.4, moisture: 2 });
  setPlot(state, 2, 1, { crop: 'carrot', growth: 0.55, moisture: 3 });
  setPlot(state, 2, 2, { crop: 'cabbage', growth: 0.2, moisture: 2 });
  setPlot(state, 2, 4, { crop: 'pumpkin', growth: 1, ready: true, moisture: 3 });
  setPlot(state, 2, 5, { crop: 'carrot', growth: 0.8, moisture: 3 });
  setPlot(state, 3, 0, { crop: 'cabbage', growth: 0.65, moisture: 3 });
  setPlot(state, 3, 2, { crop: 'pumpkin', growth: 0.7, moisture: 3 });
  setPlot(state, 3, 5, { crop: 'carrot', growth: 1, ready: true, moisture: 3 });
  state.log = [
    'Rain fell overnight — every bed is watered.',
    'Harvested 2 Pumpkins.',
    'Quest done: Grow a Pumpkin — +45 coins!',
  ];
  state.questProgress = { harvest12: 12, earn400: 388, pumpkin1: 1 };
  markQuestDone(state, 'harvest12');
  markQuestDone(state, 'pumpkin1');
  return { state, mouse: mouseOverPlot(0, 3, 4), openMarket: false, toast: 'Autumn rain — every bed is watered. Harvest the ripe pumpkins before the storm.' };
}

// Winter: snow over the beds, Moonbeans glowing, the year's end near.
function shotWinter() {
  const state = newGame(51);
  state.day = 25; // Winter, day 4
  state.weather = 'snow';
  state.forecast = ['snow', 'cloudy', 'snow'];
  state.coins = 612;
  state.lifetimeEarned = 1240;
  state.lifetimeHarvest = 88;
  stockUp(state);
  state.seeds.moonbean = 6;
  state.harvest = { pumpkin: 4, moonbean: 2, cabbage: 3 };
  state.tool = 'can';
  state.selectedCrop = 'moonbean';
  setPlot(state, 0, 0, { crop: 'moonbean', growth: 0.8, moisture: 1 });
  setPlot(state, 0, 1, { crop: 'moonbean', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 0, 2, { crop: 'moonbean', growth: 0.45, moisture: 1 });
  setPlot(state, 0, 3, { crop: 'moonbean', growth: 0.6, moisture: 2 });
  setPlot(state, 0, 4, { crop: 'cabbage', growth: 0.9, moisture: 1 });
  setPlot(state, 0, 5, { crop: 'moonbean', growth: 0.25, moisture: 1 });
  setPlot(state, 1, 0, { crop: 'moonbean', growth: 0.7, moisture: 1 });
  setPlot(state, 1, 1, { crop: 'pumpkin', growth: 0.95, moisture: 1 });
  setPlot(state, 1, 2, { crop: 'moonbean', growth: 1, ready: true, moisture: 2 });
  setPlot(state, 1, 3, { weed: true });
  setPlot(state, 1, 4, { crop: 'moonbean', growth: 0.35, moisture: 1 });
  setPlot(state, 1, 5, { crop: 'cabbage', growth: 0.5, moisture: 1 });
  setPlot(state, 2, 0, { crop: 'moonbean', growth: 0.55, moisture: 1 });
  setPlot(state, 2, 2, { crop: 'moonbean', growth: 0.9, moisture: 1, pest: 'slug' });
  setPlot(state, 2, 3, { crop: 'pumpkin', growth: 0.8, moisture: 1 });
  setPlot(state, 2, 5, { crop: 'moonbean', growth: 0.15, moisture: 0 });
  setPlot(state, 3, 0, { crop: 'moonbean', growth: 0.65, moisture: 1 });
  setPlot(state, 3, 3, { crop: 'moonbean', growth: 1, ready: true, moisture: 1 });
  setPlot(state, 3, 5, { crop: 'cabbage', growth: 1, ready: true, moisture: 1 });
  state.log = [
    'Snow blankets the beds. Only Moonbeans grow.',
    'Harvested 2 Moonbeans for the Lantern!',
    'Winter Lantern: 2 of 3 Moonbeans grown.',
  ];
  state.questProgress = { moonbean1: 1, rich300: 300, earn400: 400 };
  markQuestDone(state, 'moonbean1');
  markQuestDone(state, 'earn400');
  return { state, mouse: mouseOverPlot(0, 1, 4), openMarket: false, toast: 'Winter snow — only Moonbeans grow now. Two grown for the Lantern, one to go.' };
}

function markQuestDone(state, questId) {
  const q = state.quests.find((x) => x.id === questId);
  if (q) q.done = true;
}

const SHOTS = { cover: shotCover, market: shotMarket, autumn: shotAutumn, winter: shotWinter };

export function applyShot(name) {
  const build = SHOTS[name] ?? SHOTS.cover;
  return build();
}

export function shotNames() {
  return Object.keys(SHOTS);
}
