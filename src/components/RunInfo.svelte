<script>
  import { runInfo } from '../stores/runStore.js';
  import { highestStage } from '../stores/inventoryStore.js';
</script>

<div class="run-info">
  <h3>Run Info</h3>
  <div class="info-item">
    <span class="label">Stage:</span>
    <span class="value">{$runInfo.stage}</span>
  </div>
  <div class="info-item">
    <span class="label">Level:</span>
    <span class="value">{$runInfo.level}/5</span>
  </div>
  <div class="info-item">
    <span class="label">Wave:</span>
    <span class="value">{$runInfo.wave}</span>
  </div>
  <div class="info-item">
    <span class="label">Highest Stage:</span>
    <span class="value">{$highestStage}</span>
  </div>
  <div class="status">
    {#if $runInfo.isRunning}
      <span class="running">Running</span>
    {:else if $runInfo.isCompleted}
      <span class="completed">Completed</span>
    {:else}
      <span class="idle">Idle</span>
    {/if}
  </div>
</div>

<style>
  .run-info {
    background: #2a2a2a;
    border: 2px solid #444;
    border-radius: 8px;
    padding: 1rem;
    min-width: 200px;
  }

  h3 {
    margin: 0 0 0.75rem 0;
    font-size: 1rem;
    color: #fff;
  }

  .info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;
    color: #aaa;
    font-size: 0.9rem;
  }

  .label {
    font-weight: 500;
  }

  .value {
    color: #4a9;
    font-weight: 600;
  }

  .status {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #444;
    text-align: center;
  }

  .running {
    color: #4a9;
    font-weight: 600;
  }

  .completed {
    color: #9a4;
    font-weight: 600;
  }

  .idle {
    color: #888;
    font-weight: 600;
  }
</style>
