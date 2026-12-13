// Casting: hold to charge (the meter sweeps, overcharge wobbles), release to throw.
// Wind, rod and weather move the landing spot; landing on a shadow spooks it,
// landing near one draws it in. Depth is chosen before the cast with W/S.
import { VIEW } from './state.js';
import { DEPTH_Y } from './water.js';
import { ownedTackle } from './tackle.js';
import { currentWeather } from './clock.js';
import { clamp, lerp } from './util.js';
import { sfx } from './audio.js';

export function updateCharge(state, dt) {
  state.charge += state.chargeDir * dt * 1.15;
  if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
  if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
}
export function beginCast(state, particles) {
  const rod = ownedTackle(state, 'rod');
  const weather = currentWeather(state);
  const sweet = 1 - Math.abs(state.aimX - 640) / 900;
  const reach = clamp(state.charge * rod.cast * weather.cast, 0.08, 1.12);
  const targetX = clamp(300 + reach * 640 * (0.55 + sweet * 0.55) + (state.aimX - 640) * 0.42, 310, 950);
  state.lure = {
    x: 330, y: 210, fromX: 330, fromY: 210,
    toX: targetX, toY: DEPTH_Y[state.aimDepth],
    t: 0, phase: 'fly', depth: state.aimDepth, bobPhase: 0,
  };
  state.mode = 'cast';
  state.castCount++;
  sfx.cast();
  return state.lure;
}
export function updateCast(state, dt, particles) {
  const lure = state.lure;
  if (!lure) return 'none';
  if (lure.phase === 'fly') {
    lure.t += dt / 0.85;
    const t = clamp(lure.t, 0, 1);
    lure.x = lerp(lure.fromX, lure.toX, t);
    const arc = Math.sin(t * Math.PI) * 190;
    lure.y = lerp(lure.fromY, VIEW.waterY + 4, t) - arc;
    if (lure.t >= 1) {
      lure.phase = 'sink';
      lure.y = VIEW.waterY + 4;
      particles.splash(lure.x, VIEW.waterY + 4, 0.8);
      sfx.splash();
      spookNear(state, lure.x, 52);
      return 'landed';
    }
  } else if (lure.phase === 'sink') {
    lure.y += dt * 150;
    if (Math.random() < 0.3) particles.bubbles(lure.x, lure.y, 2);
    if (lure.y >= lure.toY) {
      lure.y = lure.toY;
      lure.phase = 'wait';
      state.mode = 'wait';
      state.waitTime = 0;
      return 'waiting';
    }
  }
  return 'flying';
}
function spookNear(state, x, radius) {
  for (const sh of state.shadows) {
    if (Math.abs(sh.x - x) < radius && sh.species.depth === state.aimDepth) {
      sh.spooked = 2.4;
      sh.dir = sh.x < x ? -1 : 1;
      sh.x += sh.dir * 34;
    }
  }
}
export function drawLure(ctx, state) {
  const lure = state.lure;
  if (!lure || state.mode === 'fight' || state.mode === 'catch') return;
  const bobY = lure.phase === 'wait' ? Math.sin(state.time * 2.6 + lure.bobPhase) * 3 : 0;
  if (lure.phase === 'wait' || lure.phase === 'sink') {
    // bobber on the surface, lure below
    const by = VIEW.waterY + 2 + Math.sin(state.time * 2.2) * 2.4;
    ctx.strokeStyle = 'rgba(245,250,255,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(lure.x, by); ctx.lineTo(lure.x, lure.y + bobY); ctx.stroke();
    ctx.fillStyle = '#d8402e';
    ctx.beginPath(); ctx.arc(lure.x, by, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f6ead2';
    ctx.beginPath(); ctx.arc(lure.x, by, 7, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(lure.x, by + 5, 17 + Math.sin(state.time * 3) * 3, 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const flash = ownedTackle(state, 'lure').flash;
  const g = ctx.createRadialGradient(lure.x, lure.y + bobY, 1, lure.x, lure.y + bobY, 20 + flash * 14);
  g.addColorStop(0, 'rgba(255,230,160,0.85)');
  g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(lure.x, lure.y + bobY, 20 + flash * 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(lure.x, lure.y + bobY, 9, 4.4, Math.sin(state.time * 3.2) * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d24'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(lure.x + 7, lure.y + bobY + 5, 4.6, 0.4, Math.PI * 1.5);
  ctx.stroke();
}
export function drawChargeMeter(ctx, state) {
  if (state.mode !== 'charge') return;
  const x = 330, y = 636, w = 420, h = 22;
  ctx.fillStyle = 'rgba(10,22,32,0.82)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 38, w + 28, 76, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('CAST POWER — release in the gold', x, y - 14);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4ea3d8'); grad.addColorStop(0.62, '#7fc46a');
  grad.addColorStop(0.82, '#f2c14e'); grad.addColorStop(1, '#d8402e');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * state.charge, h, 8); ctx.fill();
  ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 2;
  ctx.strokeRect(x + w * 0.72, y - 3, w * 0.16, h + 6);
}
