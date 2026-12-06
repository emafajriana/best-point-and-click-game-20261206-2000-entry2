// main.js — wires the browser to the logic: clicks become examine /
// move / talk / use, the inventory strip selects an object, the
// cursor says what answers back, and ?shot= stages a real state for
// the maker's screenshots (a render of the game's own code, nothing
// borrowed). window.__game is the debug handle the play pass reads.
import { SCENES, HOTSPOTS } from './data.js';
import { createGame, examine, move, talk, useItem, score, playStep, SOLUTION } from './logic.js';
import { draw, W, H, STRIP_TOP } from './render.js';
import { clickSound, featSound, winSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const game = createGame();
let selected = null;
let lastFeatSeen = null;

window.__game = {
  get scene() { return game.scene; },
  get inventory() { return [...game.inventory]; },
  get dialogue() { return game.dialogue; },
  get feats() { return [...game.feats]; },
  get examined() { return game.examined; },
  get heard() { return [...game.heard]; },
  get solved() { return [...game.solved]; },
  get actions() { return game.actions; },
  get won() { return game.won; },
  get score() { return score(game); },
};

function afterAction() {
  if (game.won) {
    game.score = score(game);
    winSound();
  } else if (game.lastFeat && game.lastFeat !== lastFeatSeen) {
    lastFeatSeen = game.lastFeat;
    featSound();
  } else {
    clickSound();
  }
  render();
}

function render() {
  draw(ctx, game, selected, performance.now());
}

function hitHotspot(x, y) {
  return HOTSPOTS.find(
    (h) => h.scene === game.scene && Math.hypot(h.x - x, h.y - y) < 26,
  );
}

function hitExit(x, y) {
  for (const [target, exit] of Object.entries(SCENES[game.scene].exits)) {
    if (Math.abs(exit.x - x) < 90 && Math.abs(exit.y - y) < 18) return target;
  }
  return null;
}

function hitSlot(x, y) {
  if (y < STRIP_TOP + 34 || y > STRIP_TOP + 96) return -1;
  const i = Math.floor((x - 16) / 158);
  if (i < 0 || i >= 8) return -1;
  return i < game.inventory.length ? i : -1;
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  if (!game.started) {
    game.started = true;
    game.dialogue = 'The jetty. The storm is coming, and the lamp is dark. Sari waits in the cottage; the light must be back by midnight.';
    render();
    return;
  }
  if (game.won) {
    Object.assign(game, createGame());
    game.started = true;
    selected = null;
    render();
    return;
  }
  const slot = hitSlot(x, y);
  if (slot >= 0) {
    const id = game.inventory[slot];
    if (selected === id) {
      selected = null;
    } else if (selected && selected !== id) {
      useItem(game, selected, id);
      selected = null;
      afterAction();
    } else {
      selected = id;
    }
    render();
    return;
  }
  const spot = hitHotspot(x, y);
  if (spot) {
    if (selected) {
      useItem(game, selected, spot.id);
      selected = null;
    } else if (spot.id === 'sari') {
      talk(game);
    } else {
      examine(game, spot.id);
    }
    afterAction();
    return;
  }
  const exit = hitExit(x, y);
  if (exit) {
    selected = null;
    move(game, exit);
    afterAction();
  }
});

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  const over = hitSlot(x, y) >= 0 || hitHotspot(x, y) || hitExit(x, y);
  canvas.style.cursor = over ? 'pointer' : 'default';
});

// ---- ?shot= staging: real states of the real game, for screenshots ----
function stageShot(kind) {
  game.started = true;
  const steps = {
    // Cover: the keeper back on the jetty, pockets full, storm coming.
    cover: [
      ['examine', 'mooring-rope'],
      ['move', 'beach'],
      ['examine', 'wreck-timber'],
      ['examine', 'tide-pool'],
      ['move', 'jetty'],
    ],
    talk: [
      ['examine', 'mooring-rope'],
      ['move', 'beach'],
      ['examine', 'wreck-timber'],
      ['examine', 'tide-pool'],
      ['examine', 'tide-pool'],
      ['use', 'fish', 'gull'],
      ['move', 'base'],
      ['examine', 'supply-crate'],
      ['examine', 'supply-crate'],
      ['examine', 'logbook'],
      ['move', 'cottage'],
      ['examine', 'stove'],
      ['talk'],
    ],
    lamp: [
      ['examine', 'mooring-rope'],
      ['move', 'beach'],
      ['examine', 'wreck-timber'],
      ['examine', 'tide-pool'],
      ['examine', 'tide-pool'],
      ['use', 'fish', 'gull'],
      ['move', 'base'],
      ['examine', 'supply-crate'],
      ['examine', 'supply-crate'],
      ['examine', 'logbook'],
      ['use', 'rope', 'hook'],
      ['move', 'lamp'],
      ['examine', 'prism-rack'],
      ['examine', 'fuse-box'],
    ],
    end: SOLUTION,
  }[kind];
  if (!steps) return;
  for (const step of steps) playStep(game, step);
  if (kind === 'end') {
    game.score = score(game);
  }
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
render();
