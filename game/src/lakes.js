// Seven lakes of the Drowned Coast: palette, unlock gate, snag risk, character.
export const LAKES = [
  { id:'millpond', name:'Millpond',        sub:'where every ledger opens', unlockLevel:1, permit:0,
    sky:['#f7c873','#f2e3b8'], hill:'#5d7d5a', hill2:'#41603f', water:['#3e7d8a','#1e4a5a'], reed:'#4a7d4a', snag:0.02, clarity:0.85 },
  { id:'reedmere', name:'Reedmere',        sub:'pike water, golden evenings', unlockLevel:2, permit:120,
    sky:['#f2a65a','#f7d9a8'], hill:'#6b7d4a', hill2:'#4a5d33', water:['#35707d','#173f4d'], reed:'#5d8a45', snag:0.06, clarity:0.7 },
  { id:'glassmere', name:'Glassmere',      sub:'clear water, wary trout', unlockLevel:3, permit:320,
    sky:['#a8d4e8','#e8f2e8'], hill:'#5a7d8a', hill2:'#3d5d6b', water:['#4a9db8','#1e5a75'], reed:'#4a8a6b', snag:0.04, clarity:1.0 },
  { id:'emberfall', name:'Emberfall',      sub:'a warm lake under a cold volcano', unlockLevel:4, permit:650,
    sky:['#e88a5a','#f2c49b'], hill:'#5a4238', hill2:'#3a2a24', water:['#7d5a4a','#3d2a33'], reed:'#7d6b3a', snag:0.09, clarity:0.55 },
  { id:'frostbite', name:'Frostbite Tarn', sub:'ice at the edges, fire in the sky', unlockLevel:5, permit:1100,
    sky:['#b8d4e8','#eef4f8'], hill:'#7d99ad', hill2:'#54748c', water:['#3a6b8a','#16384d'], reed:'#8aa8ad', snag:0.05, clarity:0.9 },
  { id:'mangrove', name:'Moonlit Mangrove', sub:'roots, tarpon and lantern light', unlockLevel:6, permit:1800,
    sky:['#2e4a6b','#7d9db8'], hill:'#2d4a3a', hill2:'#1c3328', water:['#24586b','#0f2f3d'], reed:'#35604a', snag:0.12, clarity:0.6 },
  { id:'abyssal', name:'The Abyssal Deep', sub:'where the ledger ends', unlockLevel:7, permit:3000,
    sky:['#16283d','#3d5a75'], hill:'#22384a', hill2:'#14242f', water:['#17384d','#081c2a'], reed:'#2d4a52', snag:0.08, clarity:0.4 },
];
export function lakeByIndex(i) { return LAKES[i]; }
export function lakeUnlocked(state, i) {
  return state.level >= LAKES[i].unlockLevel && (state.permits.includes(i) || LAKES[i].permit === 0);
}
