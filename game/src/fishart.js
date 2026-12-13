// Procedural fish portraits: body shape, fin, tail, eye and species markings,
// drawn from each species' palette so a perch never looks like a pike.
import { hexMix, withAlpha } from './util.js';

const SHAPES = {
  slim: { len: 1.0, tall: 0.34, tail: 0.34 },
  deep: { len: 0.82, tall: 0.52, tail: 0.3 },
  long: { len: 1.32, tall: 0.27, tail: 0.3 },
  eel:  { len: 1.55, tall: 0.17, tail: 0.16 },
  cat:  { len: 1.05, tall: 0.4, tail: 0.34 },
};
export function drawFish(ctx, species, x, y, size, opts = {}) {
  const { flip = false, wiggle = 0, silhouette = false, alpha = 1, angle = 0 } = opts;
  const sh = SHAPES[species.shape] || SHAPES.slim;
  const L = size * sh.len, H = size * sh.tall;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const body = silhouette ? '#22384a' : species.body;
  const fin = silhouette ? '#1a2c3a' : species.fin;
  const tailSway = Math.sin(wiggle) * H * 0.34;
  // tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * (0.42 + sh.tail), -H * 0.95 + tailSway, -L * (0.5 + sh.tail), -H * 0.62 + tailSway);
  ctx.quadraticCurveTo(-L * 0.62, tailSway * 0.6, -L * (0.5 + sh.tail), H * 0.62 + tailSway);
  ctx.quadraticCurveTo(-L * (0.42 + sh.tail), H * 0.95 + tailSway, -L * 0.42, 0);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, silhouette ? body : hexMix(body, '#ffffff', 0.22));
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, silhouette ? body : hexMix(body, '#000000', 0.3));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.bezierCurveTo(-L * 0.2, -H * 1.05, L * 0.22, -H * 0.92, L * 0.5, -H * 0.18);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.2);
  ctx.bezierCurveTo(L * 0.2, H * 0.95, -L * 0.2, H * 1.02, -L * 0.46, 0);
  ctx.closePath(); ctx.fill();
  if (!silhouette) drawMarkings(ctx, species, L, H, fin);
  // dorsal + pectoral fins
  ctx.fillStyle = withAlpha(fin.startsWith('#') ? fin : '#445566', 0.92);
  ctx.beginPath();
  ctx.moveTo(-L * 0.16, -H * 0.82);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.5, L * 0.2, -H * 0.78);
  ctx.quadraticCurveTo(0, -H * 0.66, -L * 0.16, -H * 0.82);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.14, H * 0.3);
  ctx.quadraticCurveTo(L * 0.02, H * 1.05, -L * 0.12, H * 0.95);
  ctx.quadraticCurveTo(L * 0.02, H * 0.5, L * 0.14, H * 0.3);
  ctx.closePath(); ctx.fill();
  // gill curve, eye, mouth
  ctx.strokeStyle = silhouette ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.3)';
  ctx.lineWidth = Math.max(1.2, size * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.72, -1.1, 1.1);
  ctx.stroke();
  if (!silhouette) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.24, Math.max(2.0, size * 0.038), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14202a';
    ctx.beginPath(); ctx.arc(L * 0.39, -H * 0.24, Math.max(1.1, size * 0.021), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.moveTo(L * 0.5, H * 0.08);
    ctx.quadraticCurveTo(L * 0.44, H * 0.2, L * 0.36, H * 0.18);
    ctx.stroke();
    if (species.shape === 'cat') drawWhiskers(ctx, L, H);
    if (species.id === 'lantern' || species.id === 'angler') drawLure(ctx, species, L, H, wiggle);
  }
  ctx.restore();
}
function drawMarkings(ctx, species, L, H, fin) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.bezierCurveTo(-L * 0.2, -H * 1.05, L * 0.22, -H * 0.92, L * 0.5, -H * 0.18);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.2);
  ctx.bezierCurveTo(L * 0.2, H * 0.95, -L * 0.2, H * 1.02, -L * 0.46, 0);
  ctx.closePath(); ctx.clip();
  if (['perch', 'golden', 'frost'].includes(species.id)) {
    ctx.fillStyle = 'rgba(20,40,30,0.4)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.34 + i * L * 0.17, -H, L * 0.07, H * 2);
  } else if (['trout', 'char', 'salmon', 'aurora'].includes(species.id)) {
    ctx.fillStyle = withAlpha(fin, 0.75);
    for (let i = 0; i < 26; i++) {
      const px = -L * 0.4 + (i * 37 % 80) / 80 * L * 0.85;
      const py = -H * 0.7 + (i * 53 % 70) / 70 * H * 1.4;
      ctx.beginPath(); ctx.arc(px, py, Math.max(1.4, L * 0.016), 0, Math.PI * 2); ctx.fill();
    }
  } else if (['cinder', 'koi', 'phoenix'].includes(species.id)) {
    ctx.fillStyle = withAlpha(fin, 0.85);
    for (const [px, py, r] of [[-0.2, -0.3, 0.2], [0.12, 0.25, 0.16], [0.3, -0.35, 0.12]]) {
      ctx.beginPath(); ctx.ellipse(L * px, H * py, L * r * 0.6, H * r, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.rarity >= 3) {
    const g = ctx.createLinearGradient(-L / 2, 0, L / 2, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,235,180,0.4)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-L / 2, -H, L, H * 2);
  }
  // lateral line
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(0, H * 0.12, L * 0.34, -H * 0.05);
  ctx.stroke();
  ctx.restore();
}
function drawWhiskers(ctx, L, H) {
  ctx.strokeStyle = 'rgba(230,230,220,0.8)';
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(L * 0.46, H * 0.1 * s);
    ctx.quadraticCurveTo(L * 0.66, H * 0.34 * s, L * 0.78, H * 0.2 * s);
    ctx.stroke();
  }
}
function drawLure(ctx, species, L, H, wiggle) {
  const tipX = L * 0.52, tipY = -H * 1.25 + Math.sin(wiggle * 1.4) * 3;
  ctx.strokeStyle = 'rgba(220,220,210,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L * 0.2, -H * 0.8);
  ctx.quadraticCurveTo(L * 0.42, -H * 1.5, tipX, tipY);
  ctx.stroke();
  const g = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 26);
  g.addColorStop(0, 'rgba(255,240,170,0.95)');
  g.addColorStop(1, 'rgba(255,220,100,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(tipX, tipY, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(tipX, tipY, 4.4, 0, Math.PI * 2); ctx.fill();
}
export function fishSizeForKg(species, kg) {
  const t = (kg - species.kg[0]) / Math.max(0.01, species.kg[1] - species.kg[0]);
  return 64 + t * 120 + Math.min(46, Math.pow(kg, 0.5) * 9);
}
