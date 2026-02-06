import { writable, derived } from 'svelte/store';
import { run, playerStats } from './runStore.js';
import { get } from 'svelte/store';

// Game constants
const GAME_WIDTH = 400;
const GAME_HEIGHT = 300;
const PLAYER_START_X = 50;
const PLAYER_START_Y = GAME_HEIGHT / 2;
const TICK_INTERVAL = 100; // 100ms = 10 ticks per second

// Game state
const initialState = {
  // Player state
  player: {
    x: PLAYER_START_X,
    y: PLAYER_START_Y,
    health: 1,
    maxHealth: 1
  },
  // Enemies array: { id, x, y, health, maxHealth, speed, damageTicks, isDead, deathTicks }
  enemies: [],
  // Projectiles array: { id, x, y, vx, vy, damage }
  projectiles: [],
  // Game loop state
  isRunning: false,
  tickCount: 0,
  enemyIdCounter: 0,
  projectileIdCounter: 0,
  spawnTimer: 0,
  spawnInterval: 20 // Spawn enemy every 20 ticks (2 seconds at 10 ticks/sec)
};

// Create the game store
function createGameStore() {
  const { subscribe, set, update } = writable(initialState);

  return {
    subscribe,
    
    // Start the game
    start: () => {
      set({
        ...initialState,
        player: {
          x: PLAYER_START_X,
          y: PLAYER_START_Y,
          health: 1,
          maxHealth: 1
        },
        isRunning: true,
        tickCount: 0
      });
    },
    
    // Stop the game
    stop: () => {
      update(state => ({ ...state, isRunning: false }));
    },
    
    // Reset game state
    reset: () => {
      set(initialState);
    },
    
    // Update game state (called from game loop - runs at 10 ticks per second)
    tick: () => {
      update(state => {
        if (!state.isRunning) return state;
        
        const stats = get(playerStats);
        let newState = { ...state };
        newState.tickCount++;
        
        // Delta time is always 100ms (0.1 seconds) for 10 ticks per second
        const deltaTime = TICK_INTERVAL;
        
        // Update player position (move right at constant rate)
        newState.player.x += (stats.moveSpeed * deltaTime) / 1000;
        
        // Update player max health from stats (but keep current health)
        // For now, HP is fixed at 1
        newState.player.maxHealth = 1;
        if (newState.player.health > 1) {
          newState.player.health = 1;
        }
        
        // Spawn enemies (based on tick count)
        newState.spawnTimer++;
        if (newState.spawnTimer >= newState.spawnInterval) {
          newState.spawnTimer = 0;
          newState = spawnEnemy(newState);
        }
        
        // Update enemies (move towards player, update damage/death states)
        newState.enemies = newState.enemies.map(enemy => {
          // Update damage tick counter (fade red effect)
          let damageTicks = (enemy.damageTicks || 0) > 0 ? enemy.damageTicks - 1 : 0;
          
          // Check if enemy just died
          let isDead = enemy.isDead || false;
          let deathTicks = enemy.deathTicks || 0;
          
          if (enemy.health <= 0 && !isDead) {
            isDead = true;
            deathTicks = 30; // Fade over 30 ticks (3 seconds)
          }
          
          // Update death fade
          if (isDead) {
            deathTicks = Math.max(0, deathTicks - 1);
          }
          
          // Only move if not dead
          if (!isDead) {
            const dx = newState.player.x - enemy.x;
            const dy = newState.player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
              const moveX = (dx / distance) * enemy.speed * (deltaTime / 1000);
              const moveY = (dy / distance) * enemy.speed * (deltaTime / 1000);
              
              return {
                ...enemy,
                x: enemy.x + moveX,
                y: enemy.y + moveY,
                distance: distance,
                damageTicks: damageTicks,
                isDead: isDead,
                deathTicks: deathTicks
              };
            }
          }
          
          return {
            ...enemy,
            distance: enemy.distance || 0,
            damageTicks: damageTicks,
            isDead: isDead,
            deathTicks: deathTicks
          };
        });
        
        // Remove dead enemies after fade completes
        newState.enemies = newState.enemies.filter(e => !e.isDead || e.deathTicks > 0);
        
        // Player shooting (based on fire rate)
        const runState = get(run);
        const shotsPerTick = stats.fireRate / 10; // Convert shots/sec to shots/tick (10 ticks/sec)
        
        // Fire if we should shoot this tick
        if (newState.tickCount % Math.max(1, Math.floor(10 / stats.fireRate)) === 0) {
          // Find nearest enemy to shoot at
          if (newState.enemies.length > 0) {
            const nearestEnemy = newState.enemies.reduce((nearest, enemy) => {
              const dist = Math.sqrt(
                Math.pow(newState.player.x - enemy.x, 2) + 
                Math.pow(newState.player.y - enemy.y, 2)
              );
              const nearestDist = Math.sqrt(
                Math.pow(newState.player.x - nearest.x, 2) + 
                Math.pow(newState.player.y - nearest.y, 2)
              );
              return dist < nearestDist ? enemy : nearest;
            });
            
            // Create projectile towards nearest enemy
            const dx = nearestEnemy.x - newState.player.x;
            const dy = nearestEnemy.y - newState.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0 && distance <= stats.range) {
              const speed = 300; // pixels per second
              newState.projectiles.push({
                id: newState.projectileIdCounter++,
                x: newState.player.x,
                y: newState.player.y,
                vx: (dx / distance) * speed,
                vy: (dy / distance) * speed,
                damage: stats.damage
              });
            }
          }
        }
        
        // Update projectiles
        newState.projectiles = newState.projectiles.map(projectile => ({
          ...projectile,
          x: projectile.x + (projectile.vx * deltaTime / 1000),
          y: projectile.y + (projectile.vy * deltaTime / 1000)
        }));
        
        // Remove projectiles that are off screen
        newState.projectiles = newState.projectiles.filter(p => 
          p.x >= 0 && p.x <= GAME_WIDTH && p.y >= 0 && p.y <= GAME_HEIGHT
        );
        
        // Collision detection: projectiles vs enemies
        newState.projectiles = newState.projectiles.filter(projectile => {
          const hitEnemy = newState.enemies.find(enemy => {
            const dist = Math.sqrt(
              Math.pow(projectile.x - enemy.x, 2) + 
              Math.pow(projectile.y - enemy.y, 2)
            );
            return dist < 10; // Hit radius
          });
          
          if (hitEnemy) {
            hitEnemy.health -= projectile.damage;
            hitEnemy.damageTicks = 5; // Show red for 5 ticks (0.5 seconds)
            return false; // Remove projectile
          }
          return true; // Keep projectile
        });
        
        // Collision detection: enemies vs player
        let playerHealth = newState.player.health;
        newState.enemies.forEach(enemy => {
          const dist = Math.sqrt(
            Math.pow(newState.player.x - enemy.x, 2) + 
            Math.pow(newState.player.y - enemy.y, 2)
          );
          if (dist < 15) { // Collision radius
            playerHealth -= 0.1 * (deltaTime / 1000); // Damage over time
            if (playerHealth < 0) {
              playerHealth = 0;
            }
          }
        });
        newState.player.health = playerHealth;
        
        return newState;
      });
    }
  };
}

