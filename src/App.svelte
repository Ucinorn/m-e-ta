<script>
  import { onMount } from 'svelte';
  import { save } from './stores/saveStore.js';
  import { unlocks } from './stores/inventoryStore.js';
  
  import GameArea from './components/GameArea.svelte';
  import UpgradePanel from './components/UpgradePanel.svelte';
  import CurrencyDisplay from './components/CurrencyDisplay.svelte';
  import PlayerStats from './components/PlayerStats.svelte';
  import GameControls from './components/GameControls.svelte';

  // Load save data on mount
  onMount(() => {
    save.load();
  });
</script>

<table border="1" cellpadding="10" cellspacing="0" style="width: 100%; height: 100vh; border-collapse: collapse;">
  <tbody>
    <tr>
      <!-- First column: Game Controls, Game, Player Stats, and Currencies -->
      <td valign="top" style="width: 350px; max-width: 350px; vertical-align: top;">
        <GameControls />
        <hr>
        <GameArea />
        <hr>
        <PlayerStats />
        <hr>
        <CurrencyDisplay />
      </td>

      <!-- Subsequent columns: Upgrade panels -->
      <td valign="top" style="width: 350px; max-width: 350px; vertical-align: top;">
        <UpgradePanel 
          panelId="upgrades1" 
          title="Upgrades"
          unlocked={$unlocks.panels?.includes('upgrades1') || false}
        />
      </td>

      <td valign="top" style="width: 350px; max-width: 350px; vertical-align: top;">
        <UpgradePanel 
          panelId="upgrades2" 
          title="Upgrades"
          unlocked={$unlocks.panels?.includes('upgrades2') || false}
        />
      </td>

      <td valign="top" style="width: 350px; max-width: 350px; vertical-align: top;">
        <UpgradePanel 
          panelId="upgrades3" 
          title="Upgrades"
          unlocked={$unlocks.panels?.includes('upgrades3') || false}
        />
      </td>

      <td valign="top" style="width: 350px; max-width: 350px; vertical-align: top;">
        <UpgradePanel 
          panelId="upgrades4" 
          title="Upgrades"
          unlocked={$unlocks.panels?.includes('upgrades4') || false}
        />
      </td>
    </tr>
  </tbody>
</table>
