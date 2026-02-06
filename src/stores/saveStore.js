import { inventory } from './inventoryStore.js';
import { run } from './runStore.js';
import { get } from 'svelte/store';

const SAVE_KEY = 'm-e-ta-save';
const SAVE_VERSION = 1;

// Save data structure
function getSaveData() {
  return {
    version: SAVE_VERSION,
    timestamp: Date.now(),
    inventory: get(inventory),
    // Note: We typically don't save run state, but can if needed
    // run: get(run)
  };
}

// Create the save store
function createSaveStore() {
  return {
    // Save current game state
    save: () => {
      try {
        const saveData = getSaveData();
        const json = JSON.stringify(saveData);
        localStorage.setItem(SAVE_KEY, json);
        return true;
      } catch (error) {
        console.error('Failed to save game:', error);
        return false;
      }
    },
    
    // Load game state
    load: () => {
      try {
        const json = localStorage.getItem(SAVE_KEY);
        if (!json) {
          return false; // No save data
        }
        
        const saveData = JSON.parse(json);
        
        // Version check (for future compatibility)
        if (saveData.version !== SAVE_VERSION) {
          console.warn('Save version mismatch, may need migration');
        }
        
        // Restore inventory state
        if (saveData.inventory) {
          inventory.setState(saveData.inventory);
        }
        
        // Restore run state if present (optional)
        // if (saveData.run) {
        //   run.setState(saveData.run);
        // }
        
        return true;
      } catch (error) {
        console.error('Failed to load game:', error);
        return false;
      }
    },
    
    // Export save data as JSON string
    export: () => {
      const saveData = getSaveData();
      return JSON.stringify(saveData, null, 2);
    },
    
    // Import save data from JSON string
    import: (jsonString) => {
      try {
        const saveData = JSON.parse(jsonString);
        
        if (saveData.version !== SAVE_VERSION) {
          console.warn('Save version mismatch');
        }
        
        if (saveData.inventory) {
          inventory.setState(saveData.inventory);
        }
        
        // Save after import
        this.save();
        return true;
      } catch (error) {
        console.error('Failed to import save:', error);
        return false;
      }
    },
    
    // Check if save data exists
    hasSave: () => {
      return localStorage.getItem(SAVE_KEY) !== null;
    },
    
    // Delete save data
    delete: () => {
      try {
        localStorage.removeItem(SAVE_KEY);
        inventory.reset();
        run.reset();
        return true;
      } catch (error) {
        console.error('Failed to delete save:', error);
        return false;
      }
    }
  };
}

export const save = createSaveStore();

// Auto-save on inventory changes
let autoSaveTimeout;
inventory.subscribe(() => {
  // Debounce auto-save to avoid excessive writes
  clearTimeout(autoSaveTimeout);
  autoSaveTimeout = setTimeout(() => {
    save.save();
  }, 1000); // Save 1 second after last change
});
