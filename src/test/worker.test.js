// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import { PhotonImage } from '@cf-wasm/photon'
import { ITEMS } from '../data/items.js'
import { ask } from '../lib/assistant.js'
import { prepareTurn } from '../lib/ai-session.js'
import { useQuickAiStore as store } from '../store/useQuickAiStore.js'
import { rehearseBreakfast } from '../../tests/feasibility.js'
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
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  provider = vi.fn(async () => output(result))
  vi.stubGlobal('fetch', provider)
  reserve = vi.fn(async () => new Response(null, { status: 204 }))
  env = {
    LIVE_AI_ENABLED: 'true', GEMINI_API_KEY: 'mock', QUOTA_SECRET: 'x'.repeat(32),
    ALLOWED_ORIGINS: origin, AI_QUOTA: { idFromName: name => name, get: () => ({ fetch: reserve }) },
  }
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('locks the public route even with flags set and preserves assets', async () => {
  const disabled = await worker.fetch(request(), env)
  expect(disabled.status).toBe(503)
  expect(console.warn).not.toHaveBeenCalled()
  expect(await disabled.json()).toEqual({ code: 'AI_DISABLED' })
  env.ASSETS = { fetch: () => 'app' }
  expect(await worker.fetch(new Request(origin), env)).toBe('app')
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it.each([
  ['{', {}, 400], ['x'.repeat(4097), {}, 413], [{ ...input, model: 'other' }, {}, 400],
  [{ ...input, text: ' ' }, {}, 400], [{ ...input, text: 'a'.repeat(501) }, {}, 400],
  [{ ...input, mode: 'offline' }, {}, 400], [input, { Origin: origin + '.evil' }, 403],
  [input, { 'Content-Type': 'image/png' }, 400], [input, { 'CF-Connecting-IP': '' }, 403],
  [input, { 'Content-Type': 'image/gif' }, 415],
  [{ ...input, source: 'image' }, {}, 400], [{ ...input, source: 'audio' }, {}, 400],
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
  const payload = JSON.parse(options.body)
  expect(payload).toMatchObject({
    model: 'gemini-3.5-flash-lite', store: false, generation_config: { max_output_tokens: 1024 },
    response_format: { type: 'text', mime_type: 'application/json', schema: {
      additionalProperties: false, properties: { operations: { items: { additionalProperties: false, required: ['op', 'productId', 'quantity'] } } },
    } },
  })
  expect(JSON.parse(payload.input)).toEqual({ source: 'text', text: 'Milk' })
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

it('locks both modes in workerd and serializes reservations in local SQLite', async () => {
  vi.unstubAllGlobals()
  const outbound = vi.fn(() => new Response(null, { status: 403 }))
  const bundle = await build({
    entryPoints: ['worker/index.js'], bundle: true, format: 'esm', conditions: ['workerd'],
    external: ['*.wasm'], write: false,
  })
  const mf = new Miniflare(convertV4MiniflareOptions({
    compatibilityDate: '2026-12-23',
    modules: [
      { type: 'ESModule', path: 'index.js', contents: bundle.outputFiles[0].text },
      { type: 'CompiledWasm', path: 'lib/photon_rs_bg.wasm',
        contents: readFileSync(createRequire(import.meta.url).resolve('@cf-wasm/photon/photon.wasm')) },
    ],
    bindings: { LIVE_AI_ENABLED: 'false' },
    outboundService: outbound,
    durableObjects: { AI_QUOTA: { className: 'AiQuota', useSQLite: true } },
  }))
  try {
    for (const mode of ['live', 'sample']) {
      const response = await mf.dispatchFetch(origin + '/api/ai', {
        method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, mode }),
      })
      expect(response.status).toBe(503)
      expect(response.headers.get('Cache-Control')).toBe('no-store')
      expect(await response.json()).toEqual({ code: 'AI_DISABLED' })
    }
    expect(outbound).not.toHaveBeenCalled()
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
    expect((await stub.fetch(origin, { headers: { 'X-Client': 'f'.repeat(64) } })).status).toBe(429)
  } finally {
    await mf.dispose()
  }
}, 20000)

const png = readFileSync('public/images/bread.png')
const detected = { status: 'matched', candidates: ['bread'] }
const webp = Buffer.from('UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoCAAIAAUAmJaACdLoB+AADsAD+8ut//NgVzXPv9//S4P0uD9Lg/9KQAAA=', 'base64')

function photo(bytes, mime, metadata = { ...input, source: 'image' }) {
  return new Request(origin + '/api/ai', {
    method: 'POST', body: bytes,
    headers: {
      Origin: origin, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': mime,
      'X-AI-Input': Buffer.from(JSON.stringify(metadata)).toString('base64'),
    },
  })
}

it('isolates bread pixels from planning context and uses a detection-only schema', async () => {
  const { context } = prepareTurn(store, 'image', { budget: 30000, peopleCount: 2 })
  const metadata = { mode: 'live', text: 'Identify groceries', source: 'image', context }
  provider.mockResolvedValueOnce(output(detected))
  const response = await handleAi(photo(png, 'image/png', metadata), env, true)
  expect(await response.json()).toEqual(detected)
  const payload = JSON.parse(provider.mock.lastCall[1].body)
  const [text, image] = payload.input
  expect(text.text).toBe('Identify the visible groceries.')
  expect(payload.system_instruction).not.toContain('pendingProposal')
  const schema = payload.response_format.schema
  expect(Object.keys(schema.properties)).toEqual(['status', 'candidates'])
  expect(schema.additionalProperties).toBe(false)
  expect(schema.properties.candidates.items.enum).toContain('bread')
  expect(image).toMatchObject({ type: 'image', mime_type: 'image/jpeg' })
  const decoded = PhotonImage.new_from_byteslice(Buffer.from(image.data, 'base64'))
  try {
    expect([decoded.get_width(), decoded.get_height()]).toEqual([829, 829])
  } finally {
    decoded.free()
  }
})

it.each([
  result, { ...detected, operations: [{ op: 'remove', productId: 'bread', quantity: 1 }] },
  { ...detected, confidence: 98 }, { ...detected, candidates: ['invented'] },
  { ...detected, candidates: ['bread', 'bread'] }, { ...detected, candidates: [] },
  { ...detected, status: 'no_match' },
])('rejects unexpected image data at the Worker and browser boundaries %#', async invalid => {
  provider.mockResolvedValueOnce(output(invalid))
  expect((await handleAi(photo(png, 'image/png'), env, true)).status).toBe(502)
  vi.stubGlobal('navigator', { onLine: true })
  provider.mockResolvedValueOnce(Response.json(invalid))
  await expect(ask({ ...input, source: 'image', image: new Blob([png], { type: 'image/png' }) }))
    .rejects.toThrow(/Invalid photo result/)
})

it('rejects stale detections, including replies arriving after a cart change', () => {
  const state = { ...store.getState() }
  const isolated = { getState: () => state, setState: vi.fn() }
  const photoTurn = prepareTurn(isolated, 'image')
  expect(() => photoTurn.accept(result)).toThrow(/Invalid image detection/)
  state.cartRevision++
  expect(photoTurn.accept(detected)).toBe(false)
  expect(isolated.setState).not.toHaveBeenCalled()
})

it('decodes JPEG and WebP, sending only re-encoded pixels', async () => {
  const image = PhotonImage.new_from_byteslice(webp)
  const jpeg = image.get_bytes_jpeg(70)
  image.free()
  for (const [bytes, mime] of [[jpeg, 'image/jpeg'], [webp, 'image/webp']]) {
    provider.mockResolvedValueOnce(output(detected))
    expect((await handleAi(photo(bytes, mime), env, true)).status).toBe(200)
    const part = JSON.parse(provider.mock.lastCall[1].body).input[1]
    expect(part.mime_type).toBe('image/jpeg')
    const decoded = PhotonImage.new_from_byteslice(Buffer.from(part.data, 'base64'))
    expect([decoded.get_width(), decoded.get_height()]).toEqual([2, 2])
    decoded.free()
  }
})

it('rejects oversized streams, mismatched formats, bad dimensions, animation and corrupt pixels', async () => {
  const tall = Buffer.from(png)
  tall.writeUInt32BE(2049, 20)
  const many = Buffer.from(png)
  many.writeUInt32BE(1600, 16)
  const corrupt = Buffer.from(png)
  corrupt[corrupt.indexOf('IDAT') + 4] ^= 255
  const animated = Buffer.from(png)
  animated.write('acTL', 37)
  expect((await handleAi(photo(new Uint8Array(5000001), 'image/png'), env, true)).status).toBe(413)
  for (const bytes of [webp, tall, many, animated, png.subarray(0, 100), corrupt]) {
    expect((await handleAi(photo(bytes, 'image/png'), env, true)).status).toBe(400)
  }
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it('passes pending quantities separately from the actual bag and pantry to the provider', async () => {
  const operations = [{ op: 'add', ...item, quantity: 2 }, { op: 'add', productId: 'bread', quantity: 1 }]
  const { context } = prepareTurn(store, 'voice', { budget: 30000, pantryItems: ['bread'] },
    { revision: store.getState().cartRevision, operations })
  const res = await handleAi(request({ ...input, text: 'Remove bread', source: 'voice', context }), env, true)
  expect(res.status).toBe(200)
  const payload = JSON.parse(provider.mock.lastCall[1].body)
  expect(JSON.parse(payload.input).context).toMatchObject({
    pendingProposal: operations, cart: [], session: { budget: 30000, pantryItems: ['bread'] },
  })
  expect(payload.system_instruction).toContain('context.pendingProposal')
  expect(payload.system_instruction).toContain('empty operations')
  expect(payload.system_instruction).toContain('ambiguous')
})

it('drops stale proposals and rejects wrong-target operations without writing to the cart', () => {
  const state = { ...store.getState(), cart: { milk: 1 }, cartRevision: 7 }
  const isolated = { getState: () => state, setState: vi.fn() }
  const pending = { revision: 7, operations: [{ op: 'add', ...item, quantity: 2 }] }
  const turn = prepareTurn(isolated, 'voice', {}, pending)
  const removal = { ...result, intent: 'build_cart', items: [], operations: [{ op: 'remove', ...item }] }
  expect(() => turn.accept(removal, 'proposal')).toThrow(/edits your cart/)
  expect(() => turn.accept(removal)).toThrow(/proposed basket or your actual cart/)
  expect(() => turn.accept({ ...removal, operations: [{ op: 'remove', ...item, quantity: 2 }] }, 'cart'))
    .toThrow(/exceeds/)
  expect(isolated.setState).not.toHaveBeenCalled()
  expect(turn.accept(removal, 'cart')).toBe(true)
  expect(state.cart).toEqual({ milk: 1 })
  state.cartRevision++
  expect(turn.accept(result)).toBe(false)
  expect(prepareTurn(isolated, 'text', {}, pending).context.pendingProposal).toEqual([])
})

it('rejects untrusted session and cart fields before quota', async () => {
  const { context } = prepareTurn(store, 'text')
  const changes = [
    { budget: -1 }, { peopleCount: 1.5 }, { pantryItems: ['fake'] },
    { dietaryPrefs: ['x'.repeat(41)] }, { history: [{ transcript: 'private' }] },
    { photo: 'data' }, { history: Array(4).fill({ source: 'text', intent: 'clarify', productIds: [] }) },
  ]
  for (const invalid of [
    ...changes.map(change => ({ ...context, session: { ...context.session, ...change } })),
    { ...context, cart: [item, item] }, { ...context, cartRevision: -1 }, { ...context, price: 0 },
    { ...context, pendingProposal: [{ op: 'add', ...item, quantity: -1 }] },
    { ...context, pendingProposal: [{ op: 'add', ...item, price: 0 }] },
  ]) {
    expect((await handleAi(request({ ...input, context: invalid }), env, true)).status).toBe(400)
  }
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it('discards stale answers on cart changes, competing turns and reset', () => {
  const turn = prepareTurn(store, 'text')
  store.setState({ cartRevision: 1 })
  expect(turn.accept(result)).toBe(false)
  const pending = prepareTurn(store, 'image')
  expect(prepareTurn(store, 'voice').accept(result)).toBe(true)
  expect(pending.accept(result)).toBe(false)
  const late = prepareTurn(store, 'text')
  store.getState().clearSessionContext()
  expect(late.accept(result)).toBe(false)
  store.setState({ cartRevision: 0 })
})

function localSend(init) {
  const req = new Request(origin + '/api/ai', {
    ...init, headers: { ...init.headers, Origin: origin, 'CF-Connecting-IP': '192.0.2.1' },
  })
  return handleAi(req, env, true)
}

it('rehearses three bounded turns using synthetic responses and no cart mutation', async () => {
  const bread = { productId: 'bread', quantity: 1 }
  const initialCart = store.getState().cart
  provider.mockResolvedValueOnce(output({ ...result, intent: 'build_cart', items: [item, bread] }))
    .mockResolvedValueOnce(output(detected))
    .mockResolvedValueOnce(output({ ...result, intent: 'build_cart' }))
  const metrics = await rehearseBreakfast(store, png, localSend)
  expect(metrics.map(m => m.source)).toEqual(['voice', 'image', 'text'])
  expect(store.getState().cart).toBe(initialCart)
  expect(reserve).toHaveBeenCalledTimes(3)
  expect(provider).toHaveBeenCalledTimes(3)
  const inputs = provider.mock.calls.map(([, options]) => JSON.parse(options.body).input)
  expect(inputs[1][1].type).toBe('image')
  expect(inputs[1][0].text).toBe('Identify the visible groceries.')
  expect(JSON.parse(inputs[2]).context.session).toMatchObject({
    budget: 30000, peopleCount: 2, pantryItems: ['bread'],
    history: [{ source: 'voice', productIds: ['milk', 'bread'] }, { source: 'image', productIds: ['bread'] }],
  })
  expect(store.getState().sessionContext.history).toEqual([])
})

it('stops the rehearsal on quota denial without retry or fallback', async () => {
  reserve.mockResolvedValueOnce(new Response(null, { status: 429 }))
  await expect(rehearseBreakfast(store, png, localSend)).rejects.toThrow('Worker unavailable')
  expect(reserve).toHaveBeenCalledTimes(1)
  expect(provider).not.toHaveBeenCalled()
})

const localOrigin = 'http://127.0.0.1:8787'
function localRequest(init) {
  const req = new Request(localOrigin + '/api/ai', init)
  req.headers.set('Origin', localOrigin)
  req.headers.set('CF-Connecting-IP', '127.0.0.1')
  return req
}

it.each(['false', undefined, 'TRUE', ' true ', '1', true])('fails closed for flag %s', async flag => {
  const response = await worker.fetch(localRequest({ method: 'POST' }), { ...env, LIVE_AI_ENABLED: flag })
  expect(await response.json()).toEqual({ code: 'AI_DISABLED' })
  expect(reserve).not.toHaveBeenCalled()
  expect(provider).not.toHaveBeenCalled()
})

it('round trips assistant requests through the enabled local Worker and mocked provider', async () => {
  env.ALLOWED_ORIGINS = localOrigin
  vi.stubGlobal('navigator', { onLine: true })
  vi.stubGlobal('fetch', (url, init) => url === '/api/ai'
    ? worker.fetch(localRequest(init), env) : provider(url, init))
  const cart = store.getState().cart
  try {
    for (const source of ['voice', 'image', 'text']) {
      const turn = prepareTurn(store, source)
      const image = source === 'image' ? new Blob([png], { type: 'image/png' }) : undefined
      if (image) provider.mockResolvedValueOnce(output(detected))
      const reply = await ask({ mode: 'live', source, text: 'Milk', context: turn.context, image })
      const options = provider.mock.lastCall[1]
      expect(options.headers['Api-Revision']).toBe('2026-05-20')
      const payload = JSON.parse(options.body)
      expect(payload.generation_config).toEqual({ max_output_tokens: 1024 })
      expect(payload.model).toBe('gemini-3.5-flash-lite')
      if (image) {
        expect(payload.input).toEqual([
          { type: 'text', text: 'Identify the visible groceries.' },
          { type: 'image', mime_type: 'image/jpeg', data: expect.stringMatching(/^\/9j/) },
        ])
        expect(reply).toEqual(detected)
        expect(turn.accept(reply)).toBe(true)
        continue
      }
      const operations = payload.response_format.schema.properties.operations
      expect(operations).not.toHaveProperty('maxItems')
      const fields = operations.items.properties
      expect(fields.op.enum).toEqual(['add', 'remove', 'replace'])
      for (const field of [fields.productId, fields.replaceWithProductId]) {
        expect(field.enum).toEqual(ITEMS.map(p => p.id))
      }
      expect(JSON.parse(payload.input)).toEqual({
        source, text: 'Milk', context: turn.context,
      })
      expect(reply).toEqual(result)
      expect(turn.accept(reply)).toBe(true)
    }
    expect(store.getState().cart).toBe(cart)
    expect(reserve).toHaveBeenCalledTimes(3)
    expect(console.warn).not.toHaveBeenCalled()
    expect(provider).toHaveBeenCalledTimes(3)
  } finally {
    store.getState().clearSessionContext()
  }
})

it('Wrangler dev vars override the disabled default', () => {
  const { unstable_getVarsForDev } = createRequire(import.meta.url)('wrangler')
  const dir = mkdtempSync(join(tmpdir(), 'quickai-vars-'))
  const file = join(dir, '.dev.vars')
  const read = () => unstable_getVarsForDev(join(dir, 'wrangler.jsonc'), [],
    { LIVE_AI_ENABLED: 'false' }, undefined, true).LIVE_AI_ENABLED.value
  writeFileSync(file, 'LIVE_AI_ENABLED=true')
  try {
    expect(read()).toBe('true')
  } finally {
    unlinkSync(file)
    rmdirSync(dir)
  }
})

it('explicit development demo uses only local suggestions', async () => {
  const { context } = prepareTurn(store, 'text')
  const demo = text => ask({ mode: 'offline', text, context })
  expect((await demo('Breakfast')).items).toContainEqual(item)
  expect((await demo('lip balm')).message).toContain('unavailable')
  expect(provider).not.toHaveBeenCalled()
})

it.each([
  ['SCHEMA_COMPLEXITY', () => Response.json({ error: {
    message: 'The schema produces too many states. private',
  } }, { status: 400 })],
  ...[
    ['response_format.schema.properties.operations', 'REJECTED_RESPONSE_FORMAT'],
    ['generationConfig.maxOutputTokens', 'REJECTED_GENERATION_CONFIG'],
    ['input[1].data', 'REJECTED_INPUT'],
    ['system_instruction', 'REJECTED_SYSTEM_INSTRUCTION'],
    ['model', 'REJECTED_MODEL'],
    ['private', 'PROVIDER_HTTP_400'],
  ].map(([field, code]) => [code, () => Response.json({ error: {
    details: [{ fieldViolations: [{ field, description: 'private' }] }],
  } }, { status: 400 })]),
  ['API_KEY_INVALID', () => Response.json({ error: { message: 'private', details: [{ reason: 'API_KEY_INVALID' }] } }, { status: 400 })],
  ['PROVIDER_HTTP_400', () => Response.json({ error: { details: [{ reason: 'private' }] } }, { status: 400 })],
  ['PROVIDER_HTTP_401', () => new Response('private', { status: 401 })],
  ['PROVIDER_HTTP_403', () => new Response(null, { status: 403 })],
  ['PROVIDER_HTTP_503', () => new Response('private', { status: 503 })],
  ['PROVIDER_FETCH', () => { throw Error('private') }],
  ['PROVIDER_BODY', () => new Response(null)],
  ['PROVIDER_TOO_LARGE', () => new Response('x'.repeat(65537))],
  ['PROVIDER_JSON', () => new Response('{private')],
  ['PROVIDER_ENVELOPE', () => Response.json({ status: 'failed', steps: [] })],
  ['MODEL_JSON', () => Response.json({ status: 'completed', steps: [
    { type: 'model_output', content: [{ type: 'text', text: '{private' }] },
  ] })],
  ['SUGGESTION_INVALID', () => output({ ...result, items: [{ ...item, productId: 'private' }] })],
  ['SUGGESTION_INVALID', () => output({ ...result, requiresConfirmation: false })],
])('returns only the local diagnostic %s', async (code, mock) => {
  provider.mockImplementationOnce(mock)
  env.ALLOWED_ORIGINS = localOrigin
  const response = await worker.fetch(localRequest({
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  }), env)
  expect(response.status).toBe(502)
  expect(await response.json()).toEqual({ code })
  expect(console.warn.mock.calls).toEqual([[expect.stringMatching(
    new RegExp('^\\[QuickAI\\] status=502 code=' + code + ' durationMs=[0-9]+$')
  )]])
  expect(provider).toHaveBeenCalledTimes(1)
  expect(reserve).toHaveBeenCalledTimes(1)
})

it('reads the image timeout response before cleanup without retrying', async () => {
  vi.stubGlobal('navigator', { onLine: true })
  const response = Response.json({ error: 'AI unavailable' }, { status: 504 })
  provider.mockResolvedValueOnce(response)
  const image = new Blob([png], { type: 'image/png' })
  await expect(ask({ ...input, source: 'image', image })).rejects.toThrow(/timed out/)
  expect(provider).toHaveBeenCalledTimes(1)
  expect(response.bodyUsed).toBe(true)
})

it('finishes reading a failed Worker response before assistant cleanup', async () => {
  vi.stubGlobal('navigator', { onLine: true })
  const response = Response.json({ code: 'MODEL_JSON' }, { status: 502 })
  provider.mockResolvedValueOnce(response)
  await expect(ask(input)).rejects.toMatchObject({ retryable: true })
  expect(response.bodyUsed).toBe(true)
})

it('logs elapsed time and distinguishes provider throttling from local quotas', async () => {
  env.ALLOWED_ORIGINS = localOrigin
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1000)
  provider.mockImplementationOnce(() => {
    clock.mockReturnValue(1500)
    return new Response(null, { status: 429 })
  })
  const send = () => worker.fetch(localRequest({
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  }), env)
  expect((await send()).status).toBe(429)
  reserve.mockResolvedValueOnce(new Response(null, { status: 429 }))
  expect((await send()).status).toBe(429)
  expect(console.warn.mock.calls).toEqual([
    ['[QuickAI] status=429 code=PROVIDER_HTTP_429 durationMs=500'],
    ['[QuickAI] status=429 code=QUOTA_LIMIT durationMs=0'],
  ])
})

it('retains the local operation bound and validates replacement proposals', async () => {
  const operation = { op: 'replace', ...item, replaceWithProductId: 'bread' }
  const proposal = { ...result, intent: 'build_cart', items: [], operations: [operation] }
  provider.mockResolvedValueOnce(output(proposal))
  expect(await (await handleAi(request(), env, true)).json()).toEqual(proposal)
  for (const operations of [Array(ITEMS.length + 1).fill(operation),
    [{ ...operation, replaceWithProductId: 'unknown' }]]) {
    provider.mockResolvedValueOnce(output({ ...proposal, operations }))
    expect((await handleAi(request(), env, true)).status).toBe(502)
  }
})
