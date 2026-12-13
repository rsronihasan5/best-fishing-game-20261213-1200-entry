// Day clock, light and weather. Spots and times matter: species feed in windows,
// weather fronts are forecast one step ahead so the player can plan around them.
import { rngFor } from './rng.js';
import { clamp, lerp, hexMix } from './util.js';

export const WEATHERS = [
  { id:'calm',   name:'Calm',        bite:1.0,  cast:1.0,  icon:'○', blurb:'Glass water. Wary fish.' },
  { id:'breeze', name:'Breeze',      bite:1.12, cast:0.94, icon:'≋', blurb:'A ripple hides your line.' },
  { id:'overcast',name:'Overcast',   bite:1.2,  cast:1.0,  icon:'☁', blurb:'Fish feed boldly under grey.' },
  { id:'rain',   name:'Rain',        bite:1.3,  cast:0.9,  icon:'☂', blurb:'Rain rings the surface; bites come fast.' },
  { id:'fog',    name:'Sea Fog',     bite:1.08, cast:0.92, icon:'≍', blurb:'Shadows loom larger than they are.' },
  { id:'golden', name:'Golden Hour', bite:1.45, cast:1.0,  icon:'☀', blurb:'The feeding frenzy. Do not waste it.' },
];
export function weatherFor(day, slot) {
  const rng = rngFor('weather', day, slot);
  const roll = rng.next();
  if (roll < 0.34) return WEATHERS[0];
  if (roll < 0.58) return WEATHERS[1];
  if (roll < 0.76) return WEATHERS[2];
  if (roll < 0.9) return WEATHERS[3];
  return WEATHERS[4];
}
export function weatherSlot(hour) { return clamp(Math.floor((hour - 5) / 2.5), 0, 7); }
export function currentWeather(state) {
  if (isGoldenHour(state.hour)) return WEATHERS[5];
  return weatherFor(state.day, weatherSlot(state.hour));
}
export function nextWeather(state) { return weatherFor(state.day, weatherSlot(state.hour) + 1); }
// 0 = deep night, 0.5 = dawn/dusk glow, 1 = full day.
export function daylight(hour) {
  if (hour < 5 || hour > 22.5) return 0.08;
  if (hour < 7) return lerp(0.12, 0.75, (hour - 5) / 2);
  if (hour < 17.5) return 1;
  if (hour < 20.5) return lerp(1, 0.35, (hour - 17.5) / 3);
  return lerp(0.35, 0.1, (hour - 20.5) / 2);
}
export function skyColors(lake, hour) {
  const d = daylight(hour);
  const top = hexMix('#101f33', lake.sky[0], clamp(d * 1.15, 0, 1));
  const low = hexMix('#24384d', lake.sky[1], clamp(d * 1.2, 0, 1));
  return [top, low];
}
export function sunPosition(hour, w, horizonY) {
  const t = clamp((hour - 5.5) / 15, 0, 1);
  return { x: w * (0.12 + t * 0.76), y: horizonY - Math.sin(t * Math.PI) * horizonY * 0.72, t };
}
export function isGoldenHour(hour) { return (hour >= 5.5 && hour < 7.5) || (hour >= 18 && hour < 20.5); }
export function feedingBonus(species, hour) {
  const [a, b] = species.hours;
  if (hour >= a && hour <= b) return 1.6;
  const edge = Math.min(Math.abs(hour - a), Math.abs(hour - b));
  return edge < 1.5 ? 0.9 : 0.32;
}
