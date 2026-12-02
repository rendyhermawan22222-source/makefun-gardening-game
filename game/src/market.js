// Embergrove — the market: seed prices, daily price wobble, buying
// and selling. Prices shift a little every day, so a harvest held for
// a good day can be worth more than one sold at once.

import { CROP_BY_ID, CROPS, TOOLS } from './config.js';
import { addLog, checkCoinQuests, questTick } from './state.js';
import { makeRng } from './random.js';

// Today's sale price for a crop: base price wobbling ±25% by day.
export function salePrice(state, cropId) {
  const rng = makeRng(state.day * 7919 + cropId.length * 131);
  const wobble = 0.75 + rng() * 0.5;
  return Math.max(1, Math.round(CROP_BY_ID[cropId].sellPrice * wobble));
}

export function seedPriceToday(state, cropId) {
  const rng = makeRng(state.day * 104729 + cropId.length * 17);
  const wobble = 0.9 + rng() * 0.3;
  return Math.max(1, Math.round(CROP_BY_ID[cropId].seedPrice * wobble));
}

export function buySeeds(state, cropId, count) {
  const price = seedPriceToday(state, cropId) * count;
  if (state.coins < price) return `Not enough coins — ${count} ${CROP_BY_ID[cropId].name} seeds cost ${price}.`;
  state.coins -= price;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  addLog(state, `Bought ${count} ${CROP_BY_ID[cropId].name} seeds for ${price} coins.`);
  return null;
}

export function buySupply(state, kind, count) {
  const tool = TOOLS.find((t) => t.id === kind);
  const price = (tool ? tool.price : 0) * count;
  if (state.coins < price) return `Not enough coins — ${count} ${tool.name} cost ${price}.`;
  state.coins -= price;
  if (kind === 'fertiliser') state.fertiliser += count;
  if (kind === 'spray') state.spray += count;
  addLog(state, `Bought ${count} ${tool.name} for ${price} coins.`);
  return null;
}

export function sellHarvest(state, cropId, count) {
  const have = state.harvest[cropId] ?? 0;
  if (have < 1) return `Nothing to sell — no ${CROP_BY_ID[cropId].name} in the basket.`;
  const n = Math.min(count, have);
  const price = salePrice(state, cropId) * n;
  state.harvest[cropId] -= n;
  state.coins += price;
  state.lifetimeEarned += price;
  state.seasonEarned += price;
  questTick(state, 'earn', price);
  checkCoinQuests(state);
  addLog(state, `Sold ${n} ${CROP_BY_ID[cropId].name} for ${price} coins.`);
  return null;
}

export function sellAll(state) {
  let total = 0;
  for (const crop of CROPS) {
    const have = state.harvest[crop.id] ?? 0;
    if (have < 1) continue;
    const price = salePrice(state, crop.id) * have;
    total += price;
    state.harvest[crop.id] = 0;
  }
  if (total === 0) return 'The basket is empty — harvest something first.';
  state.coins += total;
  state.lifetimeEarned += total;
  state.seasonEarned += total;
  questTick(state, 'earn', total);
  checkCoinQuests(state);
  addLog(state, `Sold the whole basket for ${total} coins!`);
  return null;
}
