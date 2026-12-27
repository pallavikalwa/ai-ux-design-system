import { expect, test } from '@playwright/test'
import { waitForAssistantTurn } from './assistant-turn.js'

const suggestion = {
  intent: 'build_cart', message: 'Breakfast ideas', clarification: null, operations: [],
  items: ['milk', 'bread'].map(productId => ({ productId, quantity: 1 })),
}
// Exercise provider contracts through the development controls with intercepted requests.
test.use({ baseURL: 'http://127.0.0.1:4174' })
async function selectMockMode(ui) {
  await ui.getByText('Development tools').click()
  await ui.getByRole('button', { name: 'Live AI', exact: true }).click()
  await ui.getByText('Development tools').click()
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/ai', route => route.abort())
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: /browse as guest/i }).click()
  await page.getByRole('navigation', { name: /main navigation/i }).getByRole('button', { name: 'Ask QuickAI' }).click()
  await selectMockMode(page.locator('.assistant'))
})

test('quota, invalid response and reset during a request', async ({ page }) => {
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
  await ui.getByRole('textbox').fill('Milk')
  await ui.getByLabel('Send request').click()
  await expect(ui.getByRole('alert')).toContainText('limit reached')
  await expect(ui.getByText('Use Catalogue Match')).toBeVisible()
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
      start() { window.voiceAttempt = this }
      abort() {}
    }
    navigator.mediaDevices.getUserMedia = async () => { throw Error() }
  })
  await ui.getByText('Speak', { exact: true }).click()
  await expect(ui).toContainText('Waiting for microphone access')
  await expect(ui.getByText(/listening/i)).toHaveCount(0)
  await page.evaluate(() => window.voiceAttempt.onerror({ error: 'not-allowed' }))
  const recovery = ui.getByRole('group', { name: 'Microphone access' })
  await expect(recovery).toContainText('Microphone denied')
  await expect(recovery).toContainText('site settings')
  await recovery.getByText('Retry microphone').click()
  await page.evaluate(() => window.voiceAttempt.onstart())
  await expect(ui.getByText('Stop listening')).toBeVisible()
  await page.evaluate(() => window.voiceAttempt.onerror({ error: 'service-not-allowed' }))
  await recovery.getByText('Type instead').click()
  await expect(ui.getByLabel('Shopping request')).toBeFocused()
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

const detectedBread = { status: 'matched', candidates: ['bread'] }

