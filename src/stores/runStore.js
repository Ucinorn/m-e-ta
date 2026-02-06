import { writable, derived } from 'svelte/store';
import { inventory } from './inventoryStore.js';

// Initial run state
const initialState = {
  // Current wave/level number (1-5 per stage)
  currentLevel: 1,
  // Current stage number
  currentStage: 1,
  // Run completion status
  isRunning: false,
  // Run completed status
  isCompleted: false,
  // Wave number within current level
  currentWave: 1,
  // Gameplay state
  enemies: [],
  projectiles: [],
  // Player position (will be used in gameplay)
  playerPosition: { x: 0, y: 0 }
};

// Base player stats
const BASE_STATS = {
  health: 100,
  damage: 10,
  fireRate: 1, // shots per second
  moveSpeed: 50, // pixels per second
  range: 200 // pixels
};

// Create the writable store
function createRunStore() {
  const { subscribe, set, update } = writable(initialState);

  return {
    subscribe,
    
    // Start a new run
    startRun: (stage = 1) => {
      set({
        ...initialState,
        currentStage: stage,
        currentLevel: 1,
        currentWave: 1,
        isRunning: true,
        isCompleted: false
      });
    },
    
    // Reset run state
    reset: () => set(initialState),
    
    // Set entire state (used by save/load if needed)
    setState: (state) => set(state),
    
    // Level/wave progression
    nextWave: () => {
      update(state => ({
        ...state,
        currentWave: state.currentWave + 1
      }));
    },
    
    nextLevel: () => {
      update(state => {
        const newLevel = state.currentLevel + 1;
        // After 5 levels, move to next stage
        if (newLevel > 5) {
          return {
            ...state,
            currentLevel: 1,
            currentStage: state.currentStage + 1,
            currentWave: 1
          };
        }
        return {
          ...state,
          currentLevel: newLevel,
          currentWave: 1
        };
      });
    },
    
    // Complete the run
    completeRun: () => {
      update(state => {
        const finalStage = state.currentStage;
        inventory.setHighestStage(finalStage);
        return {
          ...state,
          isRunning: false,
          isCompleted: true
        };
      });
    },
    
    // Gameplay state updates
    setEnemies: (enemies) => {
      update(state => ({ ...state, enemies }));
    },
    
    setProjectiles: (projectiles) => {
      update(state => ({ ...state, projectiles }));
    },
    
    setPlayerPosition: (position) => {
      update(state => ({ ...state, playerPosition: position }));
    }
  };
}

export const run = createRunStore();

// Derived store for player stats (base stats + upgrades)
export const playerStats = derived(
  [run, inventory],
  ([$run, $inventory]) => {
    // Get upgrade levels
    const damageLevel = $inventory.upgrades.damage || 0;
    const healthLevel = $inventory.upgrades.health || 0;
    const fireRateLevel = $inventory.upgrades.fireRate || 0;
    const moveSpeedLevel = $inventory.upgrades.moveSpeed || 0;
    const rangeLevel = $inventory.upgrades.range || 0;
    
    // Calculate stats with upgrades (simple linear scaling for now)
    return {
      health: BASE_STATS.health + (healthLevel * 10),
      damage: BASE_STATS.damage + (damageLevel * 5),
      fireRate: BASE_STATS.fireRate + (fireRateLevel * 0.1),
      moveSpeed: BASE_STATS.moveSpeed + (moveSpeedLevel * 5),
      range: BASE_STATS.range + (rangeLevel * 20)
    };
  }
);

// Derived store for current run info
export const runInfo = derived(
  run,
  $run => ({
    stage: $run.currentStage,
    level: $run.currentLevel,
    wave: $run.currentWave,
    isRunning: $run.isRunning,
    isCompleted: $run.isCompleted
  })
);
