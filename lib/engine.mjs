/**
 * Engine lifecycle: one child process, started lazily, restarted on demand.
 *
 * Three behaviours are deliberate.
 *
 * 1. **Lazy.** Loading a plugin must not spawn a 200 MB CLI during boot. The
 *    first tool call that needs REA starts it; `autoStart` merely warms it.
 *
 * 2. **Catalog-profile fallback.** `hot-cold` (REA advertises ~6 tools and loads
 *    the rest on demand) keeps the context small, but it is newer than some
 *    installs. When `initialize` or the first `tools/list` fails with a profile
 *    the engine does not know, the same launch is retried with `full` instead of
 *    leaving the user with a dead plugin and a stack trace.
 *
 * 3. **Failures are values.** Nothing here throws past `start()`; callers get
 *    `{ok: false, reason, stderr}` and turn it into a tool result. A missing
 *    engine is a message with a fix, not a silent tool surface.
 */

import { McpResponseError, McpStdioClient, McpTransportError } from './mcp-client.mjs'
import { diagnose, providerEnv } from './doctor.mjs'
import { MCP_ARGS, resolveEngine } from './resolve.mjs'

const REFRESH_DEBOUNCE_MS = 150

/** Wrap any engine failure into one shape the tools can render. */
export class EngineError extends Error {
  constructor(message, { fix = null, stderr = '', kind = 'engine' } = {}) {
    super(message)
    this.name = 'EngineError'
    this.fix = fix
    this.stderr = stderr
    this.kind = kind
  }
}

/**
 * @param {{config: object, paths: object, env?: NodeJS.ProcessEnv, log?: Function, onToolsChanged?: Function}} options
 */
