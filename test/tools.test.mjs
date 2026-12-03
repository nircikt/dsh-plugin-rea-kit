import assert from 'node:assert/strict'
import test from 'node:test'
import { createProxyTools, narrowSchema, proxyToolName, renderToolResult } from '../lib/tools.mjs'
import { inferTarget } from '../lib/capabilities.mjs'

test('proxy names are namespaced and sanitized', () => {
  assert.equal(proxyToolName('open_binary'), 'rea_open_binary')
  assert.equal(proxyToolName('weird.schema/name'), 'rea_weird_schema_name')
  assert.equal(proxyToolName('__x__'), 'rea_x')
  assert.ok(proxyToolName('a'.repeat(200)).length <= 64)
})

test('schemas using anyOf degrade to a permissive node instead of being dropped', () => {
  const narrowed = narrowSchema({ anyOf: [{ type: 'string' }, { type: 'object' }], description: 'either' })
  assert.deepEqual(narrowed, { description: 'either' })
})

test('supported schema keywords survive narrowing', () => {
  const narrowed = narrowSchema({
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Target path.', minLength: 1 },
      flags: { type: 'array', items: { type: 'string', enum: ['a', 'b'] } },
    },
    required: ['path', 'ghost'],
    additionalProperties: false,
    $schema: 'http://json-schema.org/draft-07/schema#',
  })
  assert.deepEqual(narrowed, {
    type: 'object',
    properties: {
      path: { type: 'string', description: 'Target path.' },
      flags: { type: 'array', items: { type: 'string', enum: ['a', 'b'] } },
    },
    required: ['path'],
    additionalProperties: false,
  })
})

test('tool results keep text parts, structured payloads and error flags', () => {
  assert.equal(renderToolResult({ content: [{ type: 'text', text: 'hello' }] }), 'hello')
  assert.equal(renderToolResult({ content: [{ type: 'text', text: 'a' }, { type: 'text', text: 'b' }] }), 'a\n\nb')
  assert.match(renderToolResult({ content: [], structuredContent: { format: 'ELF' } }), /ELF/)
  assert.match(renderToolResult({ content: [{ type: 'text', text: 'boom' }], isError: true }), /engine reported an error/)
  assert.match(renderToolResult({ content: [{ type: 'image', mimeType: 'image/png', data: 'AAAA' }] }), /image/)
})

test('proxy tools skip name collisions and respect the cap', () => {
  const upstream = [
    { name: 'open_binary', description: 'open', inputSchema: { type: 'object', properties: {} } },
    { name: 'analyze_function', description: 'analyze', inputSchema: { type: 'object', properties: {} } },
    { name: 'third', description: 'third', inputSchema: { type: 'object', properties: {} } },
  ]
  const { definitions, skipped } = createProxyTools(upstream, {
    call: async () => ({ content: [{ type: 'text', text: 'ok' }] }),
    isNameTaken: (name) => name === 'rea_open_binary',
    maxTools: 1,
  })
  assert.deepEqual(definitions.map((tool) => tool.name), ['rea_analyze_function'])
  assert.equal(skipped.length, 2)
  assert.deepEqual(skipped.map((entry) => entry.name).sort(), ['open_binary', 'third'])
})

test('a proxied tool renders the engine answer and its failures', async () => {
  const { definitions } = createProxyTools(
    [{ name: 'open_binary', description: 'open', inputSchema: { type: 'object', properties: {} } }],
    { call: async () => ({ content: [{ type: 'text', text: 'opened /tmp/x' }] }), isNameTaken: () => false },
  )
  const [tool] = definitions
  assert.equal((await tool.execute({}, {})).text, 'opened /tmp/x')

  const failing = createProxyTools(
    [{ name: 'open_binary', description: 'open', inputSchema: { type: 'object', properties: {} } }],
    {
      call: async () => {
        throw Object.assign(new Error('engine gone'), { fix: 'run rea_kit_setup', stderr: 'boom' })
      },
      isNameTaken: () => false,
    },
  )
  const text = (await failing.definitions[0].execute({}, {})).text
  assert.match(text, /engine gone/)
  assert.match(text, /run rea_kit_setup/)
})

test('free text maps onto target kinds', () => {
  assert.equal(inferTarget('unity apk 的加密'), 'android')
  assert.equal(inferTarget('这个 .so 里的校验'), 'native')
  assert.equal(inferTarget('app.asar 里的 ipc'), 'web')
  assert.equal(inferTarget('路由器固件 bin'), 'firmware')
  assert.equal(inferTarget('不知道是什么'), null)
})
