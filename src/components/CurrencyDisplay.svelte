<script>
  import { currencies } from '../stores/inventoryStore.js';
</script>

<div>
  <h3>Currencies</h3>
  <table border="1" cellpadding="5" cellspacing="0">
    <tbody>
      <tr>
        <td><strong>Coins:</strong></td>
        <td>{$currencies.coins || 0}</td>
      </tr>
      <tr>
        <td><strong>Gems:</strong></td>
        <td>{$currencies.gems || 0}</td>
      </tr>
      <tr>
        <td><strong>Souls:</strong></td>
        <td>{$currencies.souls || 0}</td>
      </tr>
    </tbody>
  </table>
</div>
