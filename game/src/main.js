// Embergrove — boot and game loop.
// Builds the HUD, wires the tools to the plots, runs the render loop,
// and ends the day when asked. With ?shot=<name> it shows one fixed
// garden state for screenshots instead of a fresh game.

import { CROPS, CROP_BY_ID, TOOLS } from './config.js';
import { installInput, plotAtPixel } from './input.js';
import { renderGarden, spawnParticles } from './render.js';
import { buildHud, openMarket, showToast, updateHud } from './hud.js';
import {
  buyExtraBed, endDay, feedPlot, harvestPlot, loadGame, newGame,
  plantSeed, pullWeed, saveGame, sprayPlot, tillPlot, waterPlot,
} from './state.js';
import { buySeeds, buySupply, sellAll, sellHarvest } from './market.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';
import { gardenGeometry } from './input.js';
import { seasonOf } from './seasons.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shot = shotName ? applyShot(shotName) : null;

let state = shot ? shot.state : (loadGame() ?? newGame());
const root = document.getElementById('app');
const hud = buildHud(root, {
  onSelectTool,
  onEndDay,
  onOpenMarket: () => openMarket(root, state, marketHooks),
  onMute: toggleMute,
});
const canvas = hud.canvas;
const ctx = canvas.getContext('2d');

const marketHooks = {
  onBuySeeds: (id, n) => report(buySeeds(state, id, n), sfx.coin),
  onBuySupply: (kind, n) => report(buySupply(state, kind, n), sfx.coin),
  onBuyBed: () => report(buyExtraBed(state), sfx.coin),
  onSell: (id, n) => report(sellHarvest(state, id, n), sfx.coin),
  onSellAll: () => report(sellAll(state), sfx.coin),
};

let hover = null;
const mouse = shot ? { x: shot.mouse.x, y: shot.mouse.y } : { x: -1, y: -1 };

installInput(canvas, {
  plotAtPixel: (px, py) => {
    const geo = gardenGeometry(canvas.width, canvas.height, state.bedsOwned);
    return plotAtPixel(geo, state.bedsOwned, px, py);
  },
  onHover: (plot) => { hover = plot; },
  onUseTool: (bed, col) => useTool(bed, col),
  onInspect: (bed, col) => inspectPlot(bed, col),
  onSelectTool,
  onEndDay,
  onMute: toggleMute,
  onCloseDialog: () => root.querySelector('.dialog').classList.add('hidden'),
  onCycleCrop: (dir) => {
    const owned = CROPS.filter((c) => (state.seeds[c.id] ?? 0) > 0);
    if (!owned.length) return;
    const i = owned.findIndex((c) => c.id === state.selectedCrop);
    state.selectedCrop = owned[(i + dir + owned.length) % owned.length].id;
    state.tool = 'seeds';
    updateHud(root, state);
  },
});

function report(message, sound) {
  if (message) {
    showToast(root, message);
    sfx.error();
  } else if (sound) {
    sound();
  }
  updateHud(root, state);
  saveGame(state);
}

function onSelectTool(toolId) {
  state.tool = toolId;
  const tool = TOOLS.find((t) => t.id === toolId);
  showToast(root, `${tool.name} in hand — ${tool.verb}. Click a bed to use it.`);
  updateHud(root, state);
  saveGame(state);
}

function toggleMute() {
  const muted = setMuted(!isMuted());
  const btn = root.querySelector('.mutebtn');
  if (btn) btn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  showToast(root, muted ? 'Sound off.' : 'Sound on.');
}

function plotCentre(bed, col) {
  const geo = gardenGeometry(canvas.width, canvas.height, state.bedsOwned);
  return {
    x: geo.marginX + col * (geo.bedW + geo.gapX) + geo.bedW / 2,
    y: geo.top + bed * (geo.bedH + geo.gapY) + geo.bedH / 2,
  };
}

function useTool(bed, col) {
  const plot = state.beds[bed][col];
  const centre = plotCentre(bed, col);
  let message = null;
  let sound = null;
  let fx = null;
  switch (state.tool) {
    case 'hoe': message = tillPlot(state, plot); sound = sfx.till; break;
    case 'seeds': message = plantSeed(state, plot); sound = sfx.plant; fx = 'leaf'; break;
    case 'can': message = waterPlot(state, plot); sound = sfx.water; fx = 'water'; break;
    case 'fertiliser': message = feedPlot(state, plot); sound = sfx.plant; fx = 'leaf'; break;
    case 'shears': message = harvestPlot(state, plot); sound = sfx.harvest; fx = 'coin'; break;
    case 'spray': message = sprayPlot(state, plot); sound = sfx.spray; break;
    case 'trowel': message = pullWeed(state, plot); sound = sfx.weed; break;
    default: message = 'Pick a tool from the belt below.';
  }
  if (!message && fx) spawnParticles(fx, centre.x, centre.y);
  if (message) {
    showToast(root, message);
    sfx.error();
  } else if (sound) {
    sound();
  }
  updateHud(root, state);
  saveGame(state);
}

function inspectPlot(bed, col) {
  const plot = state.beds[bed][col];
  if (!plot.crop) {
    showToast(root, plot.weed ? 'Weeds! Use the Trowel (7) to pull them.'
      : plot.tilled ? 'Tilled and empty — plant a seed (2).'
      : 'Wild grass. Till it with the Hoe (1).');
    return;
  }
  const crop = CROP_BY_ID[plot.crop];
  const pct = Math.round(plot.growth * 100);
  showToast(root, `${crop.name} — ${pct}% grown, moisture ${plot.moisture}/3${plot.ready ? ' — READY to harvest!' : ''}${plot.pest ? ` — ${plot.pest}s nibbling! Spray them.` : ''}`);
}

function onEndDay() {
  const seasonBefore = seasonOf(state.day);
  endDay(state);
  const seasonAfter = seasonOf(state.day);
  if (seasonBefore !== seasonAfter) {
    showToast(root, `A new season begins: ${seasonAfter}! Check the calendar for its goal.`);
  } else {
    showToast(root, `Day ${state.day} dawns — ${state.weather}. The garden grew overnight.`);
  }
  sfx.day();
  updateHud(root, state);
  saveGame(state);
}

// A fresh-game hint: pre-till the first bed so the first click plants.
if (!shot && state.day === 1 && state.beds.flat().every((p) => !p.tilled)) {
  state.beds[0][0].tilled = true;
  state.beds[0][1].tilled = true;
  state.beds[0][2].tilled = true;
}

updateHud(root, state);
if (shot?.toast) showToast(root, shot.toast);
if (shot?.openMarket) openMarket(root, state, marketHooks);

function loop(time) {
  renderGarden(ctx, state, hover, shot ? { x: shot.mouse.x, y: shot.mouse.y } : mouse, time);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Keep the live mouse position for the tool-in-hand drawing.
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
  mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
});

document.getElementById('newgame').addEventListener('click', () => {
  if (window.confirm('Start a new garden? Your current one will be lost.')) {
    state = newGame();
    updateHud(root, state);
    saveGame(state);
  }
});
