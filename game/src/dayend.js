// Day's end: the ledger closes, the page turns, tomorrow's rival is named.
import { VIEW, startNewDay, pushToast } from './state.js';
import { rivalTargetToday } from './rivals.js';
import { fmtCoin, fmtWeight } from './util.js';
import { text, panel, FONT } from './text.js';
import { button } from './buttons.js';
import { saveGame } from './save.js';
import { spawnShadows } from './shadows.js';
import { makeRng } from './rng.js';

export function maybeEndDay(state) {
  if (state.hour >= 22.5 && state.mode !== 'dayend' && state.mode !== 'fight' && state.mode !== 'catch') {
    state.mode = 'dayend';
    state.panel = 'none';
    state.daySummary = {
      day: state.day, catches: state.dayCatches, coin: state.dayCoin,
      bestKg: state.dayBestKg, contracts: state.contracts.filter(q => q.done).length,
      entries: [...state.ledger],
    };
    return true;
  }
  return false;
}
export function drawDayEnd(ctx, state) {
  const s = state.daySummary;
  if (!s) return;
  ctx.fillStyle = 'rgba(6,16,24,0.66)';
  ctx.fillRect(0, 74, VIEW.sceneW, VIEW.h - 74);
  const cx = VIEW.sceneW / 2;
  panel(ctx, cx - 300, 128, 600, 500, 'rgba(243,229,195,0.98)', '#a87d24');
  text(ctx, 'THE LEDGER CLOSES — DAY ' + s.day, cx, 182, '900 27px Georgia, serif', '#4a3a1c', 'center');
  text(ctx, s.catches + (s.catches === 1 ? ' catch counted' : ' catches counted') + '  ·  ' + fmtCoin(s.coin) + ' coin earned',
       cx, 220, '800 21px Georgia, serif', '#33475a', 'center');
  if (s.bestKg > 0) text(ctx, 'Best fish of the day: ' + fmtWeight(s.bestKg), cx, 250, FONT.body, '#5d4a26', 'center');
  text(ctx, 'Contracts completed: ' + s.contracts + ' / 3', cx, 278, FONT.body, '#5d4a26', 'center');
  let y = 318;
  for (const entry of s.entries.slice(0, 6)) {
    text(ctx, entry.name + ' · ' + fmtWeight(entry.kg), cx - 240, y, '700 16px Georgia, serif', '#33475a');
    text(ctx, '+' + fmtCoin(entry.price), cx + 240, y, '800 16px Georgia, serif', '#a87d24', 'right');
    y += 30;
  }
  if (s.entries.length === 0) {
    text(ctx, 'A blank page. The fish keep their secrets tonight.', cx, y + 10, 'italic 16px Georgia, serif', '#7d6438', 'center');
    y += 44;
  }
  const { rival, target } = rivalTargetToday({ ...state, day: state.day + 1 });
  if (state.rivalRank < 8) {
    text(ctx, 'Tomorrow: out-price ' + rival.name + ' (' + fmtCoin(target) + ' coin).', cx, 548, FONT.body, '#7d3a26', 'center');
    text(ctx, rival.plan, cx, 574, FONT.small, '#7d6438', 'center');
  }
}
export function drawNextDayButton(ctx, state) {
  const cx = VIEW.sceneW / 2;
  button(ctx, 'next-day', cx - 170, 584, 340, 48, 'Turn the page — Day ' + (state.day + 1) + '  [Enter]',
         { fill: '#2e6b3a', color: '#eaffea', font: '800 17px Georgia, serif' });
}
export function beginNextDay(state) {
  startNewDay(state);
  spawnShadows(state, makeRng(state.day * 7919 + state.lake));
  pushToast(state, 'Day ' + state.day, 'Dawn on the water. The ledger is open.', '#ffd873');
  saveGame(state);
}
