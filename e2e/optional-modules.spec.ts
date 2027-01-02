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

test('loads data through Query', async ({ page }) => {
  await page.goto(fixtureUrl)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query item: Ada')
})

test('shows a query error when retries are disabled', async ({ page }) => {
  await page.goto(`${fixtureUrl}?scenario=error`)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query error: Fixture query failed')
})

test('recovers after retrying a failed query', async ({ page }) => {
  await page.goto(`${fixtureUrl}?scenario=retry`)
  await page.getByRole('button', { name: 'Load with query' }).click()

  await expect(page.getByTestId('query-result')).toHaveText('Query item: Ada')
})
