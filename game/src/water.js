// Water: depth-banded gradient, sun glitter path, surface ripples, depth markers,
// underwater light rays and the darkening that sells the deep band.
import { VIEW } from './state.js';
import { daylight, sunPosition } from './clock.js';
import { hexMix, clamp, withAlpha } from './util.js';
import { rngFor } from './rng.js';

export const DEPTH_Y = [392, 512, 632]; // centre line of surface / mid / deep bands
export function drawWater(ctx, state, lake) {
  const d = daylight(state.hour);
  const top = hexMix('#0d2733', lake.water[0], clamp(d * 1.15, 0.18, 1));
  const deep = hexMix('#050f18', lake.water[1], clamp(d * 1.1, 0.15, 1));
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, top);
  g.addColorStop(0.45, hexMix(top, deep, 0.55));
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.sceneW, VIEW.h - VIEW.waterY);
  drawLightRays(ctx, state, d);
  drawDepthBands(ctx, state);
  drawGlitter(ctx, state, d);
  drawSurface(ctx, state, d);
}
function drawLightRays(ctx, state, d) {
  if (d < 0.25) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 300 + i * 118 + Math.sin(state.time * 0.16 + i * 1.9) * 26;
    const grad = ctx.createLinearGradient(x, VIEW.waterY, x + 90, VIEW.h);
    grad.addColorStop(0, 'rgba(255,240,200,' + 0.10 * d + ')');
    grad.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY); ctx.lineTo(x + 44, VIEW.waterY);
    ctx.lineTo(x + 150, VIEW.h); ctx.lineTo(x + 60, VIEW.h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawDepthBands(ctx, state) {
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'left';
  const labels = ['SURFACE', 'MID-WATER', 'THE DEEP'];
  for (let i = 0; i < 3; i++) {
    const y = DEPTH_Y[i] + 56;
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.setLineDash([3, 9]);
    ctx.beginPath(); ctx.moveTo(286, y); ctx.lineTo(VIEW.sceneW - 12, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = state.aimDepth === i && state.mode === 'aim' ? '#ffd873' : 'rgba(230,244,250,0.42)';
    ctx.fillText(labels[i], 292, y - 6);
  }
}
function drawGlitter(ctx, state, d) {
  const sun = sunPosition(state.hour, VIEW.sceneW, VIEW.horizonY);
  const night = state.hour < 5.2 || state.hour > 21.2;
  const cx = night ? VIEW.sceneW * 0.78 : sun.x;
  const rng = rngFor('glitter', Math.floor(state.time * 3));
  for (let i = 0; i < 90; i++) {
    const t = rng.next();
    const y = VIEW.waterY + 8 + t * 330;
    const spread = 26 + t * 190;
    const x = cx + (rng.next() - 0.5) * 2 * spread;
    if (x < 0 || x > VIEW.sceneW) continue;
    const w = 6 + rng.next() * 26 * (0.4 + t);
    ctx.fillStyle = night ? 'rgba(205,228,255,0.35)' : 'rgba(255,216,140,' + (0.14 + d * 0.34) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, w, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawSurface(ctx, state, d) {
  ctx.strokeStyle = 'rgba(235,250,255,' + (0.35 + d * 0.4) + ')';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.sceneW; x += 12) {
    const y = VIEW.waterY + Math.sin(x * 0.028 + state.time * 1.7) * 2.4 + Math.sin(x * 0.011 - state.time * 0.9) * 1.8;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(235,250,255,0.16)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.sceneW; x += 16) {
      const y = VIEW.waterY + 22 + row * 30 + Math.sin(x * 0.02 + state.time * (1.1 + row * 0.23) + row * 2) * 2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
export function drawAimRing(ctx, state) {
  if (state.mode !== 'aim' && state.mode !== 'charge') return;
  const x = state.aimX, y = DEPTH_Y[state.aimDepth];
  const pulse = 1 + Math.sin(state.time * 4) * 0.07;
  ctx.strokeStyle = '#ffd873';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x, VIEW.waterY + 4, 46 * pulse, 10 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,216,115,0.55)';
  ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.moveTo(x, VIEW.waterY + 10); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, 17 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd873';
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,22,32,0.75)';
  const label = ['surface', 'mid-water', 'the deep'][state.aimDepth] + '  ·  W/S depth';
  const w = ctx.measureText(label).width + 18;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 46, w, 22, 11); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(label, x, y - 31);
}
export { withAlpha };
