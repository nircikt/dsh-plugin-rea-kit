/**
 * Offline environment diagnosis.
 *
 * Design rule: a check is only as useful as the sentence that tells you what to
 * do about it, so every non-`ok` result carries a `fix`. Checks never throw and
 * never take longer than a couple of seconds; the whole sweep is cached for a
 * minute because a session asks for it repeatedly.
 */

import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { REA_NODE_RANGE } from './config.mjs'
import { isDir, isExecutable, isFile, lines, run, which } from './proc.mjs'
import { resolveEngine } from './resolve.mjs'
import { satisfies } from './version.mjs'

const PROBE_TIMEOUT_MS = 4000
const CACHE_MS = 60000
/** @type {{at: number, report: object}|null} */
let cache = null

function check(id, label, status, detail, extra = {}) {
  return { id, label, status, detail, ...extra }
}

function firstVersionLine(text) {
  return lines(text)[0] ?? ''
}

function javaCheck(env) {
  const home = env.JAVA_HOME
  if (home && isDir(home)) {
    const exe = join(home, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
    if (isFile(exe)) {
      const probe = run(exe, ['-version'], { env, timeout: PROBE_TIMEOUT_MS })
      const version = firstVersionLine(probe.stderr || probe.stdout)
      if (version) return check('java', 'JDK (Android decompilation)', 'ok', `JAVA_HOME → ${version}`, { path: exe })
      return check('java', 'JDK (Android decompilation)', 'warn', `JAVA_HOME set but \`java -version\` failed: ${probe.error ?? probe.stderr}`, {
        fix: `Point JAVA_HOME at a JDK whose bin/java runs (${home} does not).`,
      })
    }
    return check('java', 'JDK (Android decompilation)', 'warn', `JAVA_HOME=${home} has no bin/java`, {
      fix: 'Set JAVA_HOME to the JDK root (the directory containing bin/java), or install a JDK 17+.',
    })
  }
  const java = which('java', { env })
  if (java) {
    const probe = run(java, ['-version'], { env, timeout: PROBE_TIMEOUT_MS })
    return check('java', 'JDK (Android decompilation)', 'ok', firstVersionLine(probe.stderr || probe.stdout) || java, { path: java })
  }
  return check('java', 'JDK (Android decompilation)', 'fail', 'no JDK found on PATH and JAVA_HOME is unset', {
    fix: 'Install a JDK (Adoptium 17 or 21) and set JAVA_HOME. Without it JADX cannot decompile APKs.',
  })
}

function ghidraCheck(env) {
  const home = env.GHIDRA_INSTALL_DIR
  const hasSupport = (dir) => isDir(join(dir, 'support'))
  if (home) {
    return hasSupport(home)
      ? check('ghidra', 'Ghidra (native decompilation)', 'ok', `GHIDRA_INSTALL_DIR=${home}`, { path: home })
      : check('ghidra', 'Ghidra (native decompilation)', 'warn', `GHIDRA_INSTALL_DIR=${home} has no support/ directory`, {
        fix: 'Point GHIDRA_INSTALL_DIR at the Ghidra install root (the one containing support/ghidraRun).',
      })
  }
  const launcher = which(process.platform === 'win32' ? 'ghidraRun.bat' : 'ghidraRun', { env })
  if (launcher) return check('ghidra', 'Ghidra (native decompilation)', 'warn', `${launcher} is on PATH but GHIDRA_INSTALL_DIR is unset`, {
    fix: 'Set GHIDRA_INSTALL_DIR to the directory above the launcher.',
  })
  return check('ghidra', 'Ghidra (native decompilation)', 'warn', 'Ghidra not detected', {
    fix: 'Install Ghidra and set GHIDRA_INSTALL_DIR. Hopper (macOS), IDA (licensed) or Kuna also satisfy native analysis.',
  })
}

function toolCheck(id, label, names, env, fix, extra = {}) {
  for (const name of names) {
    const found = which(name, { env })
    if (found) return check(id, label, 'ok', found, { ...extra, path: found })
  }
  return check(id, label, 'skip', extra.detail ?? `not found: ${names.join(', ')}`, { fix, ...extra })
}

/**
 * Chrome-family browsers install into fixed per-platform locations and are not
 * on PATH. Probing PATH alone reports "no browser" on a machine whose Chrome is
 * exactly where its installer put it — a false negative that would send someone
 * hunting for a problem they do not have.
 *
 * @param {NodeJS.ProcessEnv} env
 * @param {string} platform
 * @returns {string[]} existing candidate launchers, best first.
 */
export function browserCandidates(env = process.env, platform = process.platform) {
  const candidates = []
  const add = (path) => {
    if (path && isFile(path)) candidates.push(path)
  }
  if (platform === 'win32') {
    const roots = [env['PROGRAMFILES'], env['PROGRAMFILES(X86)'], env['LOCALAPPDATA']].filter(Boolean)
    const relatives = [
      ['Google', 'Chrome', 'Application', 'chrome.exe'],
      ['Microsoft', 'Edge', 'Application', 'msedge.exe'],
      ['Chromium', 'Application', 'chrome.exe'],
    ]
    for (const root of roots) {
      for (const parts of relatives) add(join(root, ...parts))
    }
  } else if (platform === 'darwin') {
    add('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    add('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
    add('/Applications/Chromium.app/Contents/MacOS/Chromium')
    if (env.HOME) add(join(env.HOME, 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'))
  } else {
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      const found = which(name, { env })
      if (found) candidates.push(found)
    }
  }
  return candidates
}

/**
 * Resolve which Node will actually run the engine, and what version it is.
 *
 * The distinction matters: `process.versions.node` is the Node executing *this
 * plugin* (the harness runtime), while `config.nodePath` is the Node the engine
 * child is launched with. Reporting the first one makes the recommended fix
 * unsatisfiable — you set nodePath to a compliant build and the check stays red.
 *
 * @param {string} nodePath - the executable the engine will be started with.
 * @param {NodeJS.ProcessEnv} env
 * @returns {{version: string, path: string, source: 'nodePath'|'host'|'probe-failed', detail?: string}}
 */
export function engineRuntime(nodePath, env = process.env) {
  const host = process.versions.node
  if (!nodePath || nodePath === process.execPath) return { version: host, path: process.execPath, source: 'host' }
  const probe = run(nodePath, ['-v'], { env, timeout: PROBE_TIMEOUT_MS })
  const version = (probe.stdout || probe.stderr).trim().replace(/^v/, '')
  if (!version) {
    return { version: host, path: nodePath, source: 'probe-failed', detail: `nodePath did not answer -v: ${probe.error ?? 'no output'}` }
  }
  return { version, path: nodePath, source: 'nodePath' }
}

/**
 * Run every probe for this host.
 *
 * @param {{config: object, paths: object, env?: NodeJS.ProcessEnv, force?: boolean}} input
 * @returns {object} report with `checks`, `summary`, `engine`, `platform`.
 */
export function diagnose({ config, paths, env = process.env, force = false }) {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.report

  const platform = process.platform
  const engine = resolveEngine(config, { env, paths })
  const runtime = engineRuntime(engine.nodePath, env)
  const nodeOk = satisfies(runtime.version, REA_NODE_RANGE)
  const checks = []

  checks.push(
    nodeOk.ok
      ? check('node', 'Node.js (engine runtime)', 'ok', `v${runtime.version} — ${nodeOk.reason}${runtime.source === 'nodePath' ? ` (nodePath)` : ''}`)
      : check('node', 'Node.js (engine runtime)', 'fail', `v${runtime.version} — ${nodeOk.reason}`, {
          fix: `REA needs ${REA_NODE_RANGE}. Install a matching Node and set REA_KIT_NODE (or config.nodePath) to it; the harness keeps running on its own Node.`,
        }),
  )

  if (engine.kind === 'missing') {
    checks.push(
      check('rea', 'REA engine', 'fail', engine.reason, {
        fix: engine.fix ?? 'Install it: npm install --global rea-agents, or run `rea-kit setup`.',
      }),
    )
  } else if (engine.version) {
    checks.push(check('rea', 'REA engine', 'ok', `${engine.source} · rea ${engine.version} · ${engine.entry ?? engine.command}`))
  } else {
    checks.push(
      check('rea', 'REA engine', 'fail', `${engine.source} found at ${engine.entry ?? engine.command}, but it did not start: ${engine.versionError ?? 'no output'}`, {
        fix: engine.fix ?? 'Check `rea --version` in a terminal, then reinstall if it fails there too.',
      }),
    )
  }

  checks.push(javaCheck(env))
  checks.push(ghidraCheck(env))
  checks.push(
    toolCheck('adb', 'adb (Android devices)', ['adb'], env, 'Install Android platform-tools and put adb on PATH, or set REA_ADB_PATH.'),
  )
  checks.push(
    toolCheck('jadx', 'JADX (APK → Java)', ['jadx'], env, 'Install JADX and set REA_JADX_MCP_JAR to the jar (or put jadx on PATH).', {
      detail: env.REA_JADX_MCP_JAR ? `REA_JADX_MCP_JAR=${env.REA_JADX_MCP_JAR}` : 'not found on PATH and REA_JADX_MCP_JAR is unset',
    }),
  )
  checks.push(
    toolCheck('apktool', 'Apktool (APK resources)', ['apktool', 'apktool.bat'], env, 'Set REA_APKTOOL_COMMAND to a launcher Node can execute directly (a .jar, not a .bat, on Windows).'),
  )
  checks.push(
    toolCheck('ilspy', '.NET decompilation (ILSpy)', ['ilspycmd'], env, 'Install ilspycmd and set REA_ILSPY_CMD_PATH, or accept static-only .NET analysis.', {
      detail: env.REA_ILSPY_CMD_PATH ? `REA_ILSPY_CMD_PATH=${env.REA_ILSPY_CMD_PATH} (not a file)` : 'not found on PATH; static .NET analysis still works without it',
    }),
  )

  if (platform === 'linux') {
    checks.push(toolCheck('binwalk', 'Firmware (binwalk/unblob)', ['binwalk', 'unblob'], env, 'Install binwalk or unblob to unlock firmware extraction.'))
    checks.push(toolCheck('tshark', 'Packet captures (tshark)', ['tshark'], env, 'Install tshark for pcap analysis.'))
  } else {
    checks.push(check('binwalk', 'Firmware (binwalk/unblob)', 'skip', `upstream gates firmware extraction to Linux (this host: ${platform})`))
    checks.push(check('tshark', 'Packet captures (tshark)', platform === 'win32' ? 'skip' : 'skip', 'packet summaries need tshark; recorded HAR/SAZ captures need no engine'))
  }

  const browsers = browserCandidates(env, platform)
  checks.push(
    browsers.length > 0
      ? check('browser', 'Browser (website observation)', 'ok', browsers[0], { path: browsers[0] })
      : check('browser', 'Browser (website observation)', 'skip', env.REA_BROWSER_EXECUTABLE
          ? `REA_BROWSER_EXECUTABLE=${env.REA_BROWSER_EXECUTABLE} (not a file)`
          : 'no Chrome-family browser in PATH or the standard install locations', {
          fix: 'Install Chrome/Edge/Chromium, or set REA_BROWSER_EXECUTABLE to its executable.',
        }),
  )

  checks.push(
    isFile(join(paths.root, 'config.json'))
      ? check('config', 'Plugin config', 'ok', join(paths.root, 'config.json'))
      : check('config', 'Plugin config', 'ok', 'defaults (no config.json yet)', {
          fix: `Optional: create ${paths.root}/config.json to pin reaBin / catalogProfile / callTimeoutMs.`,
        }),
  )

  const count = (status) => checks.filter((item) => item.status === status).length
  const summary = { ok: count('ok'), warn: count('warn'), fail: count('fail'), skip: count('skip'), total: checks.length }
  const report = {
    platform,
    arch: process.arch,
    /** The Node the engine child runs on — the one REA's floor applies to. */
    node: runtime.version,
    /** The Node executing this plugin (the harness runtime). */
    hostNode: process.versions.node,
    runtime,
    engine,
    checks,
    summary,
    healthy: summary.fail === 0,
    probedAt: new Date().toISOString(),
    cacheMs: CACHE_MS,
  }
  cache = { at: Date.now(), report }
  return report
}

/** Drop the probe cache (tests, and after an install). */
export function resetDiagnosisCache() {
  cache = null
}

/**
 * Environment variables implied by a completed report.
 *
 * The point is that a working JDK or Ghidra found by the probe should not have
 * to be configured twice: the engine child gets them, and only when the parent
 * process has not already said otherwise.
 *
 * @param {object} report - a `diagnose()` result.
 * @param {NodeJS.ProcessEnv} [env] - the environment to respect.
 * @returns {Record<string, string>} variables to add to the child environment.
 */
export function providerEnv(report, env = process.env) {
  const out = {}
  const java = report.checks.find((item) => item.id === 'java')
  if (java?.status === 'ok' && java.path && !env.JAVA_HOME) {
    const home = java.path.replace(/[\\/]bin[\\/]java(\.exe)?$/i, '')
    if (home && home !== java.path) out.JAVA_HOME = home
  }
  const ghidra = report.checks.find((item) => item.id === 'ghidra')
  if (ghidra?.status === 'ok' && ghidra.path && !env.GHIDRA_INSTALL_DIR) out.GHIDRA_INSTALL_DIR = ghidra.path
  return out
}

/** Render a report as aligned text for a CLI. */
export function formatReport(report) {
  const width = Math.max(...report.checks.map((item) => item.label.length), 10)
  const icon = { ok: 'ok  ', warn: 'warn', fail: 'FAIL', skip: '--  ' }
  const out = []
  out.push(`REA Kit doctor · ${report.platform}/${report.arch} · node v${report.node}`)
  out.push('')
  for (const item of report.checks) {
    out.push(`[${icon[item.status] ?? item.status}] ${item.label.padEnd(width)}  ${item.detail}`)
    if (item.status !== 'ok' && item.fix) out.push(`       ↳ ${item.fix}`)
  }
  const { ok, warn, fail, skip, total } = report.summary
  out.push('')
  out.push(`${ok} ok · ${warn} warn · ${fail} fail · ${skip} skipped (${total} checks)`)
  return out.join('\n')
}

/** True when a path looks like an executable this account can run. */
export function runnable(path) {
  return isFile(path) && isExecutable(path)
}

/** Exposed for tests: does a directory exist. */
export const directoryExists = existsSync
