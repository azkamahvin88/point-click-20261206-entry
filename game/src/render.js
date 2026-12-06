// render.js — the painter for The Last Lighthouse Keeper. Every pixel
// is drawn procedurally on one Canvas 2D: dusk sky, teal sea, the
// red-and-white tower, Mara in her yellow raincoat, Captain on the
// wall, and all the UI (dialogue, inventory, logbook, ending).
// One job: draw the current state. No input, no game logic here.

import { VIEW, SCENERY, hotspotVisible, HOTSPOTS } from './world.js';
import { STRIP, SLOT_SIZE, SLOT_GAP, SLOT_START_X, slotRect } from './inventory.js';
import { DIALOGUE_BOX, CHOICE_H } from './input.js';
import { ITEMS } from './world.js';
import { LOGBOOK_PAGES } from './state.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Static decorations, fixed by seed so every render agrees.
const rng = mulberry32(20261206);
const STARS = [];
for (let i = 0; i < 70; i += 1) {
  STARS.push({ x: rng() * 1280, y: rng() * 260, r: 0.6 + rng() * 1.4, a: 0.3 + rng() * 0.6 });
}
const GRASS = [];
for (let i = 0; i < 90; i += 1) {
  GRASS.push({ x: rng() * 1280, y: 560 + rng() * 150, h: 6 + rng() * 12 });
}
const CLOUDS = [
  { x: 120, y: 90, w: 220, h: 26 },
  { x: 620, y: 60, w: 280, h: 30 },
  { x: 1020, y: 130, w: 200, h: 22 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#2b2350');
  g.addColorStop(0.45, '#6b3a6e');
  g.addColorStop(0.8, '#c65f3f');
  g.addColorStop(1, '#e8915a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 400);
  // Stars fading in at the top of the dusk sky.
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 0.8 + s.x));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun, half-sunk into the horizon.
  const sun = SCENERY.sun;
  const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 150);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  glow.addColorStop(0.5, 'rgba(255, 150, 80, 0.35)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 160, sun.y - 160, 320, 320);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(43, 35, 80, 0.55)';
  for (const c of CLOUDS) {
    const cx = ((c.x + t * 4) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, c.y + 8, c.w / 3, c.h / 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, SCENERY.seaTop, 0, SCENERY.seaBottom);
  g.addColorStop(0, '#1d5c63');
  g.addColorStop(0.6, '#123f4a');
  g.addColorStop(1, '#0d2f3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENERY.seaTop, 1280, SCENERY.seaBottom - SCENERY.seaTop);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.35)';
  for (let i = 0; i < 14; i += 1) {
    const y = 396 + i * 9;
    const w = 60 + 120 * Math.sin(t * 0.7 + i * 1.3);
    ctx.fillRect(880 - w / 2 + Math.sin(t + i) * 8, y, Math.max(24, w), 2.5);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(190, 230, 225, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 410 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The ship in trouble, far out, with a small answering light.
  const ship = SCENERY.ship;
  ctx.fillStyle = '#0a222c';
  ctx.beginPath();
  ctx.moveTo(ship.x - 52, ship.y + 14);
  ctx.lineTo(ship.x + 52, ship.y + 14);
  ctx.lineTo(ship.x + 40, ship.y + 26);
  ctx.lineTo(ship.x - 40, ship.y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(ship.x - 8, ship.y - 12, 16, 26);
  ctx.fillRect(ship.x - 2, ship.y - 34, 3, 24);
  const blink = Math.sin(t * 2.4) > 0;
  ctx.fillStyle = blink ? '#ffe9a8' : '#8a6f3a';
  ctx.beginPath();
  ctx.arc(ship.x, ship.y - 36, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCliff(ctx) {
  const g = ctx.createLinearGradient(0, 500, 0, 720);
  g.addColorStop(0, '#4a3b33');
  g.addColorStop(0.5, '#3a2f2a');
  g.addColorStop(1, '#241d1a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(320, 505, 640, 528);
  ctx.quadraticCurveTo(960, 550, 1280, 522);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Rocky speckles.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173) % 1280;
    const y = 560 + ((i * 97) % 140);
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + (i % 5) * 3, 4 + (i % 3) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The worn path Mara walks on.
  ctx.fillStyle = 'rgba(214, 178, 130, 0.35)';
  ctx.beginPath();
  ctx.ellipse(640, 650, 560, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grass tufts.
  ctx.strokeStyle = '#5d7a45';
  ctx.lineWidth = 2;
  for (const tuft of GRASS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 3, tuft.y);
    ctx.lineTo(tuft.x + 5, tuft.y - tuft.h * 0.8);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, state, t) {
  const L = SCENERY.lighthouse;
  const lit = state.flags.lampLit;
  // Tower: white with two red bands, shaded on the right.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(L.x, L.base);
  ctx.lineTo(L.x + 14, L.top);
  ctx.lineTo(L.x + L.width - 14, L.top);
  ctx.lineTo(L.x + L.width, L.base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 60, 50, 0.25)';
  ctx.beginPath();
  ctx.moveTo(L.x + L.width - 30, L.top);
  ctx.lineTo(L.x + L.width - 14, L.top);
  ctx.lineTo(L.x + L.width, L.base);
  ctx.lineTo(L.x + L.width - 34, L.base);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(L.x + 8, 268, L.width - 16, 42);
  ctx.fillRect(L.x + 4, 420, L.width - 8, 44);
  // Door at the base, with the note pinned to it.
  ctx.fillStyle = '#5a3a26';
  roundRect(ctx, 206, 470, 58, 92, 6);
  ctx.fill();
  ctx.fillStyle = '#7a5236';
  ctx.beginPath();
  ctx.arc(252, 518, 4, 0, Math.PI * 2);
  ctx.fill();
  // The note: a pale scrap of paper.
  ctx.fillStyle = '#f7efcf';
  ctx.fillRect(218, 452, 34, 44);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  ctx.strokeRect(218, 452, 34, 44);
  ctx.strokeStyle = '#5a4a30';
  ctx.beginPath();
  ctx.moveTo(224, 464); ctx.lineTo(246, 464);
  ctx.moveTo(224, 472); ctx.lineTo(246, 472);
  ctx.moveTo(224, 480); ctx.lineTo(240, 480);
  ctx.stroke();
  // Lamp room: dark frame, glass, and the lamp itself.
  const R = SCENERY.lampRoom;
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, R.x - 8, R.y - 12, R.w + 16, R.h + 24, 8);
  ctx.fill();
  const glass = ctx.createLinearGradient(R.x, R.y, R.x, R.y + R.h);
  glass.addColorStop(0, lit ? '#ffe9a8' : '#3a4a5a');
  glass.addColorStop(1, lit ? '#ffb84d' : '#22303e');
  ctx.fillStyle = glass;
  ctx.fillRect(R.x, R.y, R.w, R.h);
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(R.x + (R.w / 4) * i, R.y);
    ctx.lineTo(R.x + (R.w / 4) * i, R.y + R.h);
    ctx.stroke();
  }
  // The lamp flame.
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(R.x + R.w / 2, R.y + R.h / 2, 12, 20 + Math.sin(t * 6) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(248, 119, 4, 248, 119, 120);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(128, -1, 240, 240);
  }
  // Roof cap.
  ctx.fillStyle = '#8e2f26';
  ctx.beginPath();
  ctx.moveTo(R.x - 14, R.y - 12);
  ctx.lineTo(R.x + R.w / 2, R.y - 34);
  ctx.lineTo(R.x + R.w + 14, R.y - 12);
  ctx.closePath();
  ctx.fill();
  // The sweeping beam once the lamp burns.
  if (lit) {
    const angle = -0.5 + 0.55 * Math.sin(t * 0.45);
    ctx.save();
    ctx.translate(248, 119);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    beam.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(900, -90);
    ctx.lineTo(900, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawShed(ctx, state) {
  const S = SCENERY.shed;
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, S.x, S.y, S.w, S.h, 4);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(S.x - 8, S.y + 6);
  ctx.lineTo(S.x + S.w / 2, S.y - 22);
  ctx.lineTo(S.x + S.w + 8, S.y + 6);
  ctx.closePath();
  ctx.fill();
  // Door: shut and locked, or open and dark inside.
  if (state.flags.shedOpen) {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(S.x + 26, S.y + 30, 44, 80);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(S.x + 8, S.y + 30, 18, 80);
  } else {
    ctx.fillStyle = '#54371f';
    ctx.fillRect(S.x + 26, S.y + 30, 44, 80);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 2;
    ctx.strokeRect(S.x + 26, S.y + 30, 44, 80);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(S.x + 62, S.y + 72, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWallAndRocks(ctx, state, t) {
  const W = SCENERY.wall;
  ctx.fillStyle = '#7a7268';
  ctx.fillRect(W.x, W.y, W.w, W.h);
  ctx.fillStyle = '#8d857a';
  ctx.fillRect(W.x, W.y, W.w, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(W.x + i * 40, W.y + 10);
    ctx.lineTo(W.x + i * 40, W.y + W.h);
    ctx.stroke();
  }
  // The row of three stones; the third hides the key.
  const stones = [
    { x: 330, y: 606, w: 46, h: 26 },
    { x: 372, y: 602, w: 50, h: 30 },
    { x: 408, y: 596, w: 52, h: 34 },
  ];
  for (let i = 0; i < stones.length; i += 1) {
    const s = stones[i];
    ctx.fillStyle = i === 2 && !state.flags.hasKey && !state.flags.shedOpen ? '#9a938a' : '#7d766c';
    ctx.beginPath();
    ctx.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.ellipse(s.x + s.w / 2 - 6, s.y + s.h / 2 - 6, s.w / 4, s.h / 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The far rock pile at the cliff's edge, hiding the rusty lever.
  ctx.fillStyle = '#6d655b';
  ctx.beginPath();
  ctx.ellipse(1110, 592, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d766c';
  ctx.beginPath();
  ctx.ellipse(1150, 596, 28, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d564e';
  ctx.beginPath();
  ctx.ellipse(1130, 570, 22, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // The rusty lever, hidden behind the far rocks until known.
  if (state.flags.leverKnown) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255, 220, 120, ${0.25 + pulse * 0.4})`;
    ctx.beginPath();
    ctx.arc(1134, 578, 26 + pulse * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.beginPath();
    ctx.ellipse(1134, 580, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1134, 580);
    ctx.lineTo(1152, 552);
    ctx.stroke();
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.arc(1152, 552, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTelescopeAndTable(ctx) {
  // Brass telescope on a tripod, aimed at the sea.
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1000, 548); ctx.lineTo(980, 500);
  ctx.moveTo(1000, 548); ctx.lineTo(1020, 500);
  ctx.moveTo(1000, 548); ctx.lineTo(1000, 496);
  ctx.stroke();
  ctx.save();
  ctx.translate(1010, 470);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#c9a227';
  roundRect(ctx, -46, -12, 92, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(38, -14, 14, 28);
  ctx.restore();
  // The logbook table.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(330, 548, 66, 10);
  ctx.fillRect(338, 558, 8, 34);
  ctx.fillRect(380, 558, 8, 34);
  ctx.fillStyle = '#f7efcf';
  ctx.fillRect(344, 538, 38, 12);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  ctx.strokeRect(344, 538, 38, 12);
}

function drawSeagull(ctx, state, t) {
  const fed = state.flags.fedSeagull;
  const x = 844;
  const y = 452 + Math.sin(t * 1.4) * 2;
  // Body and head.
  ctx.fillStyle = '#f4f4f0';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 18, y + 4, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8913a';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 2);
  ctx.lineTo(x + 44, y + 7);
  ctx.lineTo(x + 28, y + 11);
  ctx.closePath();
  ctx.fill();
  // The one good eye — and the patched one.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x + 22, y + 1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.arc(x + 12, y - 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 6);
  ctx.lineTo(x + 18, y + 2);
  ctx.stroke();
  // Wing and tail.
  ctx.fillStyle = '#d9d9d4';
  ctx.beginPath();
  ctx.ellipse(x - 4, y + 24, 20, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 30);
  ctx.lineTo(x - 40, y + 40);
  ctx.lineTo(x - 20, y + 38);
  ctx.closePath();
  ctx.fill();
  // Legs on the wall.
  ctx.strokeStyle = '#e8913a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 42); ctx.lineTo(x - 6, y + 52);
  ctx.moveTo(x + 6, y + 42); ctx.lineTo(x + 6, y + 52);
  ctx.stroke();
  // A happy Captain bobs when he has been fed.
  if (fed) {
    ctx.fillStyle = 'rgba(255, 220, 120, 0.9)';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('♪', x + 34, y - 12 + Math.sin(t * 3) * 3);
  }
}

function drawMara(ctx, state) {
  const m = state.mara;
  const bob = m.walking ? Math.abs(Math.sin(m.step)) * 4 : Math.sin(Date.now() / 900) * 0.8;
  const x = m.x;
  const y = m.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, m.y + 26, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs (walking swing).
  const swing = m.walking ? Math.sin(m.step) * 7 : 0;
  ctx.strokeStyle = '#3a2f28';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 8); ctx.lineTo(x - 5 + swing, y + 26);
  ctx.moveTo(x, y + 8); ctx.lineTo(x + 5 - swing, y + 26);
  ctx.stroke();
  // Yellow raincoat.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 12);
  ctx.quadraticCurveTo(x - 17, y - 14, x - 8, y - 18);
  ctx.lineTo(x + 8, y - 18);
  ctx.quadraticCurveTo(x + 17, y - 14, x + 15, y + 12);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 9, y - 20, 18, 6);
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 18);
  ctx.quadraticCurveTo(x + 22, y - 14 + Math.sin(Date.now() / 300) * 2, x + 26, y - 8);
  ctx.lineTo(x + 20, y - 4);
  ctx.quadraticCurveTo(x + 12, y - 10, x + 8, y - 14);
  ctx.closePath();
  ctx.fill();
  // Hooded head.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(x, y - 26, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6d47a';
  ctx.beginPath();
  ctx.arc(x + m.facing * 4, y - 26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.arc(x + m.facing * 6, y - 27, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotGlints(ctx, state, t) {
  // A soft pulsing glint over each usable hotspot, so the eye finds them.
  const pulse = 0.35 + 0.25 * Math.sin(t * 2.2);
  for (const h of HOTSPOTS) {
    if (!hotspotVisible(h, state.flags)) continue;
    if (h.id === 'lamp' && state.flags.lampLit) continue;
    const r = h.rect;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.fillStyle = `rgba(255, 230, 150, ${pulse})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 5 + Math.sin(t * 2.2 + cx) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size;
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + s * 0.32, y + s * 0.42, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.44, y + s * 0.5);
    ctx.lineTo(x + s * 0.82, y + s * 0.5);
    ctx.moveTo(x + s * 0.7, y + s * 0.5);
    ctx.lineTo(x + s * 0.7, y + s * 0.66);
    ctx.moveTo(x + s * 0.82, y + s * 0.5);
    ctx.lineTo(x + s * 0.82, y + s * 0.64);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#c94f38';
    roundRect(ctx, x + s * 0.2, y + s * 0.3, s * 0.6, s * 0.5, 4);
    ctx.fill();
    ctx.fillStyle = '#8e2f26';
    ctx.fillRect(x + s * 0.58, y + s * 0.14, s * 0.14, s * 0.18);
    ctx.fillStyle = '#f2ead8';
    ctx.font = `bold ${Math.round(s * 0.3)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', x + s * 0.5, y + s * 0.62);
    ctx.textAlign = 'left';
  } else if (itemId === 'bread') {
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(x + s * 0.5, y + s * 0.55, s * 0.34, s * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8763e';
    ctx.beginPath();
    ctx.arc(x + s * 0.38, y + s * 0.5, s * 0.04, 0, Math.PI * 2);
    ctx.arc(x + s * 0.56, y + s * 0.58, s * 0.04, 0, Math.PI * 2);
    ctx.arc(x + s * 0.66, y + s * 0.46, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(16, 14, 22, 0.85)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('INVENTORY', 24, STRIP.y + 38);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('klik barang untuk memegangnya', 24, STRIP.y + 56);
  for (let i = 0; i < 2; i += 1) {
    const r = slotRect(i);
    const filled = i < state.inventory.length;
    const selected = filled && state.selectedItem === state.inventory[i];
    ctx.fillStyle = selected ? 'rgba(242, 194, 48, 0.35)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2c230' : '#6a5f4a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (filled) {
      drawItemIcon(ctx, state.inventory[i], r.x, r.y, SLOT_SIZE);
    }
  }
  if (state.inventory.length > 0) {
    const labels = state.inventory.map((id) => ITEMS[id].label).join('  •  ');
    ctx.fillStyle = '#d8cdb2';
    ctx.font = '13px sans-serif';
    ctx.fillText(labels, SLOT_START_X + 2 * (SLOT_SIZE + SLOT_GAP) + 8, STRIP.y + 38);
  }
  if (state.selectedItem) {
    ctx.fillStyle = '#f2c230';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Memegang: ' + ITEMS[state.selectedItem].label + ' — klik hotspot untuk memakai', SLOT_START_X, STRIP.y + 56);
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  // The box grows to fit its choice buttons, so none is ever clipped.
  const h = d.choices
    ? 92 + d.choices.length * (CHOICE_H + 8) + 14
    : DIALOGUE_BOX.h;
  const b = { ...DIALOGUE_BOX, h };
  ctx.fillStyle = 'rgba(12, 10, 18, 0.92)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(d.speaker, b.x + 24, b.y + 30);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '16px sans-serif';
  const lines = d.text.split('\n');
  lines.forEach((line, i) => ctx.fillText(line, b.x + 24, b.y + 58 + i * 24));
  // Close button.
  ctx.fillStyle = '#c9b896';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('✕', b.x + b.w - 34, b.y + 30);
  if (d.choices) {
    d.choices.forEach((choice, i) => {
      const r = { x: b.x + 24, y: b.y + 92 + i * (CHOICE_H + 8), w: 380, h: CHOICE_H };
      ctx.fillStyle = 'rgba(242, 194, 48, 0.18)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#f2c230';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(choice.label, r.x + 12, r.y + 22);
    });
  } else {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px sans-serif';
    ctx.fillText('klik di mana saja untuk lanjut', b.x + 24, b.y + b.h - 14);
  }
}

function drawLogbook(ctx, state) {
  if (!state.logbookOpen) return;
  ctx.fillStyle = 'rgba(8, 6, 12, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const page = LOGBOOK_PAGES[state.flags.lampLit ? 2 : state.flags.seagullMet ? 1 : 0];
  ctx.fillStyle = '#f7efcf';
  roundRect(ctx, 340, 130, 600, 380, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a3a26';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(page.title, 380, 180);
  ctx.fillStyle = '#3a2f28';
  ctx.font = '17px sans-serif';
  page.body.split('\n').forEach((line, i) => ctx.fillText(line, 380, 220 + i * 28));
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '14px sans-serif';
  ctx.fillText('klik di mana saja untuk menutup', 380, 480);
}

function drawTitle(ctx, state) {
  if (state.started) return;
  ctx.fillStyle = 'rgba(10, 8, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Lighthouse Keeper', 640, 300);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Penjaga lama telah pergi. Kapal di kejauhan butuh cahayamu.', 640, 348);
  ctx.font = '17px sans-serif';
  ctx.fillText('Point & click: klik tanah untuk berjalan, klik benda untuk menggunakannya.', 640, 392);
  ctx.fillStyle = '#f2c230';
  roundRect(ctx, 520, 430, 240, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#241d1a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Mulai menjaga', 640, 465);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, state) {
  if (!state.flags.ending) return;
  const p = Math.min(1, state.endingProgress);
  ctx.fillStyle = `rgba(8, 6, 14, ${0.45 * p})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.globalAlpha = p;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The End', 640, 300);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Kapal selamat — sorotmu dijawab tiga kedip dari laut.', 640, 348);
  ctx.font = '18px sans-serif';
  const line = state.flags.fedSeagull
    ? 'Kapten si camar bertengger di bahumu, bangga. Ia tidak akan lupa.'
    : 'Kapten si camar mengawasimu dari dinding batu, pura-pura tidak terkesan.';
  ctx.fillText(line, 640, 382);
  ctx.fillStyle = '#f2c230';
  roundRect(ctx, 540, 560, 200, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#241d1a';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Main lagi', 640, 592);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function drawMuteButton(ctx, state) {
  ctx.fillStyle = 'rgba(12, 10, 18, 0.8)';
  roundRect(ctx, 1220, 12, 36, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.muted ? '#8a7a5a' : '#ffe9a8';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '✕' : '♪', 1238, 37);
  ctx.textAlign = 'left';
}

function drawCursor(ctx, mouse, cursorKind) {
  const x = mouse.x;
  const y = mouse.y;
  ctx.save();
  ctx.translate(x, y);
  if (cursorKind === 'eye') {
    ctx.strokeStyle = '#ffe9a8';
    ctx.fillStyle = '#fff6d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#241d1a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (cursorKind === 'hand') {
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeStyle = '#241d1a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, -6, -2, 12, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-6, -12, 4, 12);
    ctx.fillRect(-1, -14, 4, 14);
    ctx.fillRect(4, -11, 4, 11);
  } else if (cursorKind === 'speech') {
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeStyle = '#241d1a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, -12, -14, 24, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-8, 10);
    ctx.lineTo(2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241d1a';
    ctx.beginPath();
    ctx.arc(-5, -6, 1.6, 0, Math.PI * 2);
    ctx.arc(0, -6, 1.6, 0, Math.PI * 2);
    ctx.arc(5, -6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeStyle = '#241d1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(5, 13);
    ctx.lineTo(9, 20);
    ctx.lineTo(12, 18);
    ctx.lineTo(8, 11);
    ctx.lineTo(14, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHoverLabel(ctx, label, mouse) {
  if (!label) return;
  ctx.font = 'bold 14px sans-serif';
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(1280 - w - 8, mouse.x + 18);
  const y = Math.max(8, mouse.y - 34);
  ctx.fillStyle = 'rgba(12, 10, 18, 0.9)';
  roundRect(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 9, y + 18);
}

export function render(ctx, state, mouse, cursorKind, hover, t) {
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawCliff(ctx);
  drawLighthouse(ctx, state, t);
  drawShed(ctx, state);
  drawWallAndRocks(ctx, state, t);
  drawTelescopeAndTable(ctx);
  drawSeagull(ctx, state, t);
  drawMara(ctx, state);
  drawHotspotGlints(ctx, state, t);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  drawLogbook(ctx, state);
  drawMuteButton(ctx, state);
  drawTitle(ctx, state);
  drawEnding(ctx, state);
  drawHoverLabel(ctx, hover, mouse);
  if (state.started) drawCursor(ctx, mouse, cursorKind);
}
