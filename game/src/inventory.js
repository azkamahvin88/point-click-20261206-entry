// inventory.js — the inventory strip at the bottom of the screen:
// two slots, click an item to hold it, click it again to put it down.
// One job: track what Mara carries and what she is holding.

import { ITEMS } from './world.js';

export const STRIP = { x: 0, y: 656, w: 1280, h: 64 };
export const SLOT_SIZE = 48;
export const SLOT_GAP = 12;
export const SLOT_START_X = 560;

export function slotRect(index) {
  return {
    x: SLOT_START_X + index * (SLOT_SIZE + SLOT_GAP),
    y: STRIP.y + 8,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i];
    }
  }
  return null;
}

// Toggle selection: holding an item lets Mara use it on a hotspot.
export function toggleSelect(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}

export function itemLabel(itemId) {
  const item = ITEMS[itemId];
  return item ? item.label : itemId;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}
