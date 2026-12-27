import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Browse as Guest' }).click()
})

const sizes = [320, 375, 393, 768, 1440]
async function capture(page, name, target) {
  await page.evaluate(() => document.fonts.ready)
  for (const width of sizes) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 })
    await target.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(target).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: 'test-results/k1/' + name + '-' + width + '.png' })
  }
}

test('catalogue relationships and unavailable category routes', async ({ page }) => {
  test.setTimeout(90000)
  const search = page.getByRole('searchbox')
  await search.click()
  await search.fill('milk')
  const pairs = page.getByRole('heading', { name: 'Pairs well with' })
  await expect(pairs).toBeVisible()
  await expect(pairs.locator('..').locator('../..')).toContainText('Brown Bread')
  await capture(page, 'search', pairs)
  await page.getByRole('button', { name: /Fresh Milk.*Open product/ }).first().click()
  await expect(page.getByText(/₹6.80 per 100 ml/)).toBeVisible()
  await expect(pairs).toBeVisible()
  await capture(page, 'insights', pairs)
  await page.goBack()
  await search.fill('lip balm')
  await expect(page.getByText(/Lip Balm is unavailable/)).toBeVisible()
  await page.getByRole('button', { name: 'Browse Beauty' }).click()
  await expect(page.getByRole('button', { name: /^Beauty.*items/ })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/?item=batteries')
  const browse = page.getByRole('button', { name: 'Browse Electronics' })
  await expect(browse).toBeVisible()
  await expect(pairs).toHaveCount(0)
  await capture(page, 'sold-out', browse)
  await browse.click()
  await expect(page.getByRole('button', { name: /^Electronics.*items/ })).toHaveAttribute('aria-pressed', 'true')
})

test('default local match keeps the bag untouched until an affordable edit is confirmed', async ({ page }) => {
  test.setTimeout(90000)
  let calls = 0
  await page.route('**/api/ai', route => {
    calls++
    return route.fulfill({ status: 503, json: { code: 'AI_DISABLED' } })
  })
  await page.getByRole('navigation').getByRole('button', { name: 'Ask QuickAI' }).click()
  const ui = page.locator('.assistant')
  const submit = async text => {
    await ui.getByRole('textbox').fill(text)
    await ui.getByLabel('Send request').click()
  }
  await expect(ui.getByText('Development tools')).toHaveCount(0)
  const opt = ui.getByText('Catalogue Match available · Live AI and photo recognition unavailable in this demo')
  await capture(page, 'fallback', opt)
  await submit('2 milk and bread under ₹120')
  const confirm = ui.getByText('Confirm cart changes')
  await expect(ui.getByText('Combined cart total ₹138')).toBeVisible()
  await expect(confirm).toBeDisabled()
  await ui.getByLabel('Decrease Fresh Milk').click()
  await expect(ui.getByText('Combined cart total ₹104')).toBeVisible()
  await expect(ui.getByText('Pairs well with')).toHaveCount(0)
  await expect(confirm).toBeEnabled()
  await submit('milk and bread under ₹300')
  await expect(ui.getByText('Pairs well with')).toBeVisible()
  await ui.getByRole('button', { name: /Instant Coffee Jar/ }).click()
  await expect(ui.getByText('Combined cart total ₹264')).toBeVisible()
  await ui.getByText('Skip', { exact: true }).last().click()
  await expect(confirm).toBeEnabled()
  await capture(page, 'basket', ui.getByText('Combined cart total ₹104'))
  await expect(page.getByLabel(/items in cart/)).toHaveCount(0)
  await confirm.click()
  await expect(ui.getByText('View cart')).toBeVisible()
  await submit('fruit or bread')
  await expect(ui.getByRole('log')).toContainText('List product names')
  await expect(confirm).toHaveCount(0)
  await submit('batteries')
  await expect(ui.getByText('Browse Electronics')).toBeVisible()
  expect(calls).toBe(0)
  await page.getByRole('navigation').getByRole('button', { name: /Cart/ }).click()
  const pairs = page.getByText('Pairs well with', { exact: true })
  await capture(page, 'smart-cart', pairs)
  await page.getByRole('button', { name: /Instant Coffee Jar/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Instant Coffee Jar' })).toBeVisible()
})

test.describe('mocked photo transport', () => {
  test.use({ baseURL: 'http://127.0.0.1:4174' })
  test('sample is inspected and explicitly sent as image, cancellation discards a late answer', async ({ page }) => {
    test.setTimeout(60000)
    let calls = 0, release
    const pending = new Promise(resolve => { release = resolve })
    let metadata
    await page.route('**/api/ai', async route => {
      calls++
      metadata = JSON.parse(Buffer.from(route.request().headers()['x-ai-input'], 'base64').toString())
      await pending
      await route.fulfill({ json: { status: 'matched', candidates: ['bread'] } })
    })
    await page.getByRole('navigation').getByRole('button', { name: 'Ask QuickAI' }).click()
    const ui = page.locator('.assistant')
    await ui.getByText('Development tools').click()
    await ui.getByRole('button', { name: 'Live AI', exact: true }).click()
    await ui.getByText('Development tools').click()
    await ui.getByText('Camera', { exact: true }).click()
    await ui.getByText('Use sample image (bread)').click()
    await expect(ui.getByAltText('Photo to submit')).toBeVisible()
    await capture(page, 'sample', ui.getByText('Send photo'))
    expect(calls).toBe(0)
    await ui.getByText('Send photo').click()
    await expect.poll(() => calls).toBe(1)
    expect(metadata).toMatchObject({ mode: 'sample', source: 'image' })
    await ui.getByText('Cancel', { exact: true }).filter({ visible: true }).click()
    release()
    await expect(ui.getByAltText('Photo to submit')).toBeVisible()
    await ui.getByText('Discard').click()
    await expect(ui.getByRole('log')).toBeEmpty()
    await expect(ui.getByText('Confirm cart changes')).toHaveCount(0)
  })
})
