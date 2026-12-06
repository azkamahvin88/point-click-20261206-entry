// input.js — mouse input for The Last Lighthouse Keeper: hover
// (cursor + hotspot label), click-to-walk, hotspot actions, dialogue
// choices, inventory clicks and the logbook overlay. One job: turn
// pointer events into game intents.

import { hotspotAt, WALK_Y, WALK_MIN_X, WALK_MAX_X } from './world.js';
import { itemAt, toggleSelect, STRIP } from './inventory.js';
import {
  actOnNote, actOnStone, actOnShed, actOnSeagull, actOnTelescope,
  actOnLogbook, actOnLamp, actOnLever, actOnRocks, chooseDialogue, closeDialogue,
} from './dialogue.js';
import { initAudio, playClick } from './audio.js';

export const CURSORS = { default: 'walk', look: 'eye', take: 'hand', use: 'hand', talk: 'speech' };

const ACTIONS = {
  note: actOnNote,
  stone: actOnStone,
  shed: actOnShed,
  seagull: actOnSeagull,
  telescope: actOnTelescope,
  logbook: actOnLogbook,
  lamp: actOnLamp,
  lever: actOnLever,
  rocks: actOnRocks,
};

// The dialogue box geometry (must match render.js).
export const DIALOGUE_BOX = { x: 190, y: 470, w: 900, h: 150 };
export const CHOICE_H = 34;

export function dialogueChoiceAt(state, x, y) {
  const d = state.dialogue;
  if (!d || !d.choices) return null;
  for (let i = 0; i < d.choices.length; i += 1) {
    const r = {
      x: DIALOGUE_BOX.x + 24,
      y: DIALOGUE_BOX.y + 92 + i * (CHOICE_H + 8),
      w: 380,
      h: CHOICE_H,
    };
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return d.choices[i].id;
  }
  return null;
}

export function dialogueCloseAt(x, y) {
  const d = { x: DIALOGUE_BOX.x + DIALOGUE_BOX.w - 44, y: DIALOGUE_BOX.y + 12, w: 32, h: 26 };
  return x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h;
}

// Which cursor shape the mouse should show right now.
export function cursorAt(state, mouse) {
  if (!state.started) return 'walk';
  if (state.logbookOpen) return 'eye';
  if (state.dialogue) {
    if (dialogueCloseAt(mouse.x, mouse.y)) return 'hand';
    if (dialogueChoiceAt(state, mouse.x, mouse.y)) return 'hand';
    return 'walk';
  }
  if (itemAt(state, mouse.x, mouse.y)) return 'hand';
  const h = hotspotAt(mouse.x, mouse.y, state.flags);
  if (h) return CURSORS[h.kind] || 'walk';
  return 'walk';
}

export function hoverLabel(state, mouse) {
  if (!state.started || state.logbookOpen || state.dialogue) return null;
  const item = itemAt(state, mouse.x, mouse.y);
  if (item) return item === 'key' ? 'Kunci kuningan' : item === 'oil' ? 'Kaleng minyak' : 'Roti';
  const h = hotspotAt(mouse.x, mouse.y, state.flags);
  return h ? h.label : null;
}

function clampWalkX(x) {
  return Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
}

function walkTo(state, x) {
  state.mara.targetX = clampWalkX(x);
  state.mara.walking = true;
}

function runAction(state, hotspotId, sfx) {
  const action = ACTIONS[hotspotId];
  if (action) action(state, sfx);
}

export function handleClick(state, x, y, sfx) {
  initAudio();
  if (!state.started) {
    state.started = true;
    playClick();
    return;
  }
  // Ending overlay: the Play Again button.
  if (state.flags.ending && state.endingProgress >= 1) {
    const btn = { x: 540, y: 560, w: 200, h: 52 };
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      const muted = state.muted;
      const fresh = state;
      Object.assign(fresh, {
        flags: {
          noteRead: false, hasKey: false, shedOpen: false, hasOil: false,
          hasBread: false, fedSeagull: false, seagullMet: false,
          leverKnown: false, leverPulled: false, oilFilled: false,
          lampLit: false, ending: false, logbookRead: false, refusedBread: false,
        },
        mara: { x: 640, y: WALK_Y, targetX: 640, walking: false, facing: 1, step: 0 },
        dialogue: null, logbookOpen: false, inventory: [], selectedItem: null,
        pendingAction: null, endingProgress: 0, endingTime: 0, started: true, muted,
      });
      playClick();
      return;
    }
    return;
  }
  // Logbook overlay: any click closes it.
  if (state.logbookOpen) {
    state.logbookOpen = false;
    playClick();
    return;
  }
  // Dialogue open: choices, close button, or anywhere else to dismiss.
  if (state.dialogue) {
    const choice = dialogueChoiceAt(state, x, y);
    if (choice) {
      chooseDialogue(state, choice, sfx);
      return;
    }
    if (dialogueCloseAt(x, y) || !state.dialogue.choices) {
      closeDialogue(state);
      playClick();
      return;
    }
    return;
  }
  // Inventory strip: click an item to hold it.
  if (y >= STRIP.y) {
    const item = itemAt(state, x, y);
    if (item) {
      toggleSelect(state, item);
      playClick();
    }
    return;
  }
  // Mute button (top-right corner).
  if (x >= 1220 && x <= 1256 && y >= 12 && y <= 48) {
    state.muted = !state.muted;
    return;
  }
  // Hotspot: walk there, then act on arrival.
  const h = hotspotAt(x, y, state.flags);
  if (h) {
    walkTo(state, h.standX);
    state.pendingAction = h.id;
    return;
  }
  // Open ground: just walk.
  if (y >= 500) {
    walkTo(state, x);
    state.pendingAction = null;
  }
}

// Called every frame: move Mara toward her target, then run any
// pending hotspot action once she arrives.
export function updateWalk(state, dt, sfx) {
  const m = state.mara;
  if (!m.walking) return;
  const speed = 260;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) <= 4) {
    m.x = m.targetX;
    m.walking = false;
    if (state.pendingAction) {
      const id = state.pendingAction;
      state.pendingAction = null;
      runAction(state, id, sfx);
    }
    return;
  }
  m.facing = dx > 0 ? 1 : -1;
  m.x += Math.sign(dx) * Math.min(speed * dt, Math.abs(dx));
  m.step += dt * 9;
}
