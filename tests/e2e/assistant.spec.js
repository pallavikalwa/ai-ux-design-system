import { expect, test } from '@playwright/test'

const suggestion = {
  intent: 'build_cart', message: 'Breakfast ideas', clarification: null, operations: [],
  items: ['milk', 'bread'].map(productId => ({ productId, quantity: 1 })),
}
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: /browse as guest/i }).click()
  await page.getByRole('navigation', { name: /main navigation/i }).getByRole('button', { name: 'Ask QuickAI' }).click()
})

test('production isolation, quota, invalid response and reset during a request', async ({ page }) => {
  const ui = page.locator('.assistant')
  let calls = 0
  let release
  const wait = new Promise(resolve => { release = resolve })
  await page.route('**/api/ai', async route => {
    calls++
    if (calls === 1) return route.fulfill({ status: 429 })
    if (calls === 2) return route.fulfill({ json: { ...suggestion, requiresConfirmation: false } })
    await wait
    await route.fulfill({ json: suggestion })
  })
  await expect(ui.getByText('Shop offline')).toHaveCount(0)
  await expect(ui.getByText('Development tools')).toHaveCount(0)
  await ui.getByRole('textbox').fill('Milk')
  await ui.getByLabel('Send request').click()
  await expect(ui.getByRole('alert')).toContainText('limit reached')
  await expect(ui.getByText('Retry')).toHaveCount(0)
  await ui.getByLabel('Send request').click()
  await expect(ui.getByRole('alert')).toContainText('Invalid')
  await expect(ui.getByText('Retry')).toHaveCount(0)
  await ui.getByLabel('Send request').click()
  await expect.poll(() => calls).toBe(3)
  await ui.getByRole('button', { name: 'New conversation' }).click()
  release()
  await expect(ui.getByRole('log')).toBeEmpty()
  await expect(ui.getByRole('alert')).toHaveCount(0)
})

test('media denial, invalid uploads and unsupported speech preserve manual entry', async ({ page }) => {
  const ui = page.locator('.assistant')
  await page.evaluate(() => {
    window.SpeechRecognition = class {
      start() { this.onerror({ error: 'not-allowed' }) }
      abort() {}
    }
    navigator.mediaDevices.getUserMedia = async () => { throw Error() }
  })
  await ui.getByText('Speak', { exact: true }).click()
  await expect(ui).toContainText('Microphone denied')
  await page.evaluate(() => { window.SpeechRecognition = window.webkitSpeechRecognition = undefined })
  await ui.getByText('Speak', { exact: true }).click()
  await expect(ui).toContainText('Speech is unsupported')
  await ui.getByText('Camera', { exact: true }).click()
  await ui.getByText('Take a photo').click()
  await expect(ui).toContainText('Camera denied')
  const chooser = page.waitForEvent('filechooser')
  await ui.getByRole('button', { name: 'Choose from gallery' }).click()
  await (await chooser).setFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('invalid') })
  await expect(ui).toContainText('Use a valid JPEG')
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = undefined })
  await ui.getByText('Camera', { exact: true }).click()
  await ui.getByText('Take a photo').click()
  await expect(ui).toContainText('Camera unsupported')
  await expect(ui.getByRole('button', { name: 'Choose from gallery' })).toBeVisible()
  await ui.getByRole('textbox').fill('Milk')
  await expect(ui.getByLabel('Send request')).toBeEnabled()
})

