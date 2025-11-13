<script>
	import { onMount } from 'svelte';
	import GameContainer from '$lib/components/GameContainer.svelte';
	import { LevelStorage } from '$lib/levels/LevelParser';
	import { sampleLevelYAML } from '$lib/levels/schema';

	let savedLevels = [];
	let selectedLevelYaml = null;
	let gameKey = 0; // Used to force re-render of game component
	let gameComponent;

	onMount(() => {
		savedLevels = LevelStorage.getAll();
	});

	function startGame(yaml) {
		selectedLevelYaml = yaml;
		gameKey += 1; // Force new game instance
	}

	function startSampleLevel() {
		startGame(sampleLevelYAML);
	}

	function startSavedLevel(id) {
		const level = LevelStorage.getById(id);
		if (level) {
			startGame(level.yaml);
		}
	}
</script>

<svelte:head>
	<title>Jay Scroll - Side Scrolling Game</title>
</svelte:head>

<div class="home-page">
	{#if selectedLevelYaml}
		<div class="game-section">
			<button class="back-button" on:click={() => { selectedLevelYaml = null; gameKey += 1; }}>
				← Back to Menu
			</button>
			{#key gameKey}
				<GameContainer bind:this={gameComponent} levelYaml={selectedLevelYaml} />
			{/key}
		</div>
	{:else}
		<div class="menu-section">
			<header class="hero">
				<h1 class="title">Jay Scroll</h1>
				<p class="subtitle">Create Your Own Side-Scrolling Adventure</p>
			</header>

			<div class="content-grid">
				<section class="card">
					<h2>Quick Start</h2>
					<p>Jump right into a sample level and start playing!</p>
					<button class="btn-primary" on:click={startSampleLevel}>
						Play Sample Level
					</button>
				</section>

				<section class="card">
					<h2>Your Levels</h2>
					{#if savedLevels.length === 0}
						<p class="empty-message">No saved levels yet.</p>
						<p class="hint">Create one in the Level Editor!</p>
					{:else}
						<ul class="level-list">
							{#each savedLevels as level (level.id)}
								<li>
									<button class="level-button" on:click={() => startSavedLevel(level.id)}>
										<span class="level-name">{level.name}</span>
										<span class="play-icon">▶</span>
									</button>
								</li>
							{/each}
						</ul>
					{/if}
				</section>

				<section class="card">
					<h2>Getting Started</h2>
					<ol class="steps">
						<li>
							<strong>Upload Images</strong>
							<p>Add your own characters and enemies in the Image Gallery</p>
						</li>
						<li>
							<strong>Create Levels</strong>
							<p>Design levels using YAML in the Level Editor</p>
						</li>
						<li>
							<strong>Play!</strong>
							<p>Test your creations and share them with friends</p>
						</li>
					</ol>
					<div class="button-group">
						<a href="/gallery" class="btn-secondary">Image Gallery</a>
						<a href="/editor" class="btn-secondary">Level Editor</a>
					</div>
				</section>

				<section class="card controls">
					<h2>Controls</h2>
					<div class="control-list">
						<div class="control">
							<kbd>← →</kbd> or <kbd>A D</kbd>
							<span>Move Left/Right</span>
						</div>
						<div class="control">
							<kbd>↑</kbd> or <kbd>W</kbd> or <kbd>Space</kbd>
							<span>Jump</span>
						</div>
						<div class="control">
							<span class="tip">💡 Jump on enemies to defeat them!</span>
						</div>
					</div>
				</section>
			</div>
		</div>
	{/if}
</div>

<style>
	.home-page {
		min-height: calc(100vh - 60px);
		background: linear-gradient(to bottom, #667eea 0%, #764ba2 100%);
		padding: 2rem;
	}

	.game-section {
		max-width: 900px;
		margin: 0 auto;
	}

	.back-button {
		margin-bottom: 1rem;
		padding: 0.75rem 1.5rem;
		background: white;
		color: #667eea;
		border: none;
		border-radius: 4px;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
	}

	.back-button:hover {
		transform: translateX(-4px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
	}

	.menu-section {
		max-width: 1200px;
		margin: 0 auto;
	}

	.hero {
		text-align: center;
		margin-bottom: 3rem;
		color: white;
	}

	.title {
		font-size: 4rem;
		margin: 0 0 1rem 0;
		text-shadow: 4px 4px 8px rgba(0, 0, 0, 0.3);
		font-weight: bold;
	}

	.subtitle {
		font-size: 1.5rem;
		margin: 0;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	}

	.content-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 2rem;
	}

	.card {
		background: white;
		border-radius: 12px;
		padding: 2rem;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
	}

	.card h2 {
		margin: 0 0 1rem 0;
		color: #333;
		font-size: 1.5rem;
	}

	.card p {
		margin: 0 0 1rem 0;
		color: #666;
	}

	.btn-primary,
	.btn-secondary {
		display: inline-block;
		padding: 0.75rem 1.5rem;
		border: none;
		border-radius: 8px;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		text-decoration: none;
		text-align: center;
	}

	.btn-primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		width: 100%;
	}

	.btn-primary:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
	}

	.btn-secondary {
		background: #f0f0f0;
		color: #667eea;
		border: 2px solid #667eea;
	}

	.btn-secondary:hover {
		background: #667eea;
		color: white;
	}

	.button-group {
		display: flex;
		gap: 1rem;
		margin-top: 1rem;
	}

	.empty-message {
		color: #999;
		font-style: italic;
	}

	.hint {
		font-size: 0.9rem;
		color: #666;
	}

	.level-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.level-list li {
		margin-bottom: 0.5rem;
	}

	.level-button {
		width: 100%;
		padding: 1rem;
		background: #f8f9fa;
		border: 2px solid #e9ecef;
		border-radius: 8px;
		cursor: pointer;
		display: flex;
		justify-content: space-between;
		align-items: center;
		transition: all 0.2s;
		font-size: 1rem;
	}

	.level-button:hover {
		background: #667eea;
		color: white;
		border-color: #667eea;
		transform: translateX(4px);
	}

	.level-name {
		font-weight: 600;
	}

	.play-icon {
		font-size: 1.2rem;
	}

	.steps {
		padding-left: 1.5rem;
		margin: 1rem 0;
	}

	.steps li {
		margin-bottom: 1rem;
	}

	.steps strong {
		color: #667eea;
		display: block;
		margin-bottom: 0.25rem;
	}

	.steps p {
		margin: 0;
		font-size: 0.9rem;
	}

	.controls {
		grid-column: 1 / -1;
	}

	.control-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.control {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	kbd {
		padding: 0.4rem 0.8rem;
		background: #f8f9fa;
		border: 2px solid #dee2e6;
		border-radius: 4px;
		font-family: monospace;
		font-weight: bold;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	}

	.tip {
		color: #667eea;
		font-weight: 600;
	}

	@media (max-width: 768px) {
		.title {
			font-size: 2.5rem;
		}

		.subtitle {
			font-size: 1.2rem;
		}

		.content-grid {
			grid-template-columns: 1fr;
		}

		.controls {
			grid-column: 1;
		}
	}
</style>

