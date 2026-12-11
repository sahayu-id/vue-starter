import { expect, test } from '@playwright/test'

test('starts the application and navigates between routes', async ({ page }) => {
  const consoleErrors: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text())
    }
  })
  page.on('pageerror', (error) => consoleErrors.push(error.message))

  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Semantic foundations, accessible primitives.',
  )
  await expect(page).toHaveTitle('Home | Vue Starter')
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()

  await page.goto('/missing-page')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await expect(page).toHaveTitle('Page not found | Vue Starter')

  await page.getByRole('link', { name: 'Back to home' }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Semantic foundations, accessible primitives.',
  )
  expect(consoleErrors).toEqual([])
})

test('supports the skip link and main content target', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Home' }).focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')

  const skipLink = page.getByRole('link', { name: 'Skip to content' })

  await expect(skipLink).toBeFocused()
  await expect(skipLink).toBeVisible()

  await page.keyboard.press('Enter')

  await expect(page.locator('#main-content')).toBeFocused()
})
