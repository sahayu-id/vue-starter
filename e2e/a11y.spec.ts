import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze()

  expect(
    results.violations,
    results.violations.map((violation) => `${violation.id}: ${violation.help}`).join('\n'),
  ).toEqual([])
}

test('home page has no automated accessibility violations in light mode', async ({ page }) => {
  await page.goto('/')
  await expectNoViolations(page)
})

test('home page has no automated accessibility violations in dark mode', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('vue-starter-theme', 'dark')
  })

  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expectNoViolations(page)
})

test('not-found page has no automated accessibility violations', async ({ page }) => {
  await page.goto('/missing-page')
  await expectNoViolations(page)
})

test('open dialog has no automated accessibility violations', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open dialog' }).click()
  await expect(page.getByRole('dialog', { name: 'Example dialog' })).toBeVisible()
  await expectNoViolations(page)
})

test('toast fixture has no automated accessibility violations', async ({ page }) => {
  await page.goto('/e2e/fixtures/optional-modules.html')
  await page.getByRole('button', { name: 'Show error toast' }).click()
  await expect(page.locator('[data-sonner-toast]')).toBeVisible()
  await expectNoViolations(page)
})
