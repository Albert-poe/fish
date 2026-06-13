 


// js/game.js
import { CONFIG } from './config.js';
import { Player } from './player.js';
import { EnemySpawner } from './enemy.js';
import { ParticleSystem } from './particles.js';
 class PowerupBubble {
  constructor(playerX, playerY) {
    this.type = CONFIG.POWERUP_TYPES[Math.floor(Math.random() * CONFIG.POWERUP_TYPES.length)];
    this.radius = 28;
    this.pulsePhase = Math.random() * Math.PI * 2;
    // Spawn localized in active camera zone
    const angle = Math.random() * Math.PI * 2;
    const dist = 400 + Math.random() * 500;
    this.x = playerX + Math.cos(angle) * dist;
    this.y = playerY + Math.sin(angle) * dist;
    // Clamp inside world boundaries
    this.x = Math.max(this.radius, Math.min(CONFIG.WORLD_WIDTH - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(CONFIG.WORLD_HEIGHT - this.radius, this.y));
    // Slow drift physics
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.pulsePhase += 0.05;
    // Simple bounds bounce
    if (this.x < this.radius || this.x > CONFIG.WORLD_WIDTH - this.radius) this.vx *= -1;
    if (this.y < this.radius || this.y > CONFIG.WORLD_HEIGHT - this.radius) this.vy *= -1;
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    const sizePulse = this.radius + Math.sin(this.pulsePhase) * 2.5;
    // Glowing outline
    ctx.shadowBlur = 18;
    ctx.shadowColor = this.type === 'shield' ? CONFIG.COLORS.POWERUP_SHIELD : CONFIG.COLORS.POWERUP_MULT;
    ctx.beginPath();
    ctx.arc(0, 0, sizePulse, 0, Math.PI * 2);
    ctx.strokeStyle = this.type === 'shield' ? CONFIG.COLORS.POWERUP_SHIELD : CONFIG.COLORS.POWERUP_MULT;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Bubble inner sheen
    const grad = ctx.createRadialGradient(-sizePulse * 0.2, -sizePulse * 0.2, 2, 0, 0, sizePulse);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    grad.addColorStop(0.3, this.type === 'shield' ? 'rgba(255, 215, 0, 0.15)' : 'rgba(0, 240, 255, 0.15)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.fillStyle = grad;
    ctx.fill();
    // Center icon/label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Outfit';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 0; // turn off shadow for text readability
    
    if (this.type === 'shield') {
      ctx.fillText('🛡️', 0, -2);
    } else {
      ctx.fillText('x2', 0, 0);
    }
    ctx.restore();
  }
}
class GameEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.player = new Player(CONFIG.WORLD_WIDTH / 2, CONFIG.WORLD_HEIGHT / 2);
    this.spawner = new EnemySpawner();
    this.particles = new ParticleSystem();
    
    this.powerups = [];
    this.powerupSpawnTimer = 0;
    this.cameraX = 0;
    this.cameraY = 0;
    this.state = 'start';
    
    this.screenMouseX = window.innerWidth / 2;
    this.screenMouseY = window.innerHeight / 2;
    // UI elements
    this.hudElement = document.getElementById('hud');
    this.scoreValue = document.getElementById('score-val');
    this.levelValue = document.getElementById('level-val');
    this.progressBar = document.getElementById('progress-bar-fill');
    this.boostFill = document.getElementById('boost-fill');
    // Overlays
    this.startScreen = document.getElementById('start-screen');
    this.gameoverScreen = document.getElementById('gameover-screen');
    this.victoryScreen = document.getElementById('victory-screen');
    this.pauseScreen = document.getElementById('pause-screen');
    this.screenShake = 0;
    this.maxShake = 16;
    this.initEvents();
    this.resizeCanvas();
  }
  initEvents() {
    window.addEventListener('mousemove', (e) => {
      this.screenMouseX = e.clientX;
      this.screenMouseY = e.clientY;
    });
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.screenMouseX = e.touches[0].clientX;
        this.screenMouseY = e.touches[0].clientY;
      }
    });
    window.addEventListener('mousedown', () => {
      if (this.state === 'playing') {
        this.player.triggerBoost();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.state === 'playing') {
          this.player.triggerBoost();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        this.togglePause();
      }
    });
    document.getElementById('btn-start').addEventListener('click', () => this.startGame());
    document.getElementById('btn-restart').addEventListener('click', () => this.startGame());
    document.getElementById('btn-victory-restart').addEventListener('click', () => this.startGame());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    const muteBtn = document.getElementById('btn-mute');
    muteBtn.addEventListener('click', () => {
       muteBtn.textContent = isMuted ? '🔇' : '🔊';
    });
    window.addEventListener('resize', () => this.resizeCanvas());
  }
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  startGame() {
     this.player.reset(CONFIG.WORLD_WIDTH / 2, CONFIG.WORLD_HEIGHT / 2);
    this.spawner.clear();
    this.particles.clear();
    this.powerups = [];
    this.powerupSpawnTimer = 0;
    this.screenShake = 0;
    this.cameraX = this.player.x - this.canvas.width / 2;
    this.cameraY = this.player.y - this.canvas.height / 2;
    this.state = 'playing';
    this.showScreen(null);
    this.hudElement.classList.add('visible');
  }
  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.showScreen(this.pauseScreen);
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.showScreen(null);
      }
  }
  triggerGameOver() {
    this.state = 'gameover';
    this.screenShake = this.maxShake;
     document.getElementById('final-score-val').textContent = this.player.score;
    document.getElementById('final-level-val').textContent = this.player.getLevelName();
    this.showScreen(this.gameoverScreen);
    this.hudElement.classList.remove('visible');
  }
  triggerVictory() {
    this.state = 'victory';
     document.getElementById('vic-score-val').textContent = this.player.score;
    this.showScreen(this.victoryScreen);
    this.hudElement.classList.remove('visible');
  }
  showScreen(screen) {
    this.startScreen.classList.remove('active');
    this.gameoverScreen.classList.remove('active');
    this.victoryScreen.classList.remove('active');
    this.pauseScreen.classList.remove('active');
    if (screen) {
      screen.classList.add('active');
    }
  }
  updateHUD() {
    this.scoreValue.textContent = this.player.score;
    this.levelValue.textContent = this.player.getLevelName();
    const currentTheme = CONFIG.VIBGYOR[this.player.levelIndex];
    this.levelValue.style.color = currentTheme.color;
    this.levelValue.style.textShadow = `0 0 10px ${currentTheme.glow}`;
    const req = this.player.getRequiredEat();
    const cur = this.player.eatenCount;
    const pct = Math.min((cur / req) * 100, 100);
    this.progressBar.style.width = `${pct}%`;
    this.progressBar.style.background = `linear-gradient(90deg, ${currentTheme.color}, ${currentTheme.accent})`;
    this.progressBar.style.boxShadow = `0 0 8px ${currentTheme.color}`;
    if (this.player.boostCooldownTimer > 0) {
      const ratio = 1 - (this.player.boostCooldownTimer / CONFIG.BOOST_COOLDOWN);
      this.boostFill.style.width = `${Math.max(0, ratio * 100)}%`;
      this.boostFill.classList.add('cooldown');
    } else {
      this.boostFill.style.width = '100%';
      this.boostFill.classList.remove('cooldown');
    }
  }
  checkCollisions() {
    const playerRadius = this.player.radius;
    // 1. Powerup Collision
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pw = this.powerups[i];
      const dist = Math.hypot(this.player.x - pw.x, this.player.y - pw.y);
      if (dist < playerRadius + pw.radius) {
        this.powerups.splice(i, 1);
         
        if (pw.type === 'shield') {
          this.player.activateShield();
          this.particles.spawnSplash(pw.x, pw.y, CONFIG.COLORS.POWERUP_SHIELD, 20);
        } else {
          this.player.activateMultiplier(2);
          this.particles.spawnSplash(pw.x, pw.y, CONFIG.COLORS.POWERUP_MULT, 20);
        }
      }
    }
    // 2. Enemy Collision
    for (let i = this.spawner.enemies.length - 1; i >= 0; i--) {
      const enemy = this.spawner.enemies[i];
      const dist = Math.hypot(this.player.x - enemy.x, this.player.y - enemy.y);
      if (dist < playerRadius + enemy.radius - 4) {
        if (enemy.isBoss) {
          // Boss collision
          if (this.player.levelIndex === 6 && this.player.eatenCount >= CONFIG.REQUIRED_EAT_PER_LEVEL - 1) {
            this.spawner.enemies.splice(i, 1);
            this.particles.spawnSplash(enemy.x, enemy.y, CONFIG.VIBGYOR[6].accent, 60);
            this.player.score += 2500;
            this.triggerVictory();
          } else {
            // Shield blocks death
            if (this.player.shieldActive) {
              this.player.shieldActive = false;
              enemy.vx *= -1.5; // bounce away
              enemy.vy *= -1.5;
              this.screenShake = 8;
             } else {
              this.triggerGameOver();
            }
          }
          return;
        }
        // Standard eat check: Player eats enemy if player level index >= enemy level index
        if (this.player.levelIndex >= enemy.level) {
          if (enemy.type === 'dodge' && enemy.isDashing) {
            enemy.vx *= -1.2;
            this.screenShake = 3;
            continue;
          }
          this.spawner.enemies.splice(i, 1);
           this.particles.spawnSplash(enemy.x, enemy.y, enemy.colorTheme.color, 18);
          this.player.eat(enemy.radius);
        } else {
          // Enemy eats player, unless player has shield active
          if (this.player.shieldActive) {
            this.player.shieldActive = false;
            enemy.vx *= -1.5; // bounce away
            enemy.vy *= -1.5;
            this.screenShake = 8;
           } else {
            this.triggerGameOver();
            return;
          }
        }
      }
    }
  }
  run() {
    const loop = () => {
      this.update();
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  update() {
    if (this.state !== 'playing') {
      this.particles.update(this.canvas.width, this.canvas.height);
      return;
    }
    if (this.screenShake > 0) {
      this.screenShake *= 0.9;
      if (this.screenShake < 0.2) this.screenShake = 0;
    }
    const worldMouseX = this.screenMouseX + this.cameraX;
    const worldMouseY = this.screenMouseY + this.cameraY;
    this.player.update(worldMouseX, worldMouseY, this.particles);
    this.spawner.update(this.player, this.particles);
    this.particles.update(this.canvas.width, this.canvas.height);
    // Spawning Power-ups
    this.powerupSpawnTimer += 1000 / CONFIG.FPS;
    if (this.powerups.length < CONFIG.MAX_POWERUPS && this.powerupSpawnTimer >= CONFIG.POWERUP_SPAWN_INTERVAL) {
      this.powerupSpawnTimer = 0;
      this.powerups.push(new PowerupBubble(this.player.x, this.player.y));
    }
    // Update Power-ups & Cull far away ones
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pw = this.powerups[i];
      pw.update();
      const dist = Math.hypot(pw.x - this.player.x, pw.y - this.player.y);
      if (dist > 1800) {
        this.powerups.splice(i, 1);
      }
    }
    // Camera follow (ease to center player)
    const targetCamX = this.player.x - this.canvas.width / 2;
    const targetCamY = this.player.y - this.canvas.height / 2;
    this.cameraX += (targetCamX - this.cameraX) * 0.1;
    this.cameraY += (targetCamY - this.cameraY) * 0.1;
    // Clamp camera
    this.cameraX = Math.max(0, Math.min(CONFIG.WORLD_WIDTH - this.canvas.width, this.cameraX));
    this.cameraY = Math.max(0, Math.min(CONFIG.WORLD_HEIGHT - this.canvas.height, this.cameraY));
    this.checkCollisions();
    this.updateHUD();
  }
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.save();
    if (this.screenShake > 0) {
      const dx = (Math.random() - 0.5) * this.screenShake;
      const dy = (Math.random() - 0.5) * this.screenShake;
      this.ctx.translate(dx, dy);
    }
    // Deep sea background
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    bgGrad.addColorStop(0, '#01030d');
    bgGrad.addColorStop(0.5, '#040b1e');
    bgGrad.addColorStop(1, '#08142a');
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    // Apply Camera Translation
    this.ctx.save();
    this.ctx.translate(-this.cameraX, -this.cameraY);
    // Grid backdrop
    this.ctx.strokeStyle = CONFIG.COLORS.GRID;
    this.ctx.lineWidth = 1;
    const gridSize = 160;
    this.ctx.beginPath();
    for (let x = 0; x <= CONFIG.WORLD_WIDTH; x += gridSize) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, CONFIG.WORLD_HEIGHT);
    }
    for (let y = 0; y <= CONFIG.WORLD_HEIGHT; y += gridSize) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CONFIG.WORLD_WIDTH, y);
    }
    this.ctx.stroke();
    // Map boundaries
    this.ctx.strokeStyle = CONFIG.COLORS.BORDER;
    this.ctx.lineWidth = 6;
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = CONFIG.COLORS.BORDER;
    this.ctx.strokeRect(0, 0, CONFIG.WORLD_WIDTH, CONFIG.WORLD_HEIGHT);
    this.ctx.shadowBlur = 0;
    // Draw bubbles
    this.particles.draw(this.ctx);
    // Draw active powerups
    for (const pw of this.powerups) {
      pw.draw(this.ctx);
    }
    // Draw active enemies
    this.spawner.draw(this.ctx);
    // Draw Player
    if (this.state === 'playing') {
      this.player.draw(this.ctx);
      // Draw score directly below the player (reference clone)
      this.ctx.save();
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
      this.ctx.fillStyle = '#ffcc00'; // Bold gold/yellow score text
      this.ctx.font = '800 16px Outfit';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(this.player.score.toLocaleString(), this.player.x, this.player.y + this.player.radius + 24);
      this.ctx.restore();
    }
    this.ctx.restore();
    this.ctx.restore();
  }
}
window.addEventListener('load', () => {
  const engine = new GameEngine();
  engine.run();
});

