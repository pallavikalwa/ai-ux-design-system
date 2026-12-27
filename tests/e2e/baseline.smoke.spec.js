import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const SCREENSHOT_DIR = path.resolve('test-results/phase2-screenshots')
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]

test.describe('QuickAI Phase 2 (B, C, D) verification & responsive capture', () => {
  test('onboarding, responsive viewports, search, alternatives, checkout, persistence, and a11y', async ({ page }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
    const metrics = []

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const guestButton = page.getByRole('button', { name: /browse as guest/i })
    await expect(guestButton).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'onboarding-375x812.png'), fullPage: false })

    await guestButton.click()
    await expect(page.getByRole('navigation', { name: /main navigation/i })).toBeVisible()

    // Check responsive overflow & tap targets at 320, 375, 768, 1440
    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp)
      await page.waitForTimeout(200)

      const report = await page.evaluate(() => {
        const html = document.documentElement
        const overflowX = html.scrollWidth - html.clientWidth
        const visibleButtons = Array.from(document.querySelectorAll('button')).filter(
          (el) => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0,
        )
        const smallTargets = visibleButtons
          .map((el) => {
            const r = el.getBoundingClientRect()
            return {
              label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
              w: Math.round(r.width),
              h: Math.round(r.height),
            }
          })
          .filter((b) => b.w < 44 || b.h < 44)

        const searchInput = document.querySelector('input[type="search"]')
        let focusOutline = null
        if (searchInput) {
          searchInput.focus()
          const cs = getComputedStyle(searchInput)
          focusOutline = {
            outlineStyle: cs.outlineStyle,
            outlineWidth: cs.outlineWidth,
            outlineColor: cs.outlineColor,
          }
          searchInput.blur()
        }

        const imagesWithoutAlt = Array.from(document.querySelectorAll('img')).filter(
          (img) => img.getAttribute('alt') === null || img.getAttribute('alt').trim() === '',
        ).length

        const hasSidebar = (() => {
          const aside = document.querySelector('aside[aria-label="Desktop navigation"]')
          return aside ? aside.getBoundingClientRect().width > 0 : false
        })()

        return {
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          overflowX,
          scrollWidth: html.scrollWidth,
          clientWidth: html.clientWidth,
          visibleButtons: visibleButtons.length,
          buttonsUnder44pxCount: smallTargets.length,
          sampleSmallTargets: smallTargets.slice(0, 5),
          focusOutline,
          imagesWithoutAlt,
          hasDesktopSidebar: hasSidebar,
        }
      })

      metrics.push(report)
      expect(report.overflowX, `Horizontal overflow at ${report.viewport}`).toBeLessThanOrEqual(0)
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `home-${vp.width}x${vp.height}.png`),
        fullPage: false,
      })
    }

    // Desktop product detail & alternatives + add to cart + checkout + simulated tracking
    await page.setViewportSize({ width: 1440, height: 900 })
    const search = page.getByRole('searchbox', { name: /search products/i })
    await search.click()
    await search.fill('Milk')
    await page.getByRole('button', { name: /fresh milk/i }).first().click()
    await expect(page.getByRole('heading', { name: /fresh milk/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Pairs well with', exact: true })).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'product-detail-1440x900.png'), fullPage: false })

    await page.getByRole('button', { name: /add to cart/i }).first().click()
    await page.getByRole('button', { name: /view cart/i }).first().click()
    await expect(page.getByRole('heading', { name: /^cart$/i })).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'cart-1440x900.png'), fullPage: false })

    await page.getByRole('button', { name: /review order/i }).click()
    const review = page.getByRole('dialog', { name: 'Final review' })
    await review.getByText('Remove').click()
    await expect(review.getByText('Confirm order')).toBeDisabled()
    await review.getByText('Add more products').click()
    await page.getByLabel('Search catalogue').fill('Fresh Milk')
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await page.getByLabel('Close catalogue').click()
    await expect(review.getByText('Total ₹59')).toBeVisible()
    const more = review.getByLabel('Increase Fresh Milk')
    for (let i = 1; i < 18; i++) await more.click()
    await expect(more).toBeDisabled()
    await review.getByRole('button', { name: 'Undo' }).click()
    await expect(review.getByText(/stock limit/)).toBeVisible()
    await expect(more).toBeDisabled()
    await expect(review.getByText('Total ₹612', { exact: true })).toBeVisible()
    await review.getByLabel('Decrease Fresh Milk').click()
    const total = await review.getByText(/^Total /).innerText()
    await expect(page.getByRole('article', { name: 'RECEIPT' })).toHaveCount(0)
    await review.getByRole('button', { name: /confirm order/i }).click()
    await expect(page.getByRole('heading', { name: 'Order Confirmed' })).toBeVisible()
    await expect(page.locator('.parcel')).toHaveAttribute('src', '/images/milk.png')
    await page.getByText('View Receipt').click()
    const receipt = page.getByRole('article', { name: 'RECEIPT' })
    await expect(receipt.getByRole('row', { name: /TOTAL / })).toContainText(total.slice(6))
    await expect(receipt).toHaveCSS('animation-name', 'receiptIn')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [320, 360, 375, 393, 430, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await receipt.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth)).toBe(true)
      if (width === 320 || width === 1440) await receipt.screenshot({ path: path.join(SCREENSHOT_DIR, 'receipt-' + width + '.png') })
    }
    await page.getByRole('button', { name: /track order/i }).click()
    await expect(page.getByText(/simulated order tracking only/i)).toBeVisible()
    await page.goBack()
    await expect(receipt).toBeVisible()
    await page.goBack()
    await expect(page.getByText('Order Confirmed')).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('searchbox')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)

    // Reload persistence check: onboarding stays complete and order persists in Profile
    await page.reload()
    await page.waitForLoadState('networkidle')
    await expect(page.getByRole('searchbox', { name: /search products/i })).toBeVisible()
    await page.getByRole('button', { name: /^profile$/i }).first().click()
    await expect(page.getByText(/simulated snapshot/i)).toBeVisible()

    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, 'audit-metrics.json'),
      JSON.stringify(metrics, null, 2),
    )
  })
})
