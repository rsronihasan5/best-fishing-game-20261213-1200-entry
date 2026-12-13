// The 36 species of the Drowned Coast: depth band, feeding hours, fight style, value.
// depth: 0 surface, 1 mid-water, 2 deep. hours: [from,to] peak feeding window (24h).
// fight: runner | diver | shaker | bulldog | ghost. rarity 0 common .. 4 legendary.
export const SPECIES = [
  { id:'minnow',   name:'Copper Minnow',    lake:0, depth:0, hours:[6,20],  fight:'shaker',  rarity:0, kg:[0.04,0.3],  coin:4,   body:'#c98a4b', fin:'#8a5a2b', shape:'slim',  note:'First fish of every ledger.' },
  { id:'perch',    name:'Millpond Perch',   lake:0, depth:1, hours:[7,19],  fight:'shaker',  rarity:0, kg:[0.2,1.1],   coin:9,   body:'#7fa653', fin:'#c2543a', shape:'deep',  note:'Stripes like fence shadows.' },
  { id:'roach',    name:'Silver Roach',     lake:0, depth:0, hours:[6,21],  fight:'runner',  rarity:0, kg:[0.15,0.8],  coin:8,   body:'#b9c4c9', fin:'#7d8b91', shape:'slim',  note:'Takes bread, pride and patience.' },
  { id:'carp',     name:'Ledger Carp',      lake:0, depth:2, hours:[5,9],   fight:'bulldog', rarity:1, kg:[1.5,7.5],   coin:34,  body:'#a8894f', fin:'#6e5626', shape:'deep',  note:'Old as the mill, twice as stubborn.' },
  { id:'tench',    name:'Velvet Tench',     lake:0, depth:2, hours:[18,22], fight:'bulldog', rarity:1, kg:[0.8,3.4],   coin:28,  body:'#4d6b3a', fin:'#2f4423', shape:'deep',  note:'Feeds when the light goes amber.' },
  { id:'pikelet',  name:'Jack Pike',        lake:1, depth:1, hours:[6,11],  fight:'runner',  rarity:1, kg:[0.9,4.2],   coin:40,  body:'#5d7d4a', fin:'#3c552e', shape:'long',  note:'A green knife among the reeds.' },
  { id:'bream',    name:'Reedmere Bream',   lake:1, depth:2, hours:[8,18],  fight:'bulldog', rarity:0, kg:[0.7,3.0],   coin:22,  body:'#9a8f6a', fin:'#6b6247', shape:'deep',  note:'Slow, broad, worth the wait.' },
  { id:'dace',     name:'Glass Dace',       lake:1, depth:0, hours:[9,17],  fight:'runner',  rarity:0, kg:[0.1,0.5],   coin:11,  body:'#cfdde2', fin:'#93a8ae', shape:'slim',  note:'You see the water through it.' },
  { id:'eel',      name:'Bootlace Eel',     lake:1, depth:2, hours:[19,23], fight:'shaker',  rarity:2, kg:[0.6,2.8],   coin:58,  body:'#4a4a3a', fin:'#2e2e24', shape:'eel',   note:'Ties knots it has no business tying.' },
  { id:'zander',   name:'Dusk Zander',      lake:1, depth:1, hours:[17,22], fight:'diver',   rarity:2, kg:[1.2,5.6],   coin:66,  body:'#8a8f6d', fin:'#565b40', shape:'long',  note:'Hunts the last light like a rumour.' },
  { id:'trout',    name:'Glassmere Trout',  lake:2, depth:1, hours:[6,12],  fight:'runner',  rarity:1, kg:[0.4,2.2],   coin:44,  body:'#7d9b8a', fin:'#c46a4a', shape:'slim',  note:'Spots counted like coins.' },
  { id:'char',     name:'Ember Char',       lake:2, depth:2, hours:[5,10],  fight:'diver',   rarity:2, kg:[0.8,3.8],   coin:72,  body:'#5a6e7d', fin:'#d1603a', shape:'slim',  note:'A coal that learned to swim.' },
  { id:'grayling', name:'Sail Grayling',    lake:2, depth:0, hours:[10,16], fight:'shaker',  rarity:1, kg:[0.3,1.4],   coin:38,  body:'#9db3bd', fin:'#7a5f9e', shape:'deep',  note:'Raises a violet sail to the current.' },
  { id:'salmon',   name:'Falls Salmon',     lake:2, depth:1, hours:[6,14],  fight:'runner',  rarity:3, kg:[2.5,9.5],   coin:140, body:'#b98a7d', fin:'#7d4a3e', shape:'long',  note:'Leaps the falls for the joy of it.' },
  { id:'sturgeon', name:'Bell Sturgeon',    lake:2, depth:2, hours:[4,8],   fight:'bulldog', rarity:3, kg:[6,26],      coin:210, body:'#6d7278', fin:'#43474d', shape:'long',  note:'Older than the chapel bell it echoes.' },
  { id:'cinder',   name:'Cinder Koi',       lake:3, depth:1, hours:[11,19], fight:'shaker',  rarity:2, kg:[1.0,5.0],   coin:96,  body:'#d8d3c8', fin:'#c23b2a', shape:'deep',  note:'White ash, red seal, warm water.' },
  { id:'basalt',   name:'Basalt Catfish',   lake:3, depth:2, hours:[18,23], fight:'bulldog', rarity:2, kg:[3,14],      coin:118, body:'#3d3a38', fin:'#211f1e', shape:'cat',   note:'Whiskers read the volcanic dark.' },
  { id:'sulfur',   name:'Sulfur Tetra',     lake:3, depth:0, hours:[8,18],  fight:'runner',  rarity:1, kg:[0.05,0.4],  coin:30,  body:'#e3c84f', fin:'#b3922a', shape:'slim',  note:'A struck match with fins.' },
  { id:'magma',    name:'Magma Eel',        lake:3, depth:2, hours:[20,24], fight:'diver',   rarity:3, kg:[1.5,6.5],   coin:190, body:'#7d2e1e', fin:'#e07830', shape:'eel',   note:'Glows along the seam of the lake.' },
  { id:'phoenix',  name:'Phoenix Arowana',  lake:3, depth:0, hours:[6,9],   fight:'runner',  rarity:4, kg:[2,7],       coin:420, body:'#c94f2e', fin:'#e8a13a', shape:'long',  note:'Said to rise once a season, burning.' },
  { id:'frost',    name:'Frostbite Pike',   lake:4, depth:1, hours:[7,15],  fight:'runner',  rarity:2, kg:[1.5,7.5],   coin:104, body:'#a8c4c9', fin:'#5d7d8a', shape:'long',  note:'Teeth like splintered ice.' },
  { id:'burbot',   name:'Tarn Burbot',      lake:4, depth:2, hours:[17,23], fight:'bulldog', rarity:2, kg:[1,5.5],     coin:92,  body:'#6b5d4a', fin:'#453b2d', shape:'cat',   note:'The poor man\'s lobster, the rich man\'s secret.' },
  { id:'vendace',  name:'Silver Vendace',   lake:4, depth:0, hours:[5,10],  fight:'shaker',  rarity:1, kg:[0.1,0.6],   coin:36,  body:'#d6dee2', fin:'#9db0b8', shape:'slim',  note:'Schools under the first ice.' },
  { id:'aurora',   name:'Aurora Trout',     lake:4, depth:1, hours:[19,23], fight:'ghost',   rarity:3, kg:[0.9,4.4],   coin:230, body:'#4a7d8a', fin:'#7de0b0', shape:'slim',  note:'Carries the sky\'s green fire.' },
  { id:'wyrm',     name:'Glacier Wyrm',     lake:4, depth:2, hours:[3,7],   fight:'bulldog', rarity:4, kg:[8,30],      coin:520, body:'#cfe3ea', fin:'#7fa8bd', shape:'eel',   note:'It was old when the ice arrived.' },
  { id:'mangrove', name:'Mangrove Snapper', lake:5, depth:1, hours:[8,20],  fight:'diver',   rarity:2, kg:[1,6],       coin:122, body:'#b05a4a', fin:'#7d3527', shape:'deep',  note:'Roots are its fortress.' },
  { id:'tarpon',   name:'Moon Tarpon',      lake:5, depth:0, hours:[18,23], fight:'runner',  rarity:3, kg:[4,18],      coin:260, body:'#c9d4d8', fin:'#8aa0a8', shape:'long',  note:'Silver armour, moonlit leaps.' },
  { id:'mudskip',  name:'King Mudskipper',  lake:5, depth:0, hours:[9,17],  fight:'shaker',  rarity:1, kg:[0.2,0.9],   coin:48,  body:'#8a7d5a', fin:'#5d5238', shape:'deep',  note:'Walks out to inspect your bait.' },
  { id:'lantern',  name:'Lanternfish',      lake:5, depth:2, hours:[19,24], fight:'ghost',   rarity:2, kg:[0.3,1.6],   coin:132, body:'#2e3d5a', fin:'#f2c14e', shape:'deep',  note:'Carries its own harbour light.' },
  { id:'snook',    name:'Ghost Snook',      lake:5, depth:1, hours:[4,8],   fight:'ghost',   rarity:3, kg:[2,8.5],     coin:245, body:'#b8c4bd', fin:'#6d7d72', shape:'long',  note:'There, then only a ripple.' },
  { id:'abyss',    name:'Abyssal Cod',      lake:6, depth:2, hours:[0,24],  fight:'bulldog', rarity:2, kg:[3,16],      coin:168, body:'#4a5568', fin:'#2d3542', shape:'deep',  note:'Eyes like portholes in the deep.' },
  { id:'oarfish',  name:'Ribbon Oarfish',   lake:6, depth:1, hours:[2,6],   fight:'ghost',   rarity:3, kg:[5,22],      coin:340, body:'#c9cdd6', fin:'#c94f5a', shape:'eel',   note:'A banner from a drowned kingdom.' },
  { id:'angler',   name:'Widow Angler',     lake:6, depth:2, hours:[0,24],  fight:'diver',   rarity:3, kg:[2,11],      coin:310, body:'#2a2438', fin:'#f2e14e', shape:'cat',   note:'She fishes too. Mind her light.' },
  { id:'levi',     name:'Ledger Leviathan', lake:6, depth:2, hours:[0,5],   fight:'bulldog', rarity:4, kg:[20,64],     coin:900, body:'#1e3a4a', fin:'#d8b84e', shape:'long',  note:'Every ledger ends with its name.' },
  { id:'koi',      name:'Wishing Koi',      lake:0, depth:0, hours:[12,14], fight:'ghost',   rarity:3, kg:[0.8,3.2],   coin:175, body:'#e8e2d4', fin:'#d88a3a', shape:'deep',  note:'Appears at noon. Wish quietly.' },
  { id:'golden',   name:'Gilded Perch',     lake:1, depth:1, hours:[16,19], fight:'shaker',  rarity:3, kg:[0.5,2.4],   coin:198, body:'#e0b84e', fin:'#a87d24', shape:'deep',  note:'The sunset, caught and weighed.' },
];
export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['#b9c4c9', '#7fc46a', '#4ea3d8', '#b07fe0', '#f2c14e'];
export function speciesById(id) { return SPECIES.find(s => s.id === id); }
export function speciesForLake(lakeIndex) { return SPECIES.filter(s => s.lake === lakeIndex); }
export function depthName(d) { return ['surface', 'mid-water', 'the deep'][d]; }
