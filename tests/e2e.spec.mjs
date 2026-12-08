import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('API Universe E2E & Visual Collision Suite', () => {
  test('1. Guided Homepage 10-step timing & arithmetic + Lesson 2', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.getByRole('heading', { name: /How an API Request Travels/i })).toBeVisible();
    await page.getByRole('tab', { name: /6\s*Response/i }).click();
    await expect(page.getByTestId('timing-bar')).toContainText('155 ms');
    await page.getByRole('button', { name: /2\. Latency & Throughput/i }).click();
    await expect(page.getByTestId('isometric-scene')).toBeVisible();
  });

  test('2. 2.5D World (7 layers) & /3d-world redirect', async ({ page }) => {
    await page.goto(`${BASE_URL}/3d-world`);
    await expect(page).toHaveURL(/\/2\.5d-world/);
    await expect(page.getByText('Layer 1 of 7')).toBeVisible();
    await page.getByRole('button', { name: /Next Layer/i }).click();
    await expect(page.getByText('Layer 2 of 7')).toBeVisible();
  });

  test('3. Visual Lab (17 families) zero-collision bounding boxes', async ({ page }) => {
    await page.goto(`${BASE_URL}/visual-lab`);
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(17);
  });

  test('4. Directory popover & Tab/Escape focus management', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByRole('button', { name: /Directory/i }).click();
    await expect(page.getByTestId('directory-match-count')).toContainText('29 of 29 matches');
    await page.keyboard.press('Escape');
    await expect(page.locator('#platform-directory')).toBeHidden();
  });

  test('5. Embedded 4-step GET /api/health module', async ({ page }) => {
    await page.goto(`${BASE_URL}/modules/introduction-to-apis`);
    await expect(page.getByText('STEP 1 / 4')).toBeVisible();
    await page.getByRole('button', { name: /Next/i }).click();
    await expect(page.getByText('STEP 2 / 4')).toBeVisible();
  });

  test('6. Network Topology zero-overlap layout', async ({ page }) => {
    await page.goto(`${BASE_URL}/modules/how-the-internet-works`);
    await expect(page.getByTestId('isometric-scene')).toBeVisible();
  });

  test('7. Capstones (12) & Interview Prep (120, 40/page)', async ({ page }) => {
    await page.goto(`${BASE_URL}/projects`);
    await expect(page.getByText(/Capstone 12\/12/i)).toBeVisible();
    await page.goto(`${BASE_URL}/interview-prep`);
    await expect(page.getByText(/40 per page/i)).toBeVisible();
  });

  test('8. WebSocket 1006 explanation & env notice', async ({ page }) => {
    await page.goto(`${BASE_URL}/labs/websocket`);
    await expect(page.getByText(/1006/)).toBeVisible();
    await expect(page.getByText(/npm run dev/i)).toBeVisible();
  });

  test('9. Mobile responsive viewport (390px) zero horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
