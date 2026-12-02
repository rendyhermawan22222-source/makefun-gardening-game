// Embergrove — the HUD: calendar strip, inventory, tool belt, quests,
// market dialog and toasts. All DOM, so it stays crisp when the
// screenshots shrink; the canvas keeps the beds as the hero.

import { CROPS, CROP_BY_ID, DAYS_PER_SEASON, SEASON_GOALS, SEASONS, TOOLS, rankFor } from './config.js';
import { dayInSeason, seasonOf, weatherInfo, yearOf } from './seasons.js';
import { salePrice, seedPriceToday } from './market.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

export function buildHud(root, hooks) {
  root.innerHTML = '';
  const top = el('div', 'topbar');
  top.append(
    el('div', 'brand', '🌻 EMBERGROVE'),
    el('div', 'coins', ''),
    el('div', 'rank', ''),
  );
  const cal = el('div', 'calendar');
  top.append(cal);
  root.append(top);

  const mid = el('div', 'mid');
  const wrap = el('div', 'garden-wrap');
  const canvas = document.createElement('canvas');
  canvas.id = 'garden';
  canvas.width = 880;
  canvas.height = 600;
  wrap.append(canvas);
  const toast = el('div', 'toast', 'Welcome to Embergrove! Till a bed, plant a seed, water it — then End Day.');
  wrap.append(toast);
  mid.append(wrap);

  const side = el('div', 'side');
  const inv = el('div', 'panel inventory');
  inv.append(el('h2', '', '🎒 Inventory'));
  inv.append(el('div', 'inv-seeds'));
  inv.append(el('div', 'inv-harvest'));
  inv.append(el('div', 'inv-supplies'));
  side.append(inv);

  const quests = el('div', 'panel quests');
  quests.append(el('h2', '', '📋 Quests'));
  quests.append(el('div', 'quest-list'));
  quests.append(el('div', 'season-goal'));
  side.append(quests);

  const logPanel = el('div', 'panel logpanel');
  logPanel.append(el('h2', '', '📰 Garden News'));
  logPanel.append(el('div', 'log-list'));
  side.append(logPanel);
  mid.append(side);
  root.append(mid);

  const seedRow = el('div', 'seedrow');
  root.append(seedRow);

  const belt = el('div', 'toolbelt');
  for (const tool of TOOLS) {
    const b = el('button', 'tool', `${tool.key} ${tool.name}`);
    b.dataset.tool = tool.id;
    b.title = tool.verb;
    b.addEventListener('click', () => hooks.onSelectTool(tool.id));
    belt.append(b);
  }
  const endDay = el('button', 'endday', '🌙 End Day (Enter)');
  endDay.addEventListener('click', () => hooks.onEndDay());
  belt.append(endDay);
  const marketBtn = el('button', 'marketbtn', '🛒 Market');
  marketBtn.addEventListener('click', () => hooks.onOpenMarket());
  belt.append(marketBtn);
  const muteBtn = el('button', 'mutebtn', '🔊 Sound');
  muteBtn.addEventListener('click', () => hooks.onMute());
  belt.append(muteBtn);
  root.append(belt);

  const dialog = el('div', 'dialog hidden');
  root.append(dialog);

  return { canvas, toast, dialog, seedRow };
}

