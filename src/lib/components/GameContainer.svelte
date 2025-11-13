<script>
	import { onMount, onDestroy } from 'svelte';

	export let levelYaml = null;
	export let width = 800;
	export let height = 600;

	let gameContainer;
	let gameManager = null;
	let containerId = `game-container-${Date.now()}`;

	onMount(async () => {
		// Dynamically import GameManager only on client side
		const { GameManager } = await import('../game/GameManager');
		
		// Initialize game
		gameManager = new GameManager({
			parent: containerId,
			width,
			height
		});

		// Start with specific level if provided
		if (levelYaml) {
			setTimeout(() => {
				gameManager?.startLevel(levelYaml);
			}, 100);
		}
	});

	onDestroy(() => {
		// Clean up game instance
		if (gameManager) {
			gameManager.destroy();
		}
	});

	export function startLevel(yaml) {
		if (gameManager) {
			gameManager.startLevel(yaml);
		}
	}
</script>

<div class="game-wrapper">
	<div id={containerId} bind:this={gameContainer} class="game-container"></div>
</div>

<style>
	.game-wrapper {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 2rem;
		background: #000;
		border-radius: 8px;
	}

	.game-container {
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
		border-radius: 4px;
		overflow: hidden;
	}

	.game-container :global(canvas) {
		display: block;
		border-radius: 4px;
	}
</style>

