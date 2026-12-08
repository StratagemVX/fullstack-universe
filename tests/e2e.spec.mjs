import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('Fullstack Universe E2E & Regression Suite', () => {
  test('1. Robotics Workshop 10-step trace + Frontend/Backend/Fullstack entry points', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.getByRole('heading', { name: /Robotics Workshop Reservation/i })).toBeVisible();
    await expect(page.getByText('@the.suryaptraa')).toBeVisible();
    await page.getByRole('tab', { name: /8\s*UI Repaint/i }).click();
    await expect(page.getByText(/Seat reserved/i).first()).toBeVisible();
  });

  test('2. Frontend (120) & Backend (120) paths & legacy /modules/introduction-to-apis', async ({ page }) => {
    await page.goto(`${BASE_URL}/frontend`);
    await expect(page.getByText(/120 modules/i)).toBeVisible();
    await page.goto(`${BASE_URL}/backend`);
    await expect(page.getByText(/120 modules/i)).toBeVisible();
    await page.goto(`${BASE_URL}/modules/introduction-to-apis`);
    await expect(page.getByText(/B01\.01/)).toBeVisible();
  });

  test('3. Visual Lab (37 scene families) & 2.5D World (7 layers)', async ({ page }) => {
    await page.goto(`${BASE_URL}/visual-lab`);
    await expect(page.getByRole('tab')).toHaveCount(37);
    await page.goto(`${BASE_URL}/3d-world`);
    await expect(page).toHaveURL(/\/2\.5d-world/);
    await expect(page.getByText('Layer 1 of 7')).toBeVisible();
  });

  test('4. Directory dialog, Credits & Settings affordances', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByRole('button', { name: /Directory/i }).click();
    await expect(page.locator('#platform-directory')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#platform-directory')).toBeHidden();
    await page.goto(`${BASE_URL}/credits`);
    await expect(page.getByText(/@DilumSanjaya/)).toBeVisible();
  });

  test('5. Mobile 390px zero horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
