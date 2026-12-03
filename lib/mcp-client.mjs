/**
 * A minimal MCP client for stdio servers.
 *
 * Why not the official SDK or an `@deepseek-ai/dsh-mcp-client` row: this plugin
 * needs to *hold* the connection itself — lazily, with a deadline per call, with
 * a stderr tail for diagnosis, and with the ability to retry with different
 * environment variables when an engine rejects its catalog profile. A host-level
 * MCP row gives none of that, and it forces an absolute path into a published
 * YAML file.
 *
 * The wire format is what the stdio transport is: newline-delimited JSON-RPC
 * 2.0. Anything unknown is answered, never ignored, so the server cannot stall.
 */

import { spawn } from 'node:child_process'
import { StringDecoder } from 'node:string_decoder'

/** Protocol revisions this client will claim when the server offers them. */
const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05']
const STDERR_TAIL_LINES = 60

/** Raised for transport-level failures; carries the child's stderr tail. */
export class McpTransportError extends Error {
  constructor(message, { stderr = '', code = null } = {}) {
    super(message)
    this.name = 'McpTransportError'
    this.stderr = stderr
    this.code = code
  }
}

/** Raised when the server answered JSON-RPC with an `error` member. */
export class McpResponseError extends Error {
  constructor(method, error) {
    super(`${method} failed: ${error?.message ?? 'unknown error'}${error?.code === undefined ? '' : ` (code ${error.code})`}`)
    this.name = 'McpResponseError'
    this.rpcCode = error?.code ?? null
    this.data = error?.data
  }
}

/**
 * One stdio MCP connection.
 *
 * @param {{command: string, args?: string[], env?: NodeJS.ProcessEnv, cwd?: string, label?: string, onNotification?: (method: string, params: any) => void, onClose?: (info: {code: number|null, signal: string|null}) => void}} options
 */
export class McpStdioClient {
  constructor({ command, args = [], env = process.env, cwd, label = 'rea', onNotification, onClose }) {
    this.command = command
    this.args = args
    this.env = env
    this.cwd = cwd
    this.label = label
    this.onNotification = onNotification
    this.onClose = onClose
    this.child = null
    this.pending = new Map()
    this.nextId = 1
    this.buffer = ''
    this.decoder = new StringDecoder('utf8')
    this.stderrLines = []
    this.closed = false
    this.initialized = false
    this.serverInfo = null
    this.protocolVersion = null
  }

  get stderrTail() {
    return this.stderrLines.slice(-STDERR_TAIL_LINES).join('\n')
  }

  /** Start the child and complete the MCP handshake. */
  async start({ timeoutMs = 30000, clientInfo = { name: 'dsh-plugin-rea-kit', version: '0.1.0' } } = {}) {
    if (this.child) throw new McpTransportError('client already started')

    const child = spawn(this.command, this.args, {
      env: this.env,
      cwd: this.cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    })
    this.child = child

    child.on('error', (error) => {
      const wrapped = new McpTransportError(`cannot start ${this.label}: ${error.message}`, { stderr: this.stderrTail })
      this.failAll(wrapped)
    })
    child.on('exit', (code, signal) => {
      this.closed = true
      const error = new McpTransportError(
        `${this.label} exited${code === null ? '' : ` with code ${code}`}${signal ? ` (${signal})` : ''}`,
        { stderr: this.stderrTail, code },
      )
      this.failAll(error)
      this.onClose?.({ code, signal })
    })

    child.stdout.on('data', (chunk) => this.consume(chunk))
    child.stderr.on('data', (chunk) => {
      for (const line of String(chunk).split(/\r?\n/)) {
        const trimmed = line.trimEnd()
        if (trimmed) this.stderrLines.push(trimmed)
      }
      if (this.stderrLines.length > 500) this.stderrLines.splice(0, this.stderrLines.length - 500)
    })

    const result = await this.request(
      'initialize',
      {
        protocolVersion: SUPPORTED_PROTOCOLS[0],
        capabilities: { roots: { listChanged: false } },
        clientInfo,
      },
      { timeoutMs },
    )

    this.initialized = true
    this.serverInfo = result?.serverInfo ?? null
    this.protocolVersion = result?.protocolVersion ?? null
    this.notify('notifications/initialized', {})
    return result
  }

  consume(chunk) {
    this.buffer += this.decoder.write(chunk)
    let index = this.buffer.indexOf('\n')
    while (index !== -1) {
      const line = this.buffer.slice(0, index).trim()
      this.buffer = this.buffer.slice(index + 1)
      if (line) this.handleLine(line)
      index = this.buffer.indexOf('\n')
    }
  }

