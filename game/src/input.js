// Embergrove — mouse and keyboard input.
// The canvas is the garden: a click uses the tool in hand on the plot
// under the cursor. Keys 1-7 pick tools, Tab cycles seed choice, Enter
// ends the day, M mutes, Esc closes dialogs.

import { BED_COLS, TOOLS } from './config.js';

export function installInput(canvas, hooks) {
  const state = { mouseX: -1, mouseY: -1, hover: null };

  function plotAt(x, y) {
    const rect = canvas.getBoundingClientRect();
    const px = (x - rect.left) * (canvas.width / rect.width);
    const py = (y - rect.top) * (canvas.height / rect.height);
    return hooks.plotAtPixel(px, py);
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    state.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
    state.hover = plotAt(e.clientX, e.clientY);
    hooks.onHover(state.hover);
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouseX = -1;
    state.mouseY = -1;
    state.hover = null;
    hooks.onHover(null);
  });

  canvas.addEventListener('click', (e) => {
    const plot = plotAt(e.clientX, e.clientY);
    if (plot) hooks.onUseTool(plot.bed, plot.col);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const plot = plotAt(e.clientX, e.clientY);
    if (plot) hooks.onInspect(plot.bed, plot.col);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) { hooks.onSelectTool(tool.id); return; }
    if (e.key === 'Enter') { hooks.onEndDay(); return; }
    if (e.key === 'm' || e.key === 'M') { hooks.onMute(); return; }
    if (e.key === 'Escape') { hooks.onCloseDialog(); return; }
    if (e.key === 'Tab') { e.preventDefault(); hooks.onCycleCrop(e.shiftKey ? -1 : 1); }
  });

  return state;
}

// The garden grid geometry, shared by input and render so a click
// always lands on the plot the eye sees.
export function gardenGeometry(canvasWidth, canvasHeight, bedsOwned) {
  const marginX = 24;
  const top = 14;
  const gapX = 14;
  const gapY = 16;
  const bedW = (canvasWidth - marginX * 2 - gapX * (BED_COLS - 1)) / BED_COLS;
  const bedH = (canvasHeight - top - 8 - gapY * (bedsOwned - 1)) / bedsOwned;
  return { marginX, top, gapX, gapY, bedW, bedH };
}

export function plotAtPixel(geo, bedsOwned, px, py) {
  for (let b = 0; b < bedsOwned; b++) {
    const y0 = geo.top + b * (geo.bedH + geo.gapY);
    if (py < y0 || py > y0 + geo.bedH) continue;
    for (let c = 0; c < BED_COLS; c++) {
      const x0 = geo.marginX + c * (geo.bedW + geo.gapX);
      if (px >= x0 && px <= x0 + geo.bedW) return { bed: b, col: c };
    }
  }
  return null;
}
