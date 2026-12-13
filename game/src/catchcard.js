// The catch card: the fish lands with weight you can see — portrait, grade,
// weight, length, price, codex news, and the keep-or-release decision.
import { VIEW } from './state.js';
import { RARITY_NAMES, RARITY_COLORS } from './species.js';
import { drawFish, fishSizeForKg } from './fishart.js';
import { fmtWeight, fmtCoin, easeOutBack, clamp } from './util.js';
import { text, panel, FONT, wrapText } from './text.js';
import { button } from './buttons.js';

export function drawCatchCard(ctx, state) {
  const card = state.catchCard;
  if (!card) return;
  const { species, kg, result } = card;
  const t = clamp((state.time - card.born) / 0.45, 0, 1);
  const scale = easeOutBack(t);
  const w = 560, h = 400;
  const cx = VIEW.sceneW / 2, cy = 356;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = 'rgba(6,16,24,0.45)';
  ctx.fillRect(0, 74, VIEW.sceneW, VIEW.h - 74);
  panel(ctx, cx - w / 2, cy - h / 2, w, h, 'rgba(16,34,48,0.97)', RARITY_COLORS[species.rarity]);
  text(ctx, card.quality === 'perfect' ? 'PERFECT HOOK — CAUGHT!' : 'CAUGHT!', cx, cy - h / 2 + 44,
       '900 30px Georgia, serif', RARITY_COLORS[species.rarity], 'center');
  // portrait pool
  const poolGrad = ctx.createLinearGradient(0, cy - 128, 0, cy + 34);
  poolGrad.addColorStop(0, '#2e6b7d'); poolGrad.addColorStop(1, '#12303e');
  ctx.fillStyle = poolGrad;
  ctx.beginPath(); ctx.roundRect(cx - 238, cy - 128, 476, 162, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,207,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(235,250,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16 - i * 4, 90 + i * 52 + Math.sin(state.time * 2 + i) * 5, 10 + i * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawFish(ctx, species, cx, cy - 48, Math.min(230, fishSizeForKg(species, kg) * 1.25), {
    wiggle: state.time * 6, angle: Math.sin(state.time * 2.2) * 0.05,
  });
  if (result.isNew) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.roundRect(cx + 128, cy - 148, 132, 30, 15); ctx.fill();
    text(ctx, '★ NEW SPECIES', cx + 194, cy - 128, '900 14.5px Georgia, serif', '#4a3a1c', 'center');
  } else if (result.record) {
    ctx.fillStyle = '#b07fe0';
    ctx.beginPath(); ctx.roundRect(cx + 128, cy - 148, 132, 30, 15); ctx.fill();
    text(ctx, '★ PERSONAL BEST', cx + 194, cy - 128, '900 13.5px Georgia, serif', '#fff3cf', 'center');
  }
  text(ctx, species.name, cx, cy + 68, '900 31px Georgia, serif', '#f6ead2', 'center');
  text(ctx, RARITY_NAMES[species.rarity] + ' · ' + result.grade.name + ' grade', cx, cy + 92,
       '700 16px Georgia, serif', RARITY_COLORS[species.rarity], 'center');
  const stats = fmtWeight(kg) + '    ·    ' + result.lengthCm + ' cm    ·    worth ' + fmtCoin(result.price) + ' coin';
  text(ctx, stats, cx, cy + 118, '800 20px Georgia, serif', '#ffe9b0', 'center');
  wrapText(ctx, '“' + species.note + '”', cx, cy + 140, 480, 20, 'italic 15px Georgia, serif', '#bcd0dc', 'center');
  button(ctx, 'keep', cx - 238, cy + h / 2 - 58, 228, 44,
         'KEEP — +' + fmtCoin(result.price) + ' coin  [K]', { fill: '#2e6b3a', color: '#eaffea', font: '800 16.5px Georgia, serif' });
  button(ctx, 'release', cx + 10, cy + h / 2 - 58, 228, 44,
         'RELEASE — +' + result.xpGain + ' xp  [R]', { fill: '#274b63', color: '#dff2ff', font: '800 16.5px Georgia, serif' });
  ctx.restore();
}
