import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const SCREENSHOT_DIR = path.resolve('test-results/baseline-screenshots')
const WIDTHS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]

test.describe('QuickAI baseline smoke & responsive capture', () => {
  test('guest flow, search, add to cart, and baseline viewport audit', async ({ page }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
    const metrics = []

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1600)

    const guestButton = page.getByRole('button', { name: /browse as guest/i })
    await expect(guestButton).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'onboarding-375x812.png'), fullPage: false })

    await guestButton.click()
    await expect(page.getByRole('navigation', { name: /main navigation/i })).toBeVisible()

    // Capture baseline screenshots and record overflow/layout/a11y facts without failing on existing issues.
    for (const vp of WIDTHS) {
      await page.setViewportSize(vp)
      await page.waitForTimeout(250)

      const report = await page.evaluate(() => {
        const html = document.documentElement
        const overflowX = html.scrollWidth - html.clientWidth
        const buttons = Array.from(document.querySelectorAll('button'))
        const smallTargets = buttons
          .map((el) => {
            const r = el.getBoundingClientRect()
            return {
              label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
              w: Math.round(r.width),
              h: Math.round(r.height),
            }
          })
          .filter((b) => b.w > 0 && b.h > 0 && (b.w < 44 || b.h < 44))

        const searchInput = document.querySelector('input[type="search"]')
        let searchFocusOutline = null
        if (searchInput) {
          searchInput.focus()
          const cs = getComputedStyle(searchInput)
          searchFocusOutline = {
            outlineStyle: cs.outlineStyle,
            outlineWidth: cs.outlineWidth,
            outlineColor: cs.outlineColor,
          }
          searchInput.blur()
        }

        const imagesWithoutAlt = Array.from(document.querySelectorAll('img')).filter(
          (img) => img.getAttribute('alt') === null || img.getAttribute('alt').trim() === '',
        ).length

        const nav = document.querySelector('nav[aria-label="Main navigation"]')
        const navRect = nav ? nav.getBoundingClientRect() : null

        return {
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          scrollWidth: html.scrollWidth,
          clientWidth: html.clientWidth,
          overflowX,
          totalVisibleButtons: buttons.filter((el) => el.getBoundingClientRect().width > 0).length,
          buttonsUnder44pxCount: smallTargets.length,
          sampleSmallTargets: smallTargets.slice(0, 6),
          searchFocusOutline,
          imagesWithoutAlt,
          navWidth: navRect ? Math.round(navRect.width) : null,
          navHeight: navRect ? Math.round(navRect.height) : null,
        }
      })

      metrics.push(report)
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `home-${vp.width}x${vp.height}.png`),
        fullPage: false,
      })
    }

    // Core smoke check at mobile viewport: search and add milk to cart.
    await page.setViewportSize({ width: 375, height: 812 })
    const search = page.getByRole('searchbox', { name: /search products/i })
    await search.fill('Milk')
    await expect(page.getByText('Fresh Milk').first()).toBeVisible()

    const addBtn = page.getByRole('button', { name: /add fresh milk/i }).first()
    if ((await addBtn.count()) > 0) {
      await addBtn.click()
      await expect(page.getByRole('button', { name: /view cart, 1 item/i })).toBeVisible()
    } else {
      const genericAdd = page.getByRole('button', { name: /^add$/i }).first()
      await genericAdd.click()
      await expect(page.getByRole('button', { name: /view cart, 1 item/i })).toBeVisible()
    }

    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, 'audit-metrics.json'),
      JSON.stringify(metrics, null, 2),
    )
  })
})
