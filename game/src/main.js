// Reel & Ledger — boot, game loop, mode dispatch and render order.
// Seven lakes, 36 species, a telegraphed rival ladder, and a ledger that
// prices every day in coin, always on screen.
import { VIEW, pushLog, pushToast } from './state.js';
import { loadGame, saveGame, wipeSave } from './save.js';
import { LAKES } from './lakes.js';
import { input, attachInput, endFrameInput, held, tapped } from './input.js';
import { Particles } from './particles.js';
import { ensureAudio, sfx } from './audio.js';
import { drawSky } from './sky.js';
import { drawHills, drawDock, drawReeds } from './scenery.js';
import { drawWater, drawAimRing, DEPTH_Y } from './water.js';
import { drawAngler, drawLine } from './angler.js';
import { spawnShadows, updateShadows, drawShadows } from './shadows.js';
import { updateCharge, beginCast, updateCast, drawLure, drawChargeMeter } from './cast.js';
import { updateWait, drawBiteRing, resolveStrike } from './bite.js';
import { startFight, updateFight, drawFight, drawFightMeters } from './fight.js';
import { drawHud, drawHintBar, drawToasts } from './hud.js';
import { drawLedgerRail, drawEventLog } from './ledger.js';
import { drawCatchCard } from './catchcard.js';
import { drawShop } from './shop.js';
import { drawMap, drawCodex, drawRivals, drawQuests, drawHelp, drawPause } from './panels.js';
import { handleAction, buyByNumber } from './actions.js';
import { settleCatch, checkRivalClimb } from './economy.js';
import { advanceContracts } from './quests.js';
import { hintFor } from './tutorial.js';
import { maybeEndDay, drawDayEnd, drawNextDayButton, beginNextDay } from './dayend.js';
import { stageShot } from './shots.js';
import { beginButtons, clickedButton } from './buttons.js';
import { makeRng } from './rng.js';
import { clamp } from './util.js';
import { currentWeather } from './clock.js';
import { gradeOf, priceOf, xpOf, lengthOf } from './grading.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
document.body.classList.add('playing');
const state = loadGame();
const particles = new Particles();
const rng = makeRng((Date.now() % 2147483647) || 12345);
spawnShadows(state, rng, 9);
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(state, shotName, particles);
window.__ledger = state; // play-test hook: lets a browser driver read the mode
attachInput(canvas, () => ensureAudio(state));
canvas.focus();

