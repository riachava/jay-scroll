<script>
	import { onMount } from 'svelte';
	import { LevelParser, LevelStorage } from '../levels/LevelParser';
	import { sampleLevelYAML } from '../levels/schema';

	let yamlContent = sampleLevelYAML;
	let parsedLevel = null;
	let savedLevels = [];
	let currentLevelId = null;
	let message = '';
	let messageType = 'success';

	onMount(() => {
		loadSavedLevels();
		parseYAML();
	});

	function loadSavedLevels() {
		savedLevels = LevelStorage.getAll();
	}

	function parseYAML() {
		parsedLevel = LevelParser.parse(yamlContent);
		message = '';
	}

	function handleInput() {
		// Debounce parsing
		clearTimeout(handleInput.timeout);
		handleInput.timeout = setTimeout(() => {
			parseYAML();
		}, 500);
	}

	function saveLevel() {
		if (!parsedLevel || !parsedLevel.valid) {
			message = 'Cannot save invalid level';
			messageType = 'error';
			return;
		}

		const id = currentLevelId || LevelStorage.generateId();
		const success = LevelStorage.save(id, parsedLevel.config.name, yamlContent);

		if (success) {
			currentLevelId = id;
			loadSavedLevels();
			message = `Level "${parsedLevel.config.name}" saved successfully!`;
			messageType = 'success';
		} else {
			message = 'Failed to save level';
			messageType = 'error';
		}
	}

	function loadLevel(id) {
		const level = LevelStorage.getById(id);
		if (level) {
			yamlContent = level.yaml;
			currentLevelId = id;
			parseYAML();
			message = `Loaded "${level.name}"`;
			messageType = 'success';
		}
	}

	function deleteLevel(id) {
		const level = savedLevels.find(l => l.id === id);
		if (level && confirm(`Delete level "${level.name}"?`)) {
			LevelStorage.delete(id);
			loadSavedLevels();
			if (currentLevelId === id) {
				currentLevelId = null;
			}
			message = 'Level deleted';
			messageType = 'success';
		}
	}

	function newLevel() {
		yamlContent = sampleLevelYAML;
		currentLevelId = null;
		parseYAML();
		message = 'New level created';
		messageType = 'success';
	}

	function clearMessage() {
		message = '';
	}
</script>

