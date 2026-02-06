import { writable, derived } from 'svelte/store';

// Currency types
export const CURRENCY_TYPES = {
  COINS: 'coins',
  GEMS: 'gems',
  SOULS: 'souls'
};

// Initial state
const initialState = {
  // Currency amounts indexed by currency type
  currencies: {
    [CURRENCY_TYPES.COINS]: 0,
    [CURRENCY_TYPES.GEMS]: 0,
    [CURRENCY_TYPES.SOULS]: 0
  },
  // Upgrade levels indexed by upgrade ID
  upgrades: {},
  // Unlock states for progression gates
  unlocks: {
    panels: [],
    features: []
  },
  // Highest stage reached
  highestStage: 1
};

// Create the writable store
function createInventoryStore() {
  const { subscribe, set, update } = writable(initialState);

  return {
    subscribe,
    
    // Reset to initial state
    reset: () => set(initialState),
    
    // Set entire state (used by save/load)
    setState: (state) => set(state),
    
    // Currency actions
    addCurrency: (type, amount) => {
      update(state => ({
        ...state,
        currencies: {
          ...state.currencies,
          [type]: (state.currencies[type] || 0) + amount
        }
      }));
    },
    
    spendCurrency: (type, amount) => {
      update(state => {
        const current = state.currencies[type] || 0;
        if (current < amount) {
          return state; // Not enough currency
        }
        return {
          ...state,
          currencies: {
            ...state.currencies,
            [type]: current - amount
          }
        };
      });
    },
    
    // Upgrade actions
    purchaseUpgrade: (upgradeId, cost) => {
      update(state => {
        const currentLevel = state.upgrades[upgradeId] || 0;
        return {
          ...state,
          upgrades: {
            ...state.upgrades,
            [upgradeId]: currentLevel + 1
          }
        };
      });
    },
    
    getUpgradeLevel: (upgradeId) => {
      let level = 0;
      update(state => {
        level = state.upgrades[upgradeId] || 0;
        return state;
      });
      return level;
    },
    
    // Unlock actions
    unlockPanel: (panelId) => {
      update(state => ({
        ...state,
        unlocks: {
          ...state.unlocks,
          panels: [...new Set([...state.unlocks.panels, panelId])]
        }
      }));
    },
    
    unlockFeature: (featureId) => {
      update(state => ({
        ...state,
        unlocks: {
          ...state.unlocks,
          features: [...new Set([...state.unlocks.features, featureId])]
        }
      }));
    },
    
    isUnlocked: (type, id) => {
      let unlocked = false;
      update(state => {
        if (type === 'panel') {
          unlocked = state.unlocks.panels.includes(id);
        } else if (type === 'feature') {
          unlocked = state.unlocks.features.includes(id);
        }
        return state;
      });
      return unlocked;
    },
    
    // Stage progression
    setHighestStage: (stage) => {
      update(state => ({
        ...state,
        highestStage: Math.max(state.highestStage, stage)
      }));
    }
  };
}

export const inventory = createInventoryStore();

// Derived stores for easy access
export const currencies = derived(inventory, $inventory => $inventory.currencies);
export const upgrades = derived(inventory, $inventory => $inventory.upgrades);
export const unlocks = derived(inventory, $inventory => $inventory.unlocks);
export const highestStage = derived(inventory, $inventory => $inventory.highestStage);
