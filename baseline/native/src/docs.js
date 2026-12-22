const ADDITIONS = {
  'Native entries': Array.of({ name: 'Native touch', draw: (pg) => { entriesBoard(pg, TOUCH(), 0); } }, { name: 'Native desktop', draw: (pg) => { entriesBoard(pg, DESKTOP(), 0); } }, { name: 'Native system surfaces', draw: (pg) => { entriesBoard(pg, SYSTEM(), 0); } }, { name: 'Select', draw: (pg) => { selectBoard(pg, 0); } }, { name: 'All palettes', draw: (pg) => { palettesPage(pg); } }),
  'Native blocks': Array.of({ name: 'Native blocks', draw: (pg) => { blocksPage(pg, BLOCKS()); } }),
  Television: Array.of({ name: 'Room distance', draw: (pg) => { const h = roomBoard(pg, 0); focusBoard(pg, h + 80); } }, { name: 'Television entries', draw: (pg) => { entriesBoard(pg, TV_ENTRIES(), 0); } }, { name: 'Television blocks', draw: (pg) => { blocksPage(pg, TV_BLOCKS()); } }),
  'Native motion': Array.of({ name: 'Native motion', draw: motionPage }, { name: 'Motion profiles', draw: profilePage }),
  'Sound and haptics': Array.of({ name: 'Sound', draw: soundPage }, { name: 'Gentle sound', draw: gentlePage }, { name: 'Sound volumes', draw: volumePage }, { name: 'Sound everywhere', draw: soundEverywherePage }, { name: 'Haptics', draw: hapticPage }, { name: 'Haptics everywhere', draw: hapticPlatformPage }),
};