<div class="level-editor">
	<div class="editor-header">
		<h2>Level Editor</h2>
		<div class="actions">
			<button on:click={newLevel} class="btn-secondary">New Level</button>
			<button on:click={saveLevel} class="btn-primary" disabled={!parsedLevel?.valid}>
				Save Level
			</button>
		</div>
	</div>

	{#if message}
		<div class="message {messageType}" on:click={clearMessage}>
			{message}
			<span class="close">×</span>
		</div>
	{/if}

	<div class="editor-content">
		<div class="editor-panel">
			<div class="panel-header">
				<h3>YAML Editor</h3>
				<span class="hint">Edit level configuration in YAML format</span>
			</div>
			<textarea
				bind:value={yamlContent}
				on:input={handleInput}
				spellcheck="false"
				placeholder="Enter YAML configuration..."
			/>
		</div>

		<div class="preview-panel">
			<div class="panel-header">
				<h3>Preview</h3>
				{#if parsedLevel}
					<span class="status" class:valid={parsedLevel.valid} class:invalid={!parsedLevel.valid}>
						{parsedLevel.valid ? '✓ Valid' : '✗ Invalid'}
					</span>
				{/if}
			</div>

			{#if parsedLevel}
				{#if parsedLevel.valid}
					<div class="level-info">
						<h4>{parsedLevel.config.name}</h4>
						<div class="stats">
							<div class="stat">
								<span class="label">Platforms:</span>
								<span class="value">{parsedLevel.config.platforms.length}</span>
							</div>
							<div class="stat">
								<span class="label">Enemies:</span>
								<span class="value">{parsedLevel.config.enemies?.length || 0}</span>
							</div>
							<div class="stat">
								<span class="label">Bosses:</span>
								<span class="value">{parsedLevel.config.boss?.length || 0}</span>
							</div>
							<div class="stat">
								<span class="label">Collectibles:</span>
								<span class="value">{parsedLevel.config.collectibles?.length || 0}</span>
							</div>
						</div>
					</div>
				{:else}
					<div class="errors">
						<h4>Validation Errors:</h4>
						<ul>
							{#each parsedLevel.errors as error}
								<li>{error}</li>
							{/each}
						</ul>
					</div>
				{/if}
			{/if}
		</div>
	</div>

	<div class="saved-levels">
		<h3>Saved Levels</h3>
		{#if savedLevels.length === 0}
			<p class="empty">No saved levels yet.</p>
		{:else}
			<div class="levels-list">
				{#each savedLevels as level (level.id)}
					<div class="level-item" class:active={currentLevelId === level.id}>
						<button class="level-name" on:click={() => loadLevel(level.id)}>
							{level.name}
						</button>
						<button class="delete-btn" on:click={() => deleteLevel(level.id)}>
							Delete
						</button>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.level-editor {
		padding: 1.5rem;
		max-width: 1400px;
		margin: 0 auto;
	}

	.editor-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	h2 {
		margin: 0;
		color: #333;
	}

	.actions {
		display: flex;
		gap: 0.5rem;
	}

	.btn-primary,
	.btn-secondary {
		padding: 0.6rem 1.2rem;
		border: none;
		border-radius: 4px;
		font-size: 0.9rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.btn-primary {
		background: #4CAF50;
		color: white;
	}

	.btn-primary:hover:not(:disabled) {
		background: #45a049;
	}

	.btn-primary:disabled {
		background: #ccc;
		cursor: not-allowed;
	}

	.btn-secondary {
		background: #2196F3;
		color: white;
	}

	.btn-secondary:hover {
		background: #0b7dda;
	}

	.message {
		padding: 0.75rem 1rem;
		border-radius: 4px;
		margin-bottom: 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		cursor: pointer;
	}

	.message.success {
		background: #e8f5e9;
		color: #2e7d32;
		border: 1px solid #a5d6a7;
	}

	.message.error {
		background: #ffebee;
		color: #c62828;
		border: 1px solid #ef9a9a;
	}

	.close {
		font-size: 1.5rem;
		font-weight: bold;
		opacity: 0.6;
	}

	.editor-content {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-bottom: 2rem;
	}

	@media (max-width: 768px) {
		.editor-content {
			grid-template-columns: 1fr;
		}
	}

	.editor-panel,
	.preview-panel {
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 8px;
		overflow: hidden;
	}

	.panel-header {
		padding: 1rem;
		background: #f5f5f5;
		border-bottom: 1px solid #ddd;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.panel-header h3 {
		margin: 0;
		font-size: 1.1rem;
		color: #333;
	}

	.hint {
		font-size: 0.85rem;
		color: #666;
	}

	.status {
		padding: 0.25rem 0.75rem;
		border-radius: 4px;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.status.valid {
		background: #e8f5e9;
		color: #2e7d32;
	}

	.status.invalid {
		background: #ffebee;
		color: #c62828;
	}

	textarea {
		width: 100%;
		height: 500px;
		padding: 1rem;
		border: none;
		font-family: 'Courier New', monospace;
		font-size: 0.9rem;
		resize: vertical;
		background: #fafafa;
	}

	textarea:focus {
		outline: none;
		background: #fff;
	}

	.level-info,
	.errors {
		padding: 1.5rem;
	}

	.level-info h4,
	.errors h4 {
		margin: 0 0 1rem 0;
		color: #333;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1rem;
	}

	.stat {
		padding: 0.75rem;
		background: #f5f5f5;
		border-radius: 4px;
	}

	.stat .label {
		display: block;
		font-size: 0.85rem;
		color: #666;
		margin-bottom: 0.25rem;
	}

	.stat .value {
		display: block;
		font-size: 1.5rem;
		font-weight: bold;
		color: #333;
	}

	.errors ul {
		margin: 0;
		padding-left: 1.5rem;
		color: #c62828;
	}

	.errors li {
		margin-bottom: 0.5rem;
	}

	.saved-levels {
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 8px;
		padding: 1.5rem;
	}

	.saved-levels h3 {
		margin: 0 0 1rem 0;
		color: #333;
	}

	.empty {
		color: #888;
		font-style: italic;
	}

	.levels-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.level-item {
		display: flex;
		gap: 0.5rem;
		padding: 0.5rem;
		background: #f5f5f5;
		border-radius: 4px;
		transition: background 0.2s;
	}

	.level-item.active {
		background: #e3f2fd;
		border: 1px solid #2196F3;
	}

	.level-name {
		flex: 1;
		padding: 0.5rem 1rem;
		background: transparent;
		border: none;
		text-align: left;
		cursor: pointer;
		font-size: 0.9rem;
		color: #333;
		border-radius: 4px;
	}

	.level-name:hover {
		background: rgba(0, 0, 0, 0.05);
	}

	.delete-btn {
		padding: 0.5rem 1rem;
		background: #f44336;
		color: white;
		border: none;
		border-radius: 4px;
		cursor: pointer;
		font-size: 0.85rem;
		transition: background 0.2s;
	}

	.delete-btn:hover {
		background: #d32f2f;
	}
</style>

