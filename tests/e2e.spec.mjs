import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('Fullstack Universe E2E & Regression Suite', () => {
  test('1. Home two-click orientation + /fullstack 10-step Robotics Workshop trace', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.getByText(/Robotics workshop/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /@the\.suryaptraa, creator credits/i })).toBeVisible();

    // Local click keeps Workshop API Requests at 0
    await page.getByRole('button', { name: /Show details/i }).click();
    await expect(page.getByTestId('home-room-details')).toBeVisible();
    await expect(page.getByTestId('home-api-counter')).toContainText('0');

    // Full-stack 10-step trace distinguishes Guided vs Live
    await page.goto(`${BASE_URL}/fullstack`);
    await expect(page.getByRole('heading', { name: /Robotics Workshop: Click to Commit & Verify/i })).toBeVisible();
    await expect(page.getByText(/Guided Playback \(Not yet run\)/i)).toBeVisible();
    await page.getByRole('tab', { name: /8\s*UI Repaint/i }).click();
    await expect(page.getByText(/Seat reserved/i).first()).toBeVisible();
  });

  test('2. Frontend (120) & Backend (120) paths & legacy /modules/introduction-to-apis', async ({ page }) => {
    await page.goto(`${BASE_URL}/frontend`);
    await expect(page.getByText(/120 modules/i)).toBeVisible();
    await page.goto(`${BASE_URL}/backend`);
    await expect(page.getByText(/120 modules/i)).toBeVisible();
    await page.goto(`${BASE_URL}/modules/introduction-to-apis`);
    await expect(page.getByText(/B01\.01/).first()).toBeVisible();
  });

  test('3. Visual Lab (37 grouped scene families) & 2.5D World (7 layers)', async ({ page }) => {
    await page.goto(`${BASE_URL}/visual-lab`);
    await expect(page.getByRole('tab')).toHaveCount(37);
    await page.goto(`${BASE_URL}/3d-world`);
    await expect(page).toHaveURL(/\/2\.5d-world/);
    await expect(page.getByText('Layer 1 of 7')).toBeVisible();
  });

  test('4. Directory dialog, Credits, Frontend Lab, Testing Universe & Capstone grading', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByRole('button', { name: /Directory/i }).click();
    await expect(page.locator('#platform-directory')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#platform-directory')).toBeHidden();

    await page.goto(`${BASE_URL}/credits`);
    await expect(page.getByText(/@DilumSanjaya/).first()).toBeVisible();

    // Frontend Lab real DOM event recording
    await page.goto(`${BASE_URL}/labs/frontend`);
    await page.getByRole('button', { name: /Click Real Target/i }).click();
    await expect(page.getByTestId('real-event-log')).toContainText('target');
    await expect(page.getByTestId('real-event-log')).toContainText('bubble');

    // Testing Universe verifies Idempotency-Replayed header
    await page.goto(`${BASE_URL}/labs/testing`);
    await page.getByRole('button', { name: /Run Passing Suite/i }).click();
    await expect(page.getByText(/✓ PASS/).first()).toBeVisible();

    // Capstone rejects unaltered starter
    await page.goto(`${BASE_URL}/projects/f01-capstone`);
    await page.getByRole('button', { name: /Submit & Verify Capstone/i }).click();
    await expect(page.getByText(/edit the starter template/i)).toBeVisible();
  });

  test('5. Narrow mobile (320px & 390px) zero horizontal overflow', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(BASE_URL);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow).toBe(false);
    }
  });
});