test('edited speech and photo preview share validated history', async ({ page }) => {
  const ui = page.locator('.assistant')
  const turns = []
  await page.route('**/api/ai', route => {
    const req = route.request()
    const header = req.headers()['x-ai-input']
    turns.push(header ? JSON.parse(Buffer.from(header, 'base64').toString()) : req.postDataJSON())
    return route.fulfill({ json: header ? { ...suggestion, items: suggestion.items.slice(1) } : suggestion })
  })
  await page.evaluate(() => {
    window.SpeechRecognition = class {
      start() { this.onresult({ results: [[{ transcript: 'Breakfast' }]] }) }
      abort() {}
    }
  })
  await ui.getByText('Speak', { exact: true }).click()
  await expect(ui.getByRole('textbox')).toHaveValue('Breakfast')
  await ui.getByRole('textbox').fill('Breakfast for two under ₹300')
  await ui.getByLabel('Send request').click()
  await expect(ui.getByRole('log')).toContainText('Breakfast ideas')
  await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
  await expect(ui.getByAltText('Photo to submit')).toBeVisible()
  expect(turns).toHaveLength(1)
  await ui.getByText('Send photo').click()
  await expect(ui.getByRole('log')).toContainText('image')
  expect(turns[1].context.session).toMatchObject({ budget: 30000, peopleCount: 2, history: [{ source: 'voice' }] })
  await ui.getByRole('button', { name: 'Brown Bread' }).click()
  await ui.getByRole('button', { name: /Skip what/ }).click()
  await ui.getByLabel('Send request').click()
  await expect(ui.getByText('Bag total ₹59')).toBeVisible()
  expect(turns[2].context.session.pantryItems).toEqual(['bread'])
  expect(turns[2].context.session.history.map(h => h.source)).toEqual(['voice', 'image'])
  expect(turns.every(t => !t.context.cart.length)).toBe(true)
  await expect(ui.locator('.ai-card')).not.toContainText('Bread')
  await ui.getByLabel('Increase Fresh Milk').click()
  await expect(ui.getByText('Bag total ₹93')).toBeVisible()
  await ui.getByText('Confirm bag changes').click()
  await expect(ui.getByText('View bag')).toBeVisible()
  await expect(ui.getByText('Confirm bag changes')).toHaveCount(0)
  await expect(page.getByLabel(/2 items in bag/).first()).toBeAttached()
})

test('fee guard, keyboard, responsive review and screenshots', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const ui = page.locator('.assistant')
  await page.route('**/api/ai', route => route.fulfill({ json: suggestion }))
  await ui.getByRole('textbox').fill('Milk under ₹58')
  await ui.getByRole('textbox').press('Enter')
  await expect(ui.getByText('Confirm bag changes')).toBeDisabled()
  await ui.getByRole('button', { name: 'New conversation' }).click()
  await ui.getByText('Plan a meal').click()
  await ui.getByLabel('Send request').click()
  await expect(ui.getByText('Bag total ₹104')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 393, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 })
    await page.evaluate(() => window.scrollTo(0, 0))
    expect(await ui.evaluate(el => [el, ...el.querySelectorAll('div,section,article,button')].every(
      node => node.scrollWidth <= node.clientWidth + 1)), 'width ' + width).toBe(true)
    const confirm = ui.getByText('Confirm bag changes')
    await ui.getByLabel('Alternatives for Brown Bread').focus()
    await page.keyboard.press('Tab')
    await expect(confirm).toBeFocused()
    await expect(confirm).toBeInViewport({ ratio: 1 })
    await expect(confirm).toHaveCSS('outline-style', 'solid')
    await confirm.click({ trial: true })
    if ([375, 768, 1440].includes(width)) {
      await page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) })
      await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0) })
      await page.screenshot({ path: 'test-results/assistant/review-' + width + '.png' })
    }
  }
})

test('capture, retake and close release the camera without sending a request', async ({ page }) => {
  const ui = page.locator('.assistant')
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 80
      const ctx = canvas.getContext('2d')
      const stream = canvas.captureStream(10)
      window.testTrack = stream.getVideoTracks()[0]
      requestAnimationFrame(() => ctx.fillRect(0, 0, 40, 40))
      return stream
    }
  })
  await ui.getByText('Camera', { exact: true }).click()
  await ui.getByText('Take a photo').click()
  await expect.poll(() => ui.locator('video').evaluate(el => el.videoWidth)).toBe(80)
  await ui.getByText('Capture photo').click()
  await expect(ui.getByAltText('Photo to submit')).toBeVisible()
  expect(await page.evaluate(() => window.testTrack.readyState)).toBe('ended')
  await ui.getByText('Retake', { exact: true }).click()
  await expect.poll(() => page.evaluate(() => window.testTrack.readyState)).toBe('live')
  await ui.getByText('Close camera').click()
  expect(await page.evaluate(() => window.testTrack.readyState)).toBe('ended')
  await expect(ui.getByRole('log')).toBeEmpty()
})

