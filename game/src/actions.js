// Player actions dispatched from buttons and keys: buying, equipping, permits,
// travel, panel toggles and settings. Every action saves the ledger.
import { TACKLE_KINDS, tackleById } from './tackle.js';
import { LAKES, lakeUnlocked } from './lakes.js';
import { pushLog, pushToast } from './state.js';
import { saveGame } from './save.js';
import { spawnShadows } from './shadows.js';
import { makeRng } from './rng.js';
import { shopUi } from './shop.js';
import { sfx, setSoundEnabled } from './audio.js';
import { checkAchievements } from './achievements.js';

export function handleAction(state, id) {
  if (!id) return false;
  if (id === 'close-panel') { state.panel = 'none'; sfx.page(); return true; }
  if (id.startsWith('panel-')) {
    const p = id.slice(6);
    state.panel = state.panel === p ? 'none' : p;
    sfx.page();
    return true;
  }
  if (id.startsWith('shop-tab-')) { shopUi.tab = id.slice(9); sfx.page(); return true; }
  if (id.startsWith('buy-permit-')) {
    const i = Number(id.slice(11));
    const lake = LAKES[i];
    if (!state.permits.includes(i) && state.coin >= lake.permit && state.level >= lake.unlockLevel) {
      state.coin -= lake.permit;
      state.permits.push(i);
      pushToast(state, 'Permit bought', lake.name + ' is open to you. Press M to travel.', '#7fc46a');
      pushLog(state, 'Bought the ' + lake.name + ' permit', 'coin');
      sfx.coin();
      for (const a of checkAchievements(state)) pushToast(state, 'Honour: ' + a.name, a.text, '#b07fe0');
      saveGame(state);
    }
    return true;
  }
  if (id.startsWith('buy-') || id.startsWith('equip-')) {
    const [, kind, itemId] = id.split('-');
    const item = tackleById(kind, itemId);
    if (id.startsWith('buy-')) {
      if (state.owned.includes(itemId) || state.coin < item.price) return true;
      state.coin -= item.price;
      state.owned.push(itemId);
      pushToast(state, 'Bought: ' + item.name, item.blurb, '#7fc46a');
      sfx.coin();
    }
    state.tackle[kind] = itemId;
    pushLog(state, 'Equipped ' + item.name);
    saveGame(state);
    return true;
  }
  if (id.startsWith('travel-')) {
    const i = Number(id.slice(7));
    if (lakeUnlocked(state, i) && state.mode === 'aim') {
      state.lake = i;
      state.panel = 'none';
      state.hour = Math.min(22.4, state.hour + 0.4);
      spawnShadows(state, makeRng(state.day * 104729 + i * 31));
      pushToast(state, LAKES[i].name, LAKES[i].sub + '.', '#4ea3d8');
      pushLog(state, 'Travelled to ' + LAKES[i].name);
      sfx.splash();
      saveGame(state);
    }
    return true;
  }
  if (id === 'toggle-sound') {
    state.settings.sound = !state.settings.sound;
    setSoundEnabled(state.settings.sound);
    saveGame(state);
    return true;
  }
  if (id === 'toggle-music') { state.settings.music = !state.settings.music; saveGame(state); return true; }
  if (id === 'toggle-shake') { state.settings.shake = !state.settings.shake; saveGame(state); return true; }
  if (id === 'sound') {
    state.settings.sound = !state.settings.sound;
    setSoundEnabled(state.settings.sound);
    saveGame(state);
    return true;
  }
  return false;
}
export function buyByNumber(state, n) {
  if (state.panel !== 'shop') return false;
  if (shopUi.tab === 'permit') return handleAction(state, 'buy-permit-' + n);
  const group = TACKLE_KINDS.find(g => g.key === shopUi.tab);
  const item = group?.items[n - 1];
  if (!item) return false;
  return handleAction(state, (state.owned.includes(item.id) ? 'equip-' : 'buy-') + group.key + '-' + item.id);
}
