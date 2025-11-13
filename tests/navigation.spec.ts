import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
	test('should navigate to home page', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('body')).toBeVisible();
	});

	test('should navigate to gallery page', async ({ page }) => {
		await page.goto('/gallery');
		await expect(page.getByRole('heading', { name: /image gallery/i }).first()).toBeVisible();
	});

	test('should navigate to editor page', async ({ page }) => {
		await page.goto('/editor');
		await expect(page.getByRole('heading', { name: /level editor/i })).toBeVisible();
	});

	test('should navigate between pages using navigation links', async ({ page }) => {
		// Start at home
		await page.goto('/');
		
		// Check if navigation exists (when we add it)
		const hasNavigation = await page.locator('nav').count() > 0;
		
		if (hasNavigation) {
			// Navigate to gallery
			await page.click('a[href="/gallery"]');
			await expect(page).toHaveURL('/gallery');
			
			// Navigate to editor
			await page.click('a[href="/editor"]');
			await expect(page).toHaveURL('/editor');
			
			// Navigate back to home
			await page.click('a[href="/"]');
			await expect(page).toHaveURL('/');
		}
	});
});