test('timeout aborts pending request and retry is explicit', async ({ page }) => {
  const ui = page.locator('.assistant')
  await page.clock.install()
  let calls = 0
  let release
  const wait = new Promise(resolve => { release = resolve })
  await page.route('**/api/ai', async route => {
    calls++
    await wait
    await route.fulfill({ json: suggestion })
  })
  await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
  await ui.getByText('Send photo').click()
  await expect.poll(() => calls).toBe(1)
  await page.clock.fastForward(16000)
  await expect(ui.getByText('Continue')).toBeVisible()
  await ui.getByText('Continue').click()
  await page.clock.fastForward(15000)
  release()
  await expect(ui.getByRole('alert')).toContainText('timed out')
  await expect(ui.getByAltText('Photo to submit')).toBeVisible()
  await expect(ui.getByText('Retry')).toBeEnabled()
  await expect(ui.getByRole('log')).toBeEmpty()
  expect(calls).toBe(1)
})

test('availability, retained input and explicit fallback', async ({ page }) => {
  const ui = page.locator('.assistant')
  let failures = [
    { status: 503, json: { code: 'AI_DISABLED' } },
    { json: suggestion }, { status: 404 }, { status: 503 }, { status: 502 }, null,
  ]
  await page.route('**/api/ai', route => {
    const response = failures.length ? failures.shift() : { json: suggestion }
    return response ? route.fulfill(response) : route.abort()
  })
  await expect(ui.getByText('Sample Input')).toHaveCount(0)
  for (const step of ['welcome', 'sheet', 'disabled']) {
    if (step === 'disabled') {
      await ui.getByRole('textbox').fill('Milk')
      await ui.getByLabel('Send request').click()
      await expect(ui.getByRole('alert')).toContainText('unavailable')
      await expect(ui.getByText('Retry')).toHaveCount(0)
      await expect(ui.getByRole('log')).toBeEmpty()
    }
    if (step === 'sheet') {
      await ui.getByText('Camera', { exact: true }).click()
      await expect(ui.getByRole('dialog')).toBeVisible()
    }
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) })
      await page.evaluate(() => window.scrollTo(0, 0))
      await expect(page.getByText(/Shop offline/i)).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.screenshot({ path: 'test-results/h4/' + step + '-' + width + '.png' })
    }
    if (step === 'sheet') {
      await page.keyboard.press('Escape')
      await expect(ui.getByText('Camera', { exact: true })).toBeFocused()
    }
  }
  await ui.getByLabel('Send request').click()
  await expect(ui.getByRole('log')).toContainText('Fresh Milk')
  await ui.getByRole('textbox').fill('Bread')
  for (const reason of ['reached', 'temporarily', 'respond', 'Connection']) {
    await ui.getByLabel('Send request').click()
    await expect(ui.getByRole('alert')).toContainText(reason)
    await expect(ui.getByText('Retry')).toHaveCount(reason === 'reached' ? 0 : 1)
    await expect(ui.getByRole('textbox')).toHaveValue('Bread')
    await expect(ui.getByRole('log')).toContainText('Fresh Milk')
  }
  await ui.getByText('Retry').click()
  await expect(ui.getByRole('log')).toContainText('Breakfast ideas')
})

test('gallery preview, discard and manual discovery with confirmed bag', async ({ page }) => {
  const ui = page.locator('.assistant')
  await ui.getByText('Camera', { exact: true }).click()
  const chooser = page.waitForEvent('filechooser')
  await ui.getByRole('dialog').getByText('Choose from gallery').click()
  await (await chooser).setFiles('public/images/bread.png')
  await expect(ui.getByAltText('Photo to submit')).toBeVisible()
  await ui.getByText('Discard').click()
  await expect(ui.getByAltText('Photo to submit')).toHaveCount(0)
  let calls = 0
  await page.route('**/api/ai', route => route.fulfill(++calls === 1
    ? { json: suggestion } : { status: 503, json: { code: 'AI_DISABLED' } }))
  await ui.getByText('Plan a meal').click()
  await ui.getByLabel('Send request').click()
  await ui.getByText('Confirm bag changes').click()
  await ui.getByRole('textbox').fill('Milk')
  await ui.getByLabel('Send request').click()
  await ui.getByText('Continue Shopping').click()
  await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible()
  await expect(page.getByLabel(/2 items in bag/).first()).toBeAttached()
})