let lastTs = performance.now();
let shake = 0;
function frame(ts) {
  const dt = state.frozen ? 0 : clamp((ts - lastTs) / 1000, 0, 0.05);
  lastTs = ts;
  if (!state.frozen) update(dt);
  render();
  endFrameInput();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function update(dt) {
  state.time += dt;
  handleKeys();
  const clicked = clickedButton();
  if (clicked) routeButton(clicked);
  if (state.paused || state.mode === 'dayend') { particles.update(dt); return; }
  if (state.panel === 'none') updatePlay(dt);
  updateShadows(state, dt, state.lure);
  particles.update(dt);
  ambientParticles(dt);
  state.hint = hintFor(state);
  if (maybeEndDay(state)) saveGame(state);
}
function ambientParticles(dt) {
  const weather = currentWeather(state);
  if (weather.id === 'rain') particles.rain(VIEW.sceneW, 80, 4);
  if (weather.id === 'breeze' || weather.id === 'golden') particles.seeds(VIEW.sceneW, VIEW.h, state.time);
  if (Math.random() < dt * 0.5) {
    const sh = state.shadows[Math.floor(Math.random() * state.shadows.length)];
    if (sh && sh.species.depth === 0) particles.splash(sh.x, 322, 0.3);
  }
}
function handleKeys() {
  if (tapped('p')) state.paused = !state.paused;
  if (state.paused) { if (tapped('escape')) state.paused = false; return; }
  const panelKeys = { b: 'shop', m: 'map', c: 'codex', t: 'rivals', q: 'quests', h: 'help' };
  for (const [key, panel] of Object.entries(panelKeys)) {
    if (tapped(key) && state.mode !== 'fight' && state.mode !== 'catch') {
      state.panel = state.panel === panel ? 'none' : panel;
      sfx.page();
    }
  }
  if (tapped('escape')) state.panel = 'none';
  if (state.panel === 'shop') {
    for (let n = 1; n <= 7; n++) if (tapped(String(n))) buyByNumber(state, n);
  }
  if (state.mode === 'dayend' && tapped('enter')) beginNextDay(state);
  if (state.mode === 'catch') {
    if (tapped('k')) decideCatch(true);
    if (tapped('r')) decideCatch(false);
  }
}
function routeButton(id) {
  if (id === 'pause') { state.paused = !state.paused; return; }
  if (id === 'resume') { state.paused = false; return; }
  if (id === 'open-help') { state.paused = false; state.panel = 'help'; return; }
  if (id === 'keep') { decideCatch(true); return; }
  if (id === 'release') { decideCatch(false); return; }
  if (id === 'next-day') { beginNextDay(state); return; }
  if (id === 'wipe-save') {
    wipeSave();
    location.reload();
    return;
  }
  handleAction(state, id);
}
function updatePlay(dt) {
  const actionHeld = input.spaceHeld || input.mouseDown;
  const actionPressed = input.spacePressed || input.mousePressed;
  const actionReleased = input.spaceReleased || input.mouseReleased;
  switch (state.mode) {
    case 'aim': {
      if (held('arrowleft', 'a')) state.aimX -= dt * 340;
      if (held('arrowright', 'd')) state.aimX += dt * 340;
      if (input.mouseX < VIEW.sceneW && input.mouseY > 90) state.aimX = clamp(input.mouseX, 320, 948);
      state.aimX = clamp(state.aimX, 320, 948);
      if (tapped('w', 'arrowup')) { state.aimDepth = clamp(state.aimDepth - 1, 0, 2); sfx.plip(); }
      if (tapped('s', 'arrowdown')) { state.aimDepth = clamp(state.aimDepth + 1, 0, 2); sfx.plip(); }
      if (actionPressed) { state.mode = 'charge'; state.charge = 0; state.chargeDir = 1; }
      break;
    }
    case 'charge': {
      updateCharge(state, dt);
      if (actionReleased) beginCast(state, particles);
      break;
    }
    case 'cast': {
      const result = updateCast(state, dt, particles);
      if (result === 'waiting') advanceHour(0.14);
      break;
    }
    case 'wait': {
      if (tapped('r')) { reelIn('You reel in and read the water again.'); break; }
      updateWait(state, dt, rng, particles);
      break;
    }
    case 'bite': {
      state.bite.t += dt;
      if (actionPressed) strike();
      else if (state.bite.t > state.bite.window + 0.12) {
        state.missCount++;
        state.streak = 0;
        pushLog(state, 'Too slow — the ring closed empty.');
        sfx.splash();
        reelIn('It felt the hook and left. Cast again.');
      }
      break;
    }
    case 'fight': {
      const controls = {
        reel: actionHeld,
        lean: (held('d', 'arrowright') ? 1 : 0) - (held('a', 'arrowleft') ? 1 : 0),
      };
      const result = updateFight(state, dt, controls, particles);
      if (result === 'landed') landFish();
      else if (result === 'snapped') loseFish('The line sang, then snapped. Ease off on the runs.');
      else if (result === 'spooled') loseFish('Spooled — it took every inch of line. Reel the rests harder.');
      break;
    }
    default: break;
  }
}
function advanceHour(amount) {
  state.hour = Math.min(22.6, state.hour + amount);
}
function strike() {
  const verdict = resolveStrike(state);
  const species = state.bite.species;
  state.bite = null;
  if (verdict === 'early') {
    state.missCount++;
    state.streak = 0;
    pushLog(state, 'Struck at a nibble — too early.');
    particles.splash(state.lure.x, 322, 0.7);
    sfx.splash();
    reelIn('Too early. Wait for the ring to close.');
    return;
  }
  state.hookCount++;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  for (const q of advanceContracts(state, { type: 'hook', streak: state.streak })) {
    pushToast(state, 'Contract complete', q.text + '  +' + q.reward + ' coin', '#7fc46a');
  }
  sfx.hook();
  particles.splash(state.lure.x, 322, 1.1);
  if (state.settings.shake) shake = Math.max(shake, verdict === 'perfect' ? 5 : 3);
  startFight(state, species, rng, verdict);
  pushLog(state, (verdict === 'perfect' ? 'Perfect hook! ' : 'Hooked! ') + 'Something ' +
    (species.rarity >= 3 ? 'magnificent' : species.rarity >= 2 ? 'strong' : 'lively') + ' is on.');
}
function landFish() {
  const f = state.fight;
  particles.splash(300, 380, 1.4);
  particles.sparkle(330, 330, '#ffd873', 26);
  sfx.splash(true);
  sfx.thud();
  if (state.settings.shake) shake = Math.max(shake, 4);
  // price it now, decide keep/release on the card
  const preview = settlePreview(f.species, f.kg);
  state.catchCard = { species: f.species, kg: f.kg, quality: f.quality, born: state.time, result: preview, settled: false };
  state.fight = null;
  state.lure = null;
  state.mode = 'catch';
  advanceHour(0.22);
}
function settlePreview(species, kg) {
  const grade = gradeOf(species, kg);
  return {
    grade, price: priceOf(species, kg, grade), xpGain: Math.round(xpOf(species, grade) * 1.8),
    isNew: !state.codex[species.id],
    record: kg > (state.codex[species.id]?.bestKg || 0) && !!state.codex[species.id],
    lengthCm: lengthOf(species, kg),
  };
}
function decideCatch(kept) {
  const card = state.catchCard;
  if (!card || card.settled) return;
  card.settled = true;
  const result = settleCatch(state, card.species, card.kg, kept);
  card.result = { ...result, xpGain: kept ? result.xpGain : Math.round(result.xpGain) };
  sfx.catchJingle(card.species.rarity);
  if (kept) sfx.coin();
  particles.sparkle(VIEW.sceneW / 2, 300, kept ? '#ffd873' : '#9fd8ff', 30);
  checkRivalClimb(state);
  state.catchCard = null;
  state.mode = 'aim';
  spawnShadows(state, rng, 9);
  saveGame(state);
}
function loseFish(message) {
  const f = state.fight;
  sfx.snap();
  particles.splash(f ? f.x : 600, 322, 1.2);
  if (state.settings.shake) shake = Math.max(shake, 6);
  state.streak = 0;
  pushLog(state, message, 'rival');
  state.fight = null;
  state.lure = null;
  state.mode = 'aim';
  advanceHour(0.18);
  spawnShadows(state, rng, 9);
  saveGame(state);
}
function reelIn(message) {
  state.lure = null;
  state.pendingBite = null;
  state.bite = null;
  state.mode = 'aim';
  if (message) state.hint = message;
  advanceHour(0.06);
}
function render() {
  beginButtons();
  const lake = LAKES[state.lake];
  ctx.save();
  if (shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= 0.86;
  }
  drawSky(ctx, state, lake);
  drawHills(ctx, state, lake);
  drawWater(ctx, state, lake);
  drawShadows(ctx, state, lake.clarity);
  drawReeds(ctx, state, lake, false);
  drawDock(ctx, state);
  const tip = drawAngler(ctx, state);
  if (state.mode === 'cast' && state.lure) drawLine(ctx, tip, state.lure.x, state.lure.y, 0.08);
  if ((state.mode === 'wait' || state.mode === 'bite') && state.lure) {
    drawLine(ctx, tip, state.lure.x, 322, state.mode === 'bite' ? 0.55 : 0.16);
  }
  drawLure(ctx, state);
  drawAimRing(ctx, state);
  if (state.mode === 'fight') drawFight(ctx, state, tip);
  particles.draw(ctx);
  drawReeds(ctx, state, lake, true);
  if (state.mode === 'fight') drawFightMeters(ctx, state);
  ctx.restore();
  drawHud(ctx, state);
  drawLedgerRail(ctx, state);
  drawChargeMeter(ctx, state);
  drawBiteRing(ctx, state);
  drawEventLog(ctx, state);
  drawHintBar(ctx, state);
  drawToasts(ctx, state);
  if (state.mode === 'catch') drawCatchCard(ctx, state);
  if (state.panel === 'shop') drawShop(ctx, state);
  else if (state.panel === 'map') drawMap(ctx, state);
  else if (state.panel === 'codex') drawCodex(ctx, state);
  else if (state.panel === 'rivals') drawRivals(ctx, state);
  else if (state.panel === 'quests') drawQuests(ctx, state);
  else if (state.panel === 'help') drawHelp(ctx, state);
  if (state.mode === 'dayend') { drawDayEnd(ctx, state); drawNextDayButton(ctx, state); }
  if (state.paused) drawPause(ctx, state);
  void DEPTH_Y;
}
