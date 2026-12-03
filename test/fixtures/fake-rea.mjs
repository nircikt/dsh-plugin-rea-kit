#!/usr/bin/env node
/**
 * A stand-in for `rea mcp`, used by the tests.
 *
 * It behaves like the real thing in the three ways the plugin depends on:
 * `--version` prints a version and exits, `mcp` speaks newline-delimited
 * JSON-RPC on stdio, and calling `discover_tools` grows the catalog and emits
 * `notifications/tools/list_changed` — the hot-cold contract.
 */

import { createInterface } from 'node:readline'

const args = process.argv.slice(2)

if (args.includes('--version')) {
  process.stdout.write('9.9.9-fake\n')
  process.exit(0)
}

if (args[0] !== 'mcp') {
  process.stderr.write(`fake-rea: unexpected argv: ${args.join(' ')}\n`)
  process.exit(2)
}

process.stderr.write(`fake-rea: started with profile=${process.env.REA_MCP_TOOL_CATALOG_PROFILE ?? 'none'}\n`)

const extraLoaded = { value: false }

const baseTools = [
  {
    name: 'open_binary',
    description: 'Open a binary and return its format, sections and imports.',
    inputSchema: { type: 'object', properties: { path: { type: 'string', description: 'Target path.' } }, required: ['path'] },
  },
  {
    name: 'discover_tools',
    description: 'Load more tools into this connection (hot-cold catalog).',
    inputSchema: { type: 'object', properties: { names: { type: 'array', items: { type: 'string' } } } },
  },
  {
    name: 'weird schema',
    description: 'A tool whose schema uses anyOf, which the harness cannot accept as-is.',
    inputSchema: { anyOf: [{ type: 'string' }, { type: 'object', properties: { a: { type: 'string' } } }] },
  },
]

const loadedTools = [
  {
    name: 'analyze_function',
    description: 'Decompile one function and return pseudocode.',
    inputSchema: { type: 'object', properties: { address: { type: 'string' } }, required: ['address'] },
  },
]

function tools() {
  return extraLoaded.value ? [...baseTools, ...loadedTools] : baseTools
}

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}

const rl = createInterface({ input: process.stdin })

rl.on('line', (line) => {
  const trimmed = line.trim()
  if (!trimmed) return
  let message
  try {
    message = JSON.parse(trimmed)
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } })
    return
  }
  const { id, method, params } = message
  const reply = (result) => {
    if (id !== undefined) send({ jsonrpc: '2.0', id, result })
  }

  switch (method) {
    case 'initialize':
      reply({
        protocolVersion: params?.protocolVersion ?? '2025-06-18',
        capabilities: { tools: { listChanged: true }, prompts: {} },
        serverInfo: { name: 'fake-rea', version: '9.9.9-fake' },
      })
      return
    case 'notifications/initialized':
      return
    case 'tools/list':
      reply({ tools: tools() })
      return
    case 'prompts/list':
      reply({ prompts: [{ name: 'investigate', description: 'Guided investigation' }] })
      return
    case 'tools/call': {
      const name = params?.name
      if (name === 'open_binary') {
        reply({ content: [{ type: 'text', text: `opened fake target: ${params?.arguments?.path ?? '(none)'}` }], structuredContent: { format: 'ELF' } })
        return
      }
      if (name === 'analyze_function') {
        reply({ content: [{ type: 'text', text: `pseudocode for ${params?.arguments?.address ?? '(none)'}` }] })
        return
      }
      if (name === 'discover_tools') {
        extraLoaded.value = true
        reply({ content: [{ type: 'text', text: 'loaded analyze_function' }] })
        send({ jsonrpc: '2.0', method: 'notifications/tools/list_changed', params: {} })
        return
      }
      if (name === 'weird schema') {
        reply({ content: [{ type: 'text', text: 'weird ok' }] })
        return
      }
      reply({ content: [{ type: 'text', text: `unknown tool: ${name}` }], isError: true })
      return
    }
    default:
      if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32601, message: `method not found: ${method}` } })
  }
})

rl.on('close', () => process.exit(0))
