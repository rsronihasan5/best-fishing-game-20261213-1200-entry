// Top HUD: lake, day, clock, weather now and next, coin, level, streak, rival target.
import { VIEW, xpForLevel } from './state.js';
import { LAKES } from './lakes.js';
import { currentWeather, nextWeather, isGoldenHour } from './clock.js';
import { rivalTargetToday, rivalProgress } from './rivals.js';
import { fmtClock, fmtCoin } from './util.js';
import { text, bar, FONT } from './text.js';
import { button } from './buttons.js';

export function drawHud(ctx, state) {
  const lake = LAKES[state.lake];
  const grad = ctx.createLinearGradient(0, 0, 0, 74);
  grad.addColorStop(0, 'rgba(8,20,30,0.94)');
  grad.addColorStop(1, 'rgba(8,20,30,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, 74);
  ctx.fillStyle = 'rgba(242,193,78,0.85)';
  ctx.fillRect(0, 73, VIEW.w, 2);
  text(ctx, 'REEL & LEDGER', 20, 30, '900 21px Georgia, serif', '#ffd873');
  text(ctx, lake.name + ' · ' + lake.sub, 20, 54, FONT.small, '#cfe0ea');
  const weather = currentWeather(state);
  const next = nextWeather(state);
  const golden = isGoldenHour(state.hour);
  text(ctx, 'Day ' + state.day + '   ' + fmtClock(state.hour), 356, 30, '800 21px Georgia, serif', '#f6ead2');
  text(ctx, golden ? '☀ GOLDEN HOUR — bites run hot' : weather.icon + ' ' + weather.name + '  →  ' + next.name,
       356, 54, FONT.small, golden ? '#ffd873' : '#cfe0ea');
  // coin + level
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(618, 26, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a87d24';
  ctx.beginPath(); ctx.arc(618, 26, 7, 0, Math.PI * 2); ctx.fill();
  text(ctx, fmtCoin(state.coin) + ' coin', 636, 33, '800 20px Georgia, serif', '#ffe9b0');
  text(ctx, 'Level ' + state.level, 618, 56, FONT.small, '#cfe0ea');
  bar(ctx, 682, 47, 92, 8, state.xp / xpForLevel(state.level), '#7fc46a');
  if (state.streak >= 2) {
    text(ctx, '🔥 streak ×' + state.streak, 792, 33, '800 18px Georgia, serif', '#ffb36b');
  }
  const { rival, target } = rivalTargetToday(state);
  if (state.rivalRank < 8) {
    text(ctx, 'Rival: ' + rival.name + ' — beat ' + fmtCoin(target) + ' today', 792, 56, FONT.small, rival.color);
    bar(ctx, 792, 62, 168, 6, rivalProgress(state), rival.color);
  } else {
    text(ctx, '★ Ledger Keeper — ladder topped', 792, 56, FONT.small, '#ffd873');
  }
  // panel buttons
  const tabs = [['shop','Shop B'], ['map','Lakes M'], ['codex','Codex C'], ['rivals','Rivals T'], ['quests','Contracts Q'], ['help','Help H']];
  let bx = VIEW.railX + 12;
  // tabs live in the rail header instead; here just pause + sound
  button(ctx, 'pause', 1216, 12, 52, 30, state.paused ? '▶' : '❚❚', { font: '700 15px Georgia, serif' });
  button(ctx, 'sound', 1156, 12, 52, 30, state.settings.sound ? '♪ on' : '♪ off', { font: '700 14px Georgia, serif' });
  void tabs; void bx;
}
export function drawHintBar(ctx, state) {
  if (!state.hint) return;
  ctx.font = '700 17px Georgia, serif';
  const w = Math.min(880, ctx.measureText(state.hint).width + 44);
  const x = VIEW.sceneW / 2 - w / 2, y = 682;
  if (state.mode === 'fight' || state.mode === 'charge') return; // meters own the bottom
  ctx.fillStyle = 'rgba(10,22,32,0.86)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, state.hint, VIEW.sceneW / 2, y + 22.5, '700 17px Georgia, serif', '#ffe9b0', 'center');
}
export function drawToasts(ctx, state) {
  let y = 88;
  for (const toast of state.toasts) {
    const age = state.time - toast.born;
    const alpha = age < 0.3 ? age / 0.3 : age > toast.life - 0.6 ? Math.max(0, (toast.life - age) / 0.6) : 1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(10,22,32,0.92)';
    ctx.beginPath(); ctx.roundRect(18, y, 392, 56, 11); ctx.fill();
    ctx.strokeStyle = toast.color; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, toast.title, 34, y + 23, '800 17px Georgia, serif', toast.color);
    text(ctx, toast.body, 34, y + 44, FONT.small, '#e8eef2');
    ctx.globalAlpha = 1;
    y += 66;
  }
  state.toasts = state.toasts.filter(t => state.time - t.born < t.life);
}
