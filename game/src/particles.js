// Particles: splash crowns, spray, bubbles, sparkles, drifting seeds and rain.
export class Particles {
  constructor() { this.list = []; }
  spawn(p) { if (this.list.length < 900) this.list.push({ life: 1, age: 0, grav: 0, drag: 1, size: 3, color: '#fff', shape: 'dot', ...p }); }
  splash(x, y, power = 1, color = '#dff2f8') {
    const n = Math.round(26 * power);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const sp = (90 + Math.random() * 260) * power;
      this.spawn({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, grav: 720, life: 0.55 + Math.random() * 0.5,
                   size: 1.6 + Math.random() * 3.2, color });
    }
    for (let i = 0; i < 10 * power; i++) {
      this.spawn({ x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 60, vy: -8,
                   life: 1.1, size: 8 + Math.random() * 16, color, shape: 'ring' });
    }
  }
  bubbles(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      this.spawn({ x: x + (Math.random() - 0.5) * 26, y: y + Math.random() * 14,
                   vx: (Math.random() - 0.5) * 18, vy: -26 - Math.random() * 34,
                   life: 0.9 + Math.random(), size: 1.5 + Math.random() * 3, color: '#cfeaf4', shape: 'bubble' });
    }
  }
  sparkle(x, y, color = '#f2c14e', n = 22) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 130;
      this.spawn({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, grav: 120, drag: 0.92,
                   life: 0.7 + Math.random() * 0.7, size: 2 + Math.random() * 3, color, shape: 'star' });
    }
  }
  rain(w, top, n = 3) {
    for (let i = 0; i < n; i++) {
      this.spawn({ x: Math.random() * w, y: top - 10, vx: -70, vy: 640, life: 1.4, size: 1.4, color: '#bcd8e8', shape: 'streak' });
    }
  }
  seeds(w, h, t) {
    if (Math.random() < 0.24) {
      this.spawn({ x: Math.random() * w, y: 120 + Math.random() * (h - 220), vx: 16 + Math.sin(t) * 8,
                   vy: 5 + Math.random() * 8, life: 5, size: 1.8, color: '#fff3cf', shape: 'dot' });
    }
  }
  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.vy += p.grav * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.list = this.list.filter(p => p.age < p.life);
  }
  draw(ctx) {
    for (const p of this.list) {
      const a = Math.max(0, 1 - p.age / p.life);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.shape === 'ring') {
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * (0.4 + p.age * 1.6), p.size * 0.24 * (0.4 + p.age * 1.6), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'streak') {
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 4, p.y - 15); ctx.stroke();
      } else if (p.shape === 'star') {
        const s = p.size * (1 + Math.sin(p.age * 18) * 0.4);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x + s * 0.3, p.y - s * 0.3); ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x + s * 0.3, p.y + s * 0.3); ctx.lineTo(p.x, p.y + s); ctx.lineTo(p.x - s * 0.3, p.y + s * 0.3);
        ctx.lineTo(p.x - s, p.y); ctx.lineTo(p.x - s * 0.3, p.y - s * 0.3);
        ctx.closePath(); ctx.fill();
      } else if (p.shape === 'bubble') {
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
