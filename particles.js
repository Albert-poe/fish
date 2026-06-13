// js/particles.js
import { CONFIG } from './config.js';
class Particle {
  constructor(x, y, type, color = '#fff') {
    this.x = x;
    this.y = y;
    this.type = type; // 'bubble', 'splash', 'boost'
    this.color = color;
    
    // Randomize initial physics
    if (this.type === 'bubble') {
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = -(Math.random() * 1.5 + 0.5);
      this.size = Math.random() * 4 + 2;
      this.life = 1.0;
      this.decay = Math.random() * 0.005 + 0.005;
      this.swaySpeed = Math.random() * 0.05 + 0.02;
      this.swayAmount = Math.random() * 0.5 + 0.2;
      this.age = 0;
    } else if (this.type === 'splash') {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 5 + 3;
      this.life = 1.0;
      this.decay = Math.random() * 0.03 + 0.03;
    } else if (this.type === 'boost') {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 1.2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 3 + 1.5;
      this.life = 1.0;
      this.decay = Math.random() * 0.05 + 0.05;
    }
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    if (this.type === 'bubble') {
      this.age += this.swaySpeed;
      this.x += Math.sin(this.age) * this.swayAmount;
    } else if (this.type === 'splash' || this.type === 'boost') {
      // Apply slight water resistance
      this.vx *= 0.95;
      this.vy *= 0.95;
    }
  }
  draw(ctx) {
    if (this.life <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    if (this.type === 'bubble') {
      ctx.strokeStyle = CONFIG.COLORS.BUBBLES;
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Draw bubble highlight shine
      ctx.beginPath();
      ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();
    } else {
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.fill();
    }
    ctx.restore();
  }
}
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }
  spawnBubble(x, y) {
    this.particles.push(new Particle(x, y, 'bubble'));
  }
  spawnSplash(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, 'splash', color));
    }
  }
  spawnBoostTrail(x, y, color, count = 3) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, 'boost', color));
    }
  }
  update(width, height) {
    // Regular bubble background generation
    if (Math.random() < 0.06) {
      this.spawnBubble(Math.random() * width, height + 10);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      if (p.life <= 0 || p.y < -10 || p.x < -10 || p.x > width + 10) {
        this.particles.splice(i, 1);
      }
    }
  }
  draw(ctx) {
    for (const p of this.particles) {
      p.draw(ctx);
    }
  }
  clear() {
    this.particles = [];
  }
}
