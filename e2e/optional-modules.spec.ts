import { expect, test } from '@playwright/test'

const fixtureUrl = '/e2e/fixtures/optional-modules.html'

test('renders accessible toasts and follows the semantic theme', async ({ page }) => {
  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Show success toast' }).click()

  const toast = page.locator('[data-sonner-toast]').first()
  const toaster = page.locator('[data-sonner-toaster]')

  await expect(toast).toContainText('Fixture saved')
  await expect(page.locator('section[aria-live="polite"]')).toHaveAttribute(
    'aria-relevant',
    'additions text',
  )

  const closeButton = page.getByRole('button', { name: 'Close toast' })
  const closeBox = await closeButton.boundingBox()

  expect(closeBox?.width ?? 0).toBeGreaterThanOrEqual(24)
  expect(closeBox?.height ?? 0).toBeGreaterThanOrEqual(24)

  const lightBackground = await toast.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  )

  await expect(toaster).toHaveAttribute('data-sonner-theme', 'light')
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(toaster).toHaveAttribute('data-sonner-theme', 'dark')

  await expect
    .poll(() => toast.evaluate((element) => getComputedStyle(element).backgroundColor))
    .not.toBe(lightBackground)

  await closeButton.click()
  await expect(toast).toHaveCount(0)
})

test('announces error details in a toast', async ({ page }) => {
  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Show error toast' }).click()

  const toast = page.locator('[data-sonner-toast]').first()

  await expect(toast).toContainText('Fixture failed')
  await expect(toast).toContainText('Check the connection.')
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('disables toast transitions', async ({ page }) => {
    await page.goto(fixtureUrl)
    await page.getByRole('button', { name: 'Show success toast' }).click()

    const toast = page.locator('[data-sonner-toast]').first()

    await expect(toast).toBeVisible()

    const durations = await toast.evaluate((element) => {
      const style = getComputedStyle(element)
      return [style.transitionDuration, style.animationDuration]
    })

    for (const value of durations) {
      expect(value.split(',').every((duration) => duration.trim() === '0s')).toBe(true)
    }
  })
})

test('loads data through Query and the API client', async ({ page }) => {
  let requests = 0

  await page.route('**/api/items/1', async (route) => {
    requests += 1
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 1, name: 'Ada' }),
    })
  })

  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query item: Ada')
  expect(requests).toBe(1)
})

test('does not retry a 4xx API response', async ({ page }) => {
  let requests = 0

  await page.route('**/api/items/1', async (route) => {
    requests += 1
    await route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'The payload is invalid.' }),
    })
  })

  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query error: http 422')
  expect(requests).toBe(1)
})

test('retries a 5xx API response once', async ({ page }) => {
  let requests = 0

  await page.route('**/api/items/1', async (route) => {
    requests += 1
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Service unavailable.' }),
    })
  })

  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query error: http 503')
  await expect.poll(() => requests, { timeout: 10_000 }).toBe(2)
})

test('normalizes a network failure from the API client', async ({ page }) => {
  await page.route('**/api/items/1', (route) => route.abort('failed'))

  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Load item' }).click()

  await expect(page.getByTestId('plain-result')).toHaveText('Request error: network')
})
