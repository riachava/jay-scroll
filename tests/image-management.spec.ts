import { test, expect } from '@playwright/test';

test.describe('Image Management', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/gallery');
		
		// Clear localStorage
		await page.evaluate(() => {
			localStorage.clear();
		});
		await page.reload();
	});

	test('should display empty state when no images', async ({ page }) => {
		await expect(page.getByText(/no images uploaded yet/i)).toBeVisible();
	});

	test('should upload an image', async ({ page }) => {
		// Fill in image name
		await page.fill('input[id="image-name"]', 'Test Character');
		
		// Select image type
		await page.selectOption('select[id="image-type"]', 'player');
		
		// Create a minimal 1x1 PNG file
		const fileInput = page.locator('input[type="file"]');
		// Minimal valid PNG: 1x1 transparent pixel
		const pngBuffer = Buffer.from([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
			0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0,
			0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13,
			10, 43, 110, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
		]);
		await fileInput.setInputFiles({
			name: 'test.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		
		// Wait for success message
		await expect(page.getByText(/successfully uploaded/i)).toBeVisible({ timeout: 10000 });
		
		// Wait for empty state to disappear and gallery item to appear
		await expect(page.getByText(/no images uploaded yet/i)).toBeHidden({ timeout: 5000 });
		await expect(page.locator('.gallery-item')).toHaveCount(1, { timeout: 5000 });
		
		// Verify image appears in gallery (scope to gallery-item)
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Test Character' })).toBeVisible();
	});

	test('should filter images by type', async ({ page }) => {
		const pngBuffer = Buffer.from([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
			0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0,
			0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13,
			10, 43, 110, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
		]);
		
		// Upload player image
		await page.fill('input[id="image-name"]', 'Player Image');
		await page.selectOption('select[id="image-type"]', 'player');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'player.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded/i)).toBeVisible({ timeout: 10000 });
		
		// Upload enemy image
		await page.fill('input[id="image-name"]', 'Enemy Image');
		await page.selectOption('select[id="image-type"]', 'enemy');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'enemy.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded.*enemy image/i)).toBeVisible({ timeout: 10000 });
		
		// Wait for empty state to disappear (means gallery is loading)
		await expect(page.getByText(/no images uploaded yet/i)).toBeHidden({ timeout: 5000 });
		
		// Wait for gallery items to appear (both images should render)
		await expect(page.locator('.gallery-item')).toHaveCount(2, { timeout: 5000 });
		
		// Both images should be visible in the gallery (scope to gallery-item to avoid matching uploader headings)
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Player Image' })).toBeVisible();
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Enemy Image' })).toBeVisible();
		
		// Filter to only player
		const filterSelect = page.locator('select[id="filter-type"]');
		await filterSelect.selectOption('player');
		
		// Wait for gallery to update - should have only 1 item now
		await expect(page.locator('.gallery-item')).toHaveCount(1, { timeout: 5000 });
		
		// Player image should still be visible in gallery
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Player Image' })).toBeVisible();
		
		// Enemy image should not be in the gallery grid
		await expect(page.locator('.gallery-grid').getByRole('heading', { name: 'Enemy Image' })).not.toBeVisible();
	});

	test('should delete an image with confirmation', async ({ page }) => {
		const pngBuffer = Buffer.from([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
			0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0,
			0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13,
			10, 43, 110, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
		]);
		
		// Upload an image first
		await page.fill('input[id="image-name"]', 'To Delete');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'delete.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded/i)).toBeVisible({ timeout: 10000 });
		
		// Wait for empty state to disappear and image to appear
		await expect(page.getByText(/no images uploaded yet/i)).toBeHidden({ timeout: 5000 });
		await expect(page.locator('.gallery-item')).toHaveCount(1, { timeout: 5000 });
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'To Delete' })).toBeVisible();
		
		// Click delete button once (should show confirmation)
		const deleteButton = page.locator('.gallery-item').locator('button.delete-btn');
		await deleteButton.click();
		await expect(deleteButton).toContainText(/click to confirm/i);
		
		// Click the confirmation button
		await deleteButton.click();
		
		// Wait for empty state to appear (item is removed and gallery is empty)
		await expect(page.getByText(/no images uploaded yet/i)).toBeVisible({ timeout: 5000 });
		
		// Gallery grid should no longer exist
		await expect(page.locator('.gallery-grid')).not.toBeVisible();
	});

	test('should reject non-image files', async ({ page }) => {
		await page.locator('input[type="file"]').setInputFiles({
			name: 'test.txt',
			mimeType: 'text/plain',
			buffer: Buffer.from('not an image')
		});
		
		await expect(page.getByText(/please select a valid image file/i)).toBeVisible();
	});
});

