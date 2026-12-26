// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import worker from '../../worker/index.js'
import { handleAi } from '../../worker/proxy.js'
import { AiQuota } from '../../worker/quota.js'

const origin = 'https://shop.example'
const input = { mode: 'live', text: 'Milk' }
const item = { productId: 'milk', quantity: 1 }
const result = { intent: 'search_products', message: 'Milk', items: [item], operations: [], clarification: null }
let env, reserve, provider

function request(body = input, headers = {}) {
  return new Request(origin + '/api/ai', {
    method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1', ...headers },
  })
}

function output(data) {
  return Response.json({ status: 'completed', steps: [
    { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(data) }] },
  ] })
}

beforeEach(() => {
  provider = vi.fn(async () => output(result))
  vi.stubGlobal('fetch', provider)
  reserve = vi.fn(async () => new Response(null, { status: 204 }))
  env = {
    LIVE_AI_ENABLED: 'true', GEMINI_API_KEY: 'mock', QUOTA_SECRET: 'x'.repeat(32),
    ALLOWED_ORIGINS: origin, AI_QUOTA: { idFromName: name => name, get: () => ({ fetch: reserve }) },
  }
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('locks the public route even with flags set and preserves assets', async () => {
  expect((await worker.fetch(request(), env)).status).toBe(503)
  env.ASSETS = { fetch: () => 'app' }
  expect(await worker.fetch(new Request(origin), env)).toBe('app')
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it.each([
  ['{', {}, 400], ['x'.repeat(4097), {}, 413], [{ ...input, model: 'other' }, {}, 400],
  [{ ...input, text: ' ' }, {}, 400], [{ ...input, text: 'a'.repeat(501) }, {}, 400],
  [{ ...input, mode: 'offline' }, {}, 400], [input, { Origin: origin + '.evil' }, 403],
  [input, { 'Content-Type': 'image/png' }, 415], [input, { 'CF-Connecting-IP': '' }, 403],
])('rejects invalid input %# before quota', async (body, headers, status) => {
  expect((await handleAi(request(body, headers), env, true)).status).toBe(status)
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it('fails closed on missing controls, exhausted quotas and storage errors', async () => {
  for (const key of Object.keys(env)) {
    expect((await handleAi(request(), { ...env, [key]: undefined }, true)).ok).toBe(false)
  }
  reserve.mockResolvedValueOnce(new Response(null, { status: 429 })).mockRejectedValueOnce(new Error())
  expect((await handleAi(request(), env, true)).status).toBe(429)
  expect((await handleAi(request(), env, true)).status).toBe(503)
  expect(provider).not.toHaveBeenCalled()
})

it.each(['live', 'sample'])('routes %s through the same guarded adapter', async mode => {
  const response = await handleAi(request({ ...input, mode }), env, true)
  expect(await response.json()).toEqual(result)
  expect(reserve.mock.calls[0][1].headers['X-Client']).toMatch(/^[a-f0-9]{64}$/)
  const [url, options] = provider.mock.calls[0]
  expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions')
  expect(options.headers['x-goog-api-key']).toBe('mock')
  expect(JSON.parse(options.body)).toMatchObject({ store: false, input: 'Milk' })
})

it.each([
  { requiresConfirmation: false }, { operations: [{ op: 'remove', ...item }] },
  { intent: 'checkout' }, { items: [item, item] }, { message: '<script>' },
  { items: [{ ...item, productId: 'fake' }] }, { items: [{ ...item, quantity: 1.5 }] },
])('rejects untrusted output %#', async change => {
  provider.mockResolvedValueOnce(output({ ...result, ...change }))
  expect((await handleAi(request(), env, true)).status).toBe(502)
})

it('aborts a stalled provider', async () => {
  vi.useFakeTimers()
  let started
  const ready = new Promise(resolve => { started = resolve })
  provider.mockImplementationOnce((_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error()))
    started()
  }))
  const response = handleAi(request(), env, true)
  await ready
  vi.advanceTimersByTime(15000)
  expect((await response).status).toBe(504)
})

it('does not leak provider errors or retry', async () => {
  provider.mockResolvedValueOnce(new Response('private', { status: 403 }))
  const response = await handleAi(request(), env, true)
  expect(response.status).toBe(502)
  expect(await response.text()).not.toContain('private')
  expect(provider).toHaveBeenCalledTimes(1)
})

it('preserves the rolling minute across UTC midnight and resets daily usage', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-01-01T23:59:50Z'))
  let usage
  const quota = new AiQuota({ storage: { transaction: fn => fn({
    get: () => usage, put: (_, data) => { usage = data },
  }) } })
  const req = new Request(origin, { headers: { 'X-Client': 'a'.repeat(64) } })
  for (let i = 0; i < 5; i++) expect((await quota.fetch(req)).status).toBe(204)
  vi.advanceTimersByTime(11000)
  expect((await quota.fetch(req)).status).toBe(429)
  vi.advanceTimersByTime(49000)
  expect((await quota.fetch(req)).status).toBe(204)
  expect(usage.count).toBe(1)
})

it('serializes concurrent reservations in local SQLite across clients', async () => {
  vi.unstubAllGlobals()
  const mf = new Miniflare(convertV4MiniflareOptions({
    compatibilityDate: '2026-12-23',
    modules: true, scriptPath: 'worker/quota.js',
    durableObjects: { AI_QUOTA: { className: 'AiQuota', useSQLite: true } },
  }))
  try {
    const ns = await mf.getDurableObjectNamespace('AI_QUOTA')
    const stub = ns.get(ns.idFromName('global'))
    async function burst(client) {
      return Promise.all(Array.from({ length: 8 }, async () =>
        (await stub.fetch(origin, { headers: { 'X-Client': client.repeat(64) } })).status))
    }
    const first = await burst('a')
    expect(first.filter(s => s === 204)).toHaveLength(5)
    const rest = (await Promise.all(['b', 'c', 'd', 'e'].map(burst))).flat()
    expect(rest.filter(s => s === 204)).toHaveLength(15)
    expect([...first, ...rest].filter(s => s === 429)).toHaveLength(20)
  } finally {
    await mf.dispose()
  }
}, 20000)