  handleLine(line) {
    let message
    try {
      message = JSON.parse(line)
    } catch {
      this.stderrLines.push(`[non-JSON stdout] ${line.slice(0, 400)}`)
      return
    }
    if (message && typeof message === 'object') {
      if (message.id !== undefined && (message.result !== undefined || message.error !== undefined)) {
        const entry = this.pending.get(message.id)
        this.pending.delete(message.id)
        if (!entry) return
        clearTimeout(entry.timer)
        if (message.error !== undefined) entry.reject(new McpResponseError(entry.method, message.error))
        else entry.resolve(message.result)
        return
      }
      if (typeof message.method === 'string') {
        if (message.id !== undefined) {
          this.answerServerRequest(message)
          return
        }
        try {
          this.onNotification?.(message.method, message.params)
        } catch {
          /* a notification handler must never take the transport down */
        }
      }
    }
  }

  /**
   * Servers may ask the client for roots or ping it. Answer every one: an
   * unanswered request is a stall the user would read as "REA hung".
   */
  answerServerRequest(message) {
    if (message.method === 'roots/list') {
      this.respond(message.id, { roots: [] })
      return
    }
    if (message.method === 'ping') {
      this.respond(message.id, {})
      return
    }
    this.respondError(message.id, -32601, `method not supported by dsh-plugin-rea-kit: ${message.method}`)
  }

  respond(id, result) {
    this.write({ jsonrpc: '2.0', id, result })
  }

  respondError(id, code, message) {
    this.write({ jsonrpc: '2.0', id, error: { code, message } })
  }

  write(message) {
    if (!this.child || this.closed) return
    try {
      this.child.stdin.write(`${JSON.stringify(message)}\n`)
    } catch (error) {
      this.stderrLines.push(`[write failed] ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  notify(method, params) {
    this.write({ jsonrpc: '2.0', method, params })
  }

  /**
   * Send one request and wait for its answer.
   *
   * @param {string} method
   * @param {any} params
   * @param {{timeoutMs?: number, signal?: AbortSignal}} [options]
   */
  request(method, params, { timeoutMs = 60000, signal } = {}) {
    if (!this.child) return Promise.reject(new McpTransportError(`${this.label} is not running`))
    if (this.closed) return Promise.reject(new McpTransportError(`${this.label} is closed`, { stderr: this.stderrTail }))

    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new McpTransportError(`${this.label}: ${method} timed out after ${timeoutMs} ms`, { stderr: this.stderrTail }))
      }, timeoutMs)
      timer.unref?.()

      const onAbort = () => {
        this.pending.delete(id)
        clearTimeout(timer)
        reject(new McpTransportError(`${this.label}: ${method} aborted`))
      }
      signal?.addEventListener('abort', onAbort, { once: true })

      this.pending.set(id, {
        method,
        timer,
        resolve: (value) => {
          signal?.removeEventListener('abort', onAbort)
          resolve(value)
        },
        reject: (error) => {
          signal?.removeEventListener('abort', onAbort)
          reject(error)
        },
      })
      this.write({ jsonrpc: '2.0', id, method, params })
    })
  }

  /** `tools/list`, following `nextCursor` when the server paginates. */
  async listTools({ timeoutMs = 30000, signal } = {}) {
    const tools = []
    let cursor
    for (let page = 0; page < 20; page++) {
      const result = await this.request('tools/list', cursor === undefined ? {} : { cursor }, { timeoutMs, signal })
      if (Array.isArray(result?.tools)) tools.push(...result.tools)
      cursor = result?.nextCursor
      if (!cursor) break
    }
    return tools
  }

  /** `tools/call`. Returns the raw result so the caller can shape it. */
  async callTool(name, args = {}, { timeoutMs = 600000, signal } = {}) {
    return this.request('tools/call', { name, arguments: args ?? {} }, { timeoutMs, signal })
  }

  /** `prompts/list`, when the server advertises prompt capability. */
  async listPrompts({ timeoutMs = 15000 } = {}) {
    try {
      return (await this.request('prompts/list', {}, { timeoutMs }))?.prompts ?? []
    } catch {
      return []
    }
  }

  failAll(error) {
    for (const [, entry] of this.pending) {
      clearTimeout(entry.timer)
      entry.reject(error)
    }
    this.pending.clear()
  }

  /** Terminate the child. Idempotent and quiet. */
  async close({ timeoutMs = 2000 } = {}) {
    const child = this.child
    if (!child || this.closed) {
      this.closed = true
      return
    }
    this.closed = true
    this.failAll(new McpTransportError(`${this.label} closed by client`, { stderr: this.stderrTail }))
    try {
      child.stdin.end()
    } catch {
      /* the pipe may already be gone */
    }
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          child.kill('SIGKILL')
        } catch {
          /* already dead */
        }
        resolve()
      }, timeoutMs)
      timer.unref?.()
      child.once('exit', () => {
        clearTimeout(timer)
        resolve()
      })
    })
  }
}
