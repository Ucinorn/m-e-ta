<script>
  import { onMount, onDestroy } from 'svelte';
  import { game, player, enemies, projectiles, gameRunning } from '../stores/gameStore.js';
  import { run } from '../stores/runStore.js';
  import { get } from 'svelte/store';

  let gameLoopInterval = null;

  // Start/stop game loop based on run state
  run.subscribe($run => {
    if ($run.isRunning && !get(gameRunning)) {
      game.start();
      startGameLoop();
    } else if (!$run.isRunning && get(gameRunning)) {
      game.stop();
      stopGameLoop();
    }
  });

  function startGameLoop() {
    if (gameLoopInterval) {
      clearInterval(gameLoopInterval);
    }
    // Run at 10 ticks per second (100ms interval)
    gameLoopInterval = setInterval(() => {
      if (get(gameRunning)) {
        game.tick();
      }
    }, 100);
  }

  function stopGameLoop() {
    if (gameLoopInterval) {
      clearInterval(gameLoopInterval);
      gameLoopInterval = null;
    }
  }

  onMount(() => {
    // Start loop if game is already running
    if (get(gameRunning)) {
      startGameLoop();
    }
  });

  onDestroy(() => {
    stopGameLoop();
  });

  // ASCII rendering constants
  const GAME_WIDTH = 400;
  const GAME_HEIGHT = 300;
  const CELL_WIDTH = 20;
  const CELL_HEIGHT = 15;
  const COLS = Math.floor(GAME_WIDTH / CELL_WIDTH);
  const ROWS = Math.floor(GAME_HEIGHT / CELL_HEIGHT);
  const ROAD_Y = Math.floor(ROWS / 2); // Road in the middle row

  // Render ASCII game area
  function getCellContent(row, col) {
    const x = col * CELL_WIDTH;
    const y = row * CELL_HEIGHT;
    
    // Check for player
    const playerCol = Math.floor($player.x / CELL_WIDTH);
    const playerRow = Math.floor($player.y / CELL_HEIGHT);
    if (col === playerCol && row === playerRow) {
      return { type: 'player', char: '>' };
    }
    
    // Check for enemies
    for (const enemy of $enemies) {
      const enemyCol = Math.floor(enemy.x / CELL_WIDTH);
      const enemyRow = Math.floor(enemy.y / CELL_HEIGHT);
      if (col === enemyCol && row === enemyRow) {
        return { 
          type: 'enemy', 
          char: 'E',
          damageTicks: enemy.damageTicks || 0,
          isDead: enemy.isDead || false,
          deathTicks: enemy.deathTicks || 0
        };
      }
    }
    
    // Road
    if (row === ROAD_Y) {
      return { type: 'road', char: '_' };
    }
    
    return { type: 'empty', char: ' ' };
  }
</script>

<div class="game-area">
  <pre class="game-area-content">
    {#each Array(ROWS) as _, rowIndex}
      {#each Array(COLS) as _, colIndex}
        {@const cell = getCellContent(rowIndex, colIndex)}
        {#if cell.type === 'player'}
          <span style="color: #0ff;">{cell.char}</span>
        {:else if cell.type === 'enemy'}
          {#if cell.isDead}
            {@const fade = cell.deathTicks / 30}
            <span style="color: rgb({Math.floor(139 * fade)}, 0, 0);">
              {cell.char}
            </span>
          {:else if cell.damageTicks > 0}
            <span style="color: #f00;">{cell.char}</span>
          {:else}
            <span style="color: #fff;">{cell.char}</span>
          {/if}
        {:else if cell.type === 'road'}
          <span style="color: #888;">{cell.char}</span>
        {:else}
          {cell.char}
        {/if}
      {/each}
      {'\n'}
    {/each}
  </pre>
  <p>HP: {$player.health.toFixed(1)}/{$player.maxHealth} | Enemies: {$enemies.length} | Projectiles: {$projectiles.length}</p>
</div>
