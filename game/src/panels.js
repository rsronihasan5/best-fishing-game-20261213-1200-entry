// Panels: lake map, species codex, rival ladder, contract board, help and pause.
import { VIEW } from './state.js';
import { LAKES, lakeUnlocked } from './lakes.js';
import { SPECIES, RARITY_NAMES, RARITY_COLORS, depthName } from './species.js';
import { RIVALS, rivalTargetToday } from './rivals.js';
import { ACHIEVEMENTS } from './achievements.js';
import { drawFish } from './fishart.js';
import { dimScene } from './shop.js';
import { fmtCoin, fmtWeight } from './util.js';
import { text, panel, FONT, wrapText, bar } from './text.js';
import { button } from './buttons.js';

function frame(ctx, title, sub) {
  dimScene(ctx);
  const x = 66, y = 96, w = 840, h = 592;
  panel(ctx, x, y, w, h);
  text(ctx, title, x + 30, y + 46, '900 29px Georgia, serif', '#ffd873');
  text(ctx, sub, x + 30, y + 72, FONT.small, '#bcd0dc');
  button(ctx, 'close-panel', x + w - 56, y + 22, 40, 34, '✕', { font: '800 17px Georgia, serif' });
  return { x, y, w, h };
}
export function drawMap(ctx, state) {
  const { x, y, w } = frame(ctx, '🗺 THE SEVEN LAKES', 'Spots matter: each lake holds its own species, depths and weather moods. Click to travel.');
  const spots = [[150, 470], [290, 360], [420, 452], [540, 330], [660, 428], [760, 318], [838, 430]];
  ctx.strokeStyle = 'rgba(242,193,78,0.45)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 8]);
  ctx.beginPath();
  spots.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(x + sx - 66 + 66, y + sy - 96 + 96); });
  ctx.beginPath();
  spots.forEach(([sx, sy], i) => {
    const px = sx + 40, py = sy + 60;
    if (i === 0) ctx.moveTo(px, py); else ctx.quadraticCurveTo(px - 60, py - 44, px, py);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  LAKES.forEach((lake, i) => {
    const [sx, sy] = spots[i];
    const px = sx + 40, py = sy + 60;
    const unlocked = lakeUnlocked(state, i);
    const here = state.lake === i;
    const g = ctx.createRadialGradient(px, py, 4, px, py, 58);
    g.addColorStop(0, lake.water[0]); g.addColorStop(1, lake.water[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(px, py, 56, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = here ? '#ffd873' : unlocked ? 'rgba(255,243,207,0.7)' : 'rgba(140,160,175,0.5)';
    ctx.lineWidth = here ? 3.4 : 1.8; ctx.stroke();
    if (!unlocked) {
      text(ctx, '🔒', px, py + 8, '22px Georgia, serif', '#fff', 'center');
      text(ctx, 'Lv ' + lake.unlockLevel + ' · ' + fmtCoin(lake.permit) + '¢', px, py + 56, FONT.tiny, '#9db0b8', 'center');
    } else {
      const known = SPECIES.filter(s => s.lake === i && state.codex[s.id]).length;
      const total = SPECIES.filter(s => s.lake === i).length;
      text(ctx, known + '/' + total + ' species', px, py + 6, FONT.tiny, '#eaf6ff', 'center');
    }
    text(ctx, lake.name, px, py - 46, '800 16.5px Georgia, serif', here ? '#ffd873' : '#f6ead2', 'center');
    if (here) text(ctx, '★ YOU ARE HERE', px, py + 56, '900 12px Georgia, serif', '#ffd873', 'center');
    else if (unlocked) button(ctx, 'travel-' + i, px - 46, py + 40, 92, 30, 'Travel', { font: '800 13.5px Georgia, serif' });
  });
  const lake = LAKES[state.lake];
  text(ctx, 'Now fishing: ' + lake.name + ' — ' + lake.sub + '.', x + 30, y + 560, FONT.body, '#ffe9b0');
}
export function drawCodex(ctx, state) {
  const known = Object.keys(state.codex).length;
  const { x, y } = frame(ctx, '📖 THE CODEX — ' + known + ' / 36 SPECIES',
    'Every species of the Drowned Coast. Silhouettes wait for their hour, depth and lake.');
  const cols = 6, cw = 130, ch = 70;
  SPECIES.forEach((s, i) => {
    const cx = x + 36 + (i % cols) * (cw + 4);
    const cy = y + 84 + Math.floor(i / cols) * (ch + 4);
    const got = state.codex[s.id];
    ctx.fillStyle = got ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.025)';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 9); ctx.fill();
    ctx.strokeStyle = got ? RARITY_COLORS[s.rarity] : 'rgba(160,180,195,0.25)';
    ctx.lineWidth = got ? 1.8 : 1.1; ctx.stroke();
    drawFish(ctx, s, cx + cw / 2, cy + 24, 52, { wiggle: state.time * 3 + i, silhouette: !got, alpha: got ? 1 : 0.8 });
    if (got) {
      text(ctx, s.name, cx + cw / 2, cy + 50, '700 11.5px Georgia, serif', '#f6ead2', 'center');
      text(ctx, '×' + got.count + ' · best ' + fmtWeight(got.bestKg), cx + cw / 2, cy + 64, FONT.tiny, '#9fd8a8', 'center');
    } else {
      text(ctx, '??? · ' + RARITY_NAMES[s.rarity], cx + cw / 2, cy + 50, '700 11.5px Georgia, serif', '#8aa4b4', 'center');
      text(ctx, LAKES[s.lake].name + ' · ' + depthName(s.depth), cx + cw / 2, cy + 64, FONT.tiny, '#6d8595', 'center');
    }
  });
}
export function drawRivals(ctx, state) {
  const { x, y, w } = frame(ctx, '🏆 THE RIVAL LADDER',
    'Out-price today\'s rival in the ledger to climb. Their plan is printed — counter it.');
  let cy = y + 96;
  const { target } = rivalTargetToday(state);
  RIVALS.forEach((r, i) => {
    const beaten = i < state.rivalRank;
    const current = i === state.rivalRank;
    ctx.fillStyle = current ? 'rgba(242,193,78,0.14)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(x + 28, cy, w - 56, 54, 10); ctx.fill();
    ctx.strokeStyle = current ? '#f2c14e' : 'rgba(255,243,207,0.16)';
    ctx.lineWidth = current ? 2.4 : 1.2; ctx.stroke();
    ctx.fillStyle = r.color;
    ctx.beginPath(); ctx.arc(x + 62, cy + 27, 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, beaten ? '✓' : String(i + 1), x + 62, cy + 33, '900 16px Georgia, serif', '#14202a', 'center');
    text(ctx, r.name + ' — ' + r.title, x + 92, cy + 24, '800 17px Georgia, serif', beaten ? '#9fd8a8' : '#f6ead2');
    text(ctx, LAKES[r.lake].name + ' · ' + r.hours + ' · “' + r.plan + '”', x + 92, cy + 45, FONT.small, '#bcd0dc');
    text(ctx, current ? fmtCoin(state.dayCoin) + ' / ' + fmtCoin(target) : fmtCoin(r.target) + ' coin',
         x + w - 48, cy + 33, '800 16px Georgia, serif', current ? '#ffd873' : '#8aa4b4', 'right');
    cy += 62;
  });
}
export function drawQuests(ctx, state) {
  const { x, y, w } = frame(ctx, '📌 HARBOUR CONTRACTS — DAY ' + state.day,
    'Three contracts a day. Finish one and the harbour pays on the spot.');
  let cy = y + 104;
  for (const q of state.contracts) {
    ctx.fillStyle = q.done ? 'rgba(127,196,106,0.13)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 28, cy, w - 56, 92, 11); ctx.fill();
    ctx.strokeStyle = q.done ? '#7fc46a' : 'rgba(255,243,207,0.2)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, q.done ? '✓ ' + q.text : q.text, x + 52, cy + 36, '800 20px Georgia, serif', q.done ? '#9fd8a8' : '#f6ead2');
    bar(ctx, x + 52, cy + 52, 460, 13, q.progress / q.need, q.done ? '#7fc46a' : '#f2c14e');
    text(ctx, q.progress + ' / ' + q.need, x + 526, cy + 64, FONT.small, '#bcd0dc');
    text(ctx, '+' + fmtCoin(q.reward) + ' coin', x + w - 52, cy + 44, '900 20px Georgia, serif', '#ffe9b0', 'right');
    cy += 106;
  }
  const honours = ACHIEVEMENTS.filter(a => state.achievements.includes(a.id));
  text(ctx, 'Honours pinned in the cover: ' + honours.length + ' / ' + ACHIEVEMENTS.length, x + 30, cy + 26, FONT.h2, '#ffd873');
  wrapText(ctx, honours.length ? honours.map(a => '★ ' + a.name).join('   ') : 'None yet — the first fish earns the first.',
           x + 30, cy + 50, w - 60, 22, FONT.small, '#cfe0ea');
}
export function drawHelp(ctx, state) {
  const { x, y, w } = frame(ctx, '🎣 HOW TO FISH THE LEDGER',
    'Read the water, price the day, climb the ladder. Keyboard and mouse both work.');
  const lines = [
    ['AIM', 'Mouse or ←/→ moves the ring. W/S (or ↑/↓) chooses surface, mid-water or the deep. Fish shadows cruise their own band — cast near one.'],
    ['CAST', 'Hold SPACE (or mouse) to charge, release in the gold. Wind and weather move the landing; landing on a shadow spooks it.'],
    ['BITE', 'A nibble dips the bobber. The ring and “!” mean strike — press SPACE inside the shrinking ring. Too early or late and it is gone.'],
    ['FIGHT', 'The fish declares its next move. Reel (hold SPACE) only while it RESTS. Ease off on RUN/DIVE/LEAP, lean A/D against a run, never reel a head-shake. Keep tension in the gold sweet spot.'],
    ['LEDGER', 'Keep a catch for coin or release it for xp. The rail prices your day live; out-price the rival target to climb the ladder.'],
    ['DAY', 'Casts pass the hours. Species feed in windows; golden hour bites hardest. At 22:30 the day closes and the ledger turns its page.'],
    ['KEYS', 'B shop · M lakes · C codex · T rivals · Q contracts · H help · P pause · R reel in / release · K keep · Esc close.'],
  ];
  let cy = y + 104;
  for (const [head, body] of lines) {
    text(ctx, head, x + 32, cy, '900 16px Georgia, serif', '#ffd873');
    cy = wrapText(ctx, body, x + 128, cy, w - 168, 21, FONT.body, '#e8eef2') + 12;
  }
  button(ctx, 'toggle-sound', x + 32, y + 522, 190, 40, state.settings.sound ? '♪ Sound: ON' : '♪ Sound: OFF');
  button(ctx, 'toggle-music', x + 236, y + 522, 190, 40, state.settings.music ? '♫ Music: ON' : '♫ Music: OFF');
  button(ctx, 'toggle-shake', x + 440, y + 522, 210, 40, state.settings.shake ? 'Screen shake: ON' : 'Screen shake: OFF');
  button(ctx, 'wipe-save', x + w - 222, y + 522, 190, 40, 'New ledger (reset)', { fill: 'rgba(120,40,30,0.9)', color: '#ffe0d8' });
}
export function drawPause(ctx, state) {
  dimScene(ctx);
  const cx = VIEW.sceneW / 2;
  panel(ctx, cx - 230, 238, 460, 244);
  text(ctx, '❚❚ PAUSED', cx, 306, '900 34px Georgia, serif', '#ffd873', 'center');
  text(ctx, 'The water waits. Day ' + state.day + ', ' + state.dayCatches + ' catches, ' + fmtCoin(state.dayCoin) + ' coin.',
       cx, 340, FONT.body, '#cfe0ea', 'center');
  button(ctx, 'resume', cx - 140, 368, 280, 48, 'Resume fishing  [P]', { fill: '#2e6b3a', color: '#eaffea', font: '800 17px Georgia, serif' });
  button(ctx, 'open-help', cx - 140, 428, 280, 40, 'How to play  [H]');
}
