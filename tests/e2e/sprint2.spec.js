import { expect, test } from '@playwright/test'

async function layouts(page, target, name) {
  await expect(target).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 430, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await target.scrollIntoViewIfNeeded()
    expect(await target.evaluate(el => {
      const rect = el.getBoundingClientRect()
      return document.documentElement.scrollWidth <= innerWidth && rect.left >= -1 &&
        rect.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1
    }), name + ' at ' + width).toBe(true)
    if (width === 320) await page.screenshot({ path: test.info().outputPath(name + '.png') })
  }
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Browse as Guest' }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('home discovery and editable budget mission', async ({ page }) => {
  await expect(page.getByText('Featured essentials').first()).toBeVisible()
  await expect(page.getByText('Buy again')).toHaveCount(0)
  const names = await page.getByRole('button', { name: /Open product details/ }).evaluateAll(
    buttons => buttons.map(b => b.getAttribute('aria-label')))
  expect(names.length).toBeGreaterThan(1)
  expect(new Set(names).size).toBe(names.length)
  const start = page.getByRole('button', { name: /Shop on a budget/ })
  await layouts(page, start, 'home')
  await start.click()
  const limit = page.getByRole('spinbutton', { name: /Budget/ })
  await expect(limit).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Shopping Mission' })).toBeVisible()
  await expect(page.getByText(/1 person/)).toHaveCount(0)
  const list = page.getByRole('textbox', { name: 'Shopping request' })
  await list.fill('2 milk\nbread')
  await limit.fill('120')
  await layouts(page, page.locator('.mission-form'), 'mission')
  const submit = page.getByRole('button', { name: 'Send request' })
  await submit.click()
  const review = page.getByRole('region', { name: 'Proposed basket' })
  await expect(review.locator('.ai-product')).toHaveCount(2)
  for (const product of await review.locator('.ai-product').all()) {
    await expect(product.getByRole('button')).toHaveCount(1)
  }
  await expect(review).toContainText('Cart total ₹138')
  await expect(review).toContainText('Delivery ₹25')
  await expect(review).toContainText('Over budget by ₹18')
  await expect(review.getByText(/Matched “/)).toHaveCount(2)
  const confirm = review.getByRole('button', { name: 'Confirm cart changes' })
  await expect(confirm).toBeDisabled()
  await review.getByLabel('Decrease Fresh Milk').click()
  await expect(review).toContainText('Remaining budget ₹16')
  await layouts(page, review, 'proposal')
  await page.getByLabel('Already at home').selectOption('bread')
  await expect(review).toHaveCount(0)
  await submit.click()
  await expect(review).toContainText('Cart total ₹93')
  await limit.fill('-1')
  await expect(submit).toBeDisabled()
  await limit.fill('')
  await expect(confirm).toBeEnabled()
  await list.fill('bread')
  await expect(confirm).toHaveCount(0)
})

test('product facts, illustrations and unavailable products', async ({ page }) => {
  for (const id of ['sunscreen', 'bandages', 'lipbalm']) {
    await page.goto('/?item=' + id)
    await expect(page.getByText('Price & availability')).toBeVisible()
    const image = page.locator('article img[src="/images/' + id + '.svg"]').first()
    await image.evaluate(img => img.decode())
    await page.getByText('View Details', { exact: true }).click()
    await expect(page.getByText('Demo product attributes')).toBeVisible()
    await layouts(page, page.locator('article').filter({ has: page.locator('footer') }), id)
  }
  await expect(page.getByText('No equivalent in stock')).toBeVisible()
  await expect(page.getByText('Add to Cart')).toHaveCount(0)
  await page.getByRole('button', { name: 'Save for later' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Saved for later' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Browse Beauty' }).click()
  await expect(page.getByRole('button', { name: /SPF 50 Sunscreen.*Open product/ }).first()).toBeVisible()
})
