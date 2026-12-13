// Size grading: where a catch falls in its species range decides grade and price.
export const GRADES = [
  { name:'Sprat',    min:0,    mult:0.55, color:'#9db0b8' },
  { name:'Fair',     min:0.3,  mult:0.85, color:'#b9c4c9' },
  { name:'Fine',     min:0.55, mult:1.15, color:'#7fc46a' },
  { name:'Trophy',   min:0.78, mult:1.7,  color:'#4ea3d8' },
  { name:'Specimen', min:0.92, mult:2.6,  color:'#b07fe0' },
  { name:'Record',   min:0.985,mult:4.2,  color:'#f2c14e' },
];
export function rollWeight(rng, species) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rng.gauss(), 1.25); // big fish are rare, records rarer
  return lo + (hi - lo) * t;
}
export function gradeOf(species, kg) {
  const [lo, hi] = species.kg;
  const t = (kg - lo) / Math.max(0.0001, hi - lo);
  let grade = GRADES[0];
  for (const g of GRADES) if (t >= g.min) grade = g;
  return { ...grade, t };
}
export function priceOf(species, kg, grade) {
  const rarityMult = [1, 1.25, 1.7, 2.4, 3.6][species.rarity];
  return Math.max(1, Math.round(species.coin * grade.mult * rarityMult * (0.7 + kg / Math.max(1, species.kg[1]))));
}
export function xpOf(species, grade) {
  return Math.round(6 + species.rarity * 9 + grade.mult * 7);
}
export function lengthOf(species, kg) {
  const base = 14 + Math.pow(kg, 0.42) * 26;
  const shape = species.shape === 'eel' ? 1.9 : species.shape === 'long' ? 1.35 : 1;
  return Math.round(base * shape);
}
