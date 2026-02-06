<script>
  import { run, runInfo } from '../stores/runStore.js';
  import { highestStage } from '../stores/inventoryStore.js';
  import { game } from '../stores/gameStore.js';
  
  let selectedStage = 1;
  
  // Update selected stage when highest stage changes
  $: {
    const maxStage = $highestStage || 1;
    if (selectedStage > maxStage) {
      selectedStage = maxStage;
    }
  }
  
  function startRun() {
    run.startRun(selectedStage);
  }
  
  function stopRun() {
    run.completeRun();
    game.stop();
    game.reset();
  }
</script>

<div>
  <h3>Game Controls</h3>
  <table border="1" cellpadding="5" cellspacing="0">
    <tbody>
      <tr>
        <td><strong>Stage:</strong></td>
        <td>
          <select bind:value={selectedStage}>
            {#each Array(Math.max($highestStage || 1, 1)) as _, i}
              <option value={i + 1}>Stage {i + 1}</option>
            {/each}
          </select>
        </td>
      </tr>
      <tr>
        <td><strong>Status:</strong></td>
        <td>
          {#if $runInfo.isRunning}
            Running
          {:else if $runInfo.isCompleted}
            Completed
          {:else}
            Idle
          {/if}
        </td>
      </tr>
      <tr>
        <td colspan="2">
          {#if $runInfo.isRunning}
            <button on:click={stopRun}>Stop Run</button>
          {:else}
            <button on:click={startRun}>Start Run</button>
          {/if}
        </td>
      </tr>
    </tbody>
  </table>
</div>
