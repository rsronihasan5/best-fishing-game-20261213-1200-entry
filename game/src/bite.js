// The bite: which fish takes, how fast, and the hook timing window.
// Tackle match, feeding hours, weather and shadow interest all feed the odds;
// the bite itself is a readable dip, a ring, and a shrinking gold window.
import { speciesForLake, depthName } from './species.js';
import { ownedTackle } from './tackle.js';
import { currentWeather, feedingBonus } from './clock.js';
import { weightedPick, clamp } from './util.js';
import { nearestShadow } from './shadows.js';
import { sfx } from './audio.js';

export function biteOdds(state, species) {
  const lure = ownedTackle(state, 'lure');
  const bait = ownedTackle(state, 'bait');
  let odds = (5.2 - species.rarity * 1.25) * feedingBonus(species, state.hour);
  if (species.depth === state.aimDepth) odds *= 2.1; else odds *= 0.34;
  if (lure.species.includes(species.id)) odds *= 1 + lure.flash * 0.9;
  if (bait.species.includes(species.id)) odds *= 1 + bait.scent * 0.8;
  if (lure.depth === species.depth) odds *= 1.35;
  odds *= currentWeather(state).bite;
  return Math.max(0.02, odds);
}
export function scheduleBite(state, rng) {
  const pool = speciesForLake(state.lake);
  const near = nearestShadow(state, state.lure.x, state.lure.y);
  let species;
  if (near.shadow && near.dist < 150 && rng.chance(0.62)) {
    species = near.shadow.species; // you cast at it; it answers
  } else {
    species = weightedPick(rng, pool, s => biteOdds(state, s));
  }
  const totalOdds = pool.reduce((sum, s) => sum + biteOdds(state, s), 0);
  const speed = clamp(9.5 - totalOdds * 0.16, 2.2, 11) * rng.range(0.7, 1.35);
  state.pendingBite = { species, inSeconds: speed, nibbles: rng.int(0, 2), nibbleAt: speed * rng.range(0.35, 0.7) };
  return state.pendingBite;
}
export function updateWait(state, dt, rng, particles) {
  const pending = state.pendingBite || scheduleBite(state, rng);
  state.waitTime = (state.waitTime || 0) + dt;
  pending.inSeconds -= dt;
  if (pending.nibbles > 0 && pending.inSeconds < pending.nibbleAt) {
    pending.nibbles--;
    pending.nibbleAt = pending.inSeconds * 0.55;
    particles.splash(state.lure.x, 322, 0.32);
    sfx.plip();
    state.hint = 'A nibble… wait for the ring.';
    return 'nibble';
  }
  if (pending.inSeconds <= 0) {
    state.mode = 'bite';
    state.bite = { species: pending.species, t: 0, window: clamp(1.05 - pending.species.rarity * 0.11, 0.55, 1.05) };
    state.pendingBite = null;
    particles.splash(state.lure.x, 322, 0.85);
    sfx.bite();
    state.hint = 'NOW — press SPACE to strike!';
    return 'bite';
  }
  if (state.waitTime > 26) {
    state.hint = 'Nothing stirring at ' + depthName(state.aimDepth) + '. R reels in — try another depth or hour.';
  }
  return 'waiting';
}
export function drawBiteRing(ctx, state) {
  if (state.mode !== 'bite' || !state.bite) return;
  const lure = state.lure;
  const t = clamp(state.bite.t / state.bite.window, 0, 1);
  const r = 66 - t * 40;
  ctx.strokeStyle = t < 0.72 ? '#ffd873' : '#ff7a5a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(lure.x, 322, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(lure.x, 322, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd873';
  ctx.font = '900 44px Georgia, serif';
  ctx.textAlign = 'center';
  const bounce = Math.abs(Math.sin(state.time * 9)) * 8;
  ctx.fillText('!', lure.x, 322 - 52 - bounce);
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('STRIKE!', lure.x, 322 + 58);
}
export function resolveStrike(state) {
  const bite = state.bite;
  if (!bite) return 'none';
  const t = bite.t / bite.window;
  if (t < 0.16) return 'early';
  if (t > 1) return 'late';
  return t > 0.42 && t < 0.8 ? 'perfect' : 'hooked';
}
