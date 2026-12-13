// Central game state: one object every system reads, panels and HUD render from.
import { contractsForDay } from './quests.js';

export const VIEW = { w: 1280, h: 720, sceneW: 972, railX: 972, horizonY: 300, waterY: 318 };
export function freshState() {
  return {
    day: 1, hour: 6.2, lake: 0, coin: 60, level: 1, xp: 0,
    tackle: { rod:'hazel', reel:'pin', line:'gut', lure:'spoon', bait:'bread' },
    owned: ['hazel','pin','gut','spoon','bread'], permits: [0],
    codex: {}, achievements: [], rivalRank: 0,
    ledger: [], dayCoin: 0, dayCatches: 0, dayBestKg: 0,
    totalCatches: 0, totalReleases: 0, bestKg: 0, legendary: 0,
    streak: 0, bestStreak: 0, contracts: contractsForDay(1),
    mode: 'aim', panel: 'none', paused: false,
    aimX: 640, aimDepth: 1, charge: 0, chargeDir: 1,
    lure: null, shadows: [], fight: null, catchCard: null,
    log: [], toasts: [], hint: '', settings: { sound: true, music: true, shake: true },
    castCount: 0, hookCount: 0, missCount: 0, snagCount: 0,
    tutorialStep: 0, time: 0, weatherSeen: '',
  };
}
export function xpForLevel(level) { return 60 + (level - 1) * 55; }
export function grantXp(state, amount) {
  state.xp += amount;
  let leveled = false;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level++;
    leveled = true;
  }
  return leveled;
}
export function pushLog(state, text, tone = 'plain') {
  state.log.unshift({ text, tone, at: state.hour });
  if (state.log.length > 7) state.log.length = 7;
}
export function pushToast(state, title, body, color = '#f2c14e') {
  state.toasts.push({ title, body, color, born: state.time, life: 4.2 });
  if (state.toasts.length > 3) state.toasts.shift();
}
export function startNewDay(state) {
  state.day++;
  state.hour = 6.0;
  state.ledger = [];
  state.dayCoin = 0;
  state.dayCatches = 0;
  state.dayBestKg = 0;
  state.contracts = contractsForDay(state.day);
  state.mode = 'aim';
  state.fight = null;
  state.lure = null;
}
