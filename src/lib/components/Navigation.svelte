<script>
	import { page } from '$app/stores';
	
	$: currentPath = $page.url.pathname;
</script>

<nav class="navigation">
	<div class="nav-container">
		<a href="/" class="logo">
			<span class="logo-text">Jay Scroll</span>
		</a>
		
		<ul class="nav-links">
			<li>
				<a href="/" class:active={currentPath === '/'}>
					Play
				</a>
			</li>
			<li>
				<a href="/editor" class:active={currentPath === '/editor'}>
					Level Editor
				</a>
			</li>
			<li>
				<a href="/gallery" class:active={currentPath === '/gallery'}>
					Image Gallery
				</a>
			</li>
		</ul>
	</div>
</nav>

<style>
	.navigation {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
		position: sticky;
		top: 0;
		z-index: 1000;
	}

	.nav-container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 60px;
	}

	.logo {
		text-decoration: none;
		display: flex;
		align-items: center;
	}

	.logo-text {
		font-size: 1.5rem;
		font-weight: bold;
		color: white;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	}

	.nav-links {
		display: flex;
		gap: 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.nav-links a {
		text-decoration: none;
		color: white;
		padding: 0.5rem 1rem;
		border-radius: 4px;
		transition: all 0.2s;
		font-weight: 500;
	}

	.nav-links a:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.nav-links a.active {
		background: rgba(255, 255, 255, 0.3);
		box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
	}

	@media (max-width: 600px) {
		.nav-container {
			flex-direction: column;
			height: auto;
			padding: 1rem;
		}

		.nav-links {
			margin-top: 0.5rem;
			flex-wrap: wrap;
			justify-content: center;
		}
	}
</style>

