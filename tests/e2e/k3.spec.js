import { expect, test } from '@playwright/test'

const widths = [320, 360, 375, 393, 430, 768, 1440]
const button = (page, name) => page.getByRole('button', { name, exact: true })

test.beforeEach(async ({ page }) => {
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await button(page, 'Browse as Guest').click()
  await page.evaluate(() => document.fonts.ready)
})

async function inspect(page, name, capture = 0) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    const issues = await page.evaluate(() => {
      const problems = []
      const root = document.querySelector('dialog[open] dialog[open],dialog[open]:not(:has(dialog[open]))') || document
      if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow')
      for (const el of root.querySelectorAll('button, input, select, summary, a[href], .address-row, .product-card')) {
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height) continue
        const title = el.ariaLabel || el.innerText.slice(0, 45)
        if (r.width < 43.99 || r.height < 43.99) problems.push([title, r.width, r.height])
        if (el.scrollWidth > el.clientWidth + 1 && !el.matches('input,select')) problems.push([title, 'overflow'])
      }
      return problems
    })
    expect.soft(issues, name + ' at ' + width).toEqual([])
    if (capture === width) await page.screenshot({ path: 'test-results/k3/' + name + '-' + width + '.png' })
  }
}

async function wrap(page, first, last) {
  await expect(first).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(last).toBeFocused()
  await expect(last).toHaveCSS('outline-color', 'rgb(37, 99, 235)')
  await expect(last).toHaveCSS('outline-width', '2px')
  await expect(last).toHaveCSS('outline-offset', '2px')
  await page.keyboard.press('Tab')
  await expect(first).toBeFocused()
}

async function checkHint(input) {
  const colors = await input.evaluate(el => [getComputedStyle(el, '::placeholder').color,
    getComputedStyle(el).backgroundColor, getComputedStyle(el).borderColor])
  expect(colors).toEqual(['rgb(98, 107, 101)', 'rgb(255, 255, 255)', 'rgb(98, 107, 101)'])
}

test('shopping cards, switches, saved addresses and dialogs', async ({ page }) => {
  const b = name => button(page, name)
  await inspect(page, 'home', 393)
  const card = page.locator('.product-card:visible').first()
  const open = card.getByRole('button', { name: /Open product details/ })
  await open.focus()
  await page.keyboard.press('Tab')
  const save = card.getByRole('button', { name: /^Save/ })
  await expect(save).toBeFocused()
  await expect(save).toHaveCSS('outline-color', 'rgb(37, 99, 235)')
  await expect(save).toHaveCSS('outline-style', 'solid')
  await expect(save).toHaveCSS('outline-width', '2px')
  await expect(save).toHaveCSS('outline-offset', '2px')
  await page.keyboard.press('Tab')
  await expect(card.getByRole('button', { name: /^Add/ })).toBeFocused()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await inspect(page, 'scaled-home', 320)
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  await page.getByRole('button', { name: /Save Malai Paneer/ }).first().click()
  await page.getByRole('button', { name: /^Wishlist,/ }).click()
  await inspect(page, 'wishlist')
  await b('Move Malai Paneer to cart').click()
  await b('Categories').click()
  await inspect(page, 'categories')
  await b('Profile').click()
  await b('Set default').click()
  await page.locator('.address-row').first().evaluate(el => el.scrollIntoView({ block: 'center' }))
  await inspect(page, 'addresses', 320)
  await b('Add').click()
  await checkHint(page.getByLabel('Pincode'))
  await b('Cancel').click()
  const reset = b('Reset Data')
  await reset.click()
  await wrap(page, b('Cancel'), button(page.getByRole('dialog'), 'Reset Data'))
  await page.keyboard.press('Escape')
  await expect(reset).toBeFocused()
  await page.getByRole('navigation').getByRole('button', { name: 'Ask QuickAI' }).click()
  await checkHint(page.getByLabel('Shopping request'))
  await inspect(page, 'assistant')
  await b('Sample photo demo').click()
  await wrap(page, b('Take a photo'), b('Cancel'))
  await page.keyboard.press('Escape')
  await expect(b('Sample photo demo')).toBeFocused()
})

test('review focus, nested catalogue, reduced motion and demo progress', async ({ page }) => {
  const b = name => button(page, name)
  await page.getByRole('searchbox').click()
  await page.getByRole('searchbox').fill('milk')
  await inspect(page, 'search')
  await page.getByRole('button', { name: /^Filters/ }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toHaveText('Filters')
  await inspect(page, 'filters')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /Fresh Milk.*Open product/ }).first().click()
  await inspect(page, 'details')
  await b('Add to Cart').click()
  await page.getByRole('button', { name: /View Cart/i }).click()
  await inspect(page, 'bag')
  const review = page.getByRole('button', { name: /Review order/ })
  await review.click()
  await wrap(page, b('Close review'), b('Confirm order'))
  await b('Add more products').click()
  const search = page.getByLabel('Search catalogue')
  await expect(page.getByRole('heading', { name: 'Add products', level: 3 })).toBeVisible()
  await search.fill('Milk')
  await wrap(page, search, button(page.getByRole('dialog', { name: 'Add products' }), 'Add'))
  await b('Close catalogue').click()
  await expect(b('Add more products')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(review).toBeFocused()
  await review.click()
  await inspect(page, 'review', 375)
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await inspect(page, 'scaled-review', 320)
  await page.setViewportSize({ width: 320, height: 900 })
  await b('Confirm order').click()
  await expect(page.locator('.parcel').first()).toHaveCSS('animation-name', 'none')
  await b('Track Order').click()
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  await expect(page.getByRole('heading', { name: 'Delivery Progress' })).toBeVisible()
  await page.getByText('Preview demo stages').click()
  const group = page.getByRole('group', { name: 'Demo Controls' })
  for (const label of ['Confirmed', 'Packing', 'Dispatched', 'Delivered']) {
    await button(group, label).press('Enter')
    await expect(group.getByRole('button', { pressed: true })).toHaveText(label)
    await expect(page.locator('[aria-current=step]')).toContainText(label)
  }
  await inspect(page, 'tracking', 768)
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await expect(button(group, 'Delivered')).toHaveCSS('font-size', '28px')
  await inspect(page, 'scaled-tracking', 430)
})
