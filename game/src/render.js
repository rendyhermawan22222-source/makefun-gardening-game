// Embergrove — the garden renderer: every plant, bed, tool and sky
// is drawn on one canvas with plain shapes, in the season's own
// palette. No images are loaded; the art is code.

import { BED_COLS, CROP_BY_ID } from './config.js';
import { gardenGeometry, plotAtPixel } from './input.js';
import { seasonOf } from './seasons.js';
import { cropOf, stageOf } from './state.js';

const SEASON_SKY = {
  Spring: ['#bfe8c9', '#e8f7d9'],
  Summer: ['#a8d8f0', '#fdf3c4'],
  Autumn: ['#e8c9a0', '#f7e3c4'],
  Winter: ['#c9d6e8', '#eef2f7'],
};

const SEASON_GRASS = {
  Spring: '#7cc46a',
  Summer: '#5da24a',
  Autumn: '#b98a3e',
  Winter: '#dfe8e2',
};

let particles = [];

export function spawnParticles(kind, x, y) {
  for (let i = 0; i < 10; i++) {
    particles.push({
      kind, x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 1.6, vy: -0.6 - Math.random() * 1.4,
      life: 1, decay: 0.03 + Math.random() * 0.03,
    });
  }
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, x, y, w, h, time) {
  const cx = x + w / 2;
  const base = y + h - 6;
  const sway = Math.sin(time / 900 + x) * 1.5;
  if (stage === 0) {
    // Just-sown seed: two tiny leaves poking out.
    drawLeaf(ctx, cx - 3, base - 4, 8, -0.5, crop.leaf);
    drawLeaf(ctx, cx + 3, base - 4, 8, 0.5, crop.leaf);
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.arc(cx, base - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    drawLeaf(ctx, cx - 5, base - 7, 12, -0.6, crop.leaf);
    drawLeaf(ctx, cx + 5, base - 7, 12, 0.6, crop.leaf);
    drawLeaf(ctx, cx, base - 10, 12, 0, crop.leaf);
    return;
  }
  const tall = crop.id === 'corn' || crop.id === 'sunmelon';
  const height = tall ? h * 0.85 : h * (0.45 + stage * 0.12);
  const top = base - height;
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = stage >= 3 ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - height * 0.5, cx + sway, top);
  ctx.stroke();
  // Leaves along the stem.
  const leaves = 2 + stage;
  for (let i = 0; i < leaves; i++) {
    const ly = base - (height * (i + 1)) / (leaves + 1);
    drawLeaf(ctx, cx - 6, ly, 13 + stage * 2, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 6, ly, 13 + stage * 2, 0.7, crop.leaf);
  }
  if (stage === 2) {
    // Buds: small pale dots at the leaf joints.
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(cx + sway, top + 4, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Fruiting stages: the crop's own fruit, counted by stage.
  const fruits = stage === 3 ? 2 : 3 + Math.min(2, crop.yield);
  ctx.fillStyle = crop.fruit;
  for (let i = 0; i < fruits; i++) {
    const fx = cx - 12 + (i % 3) * 12 + sway * 0.5;
    const fy = top + 8 + Math.floor(i / 3) * 12;
    const r = crop.id === 'pumpkin' || crop.id === 'sunmelon' ? 8 : 5;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(fx - 2, fy - 2, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
  if (crop.id === 'moonbean' && stage >= 3) {
    // Moonbeans glow in the dark of Winter.
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time / 400);
    ctx.fillStyle = '#b7a6ff';
    ctx.beginPath();
    ctx.arc(cx + sway, top + 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (stage >= 4) {
    // Ripe: a soft golden sparkle so the eye finds harvests.
    const tw = 0.5 + 0.5 * Math.sin(time / 300 + x);
    ctx.save();
    ctx.globalAlpha = 0.4 + 0.4 * tw;
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 16, top - 2);
    ctx.lineTo(cx + 20, top - 6);
    ctx.moveTo(cx + 20, top - 2);
    ctx.lineTo(cx + 16, top - 6);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWeed(ctx, x, y, w, h) {
  ctx.strokeStyle = '#2f6b2a';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + i * 6, y + h - 4);
    ctx.quadraticCurveTo(x + w / 2 + i * 9, y + h * 0.4, x + w / 2 + i * 12, y + h * 0.25);
    ctx.stroke();
  }
}

function drawPest(ctx, x, y, kind) {
  ctx.fillStyle = kind === 'slug' ? '#8a6d3b' : '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(x, y, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 3, y - 2, 1.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawToolInHand(ctx, toolId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  if (toolId === 'can') {
    // A watering can, tilted, with drops falling from its spout.
    ctx.fillStyle = '#4a90d9';
    ctx.strokeStyle = '#2f5f8f';
    ctx.beginPath();
    ctx.roundRect(-14, -8, 26, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(26, -12);
    ctx.lineTo(28, -6);
    ctx.lineTo(13, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7ec8f7';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(30 + i * 3, -2 + i * 7, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (toolId === 'hoe') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = '#b8b8c0';
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(22, -2);
    ctx.lineTo(14, 2);
    ctx.closePath();
    ctx.fill();
  } else if (toolId === 'shears') {
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(8, -8);
    ctx.moveTo(10, 10);
    ctx.lineTo(-8, -8);
    ctx.stroke();
  } else if (toolId === 'seeds') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.roundRect(-10, -6, 20, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('SEED', -9, 6);
  } else if (toolId === 'fertiliser') {
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('N', -3, 4);
  } else if (toolId === 'spray') {
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.roundRect(-6, -10, 12, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#4a90d9';
    ctx.fillRect(-2, -14, 4, 5);
  } else {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -8);
    ctx.stroke();
    ctx.fillStyle = '#b8b8c0';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(0, -16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function renderGarden(ctx, state, hover, mouse, time) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const season = seasonOf(state.day);
  const sky = SEASON_SKY[season];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // A low sun or moon, and soft clouds drifting.
  ctx.fillStyle = season === 'Winter' ? '#f4f1de' : '#ffd23e';
  ctx.beginPath();
  ctx.arc(W - 70, 46, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time / 60 + i * 260) % (W + 200)) - 100;
    ctx.beginPath();
    ctx.ellipse(cx, 34 + i * 18, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The lawn the beds sit on.
  ctx.fillStyle = SEASON_GRASS[season];
  ctx.fillRect(0, H - 26, W, 26);

  const geo = gardenGeometry(W, H, state.bedsOwned);
  for (let b = 0; b < state.bedsOwned; b++) {
    for (let c = 0; c < BED_COLS; c++) {
      const plot = state.beds[b][c];
      const x = geo.marginX + c * (geo.bedW + geo.gapX);
      const y = geo.top + b * (geo.bedH + geo.gapY);
      const w = geo.bedW;
      const h = geo.bedH;
      const isHover = hover && hover.bed === b && hover.col === c;

      // Soil: untilled grass, tilled earth, darker when wet.
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.clip();
      if (!plot.tilled) {
        ctx.fillStyle = SEASON_GRASS[season];
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 8 + i * 16, y + h - 6);
          ctx.lineTo(x + 10 + i * 16, y + h - 16);
          ctx.stroke();
        }
      } else {
        const wet = plot.moisture / 3;
        ctx.fillStyle = wet > 0.66 ? '#4a2f18' : wet > 0.33 ? '#5d3d20' : '#7a5230';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let i = 1; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 4, y + (h * i) / 4);
          ctx.lineTo(x + w - 4, y + (h * i) / 4);
          ctx.stroke();
        }
        // Moisture drops shown along the bottom edge.
        for (let i = 0; i < plot.moisture; i++) {
          ctx.fillStyle = '#4a90d9';
          ctx.beginPath();
          ctx.arc(x + 10 + i * 12, y + h - 8, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (plot.crop) {
        const crop = CROP_BY_ID[plot.crop];
        drawPlant(ctx, crop, stageOf(plot), x + 4, y + 2, w - 8, h - 8, time);
        if (plot.ready) {
          ctx.fillStyle = '#ffd23e';
          ctx.font = 'bold 11px sans-serif';
          ctx.strokeStyle = 'rgba(0,0,0,0.7)';
          ctx.lineWidth = 3;
          ctx.strokeText('READY', x + 6, y + 14);
          ctx.fillText('READY', x + 6, y + 14);
        }
      }
      if (plot.weed) drawWeed(ctx, x, y, w, h);
      if (plot.pest) drawPest(ctx, x + w - 14, y + 14, plot.pest);
      if (isHover) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      }
      ctx.restore();
    }
  }

  // Weather on top of the garden.
  if (state.weather === 'rain' || state.weather === 'storm') {
    ctx.strokeStyle = 'rgba(120,160,220,0.7)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 97 + time / 8) % (W + 40)) - 20;
      const ry = (i * 53 + time / 4) % H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 12);
      ctx.stroke();
    }
  }
  if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 50; i++) {
      const sx = (i * 89 + time / 30) % W;
      const sy = (i * 47 + time / 12) % H;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Particles: water drops, harvest sparkles.
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.kind === 'water' ? '#4a90d9' : '#ffd23e';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.kind === 'water' ? 3 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The tool in hand follows the mouse over the garden.
  if (mouse && mouse.x >= 0 && mouse.y >= 0) {
    drawToolInHand(ctx, state.tool, mouse.x, mouse.y - 14);
  }
}

export { plotAtPixel };
