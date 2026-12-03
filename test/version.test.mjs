import assert from 'node:assert/strict'
import test from 'node:test'
import { compareVersions, parseVersion, satisfies } from '../lib/version.mjs'

const RANGE = '^22.23.4 || ^24.22.1 || >=26.12.1'

test('parses dotted and prefixed versions', () => {
  assert.deepEqual(parseVersion('v24.22.1').major, 24)
  assert.equal(parseVersion('24.22.1').minor, 22)
  assert.equal(parseVersion('nonsense'), null)
})

test('accepts the versions upstream REA declares support for', () => {
  for (const version of ['22.23.4', '22.99.0', '24.22.1', '24.30.0', '26.12.1', '27.0.0']) {
    assert.equal(satisfies(version, RANGE).ok, true, `${version} should satisfy`)
  }
})

test('rejects the versions that make REA exit at startup', () => {
  for (const version of ['20.11.1', '22.23.3', '24.21.0', '24.22.0', '26.12.0']) {
    assert.equal(satisfies(version, RANGE).ok, false, `${version} should not satisfy`)
  }
})

test('the version this workspace actually runs is outside the floor', () => {
  // Measured 2026-12-04: the bundled Node is v24.21.0, which is exactly the
  // case `rea_kit_doctor` has to explain instead of failing silently.
  assert.equal(satisfies('24.21.0', RANGE).ok, false)
})

test('caret and tilde bounds behave like semver', () => {
  assert.equal(satisfies('1.2.9', '^1.2.3').ok, true)
  assert.equal(satisfies('2.0.0', '^1.2.3').ok, false)
  assert.equal(satisfies('0.2.9', '^0.2.3').ok, true)
  assert.equal(satisfies('0.3.0', '^0.2.3').ok, false)
  assert.equal(satisfies('1.2.9', '~1.2.3').ok, true)
  assert.equal(satisfies('1.3.0', '~1.2.3').ok, false)
})

test('wildcards and bare comparators work', () => {
  assert.equal(satisfies('24.5.0', '24.x').ok, true)
  assert.equal(satisfies('25.5.0', '24.x').ok, false)
  assert.equal(satisfies('24.21.0', '>=24.0.0 <24.22.0').ok, true)
  assert.equal(satisfies('24.22.0', '>=24.0.0 <24.22.0').ok, false)
})

test('compareVersions orders by major, minor, patch', () => {
  assert.equal(compareVersions('7.0.0', '6.9.0'), 1)
  assert.equal(compareVersions('6.8.0', '6.8.0'), 0)
  assert.equal(compareVersions('6.8.0', '6.9.0'), -1)
})
