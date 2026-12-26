import { handleAi, isLoopback } from './proxy.js'
export { AiQuota } from './quota.js'

export default {
  async fetch(request, env) {
    const { pathname, hostname } = new URL(request.url)
    if (pathname === '/api/ai') {
      // Local feasibility passed. Keep public traffic gated pending release review.
      const local = isLoopback(hostname)
      return handleAi(request, env, local)
    }
    return env.ASSETS.fetch(request)
  },
}
