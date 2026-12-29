import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const title = 'What a Wonderful Time to Be a Woman';

for (const width of [320, 375, 1280]) {
	test(`homepage fits at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 840 });
		await page.goto('/');
		await expect(page).toHaveTitle(title);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Wonderful/);
		const heading = page.getByRole('main').getByRole('heading', { name: title, level: 1 });
		await expect(heading).toBeVisible();
		await expect(heading).toHaveText('whatawonderfultimetobeawoman');
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	});
}

test('a static 404 page is built and missing paths return 404', async ({ request }) => {
	const output = process.env.VERCEL ? '.vercel/output/static' : 'build';
	const fallback = await readFile(`${output}/404.html`, 'utf8');
	expect(fallback).toContain('<h1>404</h1>');
	expect(fallback).toContain('Not Found');
	expect((await request.get('/not-a-page')).status()).toBe(404);
});
