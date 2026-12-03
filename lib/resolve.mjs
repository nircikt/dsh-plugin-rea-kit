/**
 * Locate the REA engine.
 *
 * The rule this plugin exists to fix: when the engine is absent, upstream's own
 * adapter said nothing at all — the MCP row died with `MODULE_NOT_FOUND` and the
 * session simply had no tools. Here the answer is data: `{kind: 'missing',
 * reason, fix}` travels into `rea_kit_status`, and nothing throws.
 *
 * Resolution order is explicit and small:
 *   `reaBin`  →  PATH (`rea`)  →  managed install  →  (opt-in) npx.
 */

import { join } from 'node:path'
import { REA_NODE_RANGE } from './config.mjs'
import { isFile, run, whichAll } from './proc.mjs'
import { compareVersions, satisfies } from './version.mjs'

/** Upstream package name and the subcommand that speaks MCP over stdio. */
export const ENGINE_PACKAGE = 'rea-agents'
export const ENGINE_ENTRY = join('node_modules', ENGINE_PACKAGE, 'scripts', 'rea.mjs')
export const MCP_ARGS = ['mcp']

/** How long `rea --version` may take before we call it unresponsive. */
const VERSION_TIMEOUT_MS = 15000

function parseVersionOutput(text) {
  const match = String(text).match(/\b(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)\b/)
  return match ? match[1] : null
}

function describeExecutable(path) {
  const ext = path.toLowerCase().slice(path.lastIndexOf('.'))
  if (['.js', '.mjs', '.cjs'].includes(ext)) return 'script'
  return 'exe'
}

/**
 * Build a launch plan for a concrete file.
 *
 * @param {string} path - `rea` launcher or its JS entry.
 * @param {string} source - how it was found (`reaBin`/`PATH`/`managed`).
 * @param {string} nodePath - node executable for script entries.
 */
function planFor(path, source, nodePath) {
  if (describeExecutable(path) === 'script') {
    return { kind: 'script', command: nodePath, argsPrefix: [path], entry: path, source }
  }
  return { kind: 'exe', command: path, argsPrefix: [], entry: path, source }
}

/**
 * Resolve the engine for this machine.
 *
 * @param {object} config - effective configuration (`loadConfig().config`).
 * @param {{env?: NodeJS.ProcessEnv, paths: object, probeVersion?: boolean}} options
 * @returns {{
 *   kind: 'exe'|'script'|'npx'|'missing',
 *   command: string|null,
 *   argsPrefix: string[],
 *   entry: string|null,
 *   source: string,
 *   version: string|null,
 *   versionError: string|null,
 *   nodePath: string,
 *   candidates: string[],
 *   fix: string|null,
 *   reason: string,
 * }}
 */
export function resolveEngine(config, { env = process.env, paths, probeVersion = true } = {}) {
  const nodePath = config.nodePath ?? process.execPath
  const candidates = []
  const nodeVersion = process.versions.node
  const nodeOk = satisfies(nodeVersion, config.nodeRange ?? REA_NODE_RANGE)
  const base = {
    version: null,
    versionError: null,
    nodePath,
    candidates,
    nodeVersion,
    nodeRange: config.nodeRange ?? REA_NODE_RANGE,
    nodeOk: nodeOk.ok,
    nodeReason: nodeOk.reason,
  }

  const finish = (plan) => {
    if (!plan) return null
    if (!probeVersion) return { ...base, ...plan, fix: null, reason: `${plan.source} (version not probed)` }
    const probe = run(plan.command, [...plan.argsPrefix, '--version'], { env, timeout: VERSION_TIMEOUT_MS })
    const version = parseVersionOutput(probe.stdout) ?? parseVersionOutput(probe.stderr)
    const failure = probe.ok ? null : (probe.stderr || probe.stdout || probe.error || `exit ${probe.code}`)
    return {
      ...base,
      ...plan,
      version,
      versionError: failure,
      reason: version ? `${plan.source}: rea ${version}` : `${plan.source}: engine did not report a version`,
      fix: failure ? fixForFailure(failure, nodeVersion) : null,
    }
  }

  if (config.launch === 'none') {
    return { ...base, kind: 'missing', command: null, argsPrefix: [], entry: null, source: 'disabled', reason: 'launch=none', fix: null }
  }

  if (config.reaBin) {
    const explicit = config.reaBin
    if (isFile(explicit)) {
      candidates.push(explicit)
      const plan = finish(planFor(explicit, 'reaBin', nodePath))
      if (plan) return plan
    } else {
      return {
        ...base,
        kind: 'missing',
        command: null,
        argsPrefix: [],
        entry: null,
        source: 'reaBin',
        reason: `reaBin points at ${explicit}, which is not a file`,
        fix: `Create ${explicit}, or delete the "reaBin" key from ${paths.config}`,
      }
    }
  }

  if (config.launch === 'path' || config.launch === 'auto') {
    // Look for the real launcher rather than trusting `spawnSync('rea')`, so a
    // shadowing install shows up in the diagnosis instead of silently winning.
    const found = whichAll('rea', { env })
    for (const candidate of found) {
      candidates.push(candidate)
      const plan = finish(planFor(candidate, 'PATH', nodePath))
      if (plan && plan.version) return plan
      if (plan && !plan.version && config.launch === 'path') return plan
    }
    if (config.launch === 'path') {
      return {
        ...base,
        kind: 'missing',
        command: null,
        argsPrefix: [],
        entry: null,
        source: 'PATH',
        reason: 'launch=path but no `rea` launcher is on PATH',
        fix: 'Install it: npm install --global rea-agents   (or set REA_KIT_REA_BIN)',
      }
    }
  }

  if (config.launch === 'managed' || config.launch === 'auto') {
    const entry = join(paths.managed, ENGINE_ENTRY)
    if (isFile(entry)) {
      candidates.push(entry)
      const plan = finish(planFor(entry, 'managed', nodePath))
      if (plan) return plan
    }
  }

  if (config.launch === 'npx') {
    const plan = finish({ kind: 'npx', command: 'npx', argsPrefix: ['-y', `${ENGINE_PACKAGE}@latest`], entry: null, source: 'npx' })
    if (plan) return plan
  }

  return {
    ...base,
    kind: 'missing',
    command: null,
    argsPrefix: [],
    entry: null,
    source: 'none',
    reason: 'no REA engine found: not in REA_KIT_REA_BIN, not on PATH, not in the managed directory',
    fix: 'Run `rea_kit_setup` (or `rea-kit setup`) to install rea-agents, or `npm install --global rea-agents`.',
  }
}

function fixForFailure(message, nodeVersion) {
  if (/unsupported node|requires node|node\.js/i.test(message)) {
    return `REA refuses this Node (${nodeVersion}). Install one in range ${REA_NODE_RANGE} and point REA_KIT_NODE at it, or run \`rea-kit setup --node\`.`
  }
  if (/ENOENT/i.test(message)) return 'The launcher exists but cannot start. Reinstall: npm install --global rea-agents'
  return null
}

/**
 * Whether an engine resolved by `resolveEngine` is new enough to be worth
 * preferring over another one. Used when both PATH and managed exist.
 */
export function isNewer(left, right) {
  if (!left) return false
  if (!right) return true
  return compareVersions(left, right) > 0
}
