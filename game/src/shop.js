// The dockside shop: rods, reels, line, lures, bait and lake permits.
// Every item states what it changes — gear that changes the cast, priced in coin.
import { VIEW } from './state.js';
import { TACKLE_KINDS } from './tackle.js';
import { LAKES } from './lakes.js';
import { fmtCoin } from './util.js';
import { text, panel, FONT } from './text.js';
import { button } from './buttons.js';

export const shopUi = { tab: 'rod' };
export function drawShop(ctx, state) {
  dimScene(ctx);
  const x = 66, y = 96, w = 840, h = 592;
  panel(ctx, x, y, w, h);
  text(ctx, '⚓ THE DOCKSIDE SHOP', x + 30, y + 46, '900 29px Georgia, serif', '#ffd873');
  text(ctx, 'Gear changes the cast. The ledger pays for it.', x + 30, y + 72, FONT.small, '#bcd0dc');
  text(ctx, fmtCoin(state.coin) + ' coin', x + w - 30, y + 46, '900 26px Georgia, serif', '#ffe9b0', 'right');
  button(ctx, 'close-panel', x + w - 56, y + 58, 40, 34, '✕', { font: '800 17px Georgia, serif' });
  const tabs = [...TACKLE_KINDS.map(g => [g.key, g.label]), ['permit', 'Permits']];
  let tx = x + 28;
  for (const [key, label] of tabs) {
    const active = shopUi.tab === key;
    button(ctx, 'shop-tab-' + key, tx, y + 90, 112, 38, label, {
      fill: active ? '#b8542e' : 'rgba(23,44,60,0.95)',
      color: active ? '#fff3cf' : '#cfe0ea', font: '800 16px Georgia, serif',
    });
    tx += 120;
  }
  if (shopUi.tab === 'permit') drawPermits(ctx, state, x, y, w);
  else drawTackleTab(ctx, state, x, y, w);
  text(ctx, 'B or Esc closes · number keys buy · equipped gear is ringed in gold', x + 30, y + h - 20, FONT.small, '#8aa4b4');
}
function drawTackleTab(ctx, state, x, y, w) {
  const group = TACKLE_KINDS.find(g => g.key === shopUi.tab);
  let cy = y + 146;
  group.items.forEach((item, i) => {
    const owned = state.owned.includes(item.id);
    const equipped = state.tackle[group.key] === item.id;
    const afford = state.coin >= item.price;
    ctx.fillStyle = equipped ? 'rgba(242,193,78,0.14)' : 'rgba(255,255,255,0.045)';
    ctx.beginPath(); ctx.roundRect(x + 28, cy, w - 56, 66, 10); ctx.fill();
    ctx.strokeStyle = equipped ? '#f2c14e' : 'rgba(255,243,207,0.18)';
    ctx.lineWidth = equipped ? 2.4 : 1.2; ctx.stroke();
    text(ctx, (i + 1) + '. ' + item.name, x + 48, cy + 28, '800 19px Georgia, serif', '#f6ead2');
    text(ctx, item.blurb, x + 48, cy + 52, FONT.small, '#bcd0dc');
    text(ctx, statLine(group.key, item), x + w - 250, cy + 28, FONT.small, '#9fd8a8', 'right');
    if (equipped) {
      text(ctx, '★ EQUIPPED', x + w - 48, cy + 42, '900 16px Georgia, serif', '#ffd873', 'right');
    } else if (owned) {
      button(ctx, 'equip-' + group.key + '-' + item.id, x + w - 178, cy + 14, 130, 38, 'Equip', { font: '800 15px Georgia, serif' });
    } else {
      button(ctx, 'buy-' + group.key + '-' + item.id, x + w - 178, cy + 14, 130, 38,
             fmtCoin(item.price) + ' coin', { disabled: !afford, font: '800 15px Georgia, serif',
             fill: afford ? '#2e6b3a' : undefined, color: '#eaffea' });
    }
    cy += 76;
  });
}
function statLine(kind, item) {
  if (kind === 'rod') return 'cast ' + Math.round(item.cast * 100) + ' · power ' + Math.round(item.power * 100) + ' · flex ' + Math.round(item.flex * 100);
  if (kind === 'reel') return 'speed ' + Math.round(item.speed * 100) + ' · drag ' + Math.round(item.drag * 100);
  if (kind === 'line') return 'strength ' + Math.round(item.strength * 100);
  if (kind === 'lure') return ['surface', 'mid-water', 'deep'][item.depth] + ' · flash ' + Math.round(item.flash * 100);
  return 'scent ' + Math.round(item.scent * 100);
}
function drawPermits(ctx, state, x, y, w) {
  let cy = y + 146;
  LAKES.forEach((lake, i) => {
    if (i === 0) return;
    const held = state.permits.includes(i);
    const levelOk = state.level >= lake.unlockLevel;
    ctx.fillStyle = held ? 'rgba(127,196,106,0.12)' : 'rgba(255,255,255,0.045)';
    ctx.beginPath(); ctx.roundRect(x + 28, cy, w - 56, 58, 10); ctx.fill();
    ctx.strokeStyle = held ? '#7fc46a' : 'rgba(255,243,207,0.18)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, lake.name, x + 48, cy + 26, '800 18px Georgia, serif', '#f6ead2');
    text(ctx, lake.sub + ' · needs level ' + lake.unlockLevel, x + 48, cy + 47, FONT.small, '#bcd0dc');
    if (held) text(ctx, '★ PERMIT HELD', x + w - 48, cy + 37, '900 15px Georgia, serif', '#9fd8a8', 'right');
    else button(ctx, 'buy-permit-' + i, x + w - 178, cy + 11, 130, 38, fmtCoin(lake.permit) + ' coin',
                { disabled: !levelOk || state.coin < lake.permit, font: '800 15px Georgia, serif', fill: '#2e6b3a', color: '#eaffea' });
    cy += 67;
  });
}
export function dimScene(ctx) {
  ctx.fillStyle = 'rgba(6,16,24,0.58)';
  ctx.fillRect(0, 74, VIEW.sceneW, VIEW.h - 74);
}
