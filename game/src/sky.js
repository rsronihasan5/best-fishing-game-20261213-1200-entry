// Sky: gradient, sun or moon, layered clouds, birds, aurora over cold lakes, stars.
import { VIEW } from './state.js';
import { skyColors, sunPosition, daylight } from './clock.js';
import { rngFor } from './rng.js';
import { clamp, withAlpha } from './util.js';

export function drawSky(ctx, state, lake) {
  const [top, low] = skyColors(lake, state.hour);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizonY + 40);
  g.addColorStop(0, top); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.sceneW, VIEW.horizonY + 42);
  const d = daylight(state.hour);
  if (d < 0.45) drawStars(ctx, state, 1 - d * 1.8);
  const sun = sunPosition(state.hour, VIEW.sceneW, VIEW.horizonY);
  if (state.hour > 5.2 && state.hour < 21.2) drawSun(ctx, sun, d);
  else drawMoon(ctx, state);
  if ((lake.id === 'frostbite' || lake.id === 'abyssal') && d < 0.4) drawAurora(ctx, state);
  drawClouds(ctx, state, d);
  if (d > 0.35) drawBirds(ctx, state);
}
function drawStars(ctx, state, alpha) {
  const rng = rngFor('stars', state.lake);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 130; i++) {
    const x = rng.next() * VIEW.sceneW, y = rng.next() * 240, r = rng.range(0.6, 1.9);
    ctx.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + i)));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawSun(ctx, sun, d) {
  const warm = 1 - Math.sin(sun.t * Math.PI);
  const glow = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 190);
  glow.addColorStop(0, 'rgba(255,214,120,' + (0.75 * d + 0.2) + ')');
  glow.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 200, sun.y - 200, 400, 400);
  ctx.fillStyle = warm > 0.55 ? '#ff9d4d' : '#ffd873';
  ctx.beginPath(); ctx.arc(sun.x, sun.y, 30 + warm * 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  ctx.beginPath(); ctx.arc(sun.x, sun.y, 22 + warm * 8, 0, Math.PI * 2); ctx.fill();
}
function drawMoon(ctx, state) {
  const x = VIEW.sceneW * 0.78, y = 86;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 130);
  glow.addColorStop(0, 'rgba(210,228,255,0.55)');
  glow.addColorStop(1, 'rgba(210,228,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 140, y - 140, 280, 280);
  ctx.fillStyle = '#eef3fa';
  ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,205,0.55)';
  for (const [dx, dy, r] of [[-8, -5, 6], [9, 8, 4.5], [4, -13, 3.4], [-14, 10, 3]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawAurora(ctx, state) {
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.sceneW; x += 16) {
      const y = 52 + band * 34 + Math.sin(x * 0.008 + state.time * 0.24 + band * 1.7) * 22;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = VIEW.sceneW; x >= 0; x -= 16) {
      const y = 118 + band * 34 + Math.sin(x * 0.008 + state.time * 0.24 + band * 1.7) * 22;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 30, 0, 190);
    g.addColorStop(0, 'rgba(110,255,180,' + (0.20 - band * 0.05) + ')');
    g.addColorStop(1, 'rgba(90,160,255,0)');
    ctx.fillStyle = g; ctx.fill();
  }
}
function drawClouds(ctx, state, d) {
  const rng = rngFor('clouds', state.lake, state.day);
  for (let i = 0; i < 7; i++) {
    const speed = 4 + rng.next() * 7;
    const x = ((rng.next() * 1200 + state.time * speed) % 1250) - 140;
    const y = 34 + rng.next() * 130;
    const s = 0.7 + rng.next() * 1.1;
    ctx.fillStyle = withAlpha('#ffffff', clamp(0.16 + d * 0.4, 0, 0.62));
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function drawBirds(ctx, state) {
  ctx.strokeStyle = 'rgba(30,45,60,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = ((state.time * (14 + i * 3) + i * 230) % 1150) - 60;
    const y = 70 + i * 26 + Math.sin(state.time * 0.9 + i * 2) * 8;
    const flap = Math.sin(state.time * 7 + i * 1.6) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 11, y + flap);
    ctx.stroke();
  }
}
