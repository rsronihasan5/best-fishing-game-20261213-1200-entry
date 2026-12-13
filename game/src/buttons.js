// Clickable regions: panels register buttons each frame; hover and click resolve here.
import { input } from './input.js';

let regions = [];
export function beginButtons() { regions = []; }
export function button(ctx, id, x, y, w, h, label, opts = {}) {
  const { fill = 'rgba(23,44,60,0.95)', color = '#f6ead2', stroke = 'rgba(242,193,78,0.55)',
          font = '700 15px Georgia, serif', disabled = false, align = 'center' } = opts;
  const hover = !disabled && input.mouseX >= x && input.mouseX <= x + w && input.mouseY >= y && input.mouseY <= y + h;
  ctx.fillStyle = disabled ? 'rgba(40,52,62,0.8)' : hover ? 'rgba(52,84,104,0.98)' : fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = hover ? '#ffd873' : stroke; ctx.lineWidth = hover ? 2.4 : 1.6; ctx.stroke();
  ctx.font = font;
  ctx.fillStyle = disabled ? '#7d8b91' : color;
  ctx.textAlign = align;
  ctx.fillText(label, align === 'center' ? x + w / 2 : x + 14, y + h / 2 + 5.5);
  ctx.textAlign = 'left';
  if (!disabled) regions.push({ id, x, y, w, h });
  return hover;
}
export function clickedButton() {
  if (!input.mousePressed) return null;
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h) return r.id;
  }
  return null;
}
export function anyButtonHovered() {
  return regions.some(r => input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h);
}
