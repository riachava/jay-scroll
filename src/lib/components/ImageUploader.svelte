<script>
	import { imageStore } from '../stores/imageStore';
	import { ImageStorage } from '../services/ImageStorage';

	export let imageType = 'player';
	
	let fileInput;
	let uploading = false;
	let error = '';
	let success = '';
	let imageName = '';

	async function handleFileSelect(event) {
		const input = event.target;
		const file = input.files?.[0];
		
		if (!file) return;
		
		// Validate file type
		if (!file.type.startsWith('image/')) {
			error = 'Please select a valid image file';
			return;
		}
		
		// Validate file size (max 5MB)
		if (file.size > 5 * 1024 * 1024) {
			error = 'Image must be smaller than 5MB';
			return;
		}
		
		error = '';
		success = '';
		uploading = true;
		
		try {
			const gameImage = await ImageStorage.processFile(
				file,
				imageType,
				imageName || undefined
			);
			
			const saved = imageStore.add(gameImage);
			
			if (saved) {
				success = `Successfully uploaded "${gameImage.name}"`;
				imageName = '';
				if (fileInput) fileInput.value = '';
			} else {
				error = 'Failed to save image to storage';
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to process image';
		} finally {
			uploading = false;
		}
	}

	function clearMessages() {
		error = '';
		success = '';
	}
</script>

<div class="image-uploader">
	<h3>Upload {imageType.charAt(0).toUpperCase() + imageType.slice(1)} Image</h3>
	
	<div class="form-group">
		<label for="image-name">
			Image Name (optional)
			<input
				id="image-name"
				type="text"
				bind:value={imageName}
				on:input={clearMessages}
				placeholder="e.g., Mario, Goomba"
				disabled={uploading}
			/>
		</label>
	</div>

	<div class="form-group">
		<label for="image-type">
			Image Type
			<select id="image-type" bind:value={imageType} disabled={uploading}>
				<option value="player">Player</option>
				<option value="enemy">Enemy</option>
				<option value="boss">Boss</option>
				<option value="platform">Platform</option>
				<option value="background">Background</option>
			</select>
		</label>
	</div>

	<div class="form-group">
		<label for="image-file" class="file-label">
			{uploading ? 'Uploading...' : 'Choose Image File'}
			<input
				id="image-file"
				type="file"
				accept="image/*"
				on:change={handleFileSelect}
				disabled={uploading}
				bind:this={fileInput}
			/>
		</label>
	</div>

	{#if error}
		<div class="message error">{error}</div>
	{/if}

	{#if success}
		<div class="message success">{success}</div>
	{/if}
</div>

<style>
	.image-uploader {
		padding: 1.5rem;
		background: #f5f5f5;
		border-radius: 8px;
		max-width: 500px;
	}

	h3 {
		margin: 0 0 1rem 0;
		color: #333;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	label {
		display: block;
		font-weight: 500;
		margin-bottom: 0.5rem;
		color: #555;
	}

	input[type="text"],
	select {
		width: 100%;
		padding: 0.5rem;
		border: 1px solid #ccc;
		border-radius: 4px;
		font-size: 1rem;
	}

	input[type="text"]:focus,
	select:focus {
		outline: none;
		border-color: #4CAF50;
	}

	input[type="file"] {
		display: none;
	}

	.file-label {
		display: inline-block;
		padding: 0.75rem 1.5rem;
		background: #4CAF50;
		color: white;
		border-radius: 4px;
		cursor: pointer;
		transition: background 0.2s;
		text-align: center;
	}

	.file-label:hover {
		background: #45a049;
	}

	.file-label:active {
		background: #3d8b40;
	}

	label:has(input:disabled) .file-label,
	input:disabled,
	select:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.message {
		padding: 0.75rem;
		border-radius: 4px;
		margin-top: 1rem;
	}

	.error {
		background: #ffebee;
		color: #c62828;
		border: 1px solid #ef9a9a;
	}

	.success {
		background: #e8f5e9;
		color: #2e7d32;
		border: 1px solid #a5d6a7;
	}
</style>

