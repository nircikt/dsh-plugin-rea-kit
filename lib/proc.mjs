/**
 * Process helpers.
 *
 * Every probe in this plugin goes through `run`, which is deliberately boring:
 * no shell, a hard timeout, UTF-8 output, and a return value instead of a throw.
 * A diagnostic tool that can crash on a missing binary is not a diagnostic tool.
 */

import { spawnSync } from 'node:child_process'
import { accessSync, constants, statSync } from 'node:fs'
import { delimiter, isAbsolute, join } from 'node:path'

const DEFAULT_PATHEXT = ['.COM', '.EXE', '.BAT', '.CMD']

/**
 * Run a command and capture its output.
 *
 * @param {string} command - executable or script path.
 * @param {string[]} [args] - arguments, never shell-interpreted.
 * @param {{timeout?: number, env?: NodeJS.ProcessEnv, cwd?: string, input?: string}} [options]
 * @returns {{ok: boolean, code: number|null, stdout: string, stderr: string, timedOut: boolean, error: string|null}}
 */
export function run(command, args = [], options = {}) {
  const { timeout = 8000, env = process.env, cwd, input } = options
  let result
  try {
    result = spawnSync(command, args, {
      encoding: 'utf8',
      timeout,
      cwd,
      input,
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024,
      env,
      shell: false,
    })
  } catch (error) {
    return {
      ok: false,
      code: null,
      stdout: '',
      stderr: '',
      timedOut: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }

  const timedOut = result.error != null && /** @type {NodeJS.ErrnoException} */ (result.error).code === 'ETIMEDOUT'
  return {
    ok: result.status === 0 && result.error == null,
    code: result.status,
    stdout: typeof result.stdout === 'string' ? result.stdout.trim() : '',
    stderr: typeof result.stderr === 'string' ? result.stderr.trim() : '',
    timedOut,
    error: result.error ? (result.error instanceof Error ? result.error.message : String(result.error)) : null,
  }
}

/** True when `path` is an existing file. */
export function isFile(path) {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

/** True when `path` is an existing directory. */
export function isDir(path) {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

/** True when the current account may execute `path`. */
export function isExecutable(path) {
  try {
    accessSync(path, process.platform === 'win32' ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/**
 * Enumerate every candidate produced by the real PATH lookup rules.
 *
 * `spawnSync('rea')` would answer "found or not", which is useless in a
 * diagnosis: the interesting case is two installs shadowing each other.
 *
 * @param {string} name - command name without extension (or any path).
 * @param {{env?: NodeJS.ProcessEnv}} [options]
 * @returns {string[]} absolute candidate paths, PATH order preserved.
 */
export function whichAll(name, { env = process.env } = {}) {
  if (isAbsolute(name) || name.includes('/') || name.includes('\\')) return isFile(name) ? [name] : []

  const pathValue = env.PATH ?? env.Path ?? env.path ?? ''
  const directories = pathValue.split(delimiter).filter(Boolean)
  const extensions = process.platform === 'win32'
    ? (env.PATHEXT ?? DEFAULT_PATHEXT.join(';')).split(';').filter(Boolean)
    : ['']
  const hasExtension = /\.[A-Za-z0-9]+$/.test(name)
  const found = []

  for (const directory of directories) {
    const names = hasExtension ? [name] : process.platform === 'win32'
      ? extensions.flatMap((extension) => [name + extension, name + extension.toLowerCase()])
      : [name]
    for (const candidate of new Set(names)) {
      const full = join(directory, candidate)
      if (isFile(full)) found.push(full)
    }
  }
  return [...new Set(found)]
}

/** First PATH match, or null. */
export function which(name, options) {
  return whichAll(name, options)[0] ?? null
}

/** Split a command's output into lines, dropping empties. */
export function lines(text) {
  return String(text ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}
