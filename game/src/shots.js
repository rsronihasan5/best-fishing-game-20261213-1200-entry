// Screenshot staging: ?shot=cover|shop|codex|night seeds a rich, honest game
// state (real systems, real rendering) so the four screenshots show the game
// mid-play — a fish on the line, the priced ledger, the shop, the codex.
import { speciesById, SPECIES } from './species.js';
import { spawnShadows } from './shadows.js';
import { makeRng } from './rng.js';
import { contractsForDay } from './quests.js';
import { shopUi } from './shop.js';

export function stageShot(state, name, particles) {
  state.frozen = true;
  state.time = 42.5;
  if (name === 'cover') stageCover(state, particles);
  else if (name === 'shop') stageShop(state, particles);
  else if (name === 'codex') stageCodex(state, particles);
  else if (name === 'night') stageNight(state, particles);
  else state.frozen = false;
}
function baseLedger(state) {
  state.ledger = [
    { name:'Dusk Zander', kg:3.84, price:148, grade:'Trophy', rarity:2 },
    { name:'Gilded Perch', kg:1.62, price:196, grade:'Specimen', rarity:3 },
    { name:'Jack Pike', kg:2.47, price:52, grade:'Fine', rarity:1 },
    { name:'Reedmere Bream', kg:2.18, price:31, grade:'Fine', rarity:0 },
    { name:'Bootlace Eel', kg:1.44, price:74, grade:'Trophy', rarity:2 },
    { name:'Silver Roach', kg:0.52, price:9, grade:'Fair', rarity:0 },
  ];
  state.dayCoin = 510;
  state.dayCatches = 7;
  state.dayBestKg = 3.84;
}
function stageCover(state, particles) {
  state.day = 6; state.hour = 18.65; state.lake = 1; state.coin = 864;
  state.level = 4; state.xp = 120; state.rivalRank = 2; state.streak = 4;
  state.tackle = { rod:'carbon', reel:'brass', line:'braid', lure:'jig', bait:'worm' };
  state.owned = ['hazel','cane','carbon','pin','brass','gut','mono','braid','spoon','fly','jig','bread','worm'];
  state.permits = [0, 1, 2];
  state.contracts = contractsForDay(6);
  state.contracts[0].progress = state.contracts[0].need; state.contracts[0].done = true;
  baseLedger(state);
  state.totalCatches = 63;
  state.codex = Object.fromEntries(SPECIES.slice(0, 17).map(s => [s.id, { count: 3, bestKg: s.kg[1] * 0.6 }]));
  spawnShadows(state, makeRng(60606), 10);
  state.mode = 'fight';
  state.aimDepth = 1;
  state.lure = { x: 668, y: 512, phase: 'wait', depth: 1, bobPhase: 0 };
  state.fight = {
    species: speciesById('zander'), kg: 4.92, quality: 'perfect',
    x: 668, y: 512, distance: 0.58, stamina: 0.44, tension: 0.61,
    move: 'leap', nextMove: 'runR', moveT: 0.42, moveDur: 2.1, telegraph: 0.85,
    lean: 0.4, reeling: false, strain: 0, leapT: 0.52, perfectReels: 3,
    rngState: makeRng(7), strength: 1.05,
  };
  state.log = [
    { text:'Kept Gilded Perch 1.62 kg — 196 coin', tone:'coin', at:18.1 },
    { text:'Contract complete — harbour pays', tone:'plain', at:17.4 },
  ];
  particles.splash(668, 322, 1.25);
  particles.sparkle(668, 300, '#ffd873', 16);
}
function stageShop(state, particles) {
  state.day = 8; state.hour = 9.4; state.lake = 2; state.coin = 1246;
  state.level = 5; state.xp = 88; state.rivalRank = 3; state.streak = 2;
  state.tackle = { rod:'carbon', reel:'sealed', line:'braid', lure:'spinner', bait:'maggot' };
  state.owned = ['hazel','cane','carbon','pin','brass','sealed','gut','mono','braid','spoon','fly','jig','popper','spinner','bread','worm','maggot'];
  state.permits = [0, 1, 2, 3];
  state.contracts = contractsForDay(8);
  baseLedger(state);
  state.dayCoin = 388; state.dayCatches = 5;
  state.totalCatches = 91;
  state.codex = Object.fromEntries(SPECIES.slice(0, 21).map(s => [s.id, { count: 4, bestKg: s.kg[1] * 0.62 }]));
  spawnShadows(state, makeRng(80808), 9);
  state.mode = 'aim';
  state.panel = 'shop';
  shopUi.tab = 'rod';
  void particles;
}
function stageCodex(state, particles) {
  state.day = 11; state.hour = 16.8; state.lake = 2; state.coin = 1730;
  state.level = 6; state.xp = 140; state.rivalRank = 4;
  state.tackle = { rod:'tide', reel:'sealed', line:'silk', lure:'lantern', bait:'shrimp' };
  state.owned = ['hazel','cane','carbon','tide','pin','brass','sealed','gut','mono','braid','silk',
                 'spoon','fly','jig','popper','spinner','lantern','bread','worm','maggot','boilie','shrimp'];
  state.permits = [0, 1, 2, 3, 4, 5];
  state.contracts = contractsForDay(11);
  baseLedger(state);
  state.dayCoin = 642; state.dayCatches = 9; state.dayBestKg = 6.4;
  state.totalCatches = 148;
  const knownIds = SPECIES.filter(s => s.rarity <= 2 || ['salmon','tarpon','aurora','golden','koi'].includes(s.id));
  state.codex = Object.fromEntries(knownIds.map((s, i) => [s.id, { count: 2 + (i % 7), bestKg: s.kg[1] * (0.45 + (i % 5) * 0.11) }]));
  spawnShadows(state, makeRng(11111), 9);
  state.mode = 'aim';
  state.panel = 'codex';
  void particles;
}
function stageNight(state, particles) {
  state.day = 13; state.hour = 21.35; state.lake = 5; state.coin = 2318;
  state.level = 7; state.xp = 190; state.rivalRank = 5; state.streak = 5;
  state.tackle = { rod:'tide', reel:'ledger', line:'silk', lure:'popper', bait:'shrimp' };
  state.owned = ['hazel','cane','carbon','tide','pin','brass','sealed','ledger','gut','mono','braid','silk',
                 'spoon','fly','jig','popper','spinner','lantern','bread','worm','maggot','boilie','shrimp'];
  state.permits = [0, 1, 2, 3, 4, 5];
  state.contracts = contractsForDay(13);
  state.contracts[1].progress = state.contracts[1].need; state.contracts[1].done = true;
  state.ledger = [
    { name:'Moon Tarpon', kg:11.8, price:412, grade:'Trophy', rarity:3 },
    { name:'Mangrove Snapper', kg:4.26, price:158, grade:'Fine', rarity:2 },
    { name:'Lanternfish', kg:1.12, price:141, grade:'Specimen', rarity:2 },
    { name:'King Mudskipper', kg:0.71, price:44, grade:'Fine', rarity:1 },
    { name:'Ghost Snook', kg:5.9, price:286, grade:'Trophy', rarity:3 },
  ];
  state.dayCoin = 1041; state.dayCatches = 8; state.dayBestKg = 11.8;
  state.totalCatches = 203;
  state.codex = Object.fromEntries(SPECIES.slice(0, 27).map(s => [s.id, { count: 5, bestKg: s.kg[1] * 0.66 }]));
  spawnShadows(state, makeRng(131313), 10);
  state.mode = 'fight';
  state.aimDepth = 0;
  state.lure = { x: 612, y: 392, phase: 'wait', depth: 0, bobPhase: 0 };
  state.fight = {
    species: speciesById('tarpon'), kg: 14.6, quality: 'hooked',
    x: 612, y: 392, distance: 0.5, stamina: 0.58, tension: 0.74,
    move: 'leap', nextMove: 'runL', moveT: 0.3, moveDur: 2.0, telegraph: 0.85,
    lean: -0.5, reeling: false, strain: 0, leapT: 0.46, perfectReels: 2,
    rngState: makeRng(13), strength: 1.35,
  };
  state.log = [{ text:'Kept Moon Tarpon 11.8 kg — 412 coin', tone:'coin', at:20.6 }];
  particles.splash(612, 322, 1.5);
  particles.sparkle(612, 286, '#cfe4ff', 18);
}
