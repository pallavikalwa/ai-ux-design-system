import { handleAi } from './proxy.js'
export { AiQuota } from './quota.js'

// Separate release gate. Environment changes alone must never enable the spike.
const feasibilityVerified = false

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/ai') {
      return handleAi(request, env, feasibilityVerified)
    }
    return env.ASSETS.fetch(request)
  },
}
