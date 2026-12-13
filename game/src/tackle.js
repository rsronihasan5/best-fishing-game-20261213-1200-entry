// Tackle catalogue: rods, reels, line, lures and bait. Gear changes the cast,
// the tension you can hold, the depths you reach and which fish take interest.
export const RODS = [
  { id:'hazel',   name:'Hazel Switch',    price:0,    cast:0.72, power:0.8,  flex:0.7,  blurb:'Cut from the mill hedge. Honest.' },
  { id:'cane',    name:'Split-Cane Rod',  price:140,  cast:0.82, power:0.95, flex:0.85, blurb:'Sweet action, forgiving tip.' },
  { id:'carbon',  name:'Carbon Feather',  price:420,  cast:0.92, power:1.1,  flex:0.95, blurb:'Casts a lure like a rumour.' },
  { id:'tide',    name:'Tidecaller Rod',  price:950,  cast:1.0,  power:1.25, flex:1.1,  blurb:'Built for tarpon and weather.' },
  { id:'abyssal', name:'Abyssal Winch-Rod', price:2100, cast:1.08, power:1.45, flex:1.25, blurb:'For fish that tow boats.' },
];
export const REELS = [
  { id:'pin',    name:'Centrepin Reel', price:0,    speed:0.8,  drag:0.75, blurb:'Your thumb is the drag.' },
  { id:'brass',  name:'Brass Multiplier', price:180, speed:0.95, drag:0.9,  blurb:'Clicks like a well-kept ledger.' },
  { id:'sealed', name:'Sealed Drag Reel', price:560, speed:1.12, drag:1.1,  blurb:'Smooth when a run turns savage.' },
  { id:'ledger', name:'Ledger Reel No.7', price:1400, speed:1.3, drag:1.35, blurb:'Numbered. Coveted. Earned.' },
];
export const LINES = [
  { id:'gut',    name:'Gut Line 4lb',   price:0,    strength:0.75, blurb:'Snaps if you bully it.' },
  { id:'mono',   name:'Mono Line 8lb',  price:90,   strength:0.95, blurb:'Stretch saves fish and pride.' },
  { id:'braid',  name:'Braid Line 15lb', price:340, strength:1.2,  blurb:'Feels a thought at forty paces.' },
  { id:'silk',   name:'Spidersilk 25lb', price:900, strength:1.5,  blurb:'Woven for leviathans.' },
];
export const LURES = [
  { id:'spoon',   name:'Copper Spoon',   price:0,   depth:1, flash:0.6, species:['perch','pikelet','trout'], blurb:'Wobbles like a wounded minnow.' },
  { id:'fly',     name:'Mayfly Dry',     price:70,  depth:0, flash:0.4, species:['trout','grayling','dace','vendace'], blurb:'For surface sippers at dusk.' },
  { id:'jig',     name:'Deep Jig',       price:160, depth:2, flash:0.5, species:['zander','char','abyss','burbot'], blurb:'Knocks on the deep\'s door.' },
  { id:'popper',  name:'Moon Popper',    price:300, depth:0, flash:0.9, species:['tarpon','snook','mangrove','phoenix'], blurb:'Loud, proud, surface violence.' },
  { id:'spinner', name:'Aurora Spinner', price:520, depth:1, flash:1.0, species:['aurora','salmon','frost','golden'], blurb:'Throws green fire in cold water.' },
  { id:'lantern', name:'Lantern Lure',   price:880, depth:2, flash:1.1, species:['lantern','angler','magma','levi','wyrm'], blurb:'A small light the deep answers.' },
];
export const BAITS = [
  { id:'bread',  name:'Bread Crust',  price:0,   scent:0.5, species:['roach','carp','minnow','koi'], blurb:'Millpond classic.' },
  { id:'worm',   name:'Lobworm',      price:40,  scent:0.7, species:['perch','tench','eel','bream'], blurb:'Everything with a mouth approves.' },
  { id:'maggot', name:'Red Maggots',  price:110, scent:0.85, species:['roach','dace','grayling','vendace'], blurb:'A wriggling argument.' },
  { id:'boilie', name:'Ember Boilie', price:260, scent:1.0, species:['carp','cinder','basalt','sturgeon'], blurb:'Big fish, big opinions.' },
  { id:'shrimp', name:'Moon Shrimp',  price:480, scent:1.15, species:['mangrove','tarpon','snook','mudskip'], blurb:'Mangrove currency.' },
  { id:'heart',  name:'Leviathan Heart-Bait', price:1200, scent:1.4, species:['levi','wyrm','oarfish','angler'], blurb:'Do not ask whose.' },
];
export const TACKLE_KINDS = [
  { key:'rod', label:'Rods', items:RODS },
  { key:'reel', label:'Reels', items:REELS },
  { key:'line', label:'Line', items:LINES },
  { key:'lure', label:'Lures', items:LURES },
  { key:'bait', label:'Bait', items:BAITS },
];
export function tackleById(kind, id) {
  const group = TACKLE_KINDS.find(g => g.key === kind);
  return group.items.find(i => i.id === id) || group.items[0];
}
export function ownedTackle(state, kind) { return tackleById(kind, state.tackle[kind]); }
