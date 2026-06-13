// js/config.js

export const CONFIG = {
  // World Dimensions
  WORLD_WIDTH: 4000,
  WORLD_HEIGHT: 4000,

  // Physics & Mechanics
  FPS: 60,
  FRICTION: 0.98,
  BASE_SPEED: 3.5,
  BOOST_SPEED_MULTIPLIER: 1.8,
  BOOST_COOLDOWN: 1200, // ms
  BOOST_DURATION: 350,  // ms

  // Game Balance & Progression
  POINTS_PER_EAT: 15,
  REQUIRED_EAT_PER_LEVEL: 10,

  // Fixed size progression based strictly on LEVEL (0 to 6)
  LEVEL_SIZES: [
    18,  // Level 0 (Violet)
    25,  // Level 1 (Indigo)
    34,  // Level 2 (Blue)
    46,  // Level 3 (Green)
    60,  // Level 4 (Yellow)
    78,  // Level 5 (Orange)
    100  // Level 6 (Red / Apex)
  ],

  // Boss Size (Level 7)
  BOSS_SIZE: 200,

  // VIBGYOR Rainbow Colors mapping to Fish Levels (0-6)
  VIBGYOR: [
    { name: "Violet Abyss",   color: "#8b00ff", glow: "rgba(139, 0, 255, 0.4)",  accent: "#ff00ff" }, // L0
    { name: "Indigo Trench",  color: "#4b0082", glow: "rgba(75, 0, 130, 0.4)",   accent: "#00ffff" }, // L1
    { name: "Blue Reef",      color: "#0000ff", glow: "rgba(0, 0, 255, 0.4)",    accent: "#ff007f" }, // L2
    { name: "Green Shallows", color: "#00ff00", glow: "rgba(0, 255, 0, 0.4)",    accent: "#ffff00" }, // L3
    { name: "Yellow Waters",  color: "#ffff00", glow: "rgba(255, 255, 0, 0.4)",  accent: "#ff0055" }, // L4
    { name: "Orange Coast",   color: "#ff7f00", glow: "rgba(255, 127, 0, 0.4)",  accent: "#00ffcc" }, // L5
    { name: "Red Leviathan",  color: "#ff0000", glow: "rgba(255, 0, 0, 0.6)",    accent: "#ffd700" }  // L6
  ],

  // Enemy Spawning
  MAX_ENEMIES: 50,
  SPAWN_INTERVAL: 600, // ms
  ENEMY_MIN_SPEED: 1.2,
  ENEMY_MAX_SPEED: 4.5,
  
  // Predator Count Enforcements
  MIN_PREDATORS: 11, // Always keep at least 10 or 11 predators on the map

  // Dodging fish
  DODGE_CHANCE: 0.15,
  DODGE_DASH_MULTIPLIER: 3.5,

  // Collectible Powerup Bubbles
  POWERUP_SPAWN_INTERVAL: 6500, // ms
  MAX_POWERUPS: 6,
  POWERUP_TYPES: ['shield', 'multiplier', 'singularity'], // Added singularity bubble!
  SHIELD_DURATION: 8000,
  MULTIPLIER_DURATION: 7000,
  SINGULARITY_CHANCE: 0.15, // 15% of powerups spawned will be singularities

  // Global visual colors
  COLORS: {
    GRID: "rgba(0, 240, 255, 0.04)",
    BORDER: "rgba(0, 240, 255, 0.3)",
    BUBBLES: "rgba(255, 255, 255, 0.12)",
    DODGE_SHIELD: "rgba(224, 170, 255, 0.5)",
    POWERUP_SHIELD: "rgba(255, 215, 0, 0.6)",
    POWERUP_MULT: "rgba(0, 240, 255, 0.6)",
    POWERUP_SINGULARITY: "rgba(255, 0, 255, 0.7)"
  }
};
