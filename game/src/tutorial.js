// Contextual hints: the game teaches itself one readable step at a time.
import { LAKES } from './lakes.js';
import { currentWeather, isGoldenHour } from './clock.js';
import { rivalTargetToday } from './rivals.js';
import { fmtCoin } from './util.js';

export function hintFor(state) {
  if (state.panel !== 'none' || state.paused) return '';
  switch (state.mode) {
    case 'aim': {
      if (state.totalCatches === 0 && state.castCount === 0) {
        return 'Aim at a fish shadow — mouse or ←/→, W/S for depth. Hold SPACE to charge your cast.';
      }
      if (isGoldenHour(state.hour)) return '☀ Golden hour — everything feeds. Cast now, shop later.';
      const w = currentWeather(state);
      if (w.id === 'rain') return 'Rain rings the surface — bites come fast. Hold SPACE to cast.';
      if (state.dayCatches === 0) return 'Shadows cruise their depth band. Match the band, land near — not on — a shadow.';
      const { rival, target } = rivalTargetToday(state);
      if (state.rivalRank < 8 && state.dayCoin < target) {
        return fmtCoin(target - state.dayCoin) + ' coin short of ' + rival.name + '. ' + LAKES[state.lake].name + ' owes you a fish.';
      }
      return 'Hold SPACE to charge · W/S depth · B shop · M lakes · C codex';
    }
    case 'charge': return 'Release in the gold band…';
    case 'cast': return 'Away it goes…';
    case 'wait': return state.hint && state.hint.includes('nibble') ? state.hint
      : 'Watch the bobber. A dip and a ring means strike.';
    case 'bite': return 'NOW — press SPACE to strike!';
    case 'fight': return '';
    case 'catch': return 'K keeps it for coin · R releases it for xp';
    default: return '';
  }
}
