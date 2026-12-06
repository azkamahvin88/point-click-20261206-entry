// state.js — flags, save/restart and the keeper's logbook for
// The Last Lighthouse Keeper. One job: hold what the player has done
// and what it means. No rendering, no input, no audio here.

export const FLAG_DEFAULTS = {
  noteRead: false,      // Mara read the old keeper's note on the door
  hasKey: false,        // brass key in the inventory
  shedOpen: false,      // shed door unlocked with the brass key
  hasOil: false,        // oil can in the inventory
  hasBread: false,      // a heel of bread in the inventory
  fedSeagull: false,    // Mara gave the bread to Captain
  seagullMet: false,    // Mara has spoken to Captain at least once
  leverKnown: false,    // someone pointed out the rusty lever
  leverPulled: false,   // the lamp-room hatch is released
  oilFilled: false,     // the lamp has oil in it
  lampLit: false,       // the lamp is burning
  ending: false,        // the ship answered; the story is over
  logbookRead: false,   // Mara opened the logbook at least once
  refusedBread: false,  // Mara walked away from Captain's begging
};

// The old keeper's logbook. The last page only makes sense once the
// lamp is lit again — the scene is worth re-reading.
export const LOGBOOK_PAGES = [
  {
    title: 'Logbook Penjaga — 12 Oktober',
    body: 'Badai ketiga minggu ini. Kapal dagang lewat jam dua pagi dan aku\n'
      + 'tidak melihat lampunya. Aku menyalakan mercusuar sampai subuh.\n'
      + 'Siapa pun yang membaca ini: lampu ini bukan milikku. Ia milik\n'
      + 'semua kapal yang tidak pernah tahu namaku.',
  },
  {
    title: 'Logbook Penjaga — 28 Oktober',
    body: 'Kapten si camar mencuri rotiku lagi. Aku pura-pura marah, tapi\n'
      + 'ia satu-satunya yang menemaniku di tebing ini. Beri ia roti\n'
      + 'dan ia akan menunjukkan jalan yang tidak kau lihat sendiri.',
  },
  {
    title: 'Logbook Penjaga — halaman terakhir',
    body: 'Kalau lampu ini padam, jangan cari aku. Cari minyaknya,\n'
      + 'isi lampunya, dan nyalakan. Kapal itu akan menjawab dengan\n'
      + 'lampunya sendiri. Itulah seluruh pekerjaanku. Itu saja.',
  },
];

// The note pinned to the lighthouse door.
export const DOOR_NOTE =
  '“Untuk yang datang setelah aku:\n'
  + 'kunci kuningan ada di bawah batu ketiga.\n'
  + 'Gudang menyimpan minyak dan roti.\n'
  + 'Jangan lupa memberi makan Kapten.\n'
  + '— Penjaga Lama”';

export function createState() {
  return {
    flags: { ...FLAG_DEFAULTS },
    // Mara's walk state lives here so input and render agree.
    mara: { x: 640, y: 636, targetX: 640, walking: false, facing: 1, step: 0 },
    // Dialogue box state: { speaker, text, choices } or null.
    dialogue: null,
    // Logbook overlay open or not.
    logbookOpen: false,
    // Inventory: ordered list of item ids. Never more than two.
    inventory: [],
    // Selected inventory item id, or null.
    selectedItem: null,
    // Pending action: a hotspot id to trigger once Mara arrives.
    pendingAction: null,
    // Ending overlay progress 0..1 (fade in).
    endingProgress: 0,
    // Ship answer blink timer (seconds since ending began).
    endingTime: 0,
    // Game started (title card dismissed) or not.
    started: false,
    // Mute toggle for all WebAudio.
    muted: false,
  };
}

export function resetState(state) {
  const fresh = createState();
  fresh.started = true;
  fresh.muted = state.muted;
  return fresh;
}

// Apply a screenshot shortcut (?shot=...). Every state reachable this
// way is also reachable by playing normally, click by click.
export function applyShotState(state, shot) {
  const f = state.flags;
  state.started = true;
  if (shot === 'cover' || shot === 'dialogue') {
    // Just opened the shed: oil can and bread in hand, talking to Captain.
    f.noteRead = true;
    f.shedOpen = true;
    f.hasOil = true;
    f.hasBread = true;
    f.seagullMet = true;
    state.inventory = ['oil', 'bread'];
    // Mara stands left of the dialogue box, in full view.
    state.mara.x = 150;
    state.mara.targetX = 150;
    if (shot === 'cover') {
      state.dialogue = {
        speaker: 'Kapten si camar',
        text: '“Kau membawa roti, Nak. Penjaga lama selalu berbagi.\nBeri aku sepotong, dan aku tunjukkan jalan pintas ke lampu.”',
        choices: null,
      };
    } else {
      state.dialogue = {
        speaker: 'Kapten si camar',
        text: '“Roti itu… untukku? Penjaga lama tak pernah lupa memberiku\nsepotong. Bagaimana denganmu, Nak?”',
        choices: [
          { id: 'give-bread', label: 'Beri roti kepada Kapten' },
          { id: 'keep-bread', label: 'Simpan rotinya' },
        ],
      };
    }
  } else if (shot === 'lit') {
    f.noteRead = true;
    f.shedOpen = true;
    f.oilFilled = true;
    f.lampLit = true;
    f.leverPulled = true;
    state.mara.x = 300;
    state.mara.targetX = 300;
  } else if (shot === 'ending') {
    f.noteRead = true;
    f.shedOpen = true;
    f.fedSeagull = true;
    f.seagullMet = true;
    f.oilFilled = true;
    f.lampLit = true;
    f.leverPulled = true;
    f.ending = true;
    state.endingProgress = 1;
    state.endingTime = 3;
    state.mara.x = 320;
    state.mara.targetX = 320;
  }
}
