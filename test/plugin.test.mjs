import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { createKit, npmInvocation, readBundledSkills } from '../lib/kit.mjs'
import { createHeadlessKit } from '../lib/headless.mjs'

const FIXTURE = fileURLToPath(new URL('./fixtures/fake-rea.mjs', import.meta.url))

/** A Cordis-shaped context good enough to prove the plugin mounts. */
function fakeCtx() {
  const registry = new Map()
  const disposers = []
  const injected = []
  return {
    registry,
    disposers,
    injected,
    tools: {
      register(definition) {
        if (registry.has(definition.name)) throw new Error(`duplicate registration: ${definition.name}`)
        registry.set(definition.name, definition)
        return () => registry.delete(definition.name)
      },
    },
    inject(names, callback) {
      injected.push(names.join(','))
      // Later services are absent here; the plugin must tolerate that.
      callback({})
    },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
    logger: { info() {}, warn() {} },
  }
}

function scaffold() {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-plugin-'))
  return { dir, env: { DSH_HOME: dir, REA_KIT_REA_BIN: FIXTURE }, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

test('kit tools mount before the engine ever starts', async () => {
  const { dir, env, cleanup } = scaffold()
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env })
  try {
    await kit.start()
    const names = [...ctx.registry.keys()].sort()
    for (const expected of [
      'rea_kit_call',
      'rea_kit_doctor',
      'rea_kit_index_detail',
      'rea_kit_index_search',
      'rea_kit_plan',
      'rea_kit_setup',
      'rea_kit_status',
      'rea_kit_tools',
    ]) {
      assert.ok(names.includes(expected), `${expected} should be registered, saw ${names.join(',')}`)
    }
    assert.equal(kit.proxyCount(), 0)
  } finally {
    await kit.dispose()
    cleanup()
  }
})

test('starting the engine proxies upstream tools under rea_* names', async () => {
  const { dir, env, cleanup } = scaffold()
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env })
  try {
    await kit.start()
    await kit.engine.start()
    // Regression: the initial catalog used to be fetched and then never
    // published, so the engine was up and the session still had zero tools.
    const proxied = kit.proxyNames()
    assert.ok(proxied.includes('rea_open_binary'), `expected rea_open_binary, saw ${proxied.join(',')}`)
    assert.ok(ctx.registry.has('rea_open_binary'))

    const definition = ctx.registry.get('rea_open_binary')
    const result = await definition.execute({ path: '/tmp/a.bin' }, {})
    assert.match(result.text, /opened fake target/)
  } finally {
    await kit.dispose()
    cleanup()
  }
})

test('a growing upstream catalog adds tools instead of dropping the old ones', async () => {
  const { dir, env, cleanup } = scaffold()
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env })
  try {
    await kit.start()
    await kit.engine.start()
    assert.equal(kit.proxyNames().includes('rea_analyze_function'), false)

    // `discover_tools` loads one more tool and emits tools/list_changed, which
    // is the hot-cold contract. Regression: reconcile used to treat its own
    // previous generation as a name collision and then dispose it.
    await kit.engine.callTool('discover_tools', { names: ['analyze_function'] })
    for (let attempt = 0; attempt < 40 && !kit.proxyNames().includes('rea_analyze_function'); attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    const proxied = kit.proxyNames()
    assert.ok(proxied.includes('rea_analyze_function'), `expected the new tool, saw ${proxied.join(',')}`)
    assert.ok(proxied.includes('rea_open_binary'), `the first generation must survive, saw ${proxied.join(',')}`)
    assert.ok(ctx.registry.has('rea_open_binary'))
    assert.ok(ctx.registry.has('rea_analyze_function'))
  } finally {
    await kit.dispose()
    cleanup()
  }
})

test('dispose cancels a pending engine warm-up', async () => {
  const { dir, env, cleanup } = scaffold()
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env })
  try {
    // `autoStart` schedules a warm-up; dispose inside that window must win.
    await kit.start()
    await kit.dispose()
    await new Promise((resolve) => setTimeout(resolve, 700))
    assert.equal(kit.engine.snapshot.running, false, 'the warm-up revived a disposed engine')
  } finally {
    cleanup()
  }
})

