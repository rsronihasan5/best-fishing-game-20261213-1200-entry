// The angler on the dock and the rod: pose follows the game mode, the rod bends
// with line tension so a fight reads in the frame before any meter is read.
import { clamp, lerp } from './util.js';

export const ANGLER = { x: 150, feetY: 392, handX: 196, handY: 306 };
export function rodTipFor(state) {
  const f = state.fight;
  let raise = 0.5, bend = 0;
  if (state.mode === 'charge') raise = 0.5 - state.charge * 0.55;
  if (state.mode === 'cast') raise = 1.15;
  if (state.mode === 'wait' || state.mode === 'bite') raise = 0.62;
  if (f) { raise = 0.55 + f.tension * 0.75; bend = f.tension; }
  if (state.mode === 'catch') raise = 1.0;
  const len = 238;
  const ang = -0.5 - raise * 0.62;
  const tipX = ANGLER.handX + Math.cos(ang) * len - bend * 46;
  const tipY = ANGLER.handY + Math.sin(ang) * len + bend * 30;
  return { x: tipX, y: tipY, bend, raise };
}
export function drawAngler(ctx, state) {
  const { x, feetY } = ANGLER;
  const bob = Math.sin(state.time * 1.6) * 1.6;
  const lean = state.fight ? (state.fight.lean || 0) * 9 : state.mode === 'charge' ? -state.charge * 7 : 0;
  const hipY = feetY - 62 + bob * 0.4;
  const shoulderX = x + 12 + lean, shoulderY = hipY - 58;
  ctx.lineCap = 'round';
  // legs and boots
  ctx.strokeStyle = '#3a4a52'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + 4, hipY); ctx.lineTo(x - 6, feetY - 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, hipY); ctx.lineTo(x + 26, feetY - 16); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x - 18, feetY - 14, 26, 10);
  ctx.fillRect(x + 16, feetY - 14, 28, 10);
  // coat
  ctx.fillStyle = '#b8542e';
  ctx.beginPath();
  ctx.moveTo(x - 8, hipY + 12);
  ctx.quadraticCurveTo(x - 4, shoulderY - 4, shoulderX, shoulderY - 6);
  ctx.quadraticCurveTo(shoulderX + 24, shoulderY + 8, x + 30, hipY + 14);
  ctx.quadraticCurveTo(x + 12, hipY + 24, x - 8, hipY + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9c4525';
  ctx.fillRect(x - 6, hipY - 6, 38, 7); // belt
  ctx.fillStyle = '#d8b84e';
  ctx.fillRect(x + 12, hipY - 6, 9, 7);
  // scarf
  ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 2, shoulderY - 2);
  ctx.quadraticCurveTo(shoulderX - 22, shoulderY + 12 + Math.sin(state.time * 2.4) * 4, shoulderX - 34, shoulderY + 34);
  ctx.stroke();
  // head, beard, sou'wester hat
  const headX = shoulderX + 12, headY = shoulderY - 26 + bob * 0.5;
  ctx.fillStyle = '#e0aa7e';
  ctx.beginPath(); ctx.arc(headX, headY, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.arc(headX + 4, headY + 9, 13, 0.15, Math.PI * 0.95);
  ctx.quadraticCurveTo(headX + 8, headY + 30, headX - 2, headY + 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(headX, headY - 11, 27, 7.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(headX - 2, headY - 12, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c9a83e';
  ctx.fillRect(headX - 18, headY - 15, 32, 5);
  // arms to the rod grip
  const tip = rodTipFor(state);
  const gripX = ANGLER.handX, gripY = ANGLER.handY + bob * 0.4;
  ctx.strokeStyle = '#a84e2a'; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 14, shoulderY + 8);
  ctx.quadraticCurveTo(shoulderX + 40, shoulderY + 34, gripX, gripY);
  ctx.stroke();
  ctx.strokeStyle = '#8f4023'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 6, shoulderY + 14);
  ctx.quadraticCurveTo(shoulderX + 30, shoulderY + 48, gripX - 16, gripY + 14);
  ctx.stroke();
  ctx.fillStyle = '#e0aa7e';
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 16, gripY + 14, 6.4, 0, Math.PI * 2); ctx.fill();
  drawRod(ctx, state, gripX, gripY, tip);
  ctx.lineCap = 'butt';
  return tip;
}
function drawRod(ctx, state, gripX, gripY, tip) {
  const bend = tip.bend;
  const midX = lerp(gripX, tip.x, 0.52);
  const midY = lerp(gripY, tip.y, 0.52) - 16 + bend * 34;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gripX - 30, gripY + 22); ctx.lineTo(gripX + 6, gripY - 4); ctx.stroke();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a653f'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 8 + bend * 18);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.8), lerp(gripY, tip.y, 0.8) - 3 + bend * 24, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a83e';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 16, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d24';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 16, 5.4, 0, Math.PI * 2); ctx.fill();
  const spin = state.fight && state.fight.reeling ? state.time * 22 : 0;
  ctx.strokeStyle = '#5d4a16'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(gripX - 8, gripY + 16);
  ctx.lineTo(gripX - 8 + Math.cos(spin) * 13, gripY + 16 + Math.sin(spin) * 13);
  ctx.stroke();
  // guides
  ctx.fillStyle = '#d8d8d8';
  for (const t of [0.3, 0.55, 0.78, 0.94]) {
    const gx = lerp(gripX, tip.x, t), gy = lerp(gripY, tip.y, t) - Math.sin(t * Math.PI) * 12 + bend * t * 26;
    ctx.beginPath(); ctx.arc(gx, gy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawLine(ctx, tip, toX, toY, tension = 0, color = 'rgba(245,250,255,0.92)') {
  const sag = clamp(120 - tension * 150, 4, 120);
  const midX = (tip.x + toX) / 2, midY = (tip.y + toY) / 2 + sag * 0.55;
  ctx.strokeStyle = tension > 0.82 ? 'rgba(255,150,120,0.98)' : color;
  ctx.lineWidth = tension > 0.6 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, toX, toY);
  ctx.stroke();
  if (tension > 0.82) {
    ctx.strokeStyle = 'rgba(255,120,90,0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, toX, toY);
    ctx.stroke();
  }
}
