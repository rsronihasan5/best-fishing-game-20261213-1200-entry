// Shadow fish: visible silhouettes cruising their depth band. The player reads
// the water and casts at a shadow — spots matter before the lure ever lands.
import { speciesForLake } from './species.js';
import { DEPTH_Y } from './water.js';
import { drawFish } from './fishart.js';
import { clamp, weightedPick } from './util.js';
import { feedingBonus } from './clock.js';

export function spawnShadows(state, rng, count = 9) {
  const pool = speciesForLake(state.lake);
  state.shadows = [];
  for (let i = 0; i < count; i++) {
    const species = weightedPick(rng, pool, s =>
      (5 - s.rarity * 1.15) * feedingBonus(s, state.hour));
    state.shadows.push({
      species,
      x: rng.range(330, 940),
      y: DEPTH_Y[species.depth] + rng.range(-34, 34),
      dir: rng.sign(),
      speed: rng.range(14, 34) * (species.shape === 'eel' ? 0.7 : 1),
      size: 44 + (4 - species.rarity) * 4 + rng.range(0, 30) + species.kg[1] * 1.1,
      phase: rng.range(0, 9),
      interest: 0,
      spooked: 0,
    });
  }
}
export function updateShadows(state, dt, lure) {
  for (const sh of state.shadows) {
    sh.phase += dt * (2.2 + sh.speed * 0.03);
    let vx = sh.dir * sh.speed;
    if (lure && state.mode === 'wait') {
      const dx = lure.x - sh.x, dy = lure.y - sh.y;
      const near = Math.abs(dx) < 190 && Math.abs(dy) < 86;
      if (near && sh.spooked <= 0) {
        sh.interest = clamp(sh.interest + dt * 0.5, 0, 1);
        vx = Math.sign(dx) * (26 + sh.interest * 60);
        sh.dir = Math.sign(dx) || sh.dir;
        sh.y += clamp(dy, -1, 1) * dt * 26;
      } else {
        sh.interest = clamp(sh.interest - dt * 0.22, 0, 1);
      }
    }
    sh.x += vx * dt;
    sh.y += Math.sin(sh.phase * 0.7) * dt * 7;
    const homeY = DEPTH_Y[sh.species.depth];
    sh.y += (homeY - sh.y) * dt * 0.14;
    if (sh.x < 300) { sh.x = 300; sh.dir = 1; }
    if (sh.x > 952) { sh.x = 952; sh.dir = -1; }
    if (sh.spooked > 0) sh.spooked -= dt;
  }
}
export function drawShadows(ctx, state, clarity) {
  for (const sh of state.shadows) {
    const alpha = clamp(0.24 + clarity * 0.4 + sh.interest * 0.3, 0, 0.88);
    drawFish(ctx, sh.species, sh.x, sh.y, sh.size, {
      flip: sh.dir < 0, wiggle: sh.phase * 2.4, silhouette: true, alpha,
    });
    if (sh.interest > 0.55 && state.mode === 'wait') {
      ctx.fillStyle = 'rgba(255,216,115,0.95)';
      ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', sh.x, sh.y - sh.size * 0.42 - 8 + Math.sin(state.time * 5) * 2.4);
    }
  }
}
export function nearestShadow(state, x, y) {
  let best = null, bestD = Infinity;
  for (const sh of state.shadows) {
    const d = (sh.x - x) ** 2 + (sh.y - y) ** 2;
    if (d < bestD) { bestD = d; best = sh; }
  }
  return { shadow: best, dist: Math.sqrt(bestD) };
}
