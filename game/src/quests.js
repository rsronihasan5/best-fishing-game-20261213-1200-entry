// Daily contracts from the harbour board: three a day, seeded by the day number.
import { rngFor } from './rng.js';
import { SPECIES, RARITY_NAMES } from './species.js';
import { LAKES } from './lakes.js';

const TEMPLATES = [
  { kind:'species', make:(rng) => { const s = rng.pick(SPECIES.filter(x => x.rarity <= 2));
      return { text:'Land a ' + s.name, need:1, reward:40 + s.rarity * 45, species:s.id }; } },
  { kind:'count', make:(rng) => { const n = rng.int(4, 9);
      return { text:'Count ' + n + ' catches in the ledger', need:n, reward:n * 14 }; } },
  { kind:'rarity', make:(rng) => { const r = rng.int(1, 3);
      return { text:'Land a ' + RARITY_NAMES[r] + ' fish or better', need:1, reward:60 + r * 70, rarity:r }; } },
  { kind:'weight', make:(rng) => { const kg = rng.pick([3, 5, 8, 12]);
      return { text:'Weigh in a single fish of ' + kg + ' kg+', need:1, reward:kg * 16, kg }; } },
  { kind:'lake', make:(rng) => { const l = rng.int(0, 3);
      return { text:'Catch 3 fish at ' + LAKES[l].name, need:3, reward:75, lake:l }; } },
  { kind:'release', make:(rng) => { const n = rng.int(2, 4);
      return { text:'Release ' + n + ' fish for the river', need:n, reward:n * 22 }; } },
  { kind:'streak', make:() => ({ text:'Hook 4 fish in a row without a miss', need:4, reward:110 }) },
  { kind:'coin', make:(rng) => { const c = rng.pick([150, 250, 400]);
      return { text:'Price the day at ' + c + ' coin or more', need:c, reward:Math.round(c * 0.35), coin:c }; } },
];
export function contractsForDay(day) {
  const rng = rngFor('contracts', day);
  const picked = [];
  const used = new Set();
  while (picked.length < 3) {
    const t = rng.pick(TEMPLATES);
    if (used.has(t.kind)) continue;
    used.add(t.kind);
    picked.push({ id: day + '-' + t.kind, kind: t.kind, progress: 0, done: false, ...t.make(rng) });
  }
  return picked;
}
export function advanceContracts(state, event) {
  const finished = [];
  for (const q of state.contracts) {
    if (q.done) continue;
    let add = 0;
    if (q.kind === 'species' && event.type === 'catch' && event.speciesId === q.species) add = 1;
    if (q.kind === 'count' && event.type === 'catch') add = 1;
    if (q.kind === 'rarity' && event.type === 'catch' && event.rarity >= q.rarity) add = 1;
    if (q.kind === 'weight' && event.type === 'catch' && event.kg >= q.kg) add = 1;
    if (q.kind === 'lake' && event.type === 'catch' && event.lake === q.lake) add = 1;
    if (q.kind === 'release' && event.type === 'release') add = 1;
    if (q.kind === 'streak' && event.type === 'hook') q.progress = Math.max(q.progress, event.streak);
    if (q.kind === 'coin') q.progress = Math.max(q.progress, state.dayCoin);
    q.progress = Math.min(q.need, q.progress + add);
    if (q.progress >= q.need) { q.done = true; state.coin += q.reward; finished.push(q); }
  }
  return finished;
}