test('rea_kit_status answers even when the engine is unavailable', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-plugin-missing-'))
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env: { DSH_HOME: dir, REA_KIT_REA_BIN: join(dir, 'missing.mjs') } })
  try {
    await kit.start()
    const status = ctx.registry.get('rea_kit_status')
    const { text } = await status.execute({}, {})
    assert.match(text, /REA Kit/)
    assert.match(text, /engine: not started/)
    assert.match(text, /index: 97 repositories/)
  } finally {
    await kit.dispose()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the index tools answer from the bundle, with no engine at all', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-plugin-index-'))
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env: { DSH_HOME: dir, REA_KIT_LAUNCH: 'none' } })
  try {
    await kit.start()
    const search = ctx.registry.get('rea_kit_index_search')
    const found = await search.execute({ query: 'ghidra', limit: 3 }, {})
    assert.match(found.text, /ghidra/i)

    const detail = ctx.registry.get('rea_kit_index_detail')
    const record = await detail.execute({ repo: 'morluto/rea' }, {})
    assert.match(record.text, /REA/)
    assert.match(record.text, /rea-agents/)

    const plan = ctx.registry.get('rea_kit_plan')
    const planned = await plan.execute({ target: 'apk' }, {})
    assert.match(planned.text, /Android/)
    assert.match(planned.text, /host readiness/)
  } finally {
    await kit.dispose()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('disposing unregisters every tool and stops the engine', async () => {
  const { dir, env, cleanup } = scaffold()
  const ctx = fakeCtx()
  const kit = createKit(ctx, { env })
  try {
    await kit.start()
    await kit.engine.start()
    assert.ok(ctx.registry.size > 8)
    await kit.dispose()
    assert.equal(ctx.registry.size, 0)
    assert.equal(kit.engine.snapshot.running, false)
  } finally {
    cleanup()
  }
})

test('mounted skills carry frontmatter and body', () => {
  const skills = readBundledSkills()
  assert.ok(skills.length >= 4)
  for (const skill of skills) {
    assert.match(skill.name, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(skill.description.length > 10)
    assert.ok(skill.content.length > 200)
  }
})

test('the headless kit exposes the same tools without a host', async () => {
  const { dir, env, cleanup } = scaffold()
  try {
    const { kit, registry } = await createHeadlessKit({ env, warm: true })
    assert.ok(registry.has('rea_kit_status'))
    assert.ok(registry.has('rea_open_binary'))
    await kit.dispose()
  } finally {
    cleanup()
  }
})

test('headless without warming keeps only the kit tools, so CLI commands exit', async () => {
  const { dir, env, cleanup } = scaffold()
  try {
    // Regression: warming the engine by default left a child process holding the
    // event loop, so `rea-kit index …` printed and then never exited.
    const { kit, registry } = await createHeadlessKit({ env, warm: false })
    assert.ok(registry.has('rea_kit_status'))
    assert.equal(registry.has('rea_open_binary'), false)
    assert.equal(kit.engine.snapshot.running, false)
    await kit.dispose()
  } finally {
    cleanup()
  }
})

test('npm invocation resolves a .cmd launcher to a node script on Windows', () => {
  // Regression: spawning `npm.cmd` without a shell fails with EINVAL on Windows,
  // which silently turns `rea_kit_setup --apply` into a broken install.
  const cmdPath = join(process.cwd(), 'fixtures', 'npm.cmd')
  const result = npmInvocation(cmdPath, process.execPath)
  assert.ok('command' in result, 'npmInvocation must return a launch plan')

  const posix = npmInvocation('/usr/local/bin/npm', process.execPath)
  assert.equal(posix.command, '/usr/local/bin/npm')
  assert.deepEqual(posix.prefix, [])
})

test('npm invocation prefers npm-cli.js when the batch file sits beside a real npm tree', () => {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-npm-'))
  try {
    const cli = join(dir, 'node_modules', 'npm', 'bin', 'npm-cli.js')
    mkdirSync(join(cli, '..'), { recursive: true })
    writeFileSync(cli, '')
    const cmd = join(dir, 'npm.cmd')
    writeFileSync(cmd, '')
    const plan = npmInvocation(cmd, process.execPath)
    assert.equal(plan.command, process.execPath)
    assert.deepEqual(plan.prefix, [cli])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
