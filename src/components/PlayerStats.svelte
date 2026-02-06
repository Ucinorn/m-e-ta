<script>
  import { player } from '../stores/gameStore.js';
  import { runInfo } from '../stores/runStore.js';
</script>

<div>
  <h3>Player Stats</h3>
  <table border="1" cellpadding="5" cellspacing="0">
    <tbody>
      <tr>
        <td><strong>HP:</strong></td>
        <td>{$player.health.toFixed(1)}/{$player.maxHealth.toFixed(1)}</td>
      </tr>
      <tr>
        <td><strong>Stage:</strong></td>
        <td>{$runInfo.stage}</td>
      </tr>
      <tr>
        <td><strong>Level:</strong></td>
        <td>{$runInfo.level}/5</td>
      </tr>
      <tr>
        <td><strong>Wave:</strong></td>
        <td>{$runInfo.wave}</td>
      </tr>
    </tbody>
  </table>
</div>
