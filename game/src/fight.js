// The fight: a telegraphed duel. The fish declares its next move (RUN, DIVE,
// SHAKE, REST) a breath before it acts; the player reels on rests, eases on runs,
// and leans A/D against the run direction. Tension is the whole game here.
import { VIEW } from './state.js';
import { DEPTH_Y } from './water.js';
import { ownedTackle } from './tackle.js';
import { rollWeight } from './grading.js';
import { clamp, lerp } from './util.js';
import { drawFish, fishSizeForKg } from './fishart.js';
import { drawLine } from './angler.js';
import { sfx } from './audio.js';

export const MOVES = {
  rest:  { label:'RESTING — reel now!', icon:'◐', color:'#7fc46a' },
  runL:  { label:'RUNNING LEFT — ease off, lean D', icon:'◀◀', color:'#ff7a5a' },
  runR:  { label:'RUNNING RIGHT — ease off, lean A', icon:'▶▶', color:'#ff7a5a' },
  dive:  { label:'DIVING — give line or it snaps', icon:'▼▼', color:'#4ea3d8' },
  shake: { label:'HEAD-SHAKING — hold steady, do not reel', icon:'✕✕', color:'#f2c14e' },
  leap:  { label:'LEAPING — bow the rod, release!', icon:'▲▲', color:'#b07fe0' },
};
const MOVE_POOLS = {
  runner:  ['runL','runR','rest','runR','leap','rest'],
  diver:   ['dive','rest','dive','runR','rest','shake'],
  shaker:  ['shake','rest','shake','runL','rest','leap'],
  bulldog: ['dive','runR','rest','dive','shake','rest'],
  ghost:   ['rest','leap','runL','rest','dive','shake'],
};
export function startFight(state, species, rng, quality) {
  const kg = rollWeight(rng, species);
  const strength = 0.55 + species.rarity * 0.24 + Math.min(0.8, kg / 14);
  state.fight = {
    species, kg, quality,
    x: state.lure.x, y: state.lure.y,
    distance: clamp((state.lure.x - 270) / 680, 0.25, 1),
    stamina: 1, tension: quality === 'perfect' ? 0.34 : 0.46,
    move: 'rest', nextMove: pickMove(species, rng), moveT: 0, moveDur: rng.range(1.5, 2.4),
    telegraph: 1.0, lean: 0, reeling: false, strain: 0, leapT: 0,
    perfectReels: 0, rngState: rng, strength,
    startHour: state.hour,
  };
  state.mode = 'fight';
  return state.fight;
}
function pickMove(species, rng) {
  const pool = MOVE_POOLS[species.fight] || MOVE_POOLS.runner;
  return rng.pick(pool);
}
export function updateFight(state, dt, controls, particles) {
  const f = state.fight;
  if (!f) return 'none';
  const rod = ownedTackle(state, 'rod');
  const reel = ownedTackle(state, 'reel');
  const line = ownedTackle(state, 'line');
  f.moveT += dt;
  f.reeling = controls.reel;
  f.lean = lerp(f.lean, controls.lean, dt * 7);
  if (f.moveT >= f.moveDur) {
    f.move = f.nextMove;
    f.nextMove = pickMove(f.species, f.rngState);
    f.moveT = 0;
    f.moveDur = f.rngState.range(1.3, 2.3) * (f.stamina < 0.35 ? 1.3 : 1);
    if (f.move === 'leap') { f.leapT = 0.0001; particles.splash(f.x, 322, 1.15); sfx.splash(true); }
  }
  const telegraphing = f.moveDur - f.moveT < f.telegraph;
  const power = f.strength * (0.35 + f.stamina * 0.85);
  let tensionDelta = -0.52; // line relaxes when you give it room
  let distanceDelta = 0;
  const counterLean = (f.move === 'runL' && controls.lean > 0.4) || (f.move === 'runR' && controls.lean < -0.4);
  switch (f.move) {
    case 'rest':
      if (controls.reel) {
        distanceDelta = -dt * 0.21 * reel.speed * rod.power;
        tensionDelta = 0.26 / rod.flex;
        f.stamina -= dt * 0.085;
        if (!telegraphing && Math.random() < dt * 9) sfx.reelClick();
      } else { f.stamina += dt * 0.02; }
      break;
    case 'runL': case 'runR': {
      const dir = f.move === 'runL' ? -1 : 1;
      f.x = clamp(f.x + dir * dt * 150 * power, 320, 948);
      distanceDelta = dt * 0.085 * power;
      tensionDelta = controls.reel ? 0.72 * power / (rod.flex * reel.drag) : 0.2 * power;
      if (counterLean) { tensionDelta *= 0.42; f.stamina -= dt * 0.045; }
      if (Math.random() < dt * 7) particles.splash(f.x, 322, 0.5);
      break;
    }
    case 'dive':
      f.y = lerp(f.y, DEPTH_Y[2] + 26, dt * 1.6);
      distanceDelta = dt * 0.05 * power;
      tensionDelta = controls.reel ? 0.8 * power / (rod.flex * reel.drag) : 0.15 * power;
      if (Math.random() < dt * 5) particles.bubbles(f.x, f.y, 4);
      break;
    case 'shake':
      f.x += Math.sin(state.time * 26) * dt * 66;
      tensionDelta = controls.reel ? 0.6 * power : 0.1;
      if (Math.random() < dt * 8) particles.splash(f.x, 322, 0.42);
      break;
    case 'leap':
      f.leapT = Math.min(1, f.leapT + dt / 0.9);
      tensionDelta = controls.reel ? 0.95 * power : -0.65;
      break;
  }
  if (f.move !== 'dive') f.y = lerp(f.y, DEPTH_Y[f.species.depth], dt * 0.8);
  f.distance = clamp(f.distance + distanceDelta, 0, 1.06);
  f.x = lerp(f.x, 300 + f.distance * 640, dt * (f.move.startsWith('run') ? 0.4 : 1.7));
  f.tension = clamp(f.tension + tensionDelta * dt / line.strength, 0, 1.12);
  f.stamina = clamp(f.stamina, 0, 1);
  if (f.tension > 0.86) {
    f.strain += dt;
    if (Math.random() < dt * 6) sfx.strain();
    if (f.strain > 1.25 / line.strength) return 'snapped';
  } else {
    f.strain = Math.max(0, f.strain - dt * 1.6);
  }
  if (f.distance >= 1.05) return 'spooled';
  if (f.distance <= 0.045 || (f.stamina <= 0.02 && f.distance < 0.3)) return 'landed';
  return 'fighting';
}
export function drawFight(ctx, state, tip) {
  const f = state.fight;
  if (!f) return;
  const leapArc = f.move === 'leap' ? Math.sin(clamp(f.leapT, 0, 1) * Math.PI) : 0;
  const fishY = f.y - leapArc * (f.y - 236);
  const size = fishSizeForKg(f.species, f.kg) * 0.82;
  const flip = f.move === 'runL' || (f.move !== 'runR' && f.x > 620);
  drawLine(ctx, tip, f.x + (flip ? -size * 0.34 : size * 0.34), fishY, f.tension);
  if (leapArc > 0.04 || f.y < 420) {
    ctx.strokeStyle = 'rgba(235,250,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(f.x, 324, size * 0.42, 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawFish(ctx, f.species, f.x, fishY, size, {
    flip, wiggle: state.time * (f.move === 'shake' ? 22 : 9),
    angle: leapArc * (flip ? 0.55 : -0.55) + (f.move === 'dive' ? 0.3 : 0),
    alpha: f.y > 560 ? 0.88 : 1,
  });
}
export function drawFightMeters(ctx, state) {
  if (!state.fight) return;
  drawTensionMeter(ctx, state);
  drawMoveTelegraph(ctx, state);
}
function drawTensionMeter(ctx, state) {
  const f = state.fight;
  const x = 316, y = 646, w = 400, h = 24;
  ctx.fillStyle = 'rgba(10,22,32,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 16, y - 44, w + 32, 88, 12); ctx.fill();
  ctx.strokeStyle = f.tension > 0.86 ? '#ff7a5a' : 'rgba(242,193,78,0.65)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('LINE TENSION', x, y - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = f.tension > 0.86 ? '#ff9a7a' : '#bfe3c8';
  ctx.fillText(f.tension > 0.86 ? 'EASE OFF — IT WILL SNAP!' : f.move === 'rest' ? 'HOLD SPACE TO REEL' : 'READ THE FISH…', x + w, y - 16);
  ctx.textAlign = 'left';
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4ea3d8'); grad.addColorStop(0.45, '#7fc46a');
  grad.addColorStop(0.72, '#f2c14e'); grad.addColorStop(0.88, '#ff7a5a'); grad.addColorStop(1, '#d81e06');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * clamp(f.tension, 0, 1), h, 8); ctx.fill();
  ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 2;
  ctx.strokeRect(x + w * 0.3, y - 3, w * 0.34, h + 6);
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText('sweet spot', x + w * 0.3 + 4, y + h + 16);
  ctx.textAlign = 'right';
  ctx.fillText('fish stamina ' + Math.round(f.stamina * 100) + '%   ·   distance ' + Math.round(f.distance * 62) + ' m', x + w, y + h + 16);
  ctx.textAlign = 'left';
  // stamina pips
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i / 10 < f.stamina ? '#7fc46a' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(x + i * 17, y + h + 22, 13, 6, 3); ctx.fill();
  }
}
function drawMoveTelegraph(ctx, state) {
  const f = state.fight;
  const showingNext = f.moveDur - f.moveT < f.telegraph;
  const move = showingNext ? f.nextMove : f.move;
  const info = MOVES[move];
  const label = (showingNext ? 'NEXT: ' : '') + info.icon + '  ' + info.label;
  ctx.font = '800 19px Georgia, serif';
  const w = ctx.measureText(label).width + 36;
  const x = VIEW.sceneW / 2 - w / 2, y = 108;
  const pulse = showingNext ? 1 + Math.sin(state.time * 10) * 0.03 : 1;
  ctx.save();
  ctx.translate(VIEW.sceneW / 2, y + 20);
  ctx.scale(pulse, pulse);
  ctx.translate(-VIEW.sceneW / 2, -(y + 20));
  ctx.fillStyle = 'rgba(10,22,32,0.86)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 42, 21); ctx.fill();
  ctx.strokeStyle = info.color; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = info.color;
  ctx.textAlign = 'center';
  ctx.fillText(label, VIEW.sceneW / 2, y + 28);
  ctx.restore();
  ctx.textAlign = 'left';
}
