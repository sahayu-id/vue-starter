import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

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

async function showErrorToast(page: Page, theme: 'light' | 'dark'): Promise<Locator> {
  await page.goto('/e2e/fixtures/optional-modules.html')

  if (theme === 'dark') {
    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
  } else {
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  }

  await page.getByRole('button', { name: 'Show error toast' }).click()
  // Move the pointer away so axe measures the default button state rather than
  // the destructive button's hover background.
  await page.mouse.move(0, 0)

  const toast = page.locator('[data-sonner-toast]')

  await expect(toast).toBeVisible()
  // Sonner fades toasts in over 400ms. Measure the settled state so the
  // intermediate opacity does not skew the contrast result.
  await expect(toast).toHaveCSS('opacity', '1')

  const description = toast.locator('[data-description]')

  await expect(description).toBeVisible()
  await expect(description).toHaveText('Check the connection.')

  return description
}

async function measureContrast(locator: Locator): Promise<{
  foreground: string
  background: string
  ratio: number
}> {
  return locator.evaluate((element) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1

    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (!context) {
      throw new Error('Unable to create a canvas context for color measurement')
    }

    const toRgba = (value: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)

      const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(0, 0, 1, 1).data

      return [red, green, blue, alpha / 255]
    }

    const toHex = ([red, green, blue]: [number, number, number, number]): string =>
      `#${[red, green, blue]
        .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
        .join('')}`

    const luminance = ([red, green, blue]: [number, number, number, number]): number => {
      const channel = (value: number): number => {
        const normalized = value / 255

        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
      }

      return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
    }

    const foreground = toRgba(getComputedStyle(element).color)
    let ancestor: Element | null = element
    let background = toRgba('rgb(255, 255, 255)')

    while (ancestor) {
      const candidate = toRgba(getComputedStyle(ancestor).backgroundColor)

      if (candidate[3] > 0) {
        background = candidate
        break
      }

      ancestor = ancestor.parentElement
    }

    // Composite a translucent foreground over its resolved background.
    const alpha = foreground[3]
    const blendedForeground: [number, number, number, number] = [
      foreground[0] * alpha + background[0] * (1 - alpha),
      foreground[1] * alpha + background[1] * (1 - alpha),
      foreground[2] * alpha + background[2] * (1 - alpha),
      1,
    ]

    const foregroundLuminance = luminance(blendedForeground)
    const backgroundLuminance = luminance(background)
    const ratio =
      (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
      (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)

    return {
      foreground: toHex(blendedForeground),
      background: toHex(background),
      ratio,
    }
  })
}

test('toast fixture has no automated accessibility violations in light mode', async ({ page }) => {
  const description = await showErrorToast(page, 'light')
  const contrast = await measureContrast(description)

  expect(
    contrast.ratio,
    `${contrast.foreground} on ${contrast.background} is ${contrast.ratio.toFixed(2)}:1`,
  ).toBeGreaterThanOrEqual(4.5)

  await expectNoViolations(page)
})

test('toast fixture has no automated accessibility violations in dark mode', async ({ page }) => {
  const description = await showErrorToast(page, 'dark')
  const contrast = await measureContrast(description)

  expect(
    contrast.ratio,
    `${contrast.foreground} on ${contrast.background} is ${contrast.ratio.toFixed(2)}:1`,
  ).toBeGreaterThanOrEqual(4.5)

  await expectNoViolations(page)
})
