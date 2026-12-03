import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { createEngine } from '../lib/engine.mjs'
import { kitPaths } from '../lib/config.mjs'

const FIXTURE = fileURLToPath(new URL('./fixtures/fake-rea.mjs', import.meta.url))

function baseConfig(overrides = {}) {
  return {
    reaBin: FIXTURE,
    launch: 'auto',
    nodePath: process.execPath,
    catalogProfile: 'auto',
    toolFamilies: null,
    maxTools: 0,
    autoStart: false,
    callTimeoutMs: 10000,
    startupTimeoutMs: 15000,
    allowInstall: false,
    extraEnv: {},
    logLevel: 'warn',
    ...overrides,
  }
}

function scaffold() {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-engine-'))
  return { dir, paths: kitPaths({ DSH_HOME: dir }), cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

test('the engine starts, reports its version and lists tools', async () => {
  const { paths, cleanup } = scaffold()
  const engine = createEngine({ config: baseConfig(), paths, env: process.env })
  try {
    const tools = await engine.start()
    assert.ok(tools.length >= 3)
    assert.equal(engine.snapshot.running, true)
    assert.equal(engine.snapshot.plan.version, '9.9.9-fake')
    assert.equal(engine.snapshot.plan.source, 'reaBin')
  } finally {
    await engine.stop()
    cleanup()
  }
})

test('calls reach the engine and come back as results', async () => {
  const { paths, cleanup } = scaffold()
  const engine = createEngine({ config: baseConfig(), paths, env: process.env })
  try {
    await engine.start()
    const result = await engine.callTool('open_binary', { path: '/tmp/target' })
    assert.match(result.content[0].text, /opened fake target: \/tmp\/target/)
  } finally {
    await engine.stop()
    cleanup()
  }
})

test('tools/list_changed triggers a catalog reconcile', async () => {
  const { paths, cleanup } = scaffold()
  let seen = []
  const engine = createEngine({
    config: baseConfig(),
    paths,
    env: process.env,
    onToolsChanged: (tools) => {
      seen = tools.map((tool) => tool.name)
    },
  })
  try {
    await engine.start()
    assert.equal(seen.includes('analyze_function'), false)
    await engine.callTool('discover_tools', { names: ['analyze_function'] })
    await new Promise((resolve) => setTimeout(resolve, 600))
    assert.ok(seen.includes('analyze_function'), `expected the new tool, saw ${seen.join(',')}`)
  } finally {
    await engine.stop()
    cleanup()
  }
})

test('a missing engine fails with a fix instead of hanging', async () => {
  const { paths, cleanup } = scaffold()
  const engine = createEngine({
    config: baseConfig({ reaBin: join(paths.root, 'does-not-exist.mjs') }),
    paths,
    env: process.env,
  })
  try {
    await assert.rejects(() => engine.start(), (error) => {
      assert.equal(error.name, 'EngineError')
      assert.match(error.message, /not a file|no REA engine/)
      assert.equal(typeof error.fix, 'string')
      return true
    })
    assert.equal(engine.snapshot.running, false)
  } finally {
    await engine.stop()
    cleanup()
  }
})

test('hot-cold is tried first and recorded when the engine accepts it', async () => {
  const { paths, cleanup } = scaffold()
  const engine = createEngine({ config: baseConfig(), paths, env: process.env })
  try {
    await engine.start()
    assert.equal(engine.snapshot.profile, 'hot-cold')
  } finally {
    await engine.stop()
    cleanup()
  }
})

test('an explicit profile is not retried with a different one', async () => {
  const { paths, cleanup } = scaffold()
  const engine = createEngine({ config: baseConfig({ catalogProfile: 'full' }), paths, env: process.env })
  try {
    await engine.start()
    assert.equal(engine.snapshot.profile, 'full')
  } finally {
    await engine.stop()
    cleanup()
  }
})
