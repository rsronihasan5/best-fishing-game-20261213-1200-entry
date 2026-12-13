// Canvas text helpers: ledger typography, wrapped lines, pill labels, panels.
export const FONT = {
  title: '900 44px Georgia, "Times New Roman", serif',
  h1: '800 27px Georgia, serif',
  h2: '700 20px Georgia, serif',
  body: '16px Georgia, serif',
  small: '600 13px Georgia, serif',
  tiny: '600 11.5px Georgia, serif',
  mono: '700 15px "Courier New", monospace',
};
export function text(ctx, str, x, y, font = FONT.body, color = '#f6ead2', align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}
export function shadowText(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font; ctx.textAlign = align;
  ctx.fillStyle = 'rgba(6,16,24,0.72)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}
export function wrapText(ctx, str, x, y, maxW, lineH, font = FONT.body, color = '#f6ead2', align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      yy += lineH;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  ctx.textAlign = 'left';
  return yy + lineH;
}
export function panel(ctx, x, y, w, h, fill = 'rgba(13,28,40,0.94)', stroke = 'rgba(242,193,78,0.75)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,207,0.16)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 10); ctx.stroke();
}
export function pill(ctx, label, x, y, color = '#f2c14e', font = FONT.small) {
  ctx.font = font;
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(10,22,32,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 13); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 17.5);
  ctx.textAlign = 'left';
  return w;
}
export function bar(ctx, x, y, w, h, t, color, back = 'rgba(255,255,255,0.15)') {
  ctx.fillStyle = back;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  if (t > 0) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.min(1, t)), h, h / 2); ctx.fill();
  }
}
export function coinBadge(ctx, x, y, amount) {
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a87d24';
  ctx.beginPath(); ctx.arc(x, y, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '900 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('¢', x, y + 4);
  ctx.textAlign = 'left';
  text(ctx, String(amount), x + 16, y + 6, '800 19px Georgia, serif', '#ffe9b0');
}