test('photo choices preserve edited packs and allow manual selection without cart writes', async ({ page }) => {
  const ui = page.locator('.assistant')
  const photos = [detectedBread, { status: 'unclear', candidates: [] },
    { status: 'no_match', candidates: [] }, { status: 'matched', candidates: ['milk', 'bread'] }]
  const turns = []
  await page.route('**/api/ai', route => {
    const header = route.request().headers()['x-ai-input']
    turns.push(header ? JSON.parse(Buffer.from(header, 'base64').toString()) : route.request().postDataJSON())
    return route.fulfill({ json: header ? photos.shift() : { ...suggestion, items: [suggestion.items[0]] } })
  })
  const photo = async () => {
    await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
    await ui.getByText('Send photo').click()
    await expect(ui.getByRole('region', { name: 'Photo matches' })).toBeVisible()
  }
  await ui.getByRole('textbox').fill('Milk under ₹300.')
  await ui.getByLabel('Send request').click()
  await ui.getByLabel('Increase Fresh Milk').click()
  await photo()
  await expect(ui.getByText('Combined cart total ₹93')).toBeVisible()
  await page.setViewportSize({ width: 320, height: 850 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const add = ui.getByRole('button', { name: 'Add to proposal' })
  await ui.getByLabel('Choose from the catalogue').focus()
  await page.keyboard.press('Tab')
  await expect(add).toBeFocused()
  await expect(add).toHaveCSS('outline-style', 'solid')
  await ui.getByRole('region', { name: 'Photo matches' }).screenshot({ path: test.info().outputPath('matches-320.png') })
  await ui.getByText('Dismiss photo matches').click()
  await expect(ui.getByText('Combined cart total ₹93')).toBeVisible()
  await photo()
  await expect(ui.getByRole('log')).toContainText('photo is unclear')
  await ui.getByLabel('Choose from the catalogue').selectOption('bread')
  await add.click()
  await expect(ui.getByText('Combined cart total ₹138')).toBeVisible()
  await photo()
  await expect(ui.getByRole('log')).toContainText('No catalogue match')
  await ui.getByLabel('Choose from the catalogue').selectOption('bread')
  await ui.getByText('Already have it').click()
  await expect(ui.getByText('Pantry · Brown Bread')).toBeVisible()
  await expect(ui.getByText('Combined cart total ₹93')).toBeVisible()
  await photo()
  expect(turns.at(-1).context.pendingProposal).toEqual([{ op: 'add', productId: 'milk', quantity: 2 }])
  expect(turns.every(t => t.context.cart.length === 0)).toBe(true)
  await expect(ui.getByRole('region', { name: 'Photo matches' }).getByRole('group')).toHaveCount(2)
  await expect(ui.getByText('View cart')).toHaveCount(0)
})

test('a basket returned for a photo is rejected without losing the pending review', async ({ page }) => {
  const ui = page.locator('.assistant')
  await page.route('**/api/ai', route => route.fulfill({ json: route.request().headers()['x-ai-input']
    ? { ...suggestion, items: [], operations: [{ op: 'remove', productId: 'milk', quantity: 1 }] }
    : { ...suggestion, items: [suggestion.items[0]] } }))
  await ui.getByRole('textbox').fill('Milk under ₹300')
  await ui.getByLabel('Send request').click()
  await ui.getByLabel('Increase Fresh Milk').click()
  await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
  await ui.getByText('Send photo').click()
  await expect(ui.getByRole('alert')).toContainText('Invalid photo result')
  await expect(ui.getByRole('log').locator('article')).toHaveCount(1)
  await expect(ui.getByRole('region', { name: 'Photo matches' })).toHaveCount(0)
  await ui.getByText('Discard', { exact: true }).click()
  await expect(ui.getByText('Combined cart total ₹93')).toBeVisible()
  await expect(ui.getByText('View cart')).toHaveCount(0)
})

for (const scenario of ['delayed reply', 'invalid removal', 'cancelled reply']) {
  test('breakfast transcript with ' + scenario, async ({ page }) => {
    const ui = page.locator('.assistant')
    const turns = []
    const breakfast = { ...suggestion, intent: 'search_products',
      items: [...suggestion.items, { productId: 'eggs', quantity: 1 }] }
    const correction = scenario === 'invalid removal'
      ? { ...suggestion, items: [], operations: [{ op: 'remove', productId: 'bread', quantity: 1 }] }
      : { ...breakfast, intent: 'build_cart', message: 'Updated breakfast',
        items: [breakfast.items[0], breakfast.items[2]] }
    let release
    const pending = new Promise(resolve => { release = resolve })
    await page.route('**/api/ai', async route => {
      const req = route.request()
      const header = req.headers()['x-ai-input']
      turns.push(header ? JSON.parse(Buffer.from(header, 'base64').toString()) : req.postDataJSON())
      const index = turns.length - 1
      if (index === 2) await pending
      await route.fulfill({ json: [breakfast, detectedBread, correction, suggestion][index] })
    })
    const send = ui.getByLabel('Send request')
    const box = ui.getByRole('textbox')
    await box.fill('Breakfast for two under ₹300.')
    await send.click()
    expect(await waitForAssistantTurn(ui, 1)).toBe('message')
    await expect(ui.getByText('Combined cart total ₹169')).toBeVisible()
    await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
    await ui.getByText('Send photo').click()
    expect(await waitForAssistantTurn(ui, 2)).toBe('message')
    await expect(ui.getByRole('group', { name: 'Brown Bread' })).toBeVisible()
    await expect(ui.getByText('Combined cart total ₹169')).toBeVisible()
    await expect(ui.getByText('Pantry · Nothing selected')).toBeVisible()
    await page.evaluate(() => {
      window.SpeechRecognition = class {
        start() { this.onresult({ results: [[{ transcript: 'Remove bread, I already have it.' }]] }) }
        abort() {}
      }
    })
    await ui.getByText('Speak', { exact: true }).click()
    await expect(box).toHaveValue('Remove bread, I already have it.')
    await send.click()
    await expect.poll(() => turns.length).toBe(3)
    expect(turns[0].context.pendingProposal).toEqual([])
    for (const turn of turns.slice(1)) {
      expect(turn.context.pendingProposal).toEqual(breakfast.items.map(line => ({ ...line, op: 'add' })))
    }
    expect(turns[2]).toMatchObject({ source: 'voice', context: { cart: [], session: {
      budget: 30000, peopleCount: 2, pantryItems: ['bread'], history: [
        { source: 'text', productIds: ['milk', 'bread', 'eggs'] }, { source: 'image', productIds: ['bread'] },
      ],
    } } })
    const log = ui.getByRole('log')
    await expect(log.locator('article')).toHaveCount(2)
    if (scenario === 'cancelled reply') {
      await ui.getByText('Cancel', { exact: true }).filter({ visible: true }).click()
      release()
      await box.fill('Milk')
      await send.click()
      expect(await waitForAssistantTurn(ui, 3)).toBe('message')
      await expect(log.locator('article').last()).toContainText('Breakfast ideas')
      await expect(log).not.toContainText('Updated breakfast')
      expect(turns[3].context.session.history).toHaveLength(2)
      return
    }
    const response = page.waitForResponse(r => r.url().endsWith('/api/ai'))
    if (scenario === 'delayed reply') await expect(ui.getByText(/Still working/)).toBeVisible({ timeout: 6000 })
    release()
    expect((await response).status()).toBe(200)
    const outcome = await waitForAssistantTurn(ui, 3)
    if (scenario === 'invalid removal') {
      expect(outcome).toBe('removal-exceeds-cart')
      await expect(log.locator('article')).toHaveCount(2)
      await expect(ui.getByText('Confirm cart changes')).toHaveCount(0)
      return
    }
    expect(outcome).toBe('message')
    await expect(log.locator('article').last()).toContainText('Updated breakfast')
    await expect(ui.getByText('2 people · ₹300 including fees', { exact: true })).toBeVisible()
    await expect(ui.locator('.ai-card')).not.toContainText('Brown Bread')
    await expect(ui).toContainText('Proposed additions subtotal +₹99')
    await expect(ui).toContainText('Delivery fee ₹25')
    await expect(ui.getByText('Combined cart total ₹124')).toBeVisible()
    await expect(ui.getByText('View cart')).toHaveCount(0)
    await ui.getByText('Confirm cart changes').click()
    await expect(ui.getByText('View cart')).toBeVisible()
    await box.fill('Milk')
    await send.click()
    await expect.poll(() => turns.length).toBe(4)
    expect(turns[3].context.cart).toEqual([breakfast.items[0], breakfast.items[2]])
    expect(turns[3].context.pendingProposal).toEqual([])
  })
}

test('edited quantities survive clarification and dismissal clears pending changes', async ({ page }) => {
  const ui = page.locator('.assistant')
  const turns = []
  await page.route('**/api/ai', route => {
    turns.push(route.request().postDataJSON())
    const revised = { ...suggestion, items: [{ productId: 'milk', quantity: 2 }] }
    return route.fulfill({ json: turns.length === 3 ? revised : suggestion })
  })
  const send = async text => {
    await ui.getByRole('textbox').fill(text)
    await ui.getByLabel('Send request').click()
  }
  await send('Milk and bread')
  await ui.getByText('Confirm cart changes').click()
  await expect(ui.getByText('View cart')).toBeVisible()
  await send('More milk and bread')
  await ui.getByLabel('Increase Fresh Milk').click()
  await send('Remove bread')
  await expect(ui.getByRole('alert')).toContainText('proposed basket or your actual cart')
  expect(turns).toHaveLength(2)
  await send('Remove bread from the proposal')
  await expect(ui.locator('.ai-card')).not.toContainText('Brown Bread')
  await expect(ui.locator('.ai-line b')).toHaveText('2')
  await ui.getByText('Dismiss', { exact: true }).click()
  expect(turns[2].context.cart).toEqual(suggestion.items)
  expect(turns[2].context.pendingProposal).toEqual([
    { op: 'add', productId: 'milk', quantity: 2 },
    { op: 'add', productId: 'bread', quantity: 1 },
  ])
  await send('Milk')
  await expect.poll(() => turns.length).toBe(4)
  expect(turns[3].context.pendingProposal).toEqual([])
  expect(turns[3].context.cart).toEqual(suggestion.items)
})

test('punctuated breakfast budget survives bread photo and voice correction until changed or reset', async ({ page }) => {
  const ui = page.locator('.assistant')
  const turns = []
  await page.route('**/api/ai', route => {
    const req = route.request()
    const header = req.headers()['x-ai-input']
    turns.push(header ? JSON.parse(Buffer.from(header, 'base64').toString()) : req.postDataJSON())
    return route.fulfill({ json: header ? detectedBread : suggestion })
  })
  const send = ui.getByLabel('Send request')
  const box = ui.getByRole('textbox')
  await box.fill('Breakfast for two under ₹300.')
  await send.click()
  await expect(ui.getByText('2 people · ₹300 including fees', { exact: true })).toBeVisible()
  await ui.locator('input[type=file]').setInputFiles('public/images/bread.png')
  await ui.getByText('Send photo').click()
  await ui.getByRole('button', { name: 'Already have it' }).click()
  await page.evaluate(() => {
    window.SpeechRecognition = class {
      start() { this.onresult({ results: [[{ transcript: 'Remove bread, I already have it.' }]] }) }
      abort() {}
    }
  })
  await ui.getByText('Speak', { exact: true }).click()
  await expect(box).toHaveValue('Remove bread, I already have it.')
  await send.click()
  await expect(ui).toContainText('Proposed additions subtotal +₹34')
  await expect(ui).toContainText('Delivery fee ₹25')
  await expect(ui.getByText('Combined cart total ₹59')).toBeVisible()
  expect(turns.map(t => t.source)).toEqual(['text', 'image', 'voice'])
  for (const { context } of turns) {
    expect(context.session).toMatchObject({ budget: 30000, peopleCount: 2 })
    expect(context.cart).toEqual([])
  }
  expect(turns[2].context.session.pantryItems).toEqual(['bread'])
  expect(turns[2].context.session.history.map(t => t.source)).toEqual(['text', 'image'])
  await expect(ui.locator('.ai-card')).not.toContainText('Bread')
  await box.fill('Milk under ₹200.')
  await send.click()
  await expect(ui.getByText('2 people · ₹200 including fees', { exact: true })).toBeVisible()
  expect(turns[3].context.cart).toEqual([])
  await ui.getByText('Confirm cart changes').click()
  await expect(ui.getByText('View cart')).toBeVisible()
  await ui.getByRole('button', { name: 'New conversation' }).click()
  await selectMockMode(ui)
  await box.fill('Milk')
  await send.click()
  await expect.poll(() => turns.length).toBe(5)
  expect(turns[4].context.session).toMatchObject({ budget: null, pantryItems: [], history: [] })
  expect(turns[4].context.cart).toEqual([{ productId: 'milk', quantity: 1 }])
})

test('edited speech and photo preview share validated history', async ({ page }) => {
  const ui = page.locator('.assistant')
  const turns = []
  await page.route('**/api/ai', route => {
    const req = route.request()
    const header = req.headers()['x-ai-input']
    turns.push(header ? JSON.parse(Buffer.from(header, 'base64').toString()) : req.postDataJSON())
    return route.fulfill({ json: header ? detectedBread : suggestion })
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
  await ui.getByRole('button', { name: 'Already have it' }).click()
  await ui.getByRole('button', { name: /Skip what/ }).click()
  await ui.getByLabel('Send request').click()
  await expect(ui.getByText('Combined cart total ₹59')).toBeVisible()
  expect(turns[2].context.session.pantryItems).toEqual(['bread'])
  expect(turns[2].context.session.history.map(h => h.source)).toEqual(['voice', 'image'])
  expect(turns.every(t => !t.context.cart.length)).toBe(true)
  await expect(ui.locator('.ai-card')).not.toContainText('Bread')
  await ui.getByLabel('Increase Fresh Milk').click()
  await expect(ui.getByText('Combined cart total ₹93')).toBeVisible()
  await ui.getByText('Confirm cart changes').click()
  await expect(ui.getByText('View cart')).toBeVisible()
  await expect(ui.getByText('Confirm cart changes')).toHaveCount(0)
  await expect(page.getByLabel(/2 items in cart/).first()).toBeAttached()
})

test('fee guard, keyboard, responsive review and screenshots', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const ui = page.locator('.assistant')
  await page.route('**/api/ai', route => route.fulfill({ json: suggestion }))
  await ui.getByRole('textbox').fill('Milk under ₹58')
  await ui.getByRole('textbox').press('Enter')
  await expect(ui.getByText('Confirm cart changes')).toBeDisabled()
  await ui.getByRole('button', { name: 'New conversation' }).click()
  await selectMockMode(ui)
  await ui.getByText('Plan a meal').click()
  await ui.getByLabel('Send request').click()
  await expect(ui.getByText('Combined cart total ₹104')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 393, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 })
    await page.evaluate(() => window.scrollTo(0, 0))
    expect(await ui.evaluate(el => [el, ...el.querySelectorAll('div,section,article,button')].every(
      node => node.scrollWidth <= node.clientWidth + 1)), 'width ' + width).toBe(true)
    const confirm = ui.getByText('Confirm cart changes')
    await ui.locator('.ai-card button').filter({ hasText: /^\+/ }).last().focus()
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
  await expect(ui.getByText('Use Catalogue Match')).toBeVisible()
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
  await expect(ui.getByText('Sample Input')).toBeHidden()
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
  await ui.getByText('Confirm cart changes').click()
  await ui.getByRole('textbox').fill('Milk')
  await ui.getByLabel('Send request').click()
  await ui.getByText('Continue Shopping').click()
  await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible()
  await expect(page.getByLabel(/2 items in cart/).first()).toBeAttached()
})
