// main.js — bootstrap and game loop for The Last Lighthouse Keeper.
// One job: own the canvas, the clock and the frame; everything else
// lives in world, state, input, dialogue, inventory, audio, render.

import { VIEW } from './world.js';
import { createState, applyShotState } from './state.js';
import { render } from './render.js';
import { handleClick, updateWalk, cursorAt, hoverLabel } from './input.js';
import { initAudio, setMuted, playClick, playPickup, playKeyJingle, playUnlock, playGullCry, playSplash, playLampIgnite, playShipHorn } from './audio.js';

const sfx = {
  click: playClick,
  pickup: playPickup,
  key: playKeyJingle,
  unlock: playUnlock,
  gull: playGullCry,
  splash: playSplash,
  ignite: playLampIgnite,
  horn: playShipHorn,
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const state = createState();
const mouse = { x: 640, y: 360 };
let lastTime = performance.now();

// Screenshot shortcuts: ?shot=cover|dialogue|lit|ending jumps to a
// state the player can also reach by playing normally, click by click.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShotState(state, shot);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  mouse.x = p.x;
  mouse.y = p.y;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  mouse.x = p.x;
  mouse.y = p.y;
  initAudio();
  handleClick(state, p.x, p.y, sfx);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
  }
  if (event.key === 'Escape' && state.logbookOpen) state.logbookOpen = false;
});

// Mute button lives in render; the click handler in input.js flips it,
// and this watcher keeps WebAudio in step with the flag.
let lastMuted = state.muted;
setInterval(() => {
  if (state.muted !== lastMuted) {
    lastMuted = state.muted;
    setMuted(state.muted);
  }
}, 200);

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;
  if (state.started) updateWalk(state, dt, sfx);
  if (state.flags.ending) {
    state.endingTime += dt;
    state.endingProgress = Math.min(1, state.endingProgress + dt * 0.8);
  }
  const cursorKind = cursorAt(state, mouse);
  const hover = hoverLabel(state, mouse);
  render(ctx, state, mouse, cursorKind, hover, t);
  requestAnimationFrame(frame);
}

// Expose a tiny debug handle for the play-test harness: the current
// flags and inventory, so an automated test can assert the puzzle chain.
window.__keeper = {
  state,
  flags() { return { ...state.flags }; },
  inventory() { return [...state.inventory]; },
  dialogue() { return state.dialogue ? { ...state.dialogue } : null; },
};

requestAnimationFrame(frame);