export function updateHud(root, state) {
  const season = seasonOf(state.day);
  const coins = root.querySelector('.coins');
  coins.textContent = `🪙 ${state.coins} coins`;
  const rank = root.querySelector('.rank');
  rank.textContent = `🏅 ${rankFor(state.lifetimeEarned)} · Year ${yearOf(state.day)}`;

  // Calendar: 28 days, four season bands, today ringed, forecast icons.
  const cal = root.querySelector('.calendar');
  cal.innerHTML = '';
  const label = el('div', 'cal-label', `${season} · Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON} · ${weatherInfo(state.weather).icon} ${weatherInfo(state.weather).name}`);
  cal.append(label);
  const strip = el('div', 'cal-strip');
  for (let d = 1; d <= 28; d++) {
    const cell = el('div', 'cal-day');
    cell.classList.add(`s-${seasonOf(d).toLowerCase()}`);
    if (d === state.day) cell.classList.add('today');
    if (d < state.day) cell.classList.add('past');
    cell.textContent = String(d);
    if (d === state.day) cell.textContent += weatherInfo(state.weather).icon;
    else if (d === state.day + 1) cell.textContent += weatherInfo(state.forecast[1] ?? 'sunny').icon;
    else if (d === state.day + 2) cell.textContent += weatherInfo(state.forecast[2] ?? 'sunny').icon;
    strip.append(cell);
  }
  cal.append(strip);
  const goal = SEASON_GOALS[season];
  const goalLine = el('div', 'cal-goal', `🎯 ${goal.text} — reward ${goal.reward} coins`);
  cal.append(goalLine);

  // Inventory: seeds, harvest basket, supplies.
  const seeds = root.querySelector('.inv-seeds');
  seeds.innerHTML = '<b>Seeds</b>';
  let anySeed = false;
  for (const crop of CROPS) {
    const n = state.seeds[crop.id] ?? 0;
    if (!n) continue;
    anySeed = true;
    const row = el('div', 'inv-row');
    row.innerHTML = '';
    const dot = el('span', 'dot');
    dot.style.background = crop.fruit;
    row.append(dot, el('span', '', `${crop.name} ×${n}`));
    if (state.selectedCrop === crop.id) row.classList.add('selected');
    row.addEventListener('click', () => {
      state.selectedCrop = crop.id;
      state.tool = 'seeds';
    });
    seeds.append(row);
  }
  if (!anySeed) seeds.append(el('div', 'inv-empty', 'No seeds — visit the Market.'));

  const harvest = root.querySelector('.inv-harvest');
  harvest.innerHTML = '<b>Harvest basket</b>';
  let anyHarvest = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] ?? 0;
    if (!n) continue;
    anyHarvest = true;
    const row = el('div', 'inv-row');
    const dot = el('span', 'dot');
    dot.style.background = crop.fruit;
    row.append(dot, el('span', '', `${crop.name} ×${n} — sells ${salePrice(state, crop.id)} each`));
    harvest.append(row);
  }
  if (!anyHarvest) harvest.append(el('div', 'inv-empty', 'Nothing harvested yet.'));

  const supplies = root.querySelector('.inv-supplies');
  supplies.innerHTML = `<b>Supplies</b> 🧪 Fertiliser ×${state.fertiliser} · 🐛 Spray ×${state.spray} · 🛏️ Beds ${state.bedsOwned}/6`;

  // Quests.
  const qlist = root.querySelector('.quest-list');
  qlist.innerHTML = '';
  for (const q of state.quests) {
    const progress = state.questProgress[q.id] ?? 0;
    const row = el('div', 'quest' + (q.done ? ' done' : ''));
    row.textContent = `${q.done ? '✅' : '•'} ${q.text} — ${Math.min(progress, q.target)}/${q.target} (+${q.reward}c)`;
    qlist.append(row);
  }
  const sg = root.querySelector('.season-goal');
  sg.textContent = `Season: ${SEASON_GOALS[season].text}`;

  // News log.
  const logList = root.querySelector('.log-list');
  logList.innerHTML = '';
  for (const line of state.log.slice(0, 5)) {
    logList.append(el('div', 'log-line', line));
  }

  // Tool belt highlight.
  for (const b of root.querySelectorAll('.tool')) {
    b.classList.toggle('active', b.dataset.tool === state.tool);
  }

  // Seed picker row (visible when the Seed Pouch is in hand).
  const seedRow = root.querySelector('.seedrow');
  seedRow.innerHTML = '';
  if (state.tool === 'seeds') {
    seedRow.append(el('span', 'seedrow-label', 'Plant:'));
    for (const crop of CROPS) {
      const n = state.seeds[crop.id] ?? 0;
      const b = el('button', 'seedchip' + (state.selectedCrop === crop.id ? ' selected' : ''), `${crop.name} ×${n} (${crop.season})`);
      b.disabled = n < 1;
      b.addEventListener('click', () => { state.selectedCrop = crop.id; });
      seedRow.append(b);
    }
  }
}

export function showToast(root, text) {
  const toast = root.querySelector('.toast');
  if (toast) toast.textContent = text;
}

export function openMarket(root, state, hooks) {
  const dialog = root.querySelector('.dialog');
  dialog.classList.remove('hidden');
  dialog.innerHTML = '';
  const box = el('div', 'market');
  box.append(el('h2', '', `🛒 Embergrove Market — Day ${state.day} · ${state.coins} coins`));
  const close = el('button', 'close', '✕ Close');
  close.addEventListener('click', () => dialog.classList.add('hidden'));
  box.append(close);

  const seeds = el('div', 'market-section');
  seeds.append(el('h3', '', 'Seeds (price today)'));
  for (const crop of CROPS) {
    const row = el('div', 'market-row');
    row.append(el('span', '', `${crop.name} — ${crop.season}, ${crop.days} days, sells ${salePrice(state, crop.id)}`));
    const buy1 = el('button', '', `Buy 1 · ${seedPriceToday(state, crop.id)}c`);
    buy1.addEventListener('click', () => { hooks.onBuySeeds(crop.id, 1); openMarket(root, state, hooks); });
    const buy5 = el('button', '', `Buy 5 · ${seedPriceToday(state, crop.id) * 5}c`);
    buy5.addEventListener('click', () => { hooks.onBuySeeds(crop.id, 5); openMarket(root, state, hooks); });
    row.append(buy1, buy5);
    seeds.append(row);
  }
  box.append(seeds);

  const supplies = el('div', 'market-section');
  supplies.append(el('h3', '', 'Supplies & land'));
  const supRow = (label, fn) => {
    const row = el('div', 'market-row');
    row.append(el('span', '', label));
    const b = el('button', '', 'Buy');
    b.addEventListener('click', () => { fn(); openMarket(root, state, hooks); });
    row.append(b);
    supplies.append(row);
  };
  supRow('🧪 Fertiliser ×1 — 6c', () => hooks.onBuySupply('fertiliser', 1));
  supRow('🐛 Bug Spray ×1 — 8c', () => hooks.onBuySupply('spray', 1));
  if (state.bedsOwned < 6) supRow(`🛏️ New garden bed — 150c (have ${state.bedsOwned}/6)`, () => hooks.onBuyBed());
  box.append(supplies);

  const sell = el('div', 'market-section');
  sell.append(el('h3', '', 'Sell your harvest'));
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] ?? 0;
    if (!n) continue;
    any = true;
    const row = el('div', 'market-row');
    row.append(el('span', '', `${crop.name} ×${n} — ${salePrice(state, crop.id)}c each`));
    const b = el('button', '', `Sell ${n} · ${salePrice(state, crop.id) * n}c`);
    b.addEventListener('click', () => { hooks.onSell(crop.id, n); openMarket(root, state, hooks); });
    row.append(b);
    sell.append(row);
  }
  if (any) {
    const all = el('button', 'sellall', '💰 Sell everything');
    all.addEventListener('click', () => { hooks.onSellAll(); openMarket(root, state, hooks); });
    sell.append(all);
  } else {
    sell.append(el('div', 'inv-empty', 'Basket empty — harvest ripe crops first.'));
  }
  box.append(sell);
  dialog.append(box);
}