// Helper function to spawn an enemy
function spawnEnemy(state) {
  const runState = get(run);
  const waveMultiplier = 1 + (runState.currentWave - 1) * 0.2; // 20% stronger per wave
  
  // Spawn from random edge
  const side = Math.floor(Math.random() * 4);
  let x, y;
  
  switch (side) {
    case 0: // Top
      x = Math.random() * GAME_WIDTH;
      y = -20;
      break;
    case 1: // Right
      x = GAME_WIDTH + 20;
      y = Math.random() * GAME_HEIGHT;
      break;
    case 2: // Bottom
      x = Math.random() * GAME_WIDTH;
      y = GAME_HEIGHT + 20;
      break;
    case 3: // Left
      x = -20;
      y = Math.random() * GAME_HEIGHT;
      break;
  }
  
  state.enemies.push({
    id: state.enemyIdCounter++,
    x,
    y,
    health: 10 * waveMultiplier,
    maxHealth: 10 * waveMultiplier,
    speed: 30 * waveMultiplier,
    distance: 0,
    damageTicks: 0,
    isDead: false,
    deathTicks: 0
  });
  
  return state;
}

export const game = createGameStore();

// Derived stores
export const player = derived(game, $game => $game.player);
export const enemies = derived(game, $game => $game.enemies);
export const projectiles = derived(game, $game => $game.projectiles);
export const gameRunning = derived(game, $game => $game.isRunning);
