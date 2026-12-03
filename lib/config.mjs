/**
 * Runtime configuration for the REA Kit plugin.
 *
 * Three sources, highest priority first:
 *   1. `REA_KIT_*` environment variables (what a launcher or a test sets),
 *   2. `<DSH_HOME>/plugins/rea-kit/config.json` (what a person edits),
 *   3. `DEFAULT_CONFIG` below.
 *
 * Nothing in this file reads the current machine's paths into the published
 * package: the defaults are relative to the *host's* DSH_HOME at run time.
 */

import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

/** Upstream REA's own `engines.node`, verbatim from rea-agents@7.0.0. */
export const REA_NODE_RANGE = '^22.23.4 || ^24.22.1 || >=26.12.1'

export const DEFAULT_CONFIG = Object.freeze({
  /** Explicit path to a `rea` launcher. `null` means "resolve it". */
  reaBin: null,
  /** `auto` | `path` | `managed` | `npx` | `none`. */
  launch: 'auto',
  /** Node executable used to run a JS `rea` entry. `null` = current runtime. */
  nodePath: null,
  /** `auto` | `hot-cold` | `full`. `auto` tries hot-cold and falls back. */
  catalogProfile: 'auto',
  /** Comma list or array of upstream tool-family ids to advertise. */
  toolFamilies: null,
  /** Hard cap on proxied `rea_*` tools. 0 = cap from the profile. */
  maxTools: 0,
  /** Start the engine during plugin load instead of on first tool call. */
  autoStart: true,
  /** Per-call deadline for upstream tools, in ms. */
  callTimeoutMs: 600000,
  /** Deadline for `initialize` + `tools/list`, in ms. */
  startupTimeoutMs: 30000,
  /** Let `rea_kit_setup` run `npm install` for the managed engine. */
  allowInstall: true,
  /** Extra environment for the engine child process. */
  extraEnv: {},
  /** Reserved for future use; accepted so config files do not drift. */
  logLevel: 'warn',
})

const ENV_MAP = {
  REA_KIT_REA_BIN: ['reaBin', 'string'],
  REA_KIT_LAUNCH: ['launch', 'string'],
  REA_KIT_NODE: ['nodePath', 'string'],
  REA_KIT_CATALOG_PROFILE: ['catalogProfile', 'string'],
  REA_KIT_TOOL_FAMILIES: ['toolFamilies', 'list'],
  REA_KIT_MAX_TOOLS: ['maxTools', 'number'],
  REA_KIT_AUTOSTART: ['autoStart', 'boolean'],
  REA_KIT_CALL_TIMEOUT_MS: ['callTimeoutMs', 'number'],
  REA_KIT_STARTUP_TIMEOUT_MS: ['startupTimeoutMs', 'number'],
  REA_KIT_ALLOW_INSTALL: ['allowInstall', 'boolean'],
  REA_KIT_LOG_LEVEL: ['logLevel', 'string'],
}

/**
 * Resolve the harness home exactly the way the rest of the ecosystem does.
 *
 * `DSH_HOME` wins when it is set and non-empty. Otherwise the same fallbacks
 * Node's own `os.homedir()` uses are applied, because a service account has
 * `HOMEDRIVE`+`HOMEPATH` and no `USERPROFILE`, and a POSIX host has only `HOME`.
 *
 * @param {NodeJS.ProcessEnv} [env] - environment to read.
 * @returns {string} absolute path to the DSH home.
 */
export function resolveDshHome(env = process.env) {
  const explicit = env.DSH_HOME
  if (typeof explicit === 'string' && explicit.trim() !== '') return resolve(explicit.trim())
  const profileHome = env.USERPROFILE
  if (typeof profileHome === 'string' && profileHome.trim() !== '') return join(profileHome, '.dsh')
  if (env.HOMEDRIVE || env.HOMEPATH) return join(`${env.HOMEDRIVE ?? ''}${env.HOMEPATH ?? ''}`, '.dsh')
  if (typeof env.HOME === 'string' && env.HOME.trim() !== '') return join(env.HOME, '.dsh')
  return join(homedir(), '.dsh')
}

/** Directory this plugin owns inside the harness home. */
export function kitPaths(env = process.env) {
  const home = resolveDshHome(env)
  const root = join(home, 'plugins', 'rea-kit')
  return {
    home,
    root,
    config: join(root, 'config.json'),
    logs: join(root, 'logs'),
    managed: join(root, 'managed'),
    state: join(root, 'state.json'),
  }
}

function toList(value) {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean)
  if (typeof value !== 'string') return null
  const items = value.split(',').map((item) => item.trim()).filter(Boolean)
  return items.length > 0 ? items : null
}

function coerce(raw, kind) {
  if (kind === 'list') return toList(raw)
  if (kind === 'number') {
    const value = Number(raw)
    return Number.isFinite(value) && value >= 0 ? value : undefined
  }
  if (kind === 'boolean') {
    if (typeof raw === 'boolean') return raw
    const text = String(raw).trim().toLowerCase()
    if (['1', 'true', 'yes', 'on'].includes(text)) return true
    if (['0', 'false', 'no', 'off'].includes(text)) return false
    return undefined
  }
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  return trimmed === '' ? null : trimmed
}

/**
 * Read and validate the on-disk config file. A broken file never throws: the
 * plugin reports it in `rea_kit_status` and runs on defaults, because a typo in
 * a JSON file must not cost the operator their whole tool surface.
 *
 * @param {string} path - config path.
 * @returns {{config: object, error: string|null}}
 */
export function readConfigFile(path) {
  if (!existsSync(path)) return { config: {}, error: null }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { config: {}, error: `${path} must contain a JSON object` }
    }
    return { config: parsed, error: null }
  } catch (error) {
    return { config: {}, error: `${path} is not valid JSON: ${error instanceof Error ? error.message : String(error)}` }
  }
}

/**
 * Compose the effective configuration.
 *
 * @param {{env?: NodeJS.ProcessEnv, path?: string|null}} [options] - env and an
 *   explicit config path (tests pass a temp file; production derives it).
 * @returns {{config: object, paths: object, warnings: string[]}}
 */
export function loadConfig({ env = process.env, path = null } = {}) {
  const paths = kitPaths(env)
  const file = readConfigFile(path ?? paths.config)
  const config = { ...DEFAULT_CONFIG, ...file.config }
  const warnings = file.error ? [file.error] : []

  for (const [name, [key, kind]] of Object.entries(ENV_MAP)) {
    const raw = env[name]
    if (raw === undefined) continue
    const value = coerce(raw, kind)
    if (value === undefined) {
      warnings.push(`${name}=${raw} is not a valid ${kind}`)
      continue
    }
    config[key] = value
  }

  if (config.toolFamilies !== null) config.toolFamilies = toList(config.toolFamilies)
  if (config.extraEnv === null || typeof config.extraEnv !== 'object' || Array.isArray(config.extraEnv)) {
    config.extraEnv = {}
  }
  if (!Number.isFinite(config.maxTools) || config.maxTools < 0) config.maxTools = 0
  if (!['auto', 'hot-cold', 'full'].includes(config.catalogProfile)) {
    warnings.push(`catalogProfile=${config.catalogProfile} is not auto/hot-cold/full; using auto`)
    config.catalogProfile = 'auto'
  }
  if (!['auto', 'path', 'managed', 'npx', 'none'].includes(config.launch)) {
    warnings.push(`launch=${config.launch} is not auto/path/managed/npx/none; using auto`)
    config.launch = 'auto'
  }

  return { config, paths, warnings }
}
