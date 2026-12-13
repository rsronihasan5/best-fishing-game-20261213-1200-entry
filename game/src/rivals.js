// The rival ladder: eight named anglers, each with a readable plan for the day.
// Their intent is telegraphed in the HUD so the player can counter it — fish their
// lake at their hour, or out-earn their target somewhere they are not looking.
export const RIVALS = [
  { id:'pip',    name:'Pip the Poacher',   title:'pond scamp',        lake:0, hours:'dawn',  target:55,   plan:'Bread on the surface, gone by breakfast.', color:'#c9a86a' },
  { id:'marla',  name:'Marla Reed',        title:'reedmere regular',  lake:1, hours:'dusk',  target:140,  plan:'Deep jig for zander as light dies.', color:'#7fc46a' },
  { id:'tomas',  name:'Tomas Glass',       title:'clear-water purist', lake:2, hours:'morning', target:260, plan:'Dry fly only. Judges your spoon silently.', color:'#4ea3d8' },
  { id:'vera',   name:'Vera Ember',        title:'volcano widow',     lake:3, hours:'midday', target:430, plan:'Boilies in the warm outflow, noon sharp.', color:'#e07830' },
  { id:'sven',   name:'Sven Frost',        title:'ice-road angler',   lake:4, hours:'evening', target:640, plan:'Aurora spinner under a green sky.', color:'#a8d4e8' },
  { id:'odile',  name:'Odile Mangrove',    title:'root witch',        lake:5, hours:'night', target:920,  plan:'Moon popper among the roots. No lantern.', color:'#b07fe0' },
  { id:'cassian',name:'Cassian Deep',      title:'abyssal cartographer', lake:6, hours:'the small hours', target:1350, plan:'Lantern lure, sixty fathoms, no witnesses.', color:'#5a7d9e' },
  { id:'ledger', name:'The Ledger Keeper', title:'final name in the book', lake:6, hours:'before dawn', target:2100, plan:'Fishes for the Leviathan. So must you.', color:'#f2c14e' },
];
export function rivalAt(rank) { return RIVALS[Math.min(rank, RIVALS.length - 1)]; }
export function rivalTargetToday(state) {
  const r = rivalAt(state.rivalRank);
  const wobble = 1 + ((state.day * 37 + state.rivalRank * 11) % 21 - 10) / 100;
  return { rival: r, target: Math.round(r.target * wobble) };
}
export function rivalProgress(state) {
  const { target } = rivalTargetToday(state);
  return Math.min(1, state.dayCoin / Math.max(1, target));
}
