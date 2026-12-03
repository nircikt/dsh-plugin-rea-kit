/**
 * A small MCP server, so the same tool surface can be used outside DSH.
 *
 * `rea-kit mcp` speaks stdio MCP for any client (Claude Desktop, Cursor, Codex,
 * another harness). The DSH plugin does not use this file — it registers tools
 * natively — but both paths share `lib/tools.mjs`, so a tool behaves identically
 * whether it is called as `rea_kit_status` or `mcp__rea_kit__rea_kit_status`.
 */

const PROTOCOL_VERSION = '2025-06-18'
const SUPPORTED = new Set([PROTOCOL_VERSION, '2025-03-26', '2024-11-05'])

/**
 * @param {{name: string, version: string, listTools: () => object[], callTool: (name: string, args: object) => Promise<{text: string, isError?: boolean}>, instructions?: string}} options
 */
export function createMcpServer({ name, version, listTools, callTool, instructions }) {
  /**
   * Handle one decoded JSON-RPC message.
   *
   * @param {any} message
   * @returns {object|null} a response, or null for notifications.
   */
  async function handle(message) {
    if (!message || typeof message !== 'object' || typeof message.method !== 'string') return null
    const isNotification = message.id === undefined
    const respond = (result) => (isNotification ? null : { jsonrpc: '2.0', id: message.id, result })
    const fail = (code, text) => (isNotification ? null : { jsonrpc: '2.0', id: message.id, error: { code, message: text } })

    switch (message.method) {
      case 'initialize': {
        const requested = message.params?.protocolVersion
        return respond({
          protocolVersion: SUPPORTED.has(requested) ? requested : PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name, version },
          ...(instructions ? { instructions } : {}),
        })
      }
      case 'notifications/initialized':
      case 'notifications/cancelled':
      case 'notifications/roots/list_changed':
        return null
      case 'ping':
        return respond({})
      case 'tools/list':
        return respond({ tools: listTools().map(toMcpTool) })
      case 'tools/call': {
        const toolName = message.params?.name
        if (typeof toolName !== 'string') return fail(-32602, 'tools/call requires a tool name')
        const known = listTools().some((tool) => tool.name === toolName)
        if (!known) return fail(-32602, `unknown tool: ${toolName}`)
        try {
          const result = await callTool(toolName, message.params?.arguments ?? {})
          return respond({
            content: [{ type: 'text', text: String(result?.text ?? '') }],
            ...(result?.isError ? { isError: true } : {}),
          })
        } catch (error) {
          return respond({
            content: [{ type: 'text', text: `tool failed: ${error instanceof Error ? error.message : String(error)}` }],
            isError: true,
          })
        }
      }
      case 'prompts/list':
        return respond({ prompts: [] })
      case 'resources/list':
        return respond({ resources: [] })
      default:
        return fail(-32601, `method not found: ${message.method}`)
    }
  }

  return { handle }
}

function toMcpTool(tool) {
  return {
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema ?? { type: 'object', properties: {} },
  }
}

/**
 * Serve MCP over a pair of streams until `input` ends.
 *
 * @param {{input: NodeJS.ReadableStream, output: NodeJS.WritableStream, server: ReturnType<typeof createMcpServer>, onError?: (error: Error) => void}} options
 * @returns {Promise<void>}
 */
export function serveStreams({ input, output, server, onError }) {
  return new Promise((resolve) => {
    let buffer = ''
    let chain = Promise.resolve()

    const write = (message) => {
      if (!message) return
      try {
        output.write(`${JSON.stringify(message)}\n`)
      } catch {
        /* a closed pipe is not an error worth throwing */
      }
    }

    const onData = (chunk) => {
      buffer += String(chunk)
      let index = buffer.indexOf('\n')
      while (index !== -1) {
        const line = buffer.slice(0, index).trim()
        buffer = buffer.slice(index + 1)
        if (line) {
          let parsed
          try {
            parsed = JSON.parse(line)
          } catch {
            // Queue the parse error like any other answer: writing it inline
            // would jump ahead of requests still being processed.
            chain = chain.then(() => {
              write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } })
            })
            index = buffer.indexOf('\n')
            continue
          }
          // Serialize handling: two calls on one stdio pipe must not interleave
          // their writes, and an engine call is not reentrant by design.
          chain = chain
            .then(() => server.handle(parsed))
            .then(write)
            .catch((error) => onError?.(error instanceof Error ? error : new Error(String(error))))
        }
        index = buffer.indexOf('\n')
      }
    }

    input.on('data', onData)
    input.on('end', () => resolve())
    input.on('close', () => resolve())
    input.on('error', (error) => {
      onError?.(error)
      resolve()
    })
  })
}
