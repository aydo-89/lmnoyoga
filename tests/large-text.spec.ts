import { test, expect } from './fixtures';

// A visitor who has raised the browser's own font size, which moves breakpoints set in rem.
test.use({ launchOptions: { args: ['--blink-settings=defaultFontSize=20'] } });

test('widening the window with the menu open releases the page', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await page.goto('/offerings');
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page.locator('main')).toHaveAttribute('inert');
  await page.setViewportSize({ width: 1400, height: 700 });
  await expect(page.locator('main')).not.toHaveAttribute('inert');
  await page.getByRole('link', { name: /register for classes/i }).click({ trial: true, timeout: 3000 });
});

test('menu links stay clear of the header on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/offerings');
  await page.getByRole('button', { name: /menu/i }).click();
  await page.locator('#mobile-menu').getByRole('link', { name: 'About' }).click({ timeout: 3000 });
  await expect(page).toHaveURL(/\/about/);
});
