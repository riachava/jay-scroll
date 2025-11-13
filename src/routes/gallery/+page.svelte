<script>
	import ImageUploader from '$lib/components/ImageUploader.svelte';
	import ImageGallery from '$lib/components/ImageGallery.svelte';
</script>

<svelte:head>
	<title>Image Gallery - Jay Scroll</title>
</svelte:head>

<div class="gallery-page">
	<header>
		<h1>Image Gallery</h1>
		<p>Upload and manage your game characters, enemies, and bosses</p>
	</header>

	<div class="content">
		<section class="upload-section">
			<ImageUploader />
		</section>

		<section class="gallery-section">
			<ImageGallery />
		</section>
	</div>
</div>

<style>
	.gallery-page {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem;
	}

	header {
		margin-bottom: 2rem;
	}

	h1 {
		margin: 0 0 0.5rem 0;
		color: #333;
		font-size: 2rem;
	}

	p {
		margin: 0;
		color: #666;
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	@media (min-width: 768px) {
		.content {
			display: grid;
			grid-template-columns: 1fr 2fr;
			gap: 2rem;
		}
	}
</style>

