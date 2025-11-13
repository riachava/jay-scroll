import { test, expect } from '@playwright/test';

test.describe('Complete Game Flow', () => {
	test('should complete full workflow: upload images → create level → play game', async ({ page }) => {
		const pngBuffer = Buffer.from([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
			0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0,
			0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13,
			10, 43, 110, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
		]);
		
		// Step 1: Upload images
		await page.goto('/gallery');
		
		// Clear localStorage
		await page.evaluate(() => {
			localStorage.clear();
		});
		await page.reload();
		
		// Upload a player image
		await page.fill('input[id="image-name"]', 'Hero');
		await page.selectOption('select[id="image-type"]', 'player');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'hero.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded.*hero/i)).toBeVisible({ timeout: 10000 });
		
		// Upload an enemy image
		await page.fill('input[id="image-name"]', 'Monster');
		await page.selectOption('select[id="image-type"]', 'enemy');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'monster.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded.*monster/i)).toBeVisible({ timeout: 10000 });
		
		// Wait for empty state to disappear and both gallery items to appear
		await expect(page.getByText(/no images uploaded yet/i)).toBeHidden({ timeout: 5000 });
		await expect(page.locator('.gallery-item')).toHaveCount(2, { timeout: 5000 });
		
		// Verify both images are in gallery (scope to gallery-item)
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Hero' })).toBeVisible();
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Monster' })).toBeVisible();
		
		// Step 2: Create a level
		await page.goto('/editor');
		
		// Wait for editor to load
		await expect(page.getByRole('heading', { name: /level editor/i })).toBeVisible();
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Modify the level YAML
		const textarea = page.getByPlaceholder(/enter yaml configuration/i);
		await textarea.fill(`name: "My Custom Level"
background: "#87CEEB"
gravity: 300
playerStart:
  x: 50
  y: 300
platforms:
  - x: 0
    y: 450
    width: 800
    height: 50
    type: ground
  - x: 200
    y: 350
    width: 150
    height: 20
    type: floating
enemies:
  - type: "Monster"
    x: 400
    y: 400
    behavior: patrol
    speed: 50
    patrolDistance: 100
collectibles:
  - type: coin
    x: 250
    y: 300
    points: 10
winCondition:
  type: reach_end
  x: 750`);
		
		// Wait for validation
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Save the level
		await page.click('button:has-text("Save Level")');
		await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 2000 });
		
		// Verify level appears in saved list
		await expect(page.getByText('My Custom Level')).toBeVisible();
		
		// Step 3: Navigate to game page (when we create it)
		await page.goto('/');
		
		// Verify home page loads
		await expect(page.locator('body')).toBeVisible();
	});

	test('should persist data across page reloads', async ({ page }) => {
		const pngBuffer = Buffer.from([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
			0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0,
			0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13,
			10, 43, 110, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
		]);
		
		// Upload an image
		await page.goto('/gallery');
		
		await page.evaluate(() => {
			localStorage.clear();
		});
		await page.reload();
		
		await page.fill('input[id="image-name"]', 'Persistent Image');
		await page.locator('input[type="file"]').setInputFiles({
			name: 'test.png',
			mimeType: 'image/png',
			buffer: pngBuffer
		});
		await expect(page.getByText(/successfully uploaded/i)).toBeVisible({ timeout: 10000 });
		
		// Reload page
		await page.reload();
		
		// Wait for gallery to load - empty state should disappear and item should appear
		await expect(page.getByText(/no images uploaded yet/i)).toBeHidden({ timeout: 5000 });
		await expect(page.locator('.gallery-item')).toHaveCount(1, { timeout: 5000 });
		
		// Image should still be there (scope to gallery-item)
		await expect(page.locator('.gallery-item').getByRole('heading', { name: 'Persistent Image' })).toBeVisible();
		
		// Navigate to editor and save a level
		await page.goto('/editor');
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		await page.click('button:has-text("Save Level")');
		await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 2000 });
		
		// Reload page
		await page.reload();
		
		// Level should still be in saved list (use getByRole to be specific)
		await expect(page.getByRole('button', { name: /level 1/i })).toBeVisible();
		
		// Navigate back to gallery
		await page.goto('/gallery');
		
		// Image should still be there
		await expect(page.getByText('Persistent Image')).toBeVisible();
	});
});

