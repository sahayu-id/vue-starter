import { expect, test } from '@playwright/test'

test('manages dialog semantics, focus trapping, and focus restoration', async ({ page }) => {
  await page.goto('/')

  const trigger = page.getByRole('button', { name: 'Open dialog' })

  await trigger.click()

  const dialog = page.getByRole('dialog', { name: 'Example dialog' })

  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await expect(
    dialog.getByText('Reka UI manages focus, escape handling, and the modal layer.'),
  ).toBeVisible()
  const email = dialog.getByRole('textbox', { name: 'Email address' })
  await expect(email).toBeVisible()
  await expect(email).toHaveAccessibleDescription('Demo only — nothing is submitted.')
  await expect(dialog.getByRole('checkbox', { name: 'Product updates' })).toBeVisible()

  await expect
    .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
    .toBe(true)

  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  }

  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  const focusShadow = await trigger.evaluate((element) => getComputedStyle(element).boxShadow)

  expect(focusShadow).not.toBe('none')

  await trigger.click()
  await expect(dialog).toBeVisible()

  await dialog.getByRole('button', { name: 'Close' }).click()

  await expect(dialog).toBeHidden()
})
