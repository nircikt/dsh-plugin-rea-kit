import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { diagnose, formatReport, providerEnv, resetDiagnosisCache } from '../lib/doctor.mjs'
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
