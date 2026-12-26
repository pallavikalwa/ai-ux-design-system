// One fixed object and one bounded record across all callers and modes.
export class AiQuota {
  constructor(state) {
    this.storage = state.storage
  }

  async fetch(request) {
    const client = request.headers.get('X-Client')
    if (!/^[a-f0-9]{64}$/.test(client ?? '')) return new Response(null, { status: 400 })
    const status = await this.storage.transaction(async tx => {
      const previous = await tx.get('usage')
      const now = Date.now()
      const day = Math.floor(now / 86400000)
      const count = previous?.day === day ? previous.count : 0
      const recent = (previous?.recent ?? []).filter(entry => entry.time > now - 60000)
      if (count >= 20 || recent.filter(entry => entry.client === client).length >= 5) {
        return 429
      }
      recent.push({ client, time: now })
      await tx.put('usage', { day, count: count + 1, recent })
      return 204
    })
    return new Response(null, { status })
  }
}
