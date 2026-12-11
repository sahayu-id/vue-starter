import { expect, test } from '@playwright/test'

for (const width of [375, 320]) {
  test(`fits the layout and dialog at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 667 })
    await page.goto('/')

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )

    expect(overflow).toBeLessThanOrEqual(1)
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await expect(page.getByRole('button', { name: /^Theme:/ })).toBeVisible()

    await page.getByRole('button', { name: 'Open dialog' }).click()

    const dialog = page.getByRole('dialog', { name: 'Example dialog' })
    const box = await dialog.boundingBox()

    expect(box).not.toBeNull()

    if (!box) {
      return
    }

    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    expect(box.y + box.height).toBeLessThanOrEqual(667 + 1)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
}
