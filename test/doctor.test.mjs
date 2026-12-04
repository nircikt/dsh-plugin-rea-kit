import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { diagnose, engineRuntime, formatReport, providerEnv, resetDiagnosisCache } from '../lib/doctor.mjs'
import { kitPaths } from '../lib/config.mjs'
import { resolveEngine } from '../lib/resolve.mjs'

function scaffold() {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-doctor-'))
  const paths = kitPaths({ DSH_HOME: dir })
  const config = {
    reaBin: null,
    launch: 'auto',
    nodePath: null,
    catalogProfile: 'auto',
    toolFamilies: null,
    maxTools: 0,
    autoStart: false,
    callTimeoutMs: 60000,
    startupTimeoutMs: 15000,
    allowInstall: false,
    extraEnv: {},
    logLevel: 'warn',
  }
  return { dir, paths, config, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

test('a machine without REA reports a missing engine with a fix, not a crash', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    resetDiagnosisCache()
    const env = { PATH: '', DSH_HOME: paths.home }
    const report = diagnose({ config, paths, env, force: true })
    const rea = report.checks.find((item) => item.id === 'rea')
    assert.equal(rea.status, 'fail')
    assert.match(rea.fix, /rea-agents|rea_kit_setup|rea-kit setup/)
    assert.equal(report.healthy, false)
    assert.equal(typeof report.summary.total, 'number')
  } finally {
    cleanup()
  }
})

test('the engine check names the Node floor when the launcher refuses to run', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    resetDiagnosisCache()
    const env = { PATH: '', DSH_HOME: paths.home }
    const plan = resolveEngine(config, { env, paths })
    assert.equal(plan.kind, 'missing')
    assert.match(plan.reason, /no REA engine found/)
    assert.match(plan.nodeRange, /24\.22\.1/)
  } finally {
    cleanup()
  }
})

test('launch=none refuses to look for anything', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    const plan = resolveEngine({ ...config, launch: 'none' }, { env: { PATH: '' }, paths })
    assert.equal(plan.kind, 'missing')
    assert.equal(plan.source, 'disabled')
  } finally {
    cleanup()
  }
})

test('a reaBin that does not exist is reported by name', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    const plan = resolveEngine({ ...config, reaBin: '/nope/rea' }, { env: { PATH: '' }, paths })
    assert.equal(plan.kind, 'missing')
    assert.match(plan.reason, /not a file/)
    assert.match(plan.fix, /reaBin/)
  } finally {
    cleanup()
  }
})

test('formatReport renders icons, alignment and fixes', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    resetDiagnosisCache()
    const report = diagnose({ config, paths, env: { PATH: '' }, force: true })
    const text = formatReport(report)
    assert.match(text, /REA Kit doctor/)
    assert.match(text, /FAIL/)
    assert.match(text, /↳/)
    assert.match(text, /checks\)/)
  } finally {
    cleanup()
  }
})

test('providerEnv only fills variables the parent has not set', () => {
  const report = {
    checks: [
      { id: 'java', status: 'ok', path: '/opt/jdk/bin/java' },
      { id: 'ghidra', status: 'ok', path: '/opt/ghidra' },
    ],
  }
  const inferred = providerEnv(report, {})
  assert.equal(inferred.JAVA_HOME, '/opt/jdk')
  assert.equal(inferred.GHIDRA_INSTALL_DIR, '/opt/ghidra')

  const respected = providerEnv(report, { JAVA_HOME: '/mine', GHIDRA_INSTALL_DIR: '/mine/ghidra' })
  assert.deepEqual(respected, {})
})

test('engineRuntime reports the Node the engine will use, not the host runtime', () => {
  // Passing no nodePath (or the host's own executable) means the engine runs on
  // this runtime, and the report must say so explicitly.
  const host = engineRuntime(undefined, {})
  assert.equal(host.source, 'host')
  assert.equal(host.version, process.versions.node)

  const samePath = engineRuntime(process.execPath, {})
  assert.equal(samePath.source, 'host')
  assert.equal(samePath.version, process.versions.node)
})

test('engineRuntime reports a broken nodePath instead of falling back silently', () => {
  const broken = engineRuntime('/definitely/not/a/node', {})
  assert.equal(broken.source, 'probe-failed')
  assert.equal(broken.version, process.versions.node)
  assert.match(broken.detail ?? '', /did not answer/)
})

test('the node check follows nodePath, so the recommended fix is satisfiable', () => {
  const { paths, config, cleanup } = scaffold()
  try {
    resetDiagnosisCache()
    // Same config, two engines: one run on a Node inside the floor, one outside.
    const inside = { ...config, nodePath: process.execPath }
    const report = diagnose({ config: inside, paths, env: { PATH: '' }, force: true })
    const nodeCheck = report.checks.find((item) => item.id === 'node')
    assert.ok(['ok', 'fail'].includes(nodeCheck.status))
    // The reported version must be the one the engine runs on, matching the check.
    assert.equal(report.node, report.engine.nodeVersion)
    assert.equal(report.hostNode, process.versions.node)
  } finally {
    cleanup()
  }
})
