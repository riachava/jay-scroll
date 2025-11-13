<script>
	import { onMount } from 'svelte';
	import { imageStore } from '../stores/imageStore';

	export let filterType = 'all';

	let allImages = [];
	let confirmDelete = null;

	onMount(() => {
		imageStore.load();
	});

	imageStore.subscribe(value => {
		allImages = value;
	});

	// Reactive filtering based on filterType
	$: images = filterType === 'all' 
		? allImages 
		: allImages.filter(img => img.type === filterType);

	function handleDelete(id) {
		if (confirmDelete === id) {
			imageStore.remove(id);
			confirmDelete = null;
		} else {
			confirmDelete = id;
			// Reset confirmation after 3 seconds
			setTimeout(() => {
				if (confirmDelete === id) {
					confirmDelete = null;
				}
			}, 3000);
		}
	}

	function formatDate(timestamp) {
		return new Date(timestamp).toLocaleDateString();
	}

	function formatSize(width, height) {
		return `${width} × ${height}`;
	}
</script>

<div class="image-gallery">
	<div class="gallery-header">
		<h3>Image Gallery</h3>
		<div class="filter">
			<label for="filter-type">
				Filter:
				<select id="filter-type" bind:value={filterType}>
					<option value="all">All Types</option>
					<option value="player">Player</option>
					<option value="enemy">Enemy</option>
					<option value="boss">Boss</option>
					<option value="platform">Platform</option>
					<option value="background">Background</option>
				</select>
			</label>
		</div>
	</div>

	{#if images.length === 0}
		<div class="empty-state">
			<p>No images uploaded yet.</p>
			<p class="hint">Upload some images to get started!</p>
		</div>
	{:else}
		<div class="gallery-grid">
			{#each images as image (image.id)}
				<div class="gallery-item">
					<div class="image-container">
						<img src={image.data} alt={image.name} />
					</div>
					<div class="image-info">
						<h4>{image.name}</h4>
						<div class="meta">
							<span class="type">{image.type}</span>
							<span class="size">{formatSize(image.width, image.height)}</span>
						</div>
						<div class="date">{formatDate(image.createdAt)}</div>
					</div>
					<div class="actions">
						<button
							class="delete-btn"
							class:confirm={confirmDelete === image.id}
							on:click={() => handleDelete(image.id)}
						>
							{confirmDelete === image.id ? 'Click to Confirm' : 'Delete'}
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.image-gallery {
		padding: 1.5rem;
		background: #fff;
		border-radius: 8px;
	}

	.gallery-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	h3 {
		margin: 0;
		color: #333;
	}

	.filter select {
		margin-left: 0.5rem;
		padding: 0.5rem;
		border: 1px solid #ccc;
		border-radius: 4px;
		font-size: 0.9rem;
	}

	.empty-state {
		text-align: center;
		padding: 3rem 1rem;
		color: #888;
	}

	.empty-state p {
		margin: 0.5rem 0;
	}

	.hint {
		font-size: 0.9rem;
	}

	.gallery-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 1.5rem;
	}

	.gallery-item {
		border: 1px solid #ddd;
		border-radius: 8px;
		overflow: hidden;
		background: #fafafa;
		transition: transform 0.2s, box-shadow 0.2s;
	}

	.gallery-item:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
	}

	.image-container {
		width: 100%;
		height: 150px;
		background: #e0e0e0;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.image-container img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}

	.image-info {
		padding: 1rem;
	}

	.image-info h4 {
		margin: 0 0 0.5rem 0;
		font-size: 1rem;
		color: #333;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.meta {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
		flex-wrap: wrap;
	}

	.type {
		display: inline-block;
		padding: 0.25rem 0.5rem;
		background: #e3f2fd;
		color: #1976d2;
		border-radius: 3px;
		font-size: 0.75rem;
		font-weight: 500;
		text-transform: capitalize;
	}

	.size {
		font-size: 0.75rem;
		color: #666;
	}

	.date {
		font-size: 0.75rem;
		color: #999;
	}

	.actions {
		padding: 0.75rem 1rem;
		border-top: 1px solid #e0e0e0;
	}

	.delete-btn {
		width: 100%;
		padding: 0.5rem;
		background: #f44336;
		color: white;
		border: none;
		border-radius: 4px;
		cursor: pointer;
		font-size: 0.9rem;
		transition: background 0.2s;
	}

	.delete-btn:hover {
		background: #d32f2f;
	}

	.delete-btn.confirm {
		background: #ff6b6b;
		animation: pulse 0.5s ease-in-out infinite alternate;
	}

	@keyframes pulse {
		from {
			background: #ff6b6b;
		}
		to {
			background: #ff4444;
		}
	}
</style>

