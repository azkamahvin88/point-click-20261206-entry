// dialogue.js — the dialogue box: one line at a time, with choices
// when the story asks the player to decide. Captain the seagull
// remembers what Mara did, so his lines change with the flags.

import { DOOR_NOTE, LOGBOOK_PAGES } from './state.js';

export function showDialogue(state, speaker, text, choices) {
  state.dialogue = { speaker, text, choices: choices || null };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

// The note on the lighthouse door.
export function actOnNote(state, sfx) {
  state.flags.noteRead = true;
  sfx.click();
  showDialogue(state, 'Catatan di pintu', DOOR_NOTE);
}

// The third stone hides the brass key — but only once Mara knows to look.
export function actOnStone(state, sfx) {
  const f = state.flags;
  if (f.hasKey || f.shedOpen) {
    sfx.click();
    showDialogue(state, 'Mara', '“Di bawah batu ketiga sudah tidak ada apa-apa.\nKuncinya sudah di tanganku.”');
    return;
  }
  if (!f.noteRead) {
    sfx.click();
    showDialogue(
      state,
      'Mara',
      '“Tiga batu berjejer di tepi jalan. Yang ketiga terasa longgar…\n'
        + 'tapi kenapa aku harus mengangkat batu? Mungkin ada petunjuk di pintu.”',
    );
    return;
  }
  f.hasKey = true;
  state.inventory = [...state.inventory, 'key'];
  sfx.key();
  showDialogue(
    state,
    'Mara',
    '“Kunci kuningan! Persis seperti kata catatan itu.\nSekarang gudang bisa dibuka.”',
  );
}

// The shed door: locked until the brass key turns in it.
export function actOnShed(state, sfx) {
  const f = state.flags;
  if (f.shedOpen) {
    sfx.click();
    showDialogue(state, 'Mara', '“Gudang sudah terbuka. Minyak dan roti sudah kubawa.”');
    return;
  }
  if (!f.hasKey) {
    sfx.click();
    showDialogue(
      state,
      'Mara',
      '“Terkunci. Gemboknya berkarat tapi masih kuat.\nAku butuh kunci kuningan.”',
    );
    return;
  }
  f.shedOpen = true;
  f.hasOil = true;
  f.hasBread = true;
  state.inventory = state.inventory.filter((id) => id !== 'key');
  state.inventory = [...state.inventory, 'oil', 'bread'];
  sfx.unlock();
  showDialogue(
    state,
    'Mara',
    '“Terbuka! Kaleng minyak — dan sepotong roti yang masih bagus.\n'
      + 'Penjaga lama menyimpan semuanya dengan rapi.”',
  );
}

// Captain the seagull. He remembers whether Mara fed him.
export function actOnSeagull(state, sfx) {
  const f = state.flags;
  f.seagullMet = true;
  sfx.gull();
  if (f.fedSeagull) {
    showDialogue(
      state,
      'Kapten si camar',
      '“Kau sudah memberiku roti, Nak. Aku tidak lupa.\n'
        + 'Tuas berkarat di balik batu ujung — tarik itu, maka pintu\n'
        + 'ruang lampu terbuka. Cepat, sebelum kapal itu karam.”',
    );
    return;
  }
  if (f.hasBread) {
    showDialogue(
      state,
      'Kapten si camar',
      '“Roti itu… untukku? Penjaga lama tak pernah lupa memberiku\n'
        + 'sepotong. Bagaimana denganmu, Nak?”',
      [
        { id: 'give-bread', label: 'Beri roti kepada Kapten' },
        { id: 'keep-bread', label: 'Simpan rotinya' },
      ],
    );
    return;
  }
  if (f.refusedBread) {
    showDialogue(
      state,
      'Kapten si camar',
      '“Masih pelit juga, Nak. Roti itu untukku, bukan untukmu.\n'
        + 'Tanpa bantuanku, kau cari sendiri jalan ke lampu itu.”',
    );
    return;
  }
  showDialogue(
    state,
    'Kapten si camar',
    '“Kau penjaga baru itu, ya? Aku Kapten. Satu mata, seribu cerita.\n'
      + 'Bawa roti untukku, dan aku beri tahu rahasia tebing ini.”',
  );
}

// The choice buttons in Captain's dialogue.
export function chooseDialogue(state, choiceId, sfx) {
  const f = state.flags;
  if (choiceId === 'give-bread') {
    f.fedSeagull = true;
    f.leverKnown = true;
    f.hasBread = false;
    state.inventory = state.inventory.filter((id) => id !== 'bread');
    sfx.pickup();
    showDialogue(
      state,
      'Kapten si camar',
      '“Hmm! Roti hangat! Kau baik, Nak — seperti penjaga lama.\n'
        + 'Dengar: tuas berkarat di balik batu ujung. Tarik itu,\n'
        + 'maka pintu ruang lampu terbuka. Aku tidak lupa kebaikan.”',
    );
    return;
  }
  if (choiceId === 'keep-bread') {
    f.refusedBread = true;
    sfx.gull();
    showDialogue(
      state,
      'Kapten si camar',
      '“Pelit! Penjaga lama tidak begitu. Cari sendiri jalanmu\n'
        + 'ke lampu itu, Nak. Aku tidak akan menunjukkannya.”',
    );
    return;
  }
  closeDialogue(state);
}

// The brass telescope: a look at the ship in trouble.
export function actOnTelescope(state, sfx) {
  const f = state.flags;
  sfx.click();
  if (f.lampLit) {
    showDialogue(
      state,
      'Mara',
      '“Lewat teleskop, kapal itu membalas dengan lampunya.\nTiga kedip. Itu artinya: terima kasih.”',
    );
    return;
  }
  showDialogue(
    state,
    'Mara',
    '“Kapal dagang di kejauhan… ia berlayar terlalu dekat ke karang.\n'
      + 'Tanpa sorot mercusuar, ia tidak akan melihat tebing ini.”',
  );
}

// The logbook on the small table. Its meaning changes after the lamp burns.
export function actOnLogbook(state, sfx) {
  state.flags.logbookRead = true;
  state.logbookOpen = true;
  sfx.click();
}

// The lamp room: fill it, then light it. The hatch sticks unless the
// rusty lever has been pulled — or Captain showed Mara the way.
export function actOnLamp(state, sfx) {
  const f = state.flags;
  if (f.lampLit) {
    sfx.click();
    showDialogue(state, 'Mara', '“Lampunya menyala terang. Sorotnya menjangkau laut.”');
    return;
  }
  if (!f.oilFilled) {
    if (!f.hasOil) {
      sfx.click();
      showDialogue(
        state,
        'Mara',
        '“Lampunya kosong dan kering. Aku butuh minyak —\n'
          + 'pasti ada di gudang penjaga lama.”',
      );
      return;
    }
    f.oilFilled = true;
    f.hasOil = false;
    state.inventory = state.inventory.filter((id) => id !== 'oil');
    sfx.splash();
    showDialogue(
      state,
      'Mara',
      '“Minyak terisi. Sekarang nyalakan sumbunya dengan korek\n'
        + 'di dinding ruang lampu.”',
    );
    return;
  }
  if (!f.leverPulled && !f.fedSeagull) {
    sfx.click();
    showDialogue(
      state,
      'Mara',
      '“Pintu ruang lampu macet! Ada tuas berkarat di suatu tempat\n'
        + 'di tebing ini… Kapten mungkin tahu, atau batu ujung itu\n'
        + 'layak diperiksa.”',
    );
    return;
  }
  f.lampLit = true;
  f.ending = true;
  state.endingTime = 0;
  state.endingProgress = 0;
  sfx.ignite();
  sfx.horn();
  closeDialogue(state);
}

// The rusty lever behind the far rocks.
export function actOnLever(state, sfx) {
  const f = state.flags;
  if (f.leverPulled) {
    sfx.click();
    showDialogue(state, 'Mara', '“Tuas sudah ditarik. Pintu ruang lampu terbuka.”');
    return;
  }
  f.leverPulled = true;
  sfx.unlock();
  showDialogue(
    state,
    'Mara',
    '“KRAK! Tuasnya bergerak. Di atas sana, pintu ruang lampu\n'
      + 'terbuka dengan bunyi engsel tua.”',
  );
}

// The far rock pile: searching it finds the rusty lever, so the
// lamp can be lit even when Captain refuses to help.
export function actOnRocks(state, sfx) {
  const f = state.flags;
  if (f.leverPulled) {
    sfx.click();
    showDialogue(state, 'Mara', '“Tuas di balik batu ini sudah ditarik.”');
    return;
  }
  if (!f.leverKnown) {
    f.leverKnown = true;
    sfx.pickup();
    showDialogue(
      state,
      'Mara',
      '“Di balik batu ujung ini ada tuas berkarat! Pasti ini yang\n'
        + 'membuka pintu ruang lampu. Untung aku mencarinya sendiri.”',
    );
    return;
  }
  sfx.click();
  showDialogue(state, 'Mara', '“Tuas berkarat itu ada di balik batu ini.”');
}

export function logbookPage(state) {
  const f = state.flags;
  if (f.lampLit) return LOGBOOK_PAGES[2];
  if (f.seagullMet) return LOGBOOK_PAGES[1];
  return LOGBOOK_PAGES[0];
}
