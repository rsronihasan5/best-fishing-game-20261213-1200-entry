// Layered scenery per lake: far hills, tree line, volcano or mangrove silhouettes,
// the wooden dock the angler stands on, reeds and foreground grasses.
import { VIEW } from './state.js';
import { rngFor } from './rng.js';
import { daylight } from './clock.js';
import { hexMix, clamp } from './util.js';

export function drawHills(ctx, state, lake) {
  const d = daylight(state.hour);
  const far = hexMix('#1a2c3d', lake.hill, clamp(d * 1.1, 0.12, 1));
  const near = hexMix('#12222f', lake.hill2, clamp(d * 1.1, 0.12, 1));
  ridge(ctx, state.lake * 7 + 1, 196, 74, far, 0.55);
  if (lake.id === 'emberfall') drawVolcano(ctx, state, near);
  if (lake.id === 'frostbite') drawPeaks(ctx, near);
  ridge(ctx, state.lake * 13 + 3, 248, 52, near, 0.8);
  drawTreeLine(ctx, state, lake, near);
}
function ridge(ctx, seed, baseY, amp, color, rough) {
  const rng = rngFor('ridge', seed);
  const pts = [];
  for (let x = 0; x <= VIEW.sceneW; x += 54) pts.push([x, baseY - rng.next() * amp * rough - Math.sin(x * 0.006 + seed) * amp * 0.4]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizonY + 6);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.sceneW, VIEW.horizonY + 6);
  ctx.closePath(); ctx.fill();
}
function drawVolcano(ctx, state, color) {
  const cx = VIEW.sceneW * 0.72;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - 210, VIEW.horizonY + 4);
  ctx.lineTo(cx - 46, 96); ctx.lineTo(cx + 40, 96); ctx.lineTo(cx + 220, VIEW.horizonY + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,110,50,0.85)';
  ctx.beginPath(); ctx.ellipse(cx - 3, 97, 40, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,140,60,0.7)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 8, 104);
  ctx.quadraticCurveTo(cx + 30, 170, cx + 18, 250);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,220,225,0.35)';
  for (let i = 0; i < 5; i++) {
    const y = 82 - i * 17 - (state.time * 6 + i * 23) % 17;
    ctx.beginPath();
    ctx.ellipse(cx - 4 + i * 9 + Math.sin(state.time * 0.5 + i) * 6, y, 17 + i * 7, 8 + i * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawPeaks(ctx, color) {
  ctx.fillStyle = color;
  for (const [cx, h, w] of [[190, 150, 260], [520, 185, 320], [830, 140, 250]]) {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, VIEW.horizonY + 4);
    ctx.lineTo(cx, VIEW.horizonY - h);
    ctx.lineTo(cx + w / 2, VIEW.horizonY + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,248,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.13, VIEW.horizonY - h * 0.72);
    ctx.lineTo(cx, VIEW.horizonY - h);
    ctx.lineTo(cx + w * 0.13, VIEW.horizonY - h * 0.72);
    ctx.lineTo(cx + w * 0.04, VIEW.horizonY - h * 0.8);
    ctx.lineTo(cx - w * 0.05, VIEW.horizonY - h * 0.78);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
  }
}
function drawTreeLine(ctx, state, lake, color) {
  const rng = rngFor('trees', state.lake);
  ctx.fillStyle = color;
  for (let x = 6; x < VIEW.sceneW; x += 17) {
    const h = 26 + rng.next() * 44;
    const y = VIEW.horizonY + 4;
    if (lake.id === 'mangrove') {
      ctx.beginPath(); ctx.ellipse(x, y - h * 0.72, 17, h * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 2, y - h * 0.55, 4, h * 0.55);
      ctx.strokeStyle = color; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y - 12); ctx.lineTo(x - 11, y + 8);
      ctx.moveTo(x, y - 12); ctx.lineTo(x + 11, y + 8);
      ctx.stroke();
    } else if (lake.id === 'abyssal') {
      ctx.beginPath();
      ctx.moveTo(x - 7, y); ctx.lineTo(x, y - h); ctx.lineTo(x + 7, y);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 9, y); ctx.lineTo(x, y - h); ctx.lineTo(x + 9, y);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 7, y - h * 0.42); ctx.lineTo(x, y - h * 1.18); ctx.lineTo(x + 7, y - h * 0.42);
      ctx.closePath(); ctx.fill();
    }
  }
}
export function drawDock(ctx, state) {
  const y = 392;
  ctx.fillStyle = 'rgba(20,40,50,0.35)';
  ctx.beginPath(); ctx.ellipse(120, y + 58, 150, 15, 0, 0, Math.PI * 2); ctx.fill();
  for (const px of [26, 96, 168, 232]) {
    ctx.fillStyle = '#4a3626';
    ctx.fillRect(px, y + 8, 13, 66);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(px, y + 8, 3, 66);
  }
  for (let i = 0; i < 7; i++) {
    const x = 8 + i * 37;
    ctx.fillStyle = i % 2 ? '#7d5a38' : '#8a653f';
    ctx.fillRect(x, y, 35, 13);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y + 10, 35, 3);
    ctx.fillStyle = 'rgba(255,235,200,0.16)';
    ctx.fillRect(x, y, 35, 2.4);
  }
  // lantern post, lit at dusk and night
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(244, y - 86, 6, 88);
  ctx.fillRect(244, y - 86, 26, 5);
  const lit = daylight(state.hour) < 0.62;
  ctx.fillStyle = lit ? '#ffd873' : '#8a97a3';
  ctx.beginPath(); ctx.arc(266, y - 68, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 2;
  ctx.strokeRect(257, y - 79, 18, 22);
  if (lit) {
    const g = ctx.createRadialGradient(266, y - 68, 3, 266, y - 68, 96);
    g.addColorStop(0, 'rgba(255,205,100,0.5)');
    g.addColorStop(1, 'rgba(255,205,100,0)');
    ctx.fillStyle = g; ctx.fillRect(168, y - 166, 196, 196);
  }
  // tackle box and bucket on the dock
  ctx.fillStyle = '#a83e32'; ctx.fillRect(52, y - 22, 44, 22);
  ctx.fillStyle = '#7d2c22'; ctx.fillRect(52, y - 22, 44, 6);
  ctx.fillStyle = '#d8b84e'; ctx.fillRect(69, y - 17, 10, 7);
  ctx.fillStyle = '#5a7d8a';
  ctx.beginPath();
  ctx.moveTo(196, y - 24); ctx.lineTo(228, y - 24); ctx.lineTo(223, y); ctx.lineTo(201, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,230,245,0.85)';
  ctx.beginPath(); ctx.ellipse(212, y - 23, 15, 3.4, 0, 0, Math.PI * 2); ctx.fill();
}
export function drawReeds(ctx, state, lake, front) {
  const rng = rngFor('reeds', state.lake, front ? 2 : 1);
  const baseY = front ? 706 : 356;
  ctx.lineCap = 'round';
  for (let i = 0; i < (front ? 46 : 60); i++) {
    const x = front ? rng.next() * VIEW.sceneW : 270 + rng.next() * (VIEW.sceneW - 270);
    const h = (front ? 54 : 40) + rng.next() * (front ? 74 : 52);
    const sway = Math.sin(state.time * 1.1 + x * 0.05) * 5;
    ctx.strokeStyle = lake.reed;
    ctx.globalAlpha = front ? 0.95 : 0.75;
    ctx.lineWidth = front ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (rng.next() < 0.3) {
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath(); ctx.ellipse(x + sway, baseY - h - 7, 3.6, 11, sway * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.lineCap = 'butt';
}