export function createEngine({ config, paths, env = process.env, log = () => {}, onToolsChanged = () => {} }) {
  const state = {
    client: null,
    plan: null,
    tools: [],
    starting: null,
    lastError: null,
    profile: null,
    startedAt: null,
    notifications: [],
    refreshTimer: null,
    /** Set by `stop()`: a start that finishes afterwards must not leave a child. */
    closing: false,
  }

  function childEnv(extra = {}) {
    const next = { ...env, ...extra, ...config.extraEnv }
    if (process.versions.electron && (state.plan?.command === process.execPath)) next.ELECTRON_RUN_AS_NODE = '1'
    if (config.toolFamilies?.length) next.REA_MCP_TOOL_FAMILIES = config.toolFamilies.join(',')
    return next
  }

  function profilesToTry() {
    if (config.catalogProfile === 'auto') return ['hot-cold', 'full']
    return [config.catalogProfile]
  }

  function scheduleRefresh(reason) {
    if (state.refreshTimer) clearTimeout(state.refreshTimer)
    state.refreshTimer = setTimeout(async () => {
      state.refreshTimer = null
      try {
        const tools = await state.client?.listTools({ timeoutMs: config.startupTimeoutMs })
        if (Array.isArray(tools)) {
          state.tools = tools
          onToolsChanged(tools, reason)
        }
      } catch (error) {
        log(`[rea-kit] catalog refresh failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    }, REFRESH_DEBOUNCE_MS)
    state.refreshTimer.unref?.()
  }

  async function attempt(profile) {
    const report = diagnose({ config, paths, env })
    const extra = providerEnv(report, env)
    const plan = resolveEngine(config, { env, paths })
    if (plan.kind === 'missing') {
      throw new EngineError(plan.reason, { fix: plan.fix, kind: 'missing' })
    }
    if (!plan.command) throw new EngineError('engine resolution produced no command', { fix: plan.fix })
    const args = [...plan.argsPrefix, ...MCP_ARGS]
    const childEnvVars = childEnv({ ...extra, REA_MCP_TOOL_CATALOG_PROFILE: profile })

    const client = new McpStdioClient({
      command: plan.command,
      args,
      env: childEnvVars,
      cwd: process.cwd(),
      label: 'rea',
      onNotification: (method) => {
        state.notifications.push({ method, at: Date.now() })
        if (state.notifications.length > 50) state.notifications.shift()
        if (method === 'notifications/tools/list_changed') scheduleRefresh('list_changed')
      },
      onClose: () => {
        if (state.client === client) {
          state.client = null
          state.tools = []
          onToolsChanged([], 'closed')
        }
      },
    })

    await client.start({ timeoutMs: config.startupTimeoutMs })
    const tools = await client.listTools({ timeoutMs: config.startupTimeoutMs })

    // A dispose that raced this warm-up wins: close the child instead of
    // adopting it, or the process would outlive the plugin that started it.
    if (state.closing) {
      await client.close().catch(() => {})
      throw new EngineError('engine start cancelled by dispose', { kind: 'stopped' })
    }

    state.client = client
    state.plan = plan
    state.profile = profile
    state.startedAt = Date.now()
    state.lastError = null
    state.tools = tools
    log(`[rea-kit] engine up: rea ${plan.version ?? '?'} (${plan.source}) profile=${profile} tools=${tools.length}`)
    // Publish the initial catalog. Without this the engine starts, reports a
    // tool count, and the session still sees nothing: reconcile only ever ran
    // from a `list_changed` notification or a close.
    try {
      onToolsChanged(tools, 'start')
    } catch (error) {
      log(`[rea-kit] initial reconcile failed: ${error instanceof Error ? error.message : String(error)}`)
    }
    return tools
  }

  async function start() {
    if (state.client) return state.tools
    if (state.starting) return state.starting
    // A stopped engine stays stopped. Without this, a warm-up timer that fires
    // after `stop()` revives the child and nothing owns it any more — the
    // process outlives the plugin and keeps the host's event loop alive.
    if (state.closing) throw new EngineError('engine was stopped', { kind: 'stopped' })

    state.starting = (async () => {
      const attempts = []
      for (const profile of profilesToTry()) {
        try {
          return await attempt(profile)
        } catch (error) {
          attempts.push({ profile, error })
          const transient = error instanceof McpTransportError || error instanceof McpResponseError
          // An unknown catalog profile is the only failure worth retrying with a
          // different value; anything else will fail the same way twice.
          if (!transient || profile === 'full') break
        }
      }
      // Only label the failure with a catalog profile when profiles actually
      // differed: "no engine found" is not a hot-cold problem, and prefixing it
      // with one sends people looking in the wrong place.
      const failures = attempts.map((item) => (attempts.length > 1
        ? `[${item.profile}] ${item.error instanceof Error ? item.error.message : String(item.error)}`
        : `${item.error instanceof Error ? item.error.message : String(item.error)}`))
      state.lastError = failures.join(' | ')
      const primary = attempts[attempts.length - 1]?.error
      const plan = resolveEngine(config, { env, paths, probeVersion: false })
      throw new EngineError(state.lastError, {
        fix: plan.fix ?? 'Run `rea-kit doctor` in a terminal for the full picture.',
        stderr: primary instanceof McpTransportError ? primary.stderr : '',
        kind: plan.kind === 'missing' ? 'missing' : 'launch',
      })
    })().finally(() => {
      state.starting = null
    })

    return state.starting
  }

  async function ensure() {
    if (state.client) return state.client
    await start()
    if (!state.client) throw new EngineError(state.lastError ?? 'engine did not start')
    return state.client
  }

  async function callTool(name, args = {}, { signal } = {}) {
    const client = await ensure()
    return client.callTool(name, args, { timeoutMs: config.callTimeoutMs, signal })
  }

  async function listTools() {
    const client = await ensure()
    return client.listTools({ timeoutMs: config.startupTimeoutMs })
  }

  async function stop() {
    state.closing = true
    // Wait for an in-flight warm-up: otherwise it adopts a child after we have
    // already cleared the reference, and that child keeps the process alive.
    if (state.starting) {
      try {
        await state.starting
      } catch {
        /* the warm-up failed; nothing to adopt */
      }
    }
    const client = state.client
    state.client = null
    state.tools = []
    if (state.refreshTimer) {
      clearTimeout(state.refreshTimer)
      state.refreshTimer = null
    }
    if (client) await client.close()
  }

  async function restart() {
    await stop()
    // `stop()` latched `closing`; a restart is the one caller allowed to clear it.
    state.closing = false
    return start()
  }

  return {
    state,
    start,
    ensure,
    stop,
    restart,
    callTool,
    listTools,
    get snapshot() {
      return {
        running: Boolean(state.client),
        profile: state.profile,
        plan: state.plan,
        toolCount: state.tools.length,
        startedAt: state.startedAt,
        lastError: state.lastError,
        stderrTail: state.client?.stderrTail ?? '',
        notifications: state.notifications.length,
      }
    },
  }
}
