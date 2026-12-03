import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { DEFAULT_CONFIG, kitPaths, loadConfig, readConfigFile, resolveDshHome } from '../lib/config.mjs'

function tempHome() {
  const dir = mkdtempSync(join(tmpdir(), 'rea-kit-'))
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

test('DSH_HOME wins, and the fallbacks mirror os.homedir()', () => {
  assert.equal(resolveDshHome({ DSH_HOME: 'C:/dsh', USERPROFILE: 'C:/u' }), 'C:\\dsh'.replace(/\\/g, process.platform === 'win32' ? '\\' : '/'))
  assert.match(resolveDshHome({ USERPROFILE: '/home/u' }), /\.dsh$/)
  assert.match(resolveDshHome({ HOMEDRIVE: 'D:', HOMEPATH: '\\svc' }), /\.dsh$/)
  assert.match(resolveDshHome({ HOME: '/root' }), /\.dsh$/)
})

test('kit paths stay inside the harness home', () => {
  const paths = kitPaths({ DSH_HOME: join(tmpdir(), 'home-x') })
  assert.ok(paths.root.startsWith(paths.home))
  assert.ok(paths.config.endsWith('config.json'))
  assert.ok(paths.managed.includes('rea-kit'))
})

test('defaults are used when no file exists', () => {
  const { dir, cleanup } = tempHome()
  try {
    const { config, warnings } = loadConfig({ env: { DSH_HOME: dir } })
    assert.equal(config.launch, DEFAULT_CONFIG.launch)
    assert.equal(config.catalogProfile, 'auto')
    assert.deepEqual(warnings, [])
  } finally {
    cleanup()
  }
})

test('a config file is merged over the defaults', () => {
  const { dir, cleanup } = tempHome()
  try {
    const target = join(dir, 'config.json')
    writeFileSync(target, JSON.stringify({ reaBin: '/opt/rea/rea', catalogProfile: 'full', callTimeoutMs: 120000 }), 'utf8')
    const { config } = loadConfig({ env: { DSH_HOME: dir }, path: target })
    assert.equal(config.reaBin, '/opt/rea/rea')
    assert.equal(config.catalogProfile, 'full')
    assert.equal(config.callTimeoutMs, 120000)
    assert.equal(config.launch, DEFAULT_CONFIG.launch)
  } finally {
    cleanup()
  }
})

test('environment overrides beat the file', () => {
  const { dir, cleanup } = tempHome()
  try {
    const target = join(dir, 'config.json')
    writeFileSync(target, JSON.stringify({ catalogProfile: 'full' }), 'utf8')
    const { config } = loadConfig({
      env: { DSH_HOME: dir, REA_KIT_CATALOG_PROFILE: 'hot-cold', REA_KIT_MAX_TOOLS: '12', REA_KIT_ALLOW_INSTALL: 'false' },
      path: target,
    })
    assert.equal(config.catalogProfile, 'hot-cold')
    assert.equal(config.maxTools, 12)
    assert.equal(config.allowInstall, false)
  } finally {
    cleanup()
  }
})

test('a broken config file is reported, never thrown', () => {
  const { dir, cleanup } = tempHome()
  try {
    const target = join(dir, 'config.json')
    writeFileSync(target, '{ not json', 'utf8')
    const { config, warnings } = loadConfig({ env: { DSH_HOME: dir }, path: target })
    assert.equal(config.launch, DEFAULT_CONFIG.launch)
    assert.equal(warnings.length, 1)
    assert.match(warnings[0], /not valid JSON/)
  } finally {
    cleanup()
  }
})

test('an unknown enum falls back with a warning instead of breaking the launch', () => {
  const { dir, cleanup } = tempHome()
  try {
    const target = join(dir, 'config.json')
    writeFileSync(target, JSON.stringify({ catalogProfile: 'warm', launch: 'teleport' }), 'utf8')
    const { config, warnings } = loadConfig({ env: { DSH_HOME: dir }, path: target })
    assert.equal(config.catalogProfile, 'auto')
    assert.equal(config.launch, 'auto')
    assert.equal(warnings.length, 2)
  } finally {
    cleanup()
  }
})

test('a non-object config file is rejected as data', () => {
  const { dir, cleanup } = tempHome()
  try {
    const target = join(dir, 'config.json')
    writeFileSync(target, '[]', 'utf8')
    const result = readConfigFile(target)
    assert.equal(result.error !== null, true)
    assert.deepEqual(result.config, {})
  } finally {
    cleanup()
  }
})
