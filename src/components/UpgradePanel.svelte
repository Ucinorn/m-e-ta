<script>
  // Upgrade panel component
  /** @type {string} */
  export let panelId = '';
  export let title = 'Upgrade Panel';
  export let unlocked = false;
</script>

{#if unlocked}
  <div>
    <h3>{title}</h3>
    <p>Upgrade options will appear here</p>
  </div>
{:else}
  <div>
    <p><em>Locked</em></p>
  </div>
{/if}
