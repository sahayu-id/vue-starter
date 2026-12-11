import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
})

test('switches theme, persists the choice, and follows the system preference', async ({ page }) => {
  await page.goto('/')

  const trigger = page.getByRole('button', { name: /^Theme:/ })
  const root = page.locator('html')

  await expect(trigger).toHaveAccessibleName('Theme: system')

  await page.getByRole('link', { name: 'Home' }).focus()
  await page.keyboard.press('Tab')

  await expect(trigger).toBeFocused()

  const focusShadow = await trigger.evaluate((element) => getComputedStyle(element).boxShadow)

  expect(focusShadow).not.toBe('none')

  await page.keyboard.press('Enter')
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()

  await expect(root).toHaveClass(/dark/)
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await expect(trigger).toHaveAccessibleName('Theme: dark')
  expect(await page.evaluate(() => localStorage.getItem('vue-starter-theme'))).toBe('dark')

  await page.reload()

  await expect(root).toHaveClass(/dark/)
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await expect(trigger).toHaveAccessibleName('Theme: dark')

  await trigger.click()
  await page.getByRole('menuitemradio', { name: 'System' }).click()

  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveClass(/dark/)

  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).not.toHaveClass(/dark/)
})
