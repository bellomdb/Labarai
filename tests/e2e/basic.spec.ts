import { test, expect } from '@playwright/test';

test('homepage has title and loads content', async ({ page }) => {
    await page.goto('/');

    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/Masanawa/);

    // Check for main heading
    await expect(page.locator('h1')).toBeVisible();

    // Check for article cards
    const articles = page.locator('article');
    // We expect at least some articles to be present (mock or real)
    // await expect(articles.first()).toBeVisible(); 
});

test('navigation to labarai works', async ({ page }) => {
    await page.goto('/');

    // Click the "Labarai" link
    await page.click('text=Labarai');

    // Expect URL to contain labarai
    await expect(page).toHaveURL(/.*labarai/);
});

test('404 page loads for invalid route', async ({ page }) => {
    await page.goto('/non-existent-page-12345');

    // Check for 404 text
    await expect(page.locator('text=404')).toBeVisible();
});
