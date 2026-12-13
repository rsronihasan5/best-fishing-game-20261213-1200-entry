// The ledger economy: keep a catch for coin, release it for experience and streak.
// The day is priced live in the rail; beating the rival's target climbs the ladder.
import { gradeOf, priceOf, xpOf, lengthOf } from './grading.js';
import { grantXp, pushLog, pushToast } from './state.js';
import { rivalTargetToday } from './rivals.js';
import { advanceContracts } from './quests.js';
import { checkAchievements } from './achievements.js';
import { fmtWeight, fmtCoin } from './util.js';

export function settleCatch(state, species, kg, kept) {
  const grade = gradeOf(species, kg);
  const price = priceOf(species, kg, grade);
  const isNew = !state.codex[species.id];
  const prevBest = state.codex[species.id]?.bestKg || 0;
  state.codex[species.id] = {
    count: (state.codex[species.id]?.count || 0) + 1,
    bestKg: Math.max(prevBest, kg),
  };
  state.totalCatches++;
  state.dayCatches++;
  state.dayBestKg = Math.max(state.dayBestKg, kg);
  state.bestKg = Math.max(state.bestKg, kg);
  if (species.rarity === 4) state.legendary++;
  let coinGain = 0, xpGain = xpOf(species, grade);
  if (kept) {
    coinGain = price;
    state.coin += price;
    state.dayCoin += price;
    state.ledger.unshift({ name: species.name, kg, price, grade: grade.name, rarity: species.rarity });
    if (state.ledger.length > 9) state.ledger.length = 9;
  } else {
    state.totalReleases++;
    xpGain = Math.round(xpGain * 1.8);
  }
  const leveled = grantXp(state, xpGain);
  const event = { type: kept ? 'catch' : 'release', speciesId: species.id, rarity: species.rarity, kg, lake: state.lake };
  for (const q of advanceContracts(state, event)) {
    pushToast(state, 'Contract complete', q.text + '  +' + q.reward + ' coin', '#7fc46a');
  }
  for (const a of checkAchievements(state)) {
    pushToast(state, 'Honour: ' + a.name, a.text, '#b07fe0');
  }
  if (leveled) pushToast(state, 'Level ' + state.level, 'New water may be open to you. Press M.', '#f2c14e');
  pushLog(state, (kept ? 'Kept ' : 'Released ') + species.name + ' ' + fmtWeight(kg) +
    (kept ? ' — ' + fmtCoin(price) + ' coin' : ' — +' + xpGain + ' xp'), kept ? 'coin' : 'plain');
  return { grade, price, coinGain, xpGain, isNew, record: kg > prevBest && prevBest > 0,
           lengthCm: lengthOf(species, kg), leveled };
}
export function checkRivalClimb(state) {
  const { rival, target } = rivalTargetToday(state);
  if (state.dayCoin >= target && state.rivalRank < 8) {
    state.rivalRank++;
    const bonus = 60 + state.rivalRank * 40;
    state.coin += bonus;
    pushToast(state, 'Ladder climbed!', 'You out-priced ' + rival.name + ' (' + fmtCoin(target) + '). +' + bonus + ' coin', '#f2c14e');
    pushLog(state, 'Out-priced ' + rival.name + ' — ladder rank ' + state.rivalRank + '/8', 'rival');
    return true;
  }
  return false;
}
