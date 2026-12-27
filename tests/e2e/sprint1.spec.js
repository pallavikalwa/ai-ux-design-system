import { expect, test } from '@playwright/test'

const button = (root, name) => root.getByRole('button', { name, exact: true })
const widths = [320, 375, 430, 1440]

async function inspect(page, name, target) {
  await expect(target).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await target.scrollIntoViewIfNeeded()
    expect(await target.evaluate(el => {
      const box = el.getBoundingClientRect()
      return document.documentElement.scrollWidth <= innerWidth && box.left >= -1 && box.right <= innerWidth + 1 &&
        el.scrollWidth <= el.clientWidth + 1
    }), name + ' at ' + width).toBe(true)
    if (width === 320) await page.screenshot({ path: test.info().outputPath(name + '.png') })
  }
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await button(page, 'Browse as Guest').click()
})

test('demo matches locally and retains a simulated preview while describing it', async ({ page }) => {
  let calls = 0
  await page.route('**/api/ai', route => { calls++; return route.abort() })
  await button(page.getByRole('navigation'), 'Ask QuickAI').click()
  const ui = page.locator('.assistant')
  const banner = ui.getByText('Catalogue Match available · Live AI and photo recognition unavailable in this demo')
  await inspect(page, 'availability', banner)
  await button(ui, 'Sample photo demo').click()
  await ui.getByText(/Use sample image/).click()
  await expect(ui.getByText('Simulated sample preview · Bread')).toBeVisible()
  const describe = button(ui, 'Describe this item instead')
  await inspect(page, 'photo', describe)
  await describe.click()
  const input = ui.getByRole('textbox')
  await expect(input).toBeFocused()
  await input.fill('Bread')
  await input.press('Enter')
  await expect(ui.getByAltText('Local photo preview')).toBeVisible()
  await expect(ui.getByText('Combined cart total ₹70')).toBeVisible()
  await expect(ui.getByText('Send photo')).toHaveCount(0)
  await button(ui, 'New conversation').click()
  await expect(banner).toBeVisible()
  await expect(ui.getByRole('log')).toBeEmpty()
  expect(calls).toBe(0)
})

test('voice search requests permission, stops, allows edits and cancels late results', async ({ page }) => {
  await page.evaluate(() => {
    window.SpeechRecognition = class {
      start() { window.capture = this }
      stop() { this.onresult({ results: [[{ transcript: 'Rice' }]] }) }
      abort() { this.aborted = true }
    }
  })
  const mic = button(page, 'Voice search')
  const dialog = page.getByRole('dialog', { name: 'Voice search' })
  await mic.click()
  await expect(dialog).toContainText('Waiting for microphone access')
  await expect(dialog.getByText(/listening/i)).toHaveCount(0)
  await page.evaluate(() => window.capture.onstart())
  await expect(dialog).toContainText('Listening')
  await inspect(page, 'voice', dialog)
  await button(dialog, 'Stop listening').click()
  const field = dialog.getByLabel('Search transcript')
  await expect(field).toHaveValue('Rice')
  await field.fill('Milk')
  await button(dialog, 'Search catalogue').click()
  await expect(page.getByRole('searchbox')).toHaveValue('Milk')
  await expect(page.locator('.assistant')).toHaveCount(0)
  await mic.click()
  await button(dialog, 'Cancel').click()
  expect(await page.evaluate(() => { window.capture.stop(); return window.capture.aborted })).toBe(true)
  await expect(page.getByRole('searchbox')).toHaveValue('Milk')
  await mic.click()
  await page.evaluate(() => window.capture.onerror({ error: 'not-allowed' }))
  const recovery = dialog.getByRole('group', { name: 'Microphone access' })
  await expect(recovery).toContainText('Microphone denied')
  await expect(recovery).toContainText('site settings')
  await inspect(page, 'voice-denied', recovery)
  await button(recovery, 'Retry microphone').click()
  await expect(dialog.getByText(/listening/i)).toHaveCount(0)
  await page.evaluate(() => window.capture.onerror({ error: 'service-not-allowed' }))
  await button(recovery, 'Type instead').click()
  await expect(field).toBeFocused()
  await expect(field).toBeEditable()
  await page.evaluate(() => { window.SpeechRecognition = window.webkitSpeechRecognition = undefined })
  await button(dialog, 'Retry voice').click()
  await expect(dialog).toContainText('unsupported')
  await field.fill('Rice')
  await button(dialog, 'Search catalogue').click()
  await expect(page.getByRole('searchbox')).toHaveValue('Rice')
})

