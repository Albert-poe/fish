import { CONFIG } from './config.js';
 export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = CONFIG.LEVEL_SIZES[0];
    this.angle = 0;
    
    this.levelIndex = 0;
    this.eatenCount = 0;
    this.score = 0;
    // Power-up States
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.multiplierActive = false;
    this.multiplierTimer = 0;
    this.multiplierFactor = 1;
    // Drawing animations
    this.tailPhase = 0;
    this.wiggleSpeed = 0.15;
    this.barbelPhase = 0;
    // Speed boost states
    this.isBoosting = false;
    this.boostCooldownTimer = 0;
    this.boostActiveTimer = 0;
  }
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = CONFIG.LEVEL_SIZES[0];
    this.angle = 0;
    this.levelIndex = 0;
    this.eatenCount = 0;
    this.score = 0;
    this.isBoosting = false;
    this.boostCooldownTimer = 0;
    this.boostActiveTimer = 0;
    
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.multiplierActive = false;
    this.multiplierTimer = 0;
    this.multiplierFactor = 1;
  }
  getLevelName() {
    return CONFIG.VIBGYOR[this.levelIndex].name;
  }
  getRequiredEat() {
    return CONFIG.REQUIRED_EAT_PER_LEVEL;
  }
  triggerBoost() {
    if (this.boostCooldownTimer <= 0 && !this.isBoosting) {
      this.isBoosting = true;
      this.boostActiveTimer = CONFIG.BOOST_DURATION;
      this.boostCooldownTimer = CONFIG.BOOST_COOLDOWN;
     // audio.playBoost();
    }
  }
  activateShield() {
    this.shieldActive = true;
    this.shieldTimer = CONFIG.SHIELD_DURATION;
  }
  activateMultiplier(factor = 2) {
    this.multiplierActive = true;
    this.multiplierFactor = factor;
    this.multiplierTimer = CONFIG.MULTIPLIER_DURATION;
  }
  eat(enemyRadius) {
    this.eatenCount++;
    
    const basePoints = CONFIG.POINTS_PER_EAT * (this.levelIndex + 1);
    this.score += basePoints * this.multiplierFactor;
    if (this.eatenCount >= CONFIG.REQUIRED_EAT_PER_LEVEL) {
      this.levelUp();
    } else {
      // Gentle growth scaling
      const progress = this.eatenCount / CONFIG.REQUIRED_EAT_PER_LEVEL;
      const startSize = CONFIG.LEVEL_SIZES[this.levelIndex];
      const endSize = CONFIG.LEVEL_SIZES[Math.min(this.levelIndex + 1, CONFIG.LEVEL_SIZES.length - 1)];
      this.radius = startSize + (endSize - startSize) * progress;
    }
  }
  levelUp() {
    if (this.levelIndex < CONFIG.VIBGYOR.length - 1) {
      this.levelIndex++;
      this.eatenCount = 0;
      this.radius = CONFIG.LEVEL_SIZES[this.levelIndex];
      //audio.playLevelUp();
      return true;
    }
    return false;
  }
  update(worldMouseX, worldMouseY, particles) {
    this.targetX = worldMouseX;
    this.targetY = worldMouseY;
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);
    let currentSpeed = CONFIG.BASE_SPEED;
    if (this.isBoosting) {
      currentSpeed *= CONFIG.BOOST_SPEED_MULTIPLIER;
      this.boostActiveTimer -= 1000 / CONFIG.FPS;
      if (this.boostActiveTimer <= 0) {
        this.isBoosting = false;
      }
      
      // Spawn trail
      const tailAngle = this.angle + Math.PI;
      const rx = this.x + Math.cos(tailAngle) * this.radius;
      const ry = this.y + Math.sin(tailAngle) * this.radius;
      particles.spawnBoostTrail(rx, ry, CONFIG.VIBGYOR[this.levelIndex].color);
    }
    if (this.boostCooldownTimer > 0) {
      this.boostCooldownTimer -= 1000 / CONFIG.FPS;
    }
    // Power-up timers
    if (this.shieldActive) {
      this.shieldTimer -= 1000 / CONFIG.FPS;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
      }
    }
    if (this.multiplierActive) {
      this.multiplierTimer -= 1000 / CONFIG.FPS;
      if (this.multiplierTimer <= 0) {
        this.multiplierActive = false;
        this.multiplierFactor = 1;
      }
    }
    // Move to target
    if (dist > 5) {
      const targetVx = (dx / dist) * currentSpeed;
      const targetVy = (dy / dist) * currentSpeed;
      this.vx += (targetVx - this.vx) * 0.08;
      this.vy += (targetVy - this.vy) * 0.08;
      const targetAngle = Math.atan2(dy, dx);
      let diff = targetAngle - this.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.angle += diff * 0.15;
    } else {
      this.vx *= CONFIG.FRICTION;
      this.vy *= CONFIG.FRICTION;
    }
    this.x += this.vx;
    this.y += this.vy;
    // Bounds checking
    if (this.x < this.radius) { this.x = this.radius; this.vx = 0; }
    if (this.x > CONFIG.WORLD_WIDTH - this.radius) { this.x = CONFIG.WORLD_WIDTH - this.radius; this.vx = 0; }
    if (this.y < this.radius) { this.y = this.radius; this.vy = 0; }
    if (this.y > CONFIG.WORLD_HEIGHT - this.radius) { this.y = CONFIG.WORLD_HEIGHT - this.radius; this.vy = 0; }
    const speed = Math.hypot(this.vx, this.vy);
    this.tailPhase += speed * this.wiggleSpeed;
    this.barbelPhase += 0.04;
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const levelColor = CONFIG.VIBGYOR[this.levelIndex];
    // Glow settings
    ctx.shadowBlur = this.radius * 0.7;
    ctx.shadowColor = levelColor.glow;
    // Draw Angler light (barbel) from head
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.radius * 0.8, -this.radius * 0.1);
    const stalkSway = Math.sin(this.barbelPhase) * 0.25;
    const bulbX = this.radius * 1.5;
    const bulbY = -this.radius * 0.8 + stalkSway * this.radius * 0.3;
    ctx.quadraticCurveTo(this.radius * 1.3, -this.radius * 0.9, bulbX, bulbY);
    ctx.strokeStyle = levelColor.color;
    ctx.lineWidth = Math.max(1.5, this.radius * 0.08);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, this.radius * 0.18 + Math.sin(this.barbelPhase * 2) * this.radius * 0.04, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = this.radius * 0.8;
    ctx.fill();
    ctx.restore();
    ctx.shadowColor = levelColor.glow;
    ctx.shadowBlur = this.radius * 0.7;
    // Double Flowing Tail
    const tailWag1 = Math.sin(this.tailPhase) * 0.35;
    const tailWag2 = Math.sin(this.tailPhase - 1.2) * 0.35;
    ctx.beginPath();
    ctx.moveTo(-this.radius * 0.8, 0);
    ctx.bezierCurveTo(
      -this.radius * 1.3, -this.radius * 0.3 + tailWag1 * this.radius,
      -this.radius * 1.6, -this.radius * 0.8 + tailWag1 * this.radius,
      -this.radius * 2.2, -this.radius * 0.4 + tailWag1 * this.radius
    );
    ctx.lineTo(-this.radius * 1.7, 0);
    ctx.bezierCurveTo(
      -this.radius * 1.6, this.radius * 0.8 + tailWag2 * this.radius,
      -this.radius * 1.3, this.radius * 0.3 + tailWag2 * this.radius,
      -this.radius * 0.8, 0
    );
    ctx.closePath();
    ctx.fillStyle = levelColor.accent;
    ctx.fill();
    // Secondary overlapping fin
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(-this.radius * 0.8, 0);
    ctx.bezierCurveTo(
      -this.radius * 1.2, -this.radius * 0.5 + tailWag2 * this.radius,
      -this.radius * 1.5, this.radius * 0.4 + tailWag1 * this.radius,
      -this.radius * 1.9, 0
    );
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    // Spiky Dorsal Fin
    ctx.beginPath();
    ctx.moveTo(-this.radius * 0.2, -this.radius * 0.4);
    ctx.lineTo(-this.radius * 0.5, -this.radius * 1.1);
    ctx.lineTo(-this.radius * 0.6, -this.radius * 0.5);
    ctx.lineTo(-this.radius * 0.9, -this.radius * 1.2);
    ctx.lineTo(-this.radius * 0.9, -this.radius * 0.4);
    ctx.closePath();
    ctx.fillStyle = levelColor.accent;
    ctx.fill();
    // Main Body
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.bezierCurveTo(this.radius * 0.6, -this.radius * 0.8, -this.radius * 0.6, -this.radius * 0.7, -this.radius, 0);
    ctx.bezierCurveTo(-this.radius * 0.6, this.radius * 0.7, this.radius * 0.6, this.radius * 0.8, this.radius, 0);
    ctx.closePath();
    const gradient = ctx.createRadialGradient(
      this.radius * 0.4, -this.radius * 0.1, 1,
      0, 0, this.radius
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.35, levelColor.color);
    gradient.addColorStop(1, '#030818');
    ctx.fillStyle = gradient;
    ctx.fill();
    // Rib bones
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = Math.max(1, this.radius * 0.05);
    for (let i = 0; i < 4; i++) {
      const offsetX = -this.radius * 0.4 + i * (this.radius * 0.22);
      const height = this.radius * (0.4 - i * 0.05);
      ctx.beginPath();
      ctx.moveTo(offsetX, -height);
      ctx.lineTo(offsetX, height);
      ctx.stroke();
    }
    // Glowing outline
    ctx.strokeStyle = levelColor.accent;
    ctx.lineWidth = Math.max(1.5, this.radius * 0.06);
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.bezierCurveTo(this.radius * 0.6, -this.radius * 0.8, -this.radius * 0.6, -this.radius * 0.7, -this.radius, 0);
    ctx.bezierCurveTo(-this.radius * 0.6, this.radius * 0.7, this.radius * 0.6, this.radius * 0.8, this.radius, 0);
    ctx.closePath();
    ctx.stroke();
    // Teeth
    ctx.beginPath();
    ctx.moveTo(this.radius * 0.95, 0);
    ctx.lineTo(this.radius * 0.8, -this.radius * 0.15);
    ctx.lineTo(this.radius * 0.85, 0);
    ctx.lineTo(this.radius * 0.8, this.radius * 0.15);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    // Eye
    ctx.beginPath();
    ctx.arc(this.radius * 0.45, -this.radius * 0.28, this.radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.radius * 0.52, -this.radius * 0.28, this.radius * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
    // Draw active bubble shield aura around the player
    if (this.shieldActive) {
      ctx.save();
      ctx.shadowBlur = 20;
      ctx.shadowColor = CONFIG.COLORS.POWERUP_SHIELD;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 1.35, 0, Math.PI * 2);
      ctx.strokeStyle = CONFIG.COLORS.POWERUP_SHIELD;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Light glow fill
      ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
      ctx.fill();
      ctx.restore();
    }
  }
}
