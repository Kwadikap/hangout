import { expect, type Page, test } from '@playwright/test';
import type {} from '../apps/client/src/debug/testHooks.ts';

/** Collects console errors and uncaught page errors for the lifetime of the page. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

async function waitForSessionId(page: Page): Promise<string> {
  const handle = await page.waitForFunction(() => window.__game?.sessionId, undefined, {
    timeout: 15_000,
  });
  return String(await handle.jsonValue());
}

test('page loads, renders a canvas, connects, and logs no errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');

  await expect(page.locator('#app canvas')).toBeVisible();
  const sessionId = await waitForSessionId(page);
  expect(sessionId).toMatch(/\S+/);

  // The loop is running: frames render and fixed steps advance.
  await expect.poll(() => page.evaluate(() => window.__game?.fixedSteps ?? 0)).toBeGreaterThan(10);
  expect(await page.evaluate(() => window.__game?.drawCalls ?? 0)).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});

test('two browser contexts get different session ids', async ({ browser }) => {
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  try {
    const [pageA, pageB] = await Promise.all([contextA.newPage(), contextB.newPage()]);
    await Promise.all([pageA.goto('/'), pageB.goto('/')]);
    const [idA, idB] = await Promise.all([waitForSessionId(pageA), waitForSessionId(pageB)]);
    expect(idA).not.toBe(idB);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
