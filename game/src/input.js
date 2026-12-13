// Keyboard + mouse input, normalised into intents the game loop consumes.
export const input = {
  keys: new Set(), pressed: new Set(),
  mouseX: 640, mouseY: 360, mouseDown: false, mousePressed: false, mouseReleased: false,
  spaceHeld: false, spacePressed: false, spaceReleased: false,
};
export function attachInput(canvas, onFirstGesture) {
  let gestured = false;
  const gesture = () => { if (!gestured) { gestured = true; onFirstGesture(); } };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) / r.width * 1280;
    input.mouseY = (e.clientY - r.top) / r.height * 720;
  };
  canvas.addEventListener('mousemove', toGame);
  canvas.addEventListener('mousedown', (e) => { toGame(e); gesture(); input.mouseDown = true; input.mousePressed = true; canvas.focus(); });
  window.addEventListener('mouseup', () => { if (input.mouseDown) input.mouseReleased = true; input.mouseDown = false; });
  window.addEventListener('keydown', (e) => {
    gesture();
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
    if (k === ' ' && !input.spaceHeld) { input.spaceHeld = true; input.spacePressed = true; }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    input.keys.delete(k);
    if (k === ' ') { input.spaceHeld = false; input.spaceReleased = true; }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
export function endFrameInput() {
  input.pressed.clear();
  input.mousePressed = false;
  input.mouseReleased = false;
  input.spacePressed = false;
  input.spaceReleased = false;
}
export function held(...keys) { return keys.some(k => input.keys.has(k)); }
export function tapped(...keys) { return keys.some(k => input.pressed.has(k)); }
