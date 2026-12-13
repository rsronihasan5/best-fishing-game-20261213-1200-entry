// localStorage persistence: the ledger survives closing the tab.
import { freshState } from './state.js';
import { contractsForDay } from './quests.js';

const KEY = 'reel-and-ledger-v1';
const KEEP = ['day','hour','lake','coin','level','xp','tackle','owned','permits','codex',
  'achievements','rivalRank','ledger','dayCoin','dayCatches','dayBestKg','totalCatches',
  'totalReleases','bestKg','legendary','bestStreak','settings','castCount','hookCount'];
export function saveGame(state) {
  try {
    const data = {};
    for (const k of KEEP) data[k] = state[k];
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) { /* storage unavailable: the day still plays */ }
}
export function loadGame() {
  const state = freshState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return state;
    const data = JSON.parse(raw);
    for (const k of KEEP) if (data[k] !== undefined) state[k] = data[k];
    state.contracts = contractsForDay(state.day);
    state.mode = 'aim';
    state.panel = 'none';
  } catch (e) { /* corrupted save: start a clean ledger */ }
  return state;
}
export function wipeSave() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing to wipe */ }
}
