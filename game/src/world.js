// world.js — the scene data for The Last Lighthouse Keeper:
// one cliff, one lighthouse, and every hotspot in it. One job: say
// what is where and what it is called. No rendering, no input here.

export const VIEW = { width: 1280, height: 720 };
export const WALK_Y = 636;
export const WALK_MIN_X = 120;
export const WALK_MAX_X = 1180;

// Hotspot kinds drive the cursor: look (eye), take (hand),
// use (hand), talk (speech bubble).
export const HOTSPOTS = [
  {
    id: 'note',
    kind: 'look',
    label: 'Catatan di pintu',
    // Pinned note on the lighthouse door.
    rect: { x: 218, y: 452, w: 34, h: 44 },
    standX: 260,
  },
  {
    id: 'stone',
    kind: 'take',
    label: 'Batu ketiga',
    // The third stone in the row along the cliff path.
    rect: { x: 408, y: 596, w: 52, h: 34 },
    standX: 434,
  },
  {
    id: 'shed',
    kind: 'use',
    label: 'Pintu gudang',
    // Small wooden shed beside the lighthouse.
    rect: { x: 512, y: 470, w: 96, h: 110 },
    standX: 560,
  },
  {
    id: 'seagull',
    kind: 'talk',
    label: 'Kapten si camar',
    // One-eyed seagull on the stone wall.
    rect: { x: 812, y: 452, w: 64, h: 62 },
    standX: 800,
  },
  {
    id: 'telescope',
    kind: 'look',
    label: 'Teleskop kuningan',
    // Brass telescope on a tripod, aimed at the sea.
    rect: { x: 968, y: 452, w: 92, h: 96 },
    standX: 990,
  },
  {
    id: 'logbook',
    kind: 'look',
    label: 'Meja logbook',
    // The old keeper's logbook on a small table.
    rect: { x: 330, y: 548, w: 66, h: 46 },
    standX: 363,
  },
  {
    id: 'lamp',
    kind: 'use',
    label: 'Lampu mercusuar',
    // The lamp room at the top of the tower.
    rect: { x: 196, y: 84, w: 104, h: 84 },
    standX: 248,
  },
  {
    id: 'lever',
    kind: 'use',
    label: 'Tuas berkarat',
    // Hidden behind the rocks; only visible once known.
    rect: { x: 1108, y: 556, w: 52, h: 44 },
    standX: 1100,
    hiddenUntil: 'leverKnown',
  },
  {
    id: 'rocks',
    kind: 'look',
    label: 'Batu ujung',
    // The far rock pile; searching it finds the rusty lever.
    rect: { x: 1080, y: 540, w: 96, h: 64 },
    standX: 1100,
  },
];

// Inventory item definitions: id, label and the colour of its icon.
export const ITEMS = {
  key: { id: 'key', label: 'Kunci kuningan', color: '#e8b64c' },
  oil: { id: 'oil', label: 'Kaleng minyak', color: '#c94f38' },
  bread: { id: 'bread', label: 'Roti', color: '#d9a05b' },
};

// Fixed decorative layout, so the painter and the input agree.
export const SCENERY = {
  lighthouse: { x: 170, top: 150, base: 580, width: 130 },
  lampRoom: { x: 196, y: 84, w: 104, h: 70 },
  shed: { x: 512, y: 470, w: 96, h: 110 },
  wall: { x: 700, y: 520, w: 320, h: 44 },
  ship: { x: 1030, y: 392 },
  sun: { x: 880, y: 330, r: 46 },
  horizonY: 386,
  seaTop: 386,
  seaBottom: 522,
};

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// A hotspot is visible when its hiddenUntil flag is set (or it has none).
export function hotspotVisible(hotspot, flags) {
  if (!hotspot.hiddenUntil) return true;
  return !!flags[hotspot.hiddenUntil];
}

export function hotspotAt(x, y, flags) {
  // First match wins: the lever sits inside the rock pile's rect, so
  // it must be listed (and checked) before the rocks around it.
  for (let i = 0; i < HOTSPOTS.length; i += 1) {
    const h = HOTSPOTS[i];
    if (!hotspotVisible(h, flags)) continue;
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}