test('Catalogue Match microphone recovery keeps the draft and ignores late starts', async ({ page }) => {
  await page.evaluate(() => {
    window.SpeechRecognition = class {
      start() { window.attempt = this }
      abort() {}
    }
  })
  await button(page.getByRole('navigation'), 'Ask QuickAI').click()
  const ui = page.locator('.assistant')
  const field = ui.getByLabel('Shopping request')
  await field.fill('Milk')
  await page.setViewportSize({ width: 320, height: 900 })
  await button(ui, 'Speak').click()
  await expect(ui.getByText(/listening/i)).toHaveCount(0)
  await page.evaluate(() => {
    window.attempt.onerror({ error: 'not-allowed' })
    window.attempt.onstart()
  })
  const recovery = ui.getByRole('group', { name: 'Microphone access' })
  await expect(recovery).toBeVisible()
  await expect.poll(() => recovery.evaluate(el => {
    const bounds = el.getBoundingClientRect()
    return bounds.top >= 0 && bounds.bottom <= document.querySelector('nav[aria-label="Main navigation"]').getBoundingClientRect().top
  })).toBe(true)
  await inspect(page, 'mission-denied', recovery)
  for (const name of ['Retry microphone', 'Type instead']) {
    const action = button(recovery, name)
    await expect(action).toBeVisible()
    expect(await action.evaluate(el => el.offsetHeight >= 44 && el.offsetWidth >= 44)).toBe(true)
  }
  await button(recovery, 'Type instead').press('Enter')
  await expect(field).toBeFocused()
  await expect(field).toHaveValue('Milk')
})

test('typo suggestions require selection and unrelated queries stay empty', async ({ page }) => {
  const search = page.getByRole('searchbox')
  await search.click()
  await search.fill('mikl')
  const suggestion = button(page, 'Did you mean Milk?')
  await inspect(page, 'typo', suggestion)
  await expect(page.getByRole('article')).toHaveCount(0)
  await suggestion.click()
  await expect(page.getByRole('article').first()).toContainText('Fresh Milk')
  await search.fill('fresh')
  await expect(page.getByRole('article').first()).toContainText('Fresh')
  await search.fill('xyzabc')
  await expect(page.getByRole('article')).toHaveCount(0)
  await expect(page.getByText(/Did you mean/)).toHaveCount(0)
})

test('historical receipt and tracking keep the original address after edit and reload', async ({ page }) => {
  test.setTimeout(60000)
  const nav = page.getByRole('navigation')
  async function order(product) {
    await page.getByRole('searchbox').click()
    await page.getByRole('searchbox').fill(product)
    await page.getByRole('button', { name: /Open product/ }).first().click()
    await button(page, 'Add to Cart').click()
    await page.getByRole('button', { name: /view cart/i }).first().click()
    await button(page, 'Review order').click()
    await button(page.getByRole('dialog'), 'Confirm order').click()
    await expect(page.getByText('Order Confirmed')).toBeVisible()
    await page.reload()
  }
  await order('milk')
  await button(nav, 'Profile').click()
  await button(page, 'Edit HOME address').click()
  const line = page.getByLabel('Address line 1')
  await expect(line).toHaveValue('Demo Residence, Block A')
  await line.fill(' ')
  await page.getByLabel('Pincode').fill('12')
  await button(page, 'Save address').click()
  await expect(line).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText('Enter a six-digit PIN.')).toBeVisible()
  await inspect(page, 'address', page.locator('form:visible'))
  await line.fill('New residence')
  await page.getByLabel('Pincode').fill('500082')
  await button(page, 'Save address').click()
  await page.reload()
  await order('bread')
  await button(nav, 'Profile').click()
  await expect(page.locator('.address-row').first()).toContainText('New residence')
  await expect(button(page, 'View receipt')).toHaveCount(2)
  await inspect(page, 'history', button(page, 'View receipt').last())
  await button(page, 'View receipt').last().click()
  const receipt = page.getByRole('article', { name: 'RECEIPT' })
  await expect(receipt).toContainText('Demo Residence, Block A')
  await expect(receipt.getByRole('row', { name: /TOTAL / })).toContainText('₹59')
  await inspect(page, 'receipt', receipt)
  await page.goBack()
  await button(page, 'Track order').last().click()
  await expect(page.getByText(/Demo Residence, Block A/).filter({ visible: true })).toBeVisible()
  await inspect(page, 'tracking', page.getByText(/Simulated order tracking only/))
  await page.goBack()
  await button(page, 'View receipt').first().click()
  await expect(receipt).toContainText('New residence')
  await expect(receipt.getByRole('row', { name: /TOTAL / })).toContainText('₹70')
})
