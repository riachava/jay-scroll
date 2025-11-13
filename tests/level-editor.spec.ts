import { test, expect } from '@playwright/test';

test.describe('Level Editor', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/editor');
		
		// Clear localStorage
		await page.evaluate(() => {
			localStorage.clear();
		});
		await page.reload();
	});

	test('should display level editor with sample level', async ({ page }) => {
		await expect(page.getByRole('heading', { name: /level editor/i })).toBeVisible();
		await expect(page.getByPlaceholder(/enter yaml configuration/i)).toBeVisible();
		
		// Should show valid status for sample level
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
	});

	test('should validate YAML in real-time', async ({ page }) => {
		const textarea = page.getByPlaceholder(/enter yaml configuration/i);
		
		// Clear and enter invalid YAML
		await textarea.fill('name: "Test Level"');
		
		// Should show invalid status
		await expect(page.getByText(/✗ invalid/i)).toBeVisible({ timeout: 2000 });
		await expect(page.getByText(/validation errors/i)).toBeVisible();
	});

	test('should save a valid level', async ({ page }) => {
		// Wait for initial load
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Click save button
		await page.click('button:has-text("Save Level")');
		
		// Should show success message
		await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 2000 });
		
		// Level should appear in saved levels list
		await expect(page.getByRole('button', { name: /level 1/i })).toBeVisible();
	});

	test('should load a saved level', async ({ page }) => {
		// Wait for initial validation
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Save current level
		await page.click('button:has-text("Save Level")');
		await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 2000 });
		
		// Create a new level
		await page.click('button:has-text("New Level")');
		await expect(page.getByText(/new level created/i)).toBeVisible();
		
		// Load the saved level
		await page.click('button:has-text("Level 1")');
		await expect(page.getByText(/loaded.*level 1/i)).toBeVisible();
	});

	test('should delete a saved level', async ({ page }) => {
		// Wait for validation
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Save a level
		await page.click('button:has-text("Save Level")');
		await expect(page.getByText(/saved successfully/i)).toBeVisible({ timeout: 2000 });
		
		// Set up dialog handler to accept confirmation
		page.on('dialog', dialog => dialog.accept());
		
		// Delete the level
		const deleteButton = page.getByRole('button', { name: /delete/i }).first();
		await deleteButton.click();
		
		// Level should be removed from list
		await expect(page.getByText(/no saved levels yet/i)).toBeVisible();
	});

	test('should create new level', async ({ page }) => {
		// Click new level button
		await page.click('button:has-text("New Level")');
		
		// Should show success message
		await expect(page.getByText(/new level created/i)).toBeVisible();
		
		// Should reset to sample level
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
	});

	test('should show level statistics', async ({ page }) => {
		// Wait for sample level to load and validate
		await expect(page.getByText(/✓ valid/i)).toBeVisible({ timeout: 2000 });
		
		// Should show statistics
		await expect(page.getByText(/platforms:/i)).toBeVisible();
		await expect(page.getByText(/enemies:/i)).toBeVisible();
		await expect(page.getByText(/bosses:/i)).toBeVisible();
	});

	test('should not allow saving invalid level', async ({ page }) => {
		const textarea = page.getByPlaceholder(/enter yaml configuration/i);
		
		// Enter invalid YAML
		await textarea.fill('name: "Invalid"');
		
		// Wait for validation
		await expect(page.getByText(/✗ invalid/i)).toBeVisible({ timeout: 2000 });
		
		// Save button should be disabled
		const saveButton = page.getByRole('button', { name: /save level/i });
		await expect(saveButton).toBeDisabled();
	});
});

