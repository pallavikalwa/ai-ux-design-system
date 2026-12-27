// A successful HTTP response can still fail client-side cart validation.
export async function waitForAssistantTurn(ui, number) {
  const message = ui.getByRole('log').locator('article').nth(number - 1).locator('p')
  const alert = ui.getByRole('alert')
  await message.or(alert).first().waitFor({ state: 'visible', timeout: 6000 })
  if (await alert.isVisible()) {
    return await alert.filter({ hasText: 'Requested removal exceeds' }).isVisible()
      ? 'removal-exceeds-cart' : 'assistant-alert'
  }
  return 'message'
}
