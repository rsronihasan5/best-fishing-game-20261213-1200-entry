// The ledger rail: always on screen, pricing the day. Catch count, day total,
// each kept fish with its coin value, the rival bar, contracts and the event log.
import { VIEW } from './state.js';
import { RARITY_COLORS } from './species.js';
import { rivalTargetToday, rivalProgress } from './rivals.js';
import { fmtCoin, fmtWeight } from './util.js';
import { text, bar, FONT } from './text.js';
import { button } from './buttons.js';

export function drawLedgerRail(ctx, state) {
  const x = VIEW.railX;
  const grad = ctx.createLinearGradient(x, 74, VIEW.w, VIEW.h);
  grad.addColorStop(0, '#f3e5c3');
  grad.addColorStop(1, '#e6d3a8');
  ctx.fillStyle = grad;
  ctx.fillRect(x, 74, VIEW.w - x, VIEW.h - 74);
  // ruled paper lines
  ctx.strokeStyle = 'rgba(140,110,60,0.28)';
  ctx.lineWidth = 1;
  for (let y = 118; y < VIEW.h; y += 27) {
    ctx.beginPath(); ctx.moveTo(x + 12, y); ctx.lineTo(VIEW.w - 12, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(168,62,50,0.5)';
  ctx.fillRect(x + 34, 74, 2, VIEW.h - 74);
  ctx.fillStyle = '#5d4a26';
  ctx.fillRect(x, 74, 4, VIEW.h - 74);
  text(ctx, 'THE DAY\'S LEDGER', x + 48, 104, '900 19px Georgia, serif', '#4a3a1c');
  text(ctx, 'Day ' + state.day + ' · priced in coin', x + 48, 124, FONT.small, '#7d6438');
  // headline numbers: counted catch + day worth
  text(ctx, String(state.dayCatches), x + 48, 176, '900 52px Georgia, serif', '#33475a');
  text(ctx, state.dayCatches === 1 ? 'catch' : 'catches', x + 48, 198, FONT.small, '#7d6438');
  text(ctx, fmtCoin(state.dayCoin), VIEW.w - 22, 176, '900 44px Georgia, serif', '#a87d24', 'right');
  text(ctx, 'coin — day\'s worth', VIEW.w - 22, 198, FONT.small, '#7d6438', 'right');
  if (state.dayBestKg > 0) {
    text(ctx, 'best today ' + fmtWeight(state.dayBestKg), x + 48, 220, FONT.small, '#5d4a26');
  }
  // entries
  let y = 248;
  if (state.ledger.length === 0) {
    text(ctx, 'No fish kept yet today.', x + 48, y, FONT.body, '#7d6438');
    text(ctx, 'Cast at a shadow. Price the day.', x + 48, y + 24, FONT.small, '#97804f');
    y += 56;
  } else {
    for (const entry of state.ledger.slice(0, 7)) {
      ctx.fillStyle = RARITY_COLORS[entry.rarity];
      ctx.beginPath(); ctx.arc(x + 52, y - 5, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(74,58,28,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      text(ctx, entry.name, x + 66, y, '700 15.5px Georgia, serif', '#33475a');
      text(ctx, fmtWeight(entry.kg) + ' · ' + entry.grade, x + 66, y + 17, FONT.tiny, '#7d6438');
      text(ctx, '+' + fmtCoin(entry.price), VIEW.w - 22, y, '800 17px Georgia, serif', '#a87d24', 'right');
      y += 40;
    }
  }
  // rival bar
  const { rival, target } = rivalTargetToday(state);
  y = Math.max(y + 6, 540);
  ctx.strokeStyle = 'rgba(140,110,60,0.6)';
  ctx.beginPath(); ctx.moveTo(x + 16, y - 16); ctx.lineTo(VIEW.w - 16, y - 16); ctx.stroke();
  if (state.rivalRank < 8) {
    text(ctx, 'Rival target — ' + rival.name, x + 20, y + 4, '700 14.5px Georgia, serif', '#4a3a1c');
    text(ctx, fmtCoin(state.dayCoin) + ' / ' + fmtCoin(target), VIEW.w - 20, y + 4, FONT.small, '#7d6438', 'right');
    bar(ctx, x + 20, y + 12, VIEW.w - x - 40, 11, rivalProgress(state), '#b8542e', 'rgba(120,90,40,0.25)');
    text(ctx, rival.plan, x + 20, y + 42, FONT.tiny, '#7d6438');
  } else {
    text(ctx, '★ You keep the ledger now.', x + 20, y + 4, '800 15px Georgia, serif', '#a87d24');
  }
  // contracts summary
  const done = state.contracts.filter(q => q.done).length;
  text(ctx, 'Contracts ' + done + '/3 done — Q to view', x + 20, y + 66, FONT.small, '#5d4a26');
  // panel tabs
  const tabs = [['shop','Shop'], ['map','Lakes'], ['codex','Codex'], ['rivals','Rivals'], ['quests','Board'], ['help','Help']];
  let tx = x + 14;
  for (const [id, label] of tabs) {
    const active = state.panel === id;
    button(ctx, 'panel-' + id, tx, VIEW.h - 46, 44, 32, label, {
      font: '700 12.5px Georgia, serif',
      fill: active ? '#b8542e' : 'rgba(255,250,235,0.9)',
      color: active ? '#fff3cf' : '#4a3a1c',
      stroke: 'rgba(140,110,60,0.7)',
    });
    tx += 48;
  }
}
export function drawEventLog(ctx, state) {
  if (!state.log.length || state.panel !== 'none') return;
  let y = 700;
  ctx.font = FONT.small;
  for (const entry of state.log.slice(0, 3)) {
    const color = entry.tone === 'coin' ? '#ffe9b0' : entry.tone === 'rival' ? '#ffb36b' : 'rgba(230,240,246,0.85)';
    const w = ctx.measureText(entry.text).width + 26;
    ctx.fillStyle = 'rgba(10,22,32,0.62)';
    ctx.beginPath(); ctx.roundRect(14, y - 19, w, 25, 8); ctx.fill();
    text(ctx, entry.text, 27, y - 2, FONT.small, color);
    y -= 31;
  }
}
