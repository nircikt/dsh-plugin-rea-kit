import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import test from 'node:test'
import { createMcpServer, serveStreams } from '../lib/mcp-server.mjs'

const TOOLS = [
  {
    name: 'rea_kit_status',
    description: 'status',
    inputSchema: { type: 'object', properties: {} },
    async execute() {
      return { text: 'engine: running' }
    },
  },
  {
    name: 'rea_kit_boom',
    description: 'throws',
    inputSchema: { type: 'object', properties: {} },
    async execute() {
      throw new Error('kaboom')
    },
  },
]

function build({ tools = TOOLS } = {}) {
  return createMcpServer({
    name: 'dsh-plugin-rea-kit',
    version: '0.0.0-test',
    listTools: () => tools,
    callTool: async (name, args) => {
      const tool = tools.find((entry) => entry.name === name)
      if (!tool) throw new Error(`unknown tool: ${name}`)
      return tool.execute(args)
    },
  })
}

test('initialize echoes the requested protocol and advertises tools', async () => {
  const server = build()
  const response = await server.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } })
  assert.equal(response.result.protocolVersion, '2024-11-05')
  assert.deepEqual(response.result.capabilities.tools.listChanged, false)
  assert.equal(response.result.serverInfo.name, 'dsh-plugin-rea-kit')
})

test('an unknown protocol version falls back to the current one', async () => {
  const server = build()
  const response = await server.handle({ id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } })
  assert.equal(response.result.protocolVersion, '2025-06-18')
})

test('notifications get no response', async () => {
  const server = build()
  assert.equal(await server.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null)
})

test('tools/list projects the definitions as MCP tools', async () => {
  const server = build()
  const response = await server.handle({ id: 3, method: 'tools/list' })
  assert.deepEqual(response.result.tools.map((tool) => tool.name), ['rea_kit_status', 'rea_kit_boom'])
  assert.equal(response.result.tools[0].inputSchema.type, 'object')
})

test('tools/call returns text content, and errors come back as isError', async () => {
  const server = build()
  const ok = await server.handle({ id: 4, method: 'tools/call', params: { name: 'rea_kit_status', arguments: {} } })
  assert.equal(ok.result.content[0].text, 'engine: running')
  assert.equal(ok.result.isError, undefined)

  const failed = await server.handle({ id: 5, method: 'tools/call', params: { name: 'rea_kit_boom', arguments: {} } })
  assert.equal(failed.result.isError, true)
  assert.match(failed.result.content[0].text, /kaboom/)
})

test('unknown tools and methods are JSON-RPC errors', async () => {
  const server = build()
  const unknownTool = await server.handle({ id: 6, method: 'tools/call', params: { name: 'nope' } })
  assert.equal(unknownTool.error.code, -32602)
  const unknownMethod = await server.handle({ id: 7, method: 'sampling/createMessage' })
  assert.equal(unknownMethod.error.code, -32601)
})

test('serveStreams answers a full stdio session in order', async () => {
  const input = new PassThrough()
  const output = new PassThrough()
  const chunks = []
  output.on('data', (chunk) => chunks.push(chunk.toString()))

  const done = serveStreams({ input, output, server: build() })
  input.write(`${JSON.stringify({ id: 1, method: 'initialize', params: {} })}\n`)
  input.write(`${JSON.stringify({ method: 'notifications/initialized' })}\n`)
  input.write(`${JSON.stringify({ id: 2, method: 'tools/list' })}\n`)
  input.write(`${JSON.stringify({ id: 3, method: 'tools/call', params: { name: 'rea_kit_status' } })}\n`)
  input.write('not json\n')
  input.end()
  await done

  const lines = chunks.join('').split('\n').filter(Boolean).map((line) => JSON.parse(line))
  assert.equal(lines[0].id, 1)
  assert.equal(lines[1].result.tools.length, 2)
  assert.equal(lines[2].result.content[0].text, 'engine: running')
  assert.equal(lines[3].error.code, -32700)
})
