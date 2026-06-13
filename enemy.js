// js/enemy.js
import { CONFIG } from './config.js';
 export class Enemy {
  constructor(playerX, playerY, playerLevel, isBoss = false) {
    this.isBoss = isBoss;
    // Swimming direction
    this.direction = Math.random() < 0.5 ? 1 : -1;
    if (this.isBoss) {
      this.type = 'boss';
      this.level = 7;
      this.radius = CONFIG.BOSS_SIZE;
      this.speed = 1.8;
      this.colorTheme = CONFIG.VIBGYOR[6]; // Red Apex theme
    } else {
      // Determine enemy level relative to playerLevel
      // Can be a prey (<= playerLevel) or a predator (> playerLevel)
      // 65% chance to spawn prey, 35% chance to spawn predator
      const isPrey = Math.random() < 0.65;
      
      if (isPrey) {
        // Prey: levels [0 to playerLevel]
        this.level = Math.floor(Math.random() * (playerLevel + 1));
        this.type = Math.random() < CONFIG.DODGE_CHANCE ? 'dodge' : 'prey';
        this.speed = CONFIG.ENEMY_MIN_SPEED + Math.random() * 2.0;
      } else {
        // Predator: levels [playerLevel + 1 to 6]
        const minPredLevel = Math.min(playerLevel + 1, 6);
        this.level = minPredLevel + Math.floor(Math.random() * (7 - minPredLevel));
        this.type = 'predator';
        this.speed = CONFIG.ENEMY_MIN_SPEED + Math.random() * 1.0;
      }
      // Cap level at 6
      this.level = Math.min(6, this.level);
      this.radius = CONFIG.LEVEL_SIZES[this.level];
      this.colorTheme = CONFIG.VIBGYOR[this.level];
    }
    // Spawning coordinates localized around player
    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnDist = 650 + Math.random() * 550;
    this.x = playerX + Math.cos(spawnAngle) * spawnDist;
    this.y = playerY + Math.sin(spawnAngle) * spawnDist;
    // Clamp inside map
    this.x = Math.max(this.radius, Math.min(CONFIG.WORLD_WIDTH - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(CONFIG.WORLD_HEIGHT - this.radius, this.y));
    // Swim physics
    this.vx = this.direction * this.speed;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.angle = Math.atan2(this.vy, this.vx);
    // Anim parameters
    this.tailPhase = Math.random() * Math.PI * 2;
    this.wiggleSpeed = 0.14;
    this.hasDodged = false;
    this.isDashing = false;
    this.dashTimer = 0;
  }
  triggerDodge(playerX, playerY) {
    if (this.hasDodged || this.isBoss) return;
    this.hasDodged = true;
    this.isDashing = true;
    this.dashTimer = 25;
    const dx = this.x - playerX;
    const dy = this.y - playerY;
    const dist = Math.hypot(dx, dy);
    if (dist > 0) {
      this.vx = (dx / dist) * this.speed * CONFIG.DODGE_DASH_MULTIPLIER;
      this.vy = (dy / dist) * this.speed * CONFIG.DODGE_DASH_MULTIPLIER;
    }
   //ad audio.playDodge();
  }
  update(playerX, playerY) {
    this.tailPhase += this.speed * this.wiggleSpeed;
    if (this.isBoss) {
      // Slowly swim toward player
      const dx = playerX - this.x;
      const dy = playerY - this.y;
      const dist = Math.hypot(dx, dy);
      
      let targetVx = this.vx;
      let targetVy = this.vy;
      if (dist > 50) {
        targetVx = (dx / dist) * this.speed;
        targetVy = (dy / dist) * this.speed;
      }
      this.vx += (targetVx - this.vx) * 0.03;
      this.vy += (targetVy - this.vy) * 0.03;
      this.x += this.vx;
      this.y += this.vy;
      this.angle = Math.atan2(this.vy, this.vx);
    } else {
      if (this.isDashing) {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.94;
        this.vy *= 0.94;
        this.dashTimer--;
        if (this.dashTimer <= 0) {
          this.isDashing = false;
          this.vx = this.direction * this.speed;
          this.vy = (Math.random() - 0.5) * 0.3;
        }
      } else {
        this.x += this.vx;
        this.y += this.vy + Math.sin(this.tailPhase * 0.25) * 0.4;
      }
      this.angle = Math.atan2(this.vy, this.vx);
    }
    // Bouncing bounds checking
    if (this.x < this.radius || this.x > CONFIG.WORLD_WIDTH - this.radius) {
      this.vx *= -1;
      this.direction *= -1;
    }
    if (this.y < this.radius || this.y > CONFIG.WORLD_HEIGHT - this.radius) {
      this.vy *= -1;
    }
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.shadowBlur = this.radius * 0.6;
    ctx.shadowColor = this.colorTheme.glow;
    // Tail
    const wag = Math.sin(this.tailPhase) * 0.25;
    ctx.beginPath();
    ctx.moveTo(-this.radius * 0.8, 0);
    ctx.lineTo(-this.radius * 1.4, -this.radius * 0.6 + wag * this.radius);
    ctx.lineTo(-this.radius * 1.1, 0);
    ctx.lineTo(-this.radius * 1.4, this.radius * 0.6 + wag * this.radius);
    ctx.closePath();
    ctx.fillStyle = this.colorTheme.accent;
    ctx.fill();
    // Dorsal Fin
    if (this.type === 'predator' || this.type === 'boss') {
      ctx.beginPath();
      ctx.moveTo(-this.radius * 0.1, -this.radius * 0.4);
      ctx.lineTo(-this.radius * 0.4, -this.radius * 1.1);
      ctx.lineTo(-this.radius * 0.5, -this.radius * 0.5);
      ctx.lineTo(-this.radius * 0.8, -this.radius * 1.2);
      ctx.lineTo(-this.radius * 0.8, -this.radius * 0.4);
      ctx.closePath();
      ctx.fillStyle = this.colorTheme.accent;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-this.radius * 0.4, -this.radius * 0.4, this.radius * 0.3, 0, Math.PI, true);
      ctx.fillStyle = this.colorTheme.accent;
      ctx.fill();
    }
    // Body
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.bezierCurveTo(this.radius * 0.5, -this.radius * 0.75, -this.radius * 0.5, -this.radius * 0.6, -this.radius, 0);
    ctx.bezierCurveTo(-this.radius * 0.5, this.radius * 0.6, this.radius * 0.5, this.radius * 0.75, this.radius, 0);
    ctx.closePath();
    const gradient = ctx.createRadialGradient(
      this.radius * 0.3, -this.radius * 0.1, 1,
      0, 0, this.radius
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.35, this.colorTheme.color);
    gradient.addColorStop(1, '#020b18');
    ctx.fillStyle = gradient;
    ctx.fill();
    // Outer line
    ctx.strokeStyle = this.colorTheme.accent;
    ctx.lineWidth = Math.max(1, this.radius * 0.05);
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.bezierCurveTo(this.radius * 0.5, -this.radius * 0.75, -this.radius * 0.5, -this.radius * 0.6, -this.radius, 0);
    ctx.bezierCurveTo(-this.radius * 0.5, this.radius * 0.6, this.radius * 0.5, this.radius * 0.75, this.radius, 0);
    ctx.closePath();
    ctx.stroke();
    // Details based on Level
    if (this.type === 'dodge') {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.25, 0, Math.PI * 2);
      ctx.strokeStyle = CONFIG.COLORS.DODGE_SHIELD;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
    } else if (this.type === 'predator' || this.type === 'boss') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      for (let i = 0; i < 3; i++) {
        const offset = -this.radius * 0.3 + i * (this.radius * 0.25);
        ctx.beginPath();
        ctx.moveTo(offset, -this.radius * 0.3);
        ctx.lineTo(offset, this.radius * 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(this.radius * 0.9, 0);
      ctx.lineTo(this.radius * 0.75, -this.radius * 0.12);
      ctx.lineTo(this.radius * 0.8, 0);
      ctx.lineTo(this.radius * 0.75, this.radius * 0.12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.12, 0, Math.PI * 2);
      ctx.arc(-this.radius * 0.35, this.radius * 0.1, this.radius * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    // Eye
    ctx.beginPath();
    ctx.arc(this.radius * 0.45, -this.radius * 0.25, this.radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.radius * 0.5, -this.radius * 0.25, this.radius * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
    // Render level number directly on the fish's body for clarity (optional, but very useful)
    ctx.save();
    ctx.rotate(-this.angle);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(10, this.radius * 0.4)}px ${CONFIG.fontFamily || 'Outfit'}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.isBoss ? "BOSS" : `L${this.level + 1}`, 0, 0);
    ctx.restore();
    ctx.restore();
  }
}
export class EnemySpawner {
  constructor() {
    this.enemies = [];
    this.boss = null;
    this.spawnTimer = 0;
  }
  update(player, particles) {
    this.spawnTimer += 1000 / CONFIG.FPS;
    const isBossStage = player.levelIndex === CONFIG.VIBGYOR.length - 1;
    if (isBossStage && !this.boss) {
      this.boss = new Enemy(player.x, player.y, player.levelIndex, true);
      this.enemies.push(this.boss);
    }
    // Cull offscreen/too far enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.isBoss) continue;
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist > 1800) {
        this.enemies.splice(i, 1);
      }
    }
    // Spawning limit based on active zone density
    const maxActive = isBossStage ? 10 : CONFIG.MAX_ENEMIES;
    if (this.enemies.length < maxActive && this.spawnTimer >= CONFIG.SPAWN_INTERVAL) {
      this.spawnTimer = 0;
      const newEnemy = new Enemy(player.x, player.y, player.levelIndex, false);
      this.enemies.push(newEnemy);
    }
    // Update
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(player.x, player.y);
      // Dodge
      if (e.type === 'dodge' && !e.hasDodged) {
        const distToPlayer = Math.hypot(e.x - player.x, e.y - player.y);
        if (distToPlayer < player.radius + e.radius + 75) {
          e.triggerDodge(player.x, player.y);
        }
      }
    }
  }
  draw(ctx) {
    for (const e of this.enemies) {
      e.draw(ctx);
    }
  }
  clear() {
    this.enemies = [];
    this.boss = null;
    this.spawnTimer = 0;
  }
}
