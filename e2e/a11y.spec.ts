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
  // Move the pointer away to isolate the toast from button interaction states.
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

    const toHex = ([red, green, blue]: [number, number, number]): string =>
      `#${[red, green, blue]
        .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
        .join('')}`

    const luminance = ([red, green, blue]: [number, number, number]): number => {
      const channel = (value: number): number => {
        const normalized = value / 255

        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
      }

      return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
    }

    const layers = []
    for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
      layers.push(getComputedStyle(ancestor).backgroundColor)
    }

    // Paint from the page backdrop inward so translucent hover fills are measured as displayed.
    const paint = (color: string) => {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
    }
    paint('white')
    for (const color of layers.reverse()) {
      paint(color)
    }
    const readRgb = (): [number, number, number] => {
      const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data
      return [red, green, blue]
    }
    const background = readRgb()

    paint(getComputedStyle(element).color)
    const foreground = readRgb()
    const foregroundLuminance = luminance(foreground)
    const backgroundLuminance = luminance(background)
    const ratio =
      (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
      (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)

    return {
      foreground: toHex(foreground),
      background: toHex(background),
      ratio,
    }
  })
}

test('light muted text and hovered primary buttons meet text contrast', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')

  const button = page.getByRole('button', { name: 'Open dialog' })
  const muted = page.getByText('Muted text sample', { exact: true })
  await page.locator('main').evaluate((main) => {
    const sample = document.createElement('p')
    sample.className = 'bg-muted text-muted-foreground'
    sample.textContent = 'Muted text sample'
    main.append(sample)
  })
  expect((await measureContrast(muted)).ratio).toBeGreaterThanOrEqual(4.5)

  await button.hover()
  await button.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished))
  })
  expect((await measureContrast(button)).ratio).toBeGreaterThanOrEqual(4.5)
})

test('hovered destructive buttons meet text contrast in dark mode', async ({ page }) => {
  await page.goto('/e2e/fixtures/optional-modules.html')
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)

  const button = page.getByRole('button', { name: 'Show error toast' })
  await button.hover()
  await button.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished))
  })
  expect((await measureContrast(button)).ratio).toBeGreaterThanOrEqual(4.5)
})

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
