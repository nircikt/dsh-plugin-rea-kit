import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogStats, entryDetail, findEntry, loadCatalog, normalizeTask, recommendForTask, searchCatalog } from '../lib/catalog.mjs'

const catalog = loadCatalog()

test('the bundled index loads with the full upstream snapshot', () => {
  assert.equal(catalog.entries.length, 97)
  assert.ok(catalog.byFullName.has('morluto/rea'))
})

test('search ranks an exact name above a fuzzy description match', () => {
  const { results } = searchCatalog(catalog, { query: 'ghidra', limit: 5 })
  assert.equal(results[0].repo.toLowerCase().includes('ghidra'), true)
  assert.ok(results.every((entry) => typeof entry.summary === 'string' && entry.summary.length > 0))
})

test('task filtering only returns entries tagged with that task', () => {
  const { results } = searchCatalog(catalog, { task: 'mobile', limit: 20 })
  assert.ok(results.length > 0)
  for (const entry of results) assert.ok(entry.tasks.includes('mobile'), `${entry.repo} is not tagged mobile`)
})

test('kind and star filters compose', () => {
  const { results } = searchCatalog(catalog, { kind: 'mcp', minStars: 2000, limit: 30 })
  assert.ok(results.length > 0)
  for (const entry of results) {
    assert.equal(entry.kind, 'mcp')
    assert.ok(entry.stars >= 2000)
  }
})

test('archived entries are hidden unless asked for', () => {
  const hidden = searchCatalog(catalog, { limit: 200 })
  assert.equal(hidden.results.some((entry) => entry.archived), false)
})

test('curated picks put the engine first for native work', () => {
  const advice = recommendForTask(catalog, { task: 'native', limit: 5 })
  assert.equal(advice.picks[0].repo, 'morluto/rea')
  assert.ok(advice.picks[0].why.length > 0)
  assert.ok(advice.picks.every((pick) => typeof pick.stars === 'number'))
})

test('every curated pick exists in the snapshot', () => {
  const tasks = ['native', 'mobile', 'web', 'game', 'firmware', 'malware', 'ai-agent', 'knowledge', 'defense']
  for (const task of tasks) {
    const advice = recommendForTask(catalog, { task, limit: 6 })
    assert.ok(advice.picks.length > 0, `${task} produced no picks`)
  }
})

test('detail returns the Chinese summary and, where mined, the README usage block', () => {
  const detail = entryDetail(catalog, 'morluto/rea')
  assert.ok(detail)
  assert.match(detail.summaryMarkdown ?? '', /REA/)
  assert.match(detail.usageMarkdown ?? '', /rea-agents/)
})

test('lookup accepts owner/name, bare name and URL', () => {
  assert.equal(findEntry(catalog, 'morluto/rea')?.full_name, 'morluto/rea')
  assert.equal(findEntry(catalog, 'https://github.com/morluto/rea')?.full_name, 'morluto/rea')
  assert.equal(findEntry(catalog, 'ghidra')?.full_name, 'NationalSecurityAgency/ghidra')
  assert.equal(findEntry(catalog, 'definitely-not-a-repo-xyz'), null)
})

test('stats count every task and kind', () => {
  const stats = catalogStats(catalog)
  assert.equal(stats.entries, 97)
  assert.ok(stats.tasks.native >= 50)
  assert.ok(stats.kinds.mcp >= 20)
})

test('target words map onto index task ids', () => {
  // Regression: `android` used to filter against a task id the index never
  // uses (`mobile`), so "recommend android" answered "0 picks" on a full index.
  assert.equal(normalizeTask('android'), 'mobile')
  assert.equal(normalizeTask('APK'), 'mobile')
  assert.equal(normalizeTask('dotnet'), 'native')
  assert.equal(normalizeTask('ios'), 'mobile')
  assert.equal(normalizeTask('native'), 'native')
  assert.equal(normalizeTask('nonsense'), null)
})

test('recommendation answers for the target vocabulary, not just index ids', () => {
  const android = recommendForTask(catalog, { task: 'android', limit: 5 })
  assert.ok(android.picks.length > 0)
  assert.equal(android.task, 'mobile')
  assert.equal(android.requested, 'android')

  const dotnet = recommendForTask(catalog, { task: 'dotnet', limit: 5 })
  assert.ok(dotnet.picks.length > 0)

  const unknown = recommendForTask(catalog, { task: 'quantum', limit: 5 })
  assert.equal(unknown.picks.length, 0)
  assert.equal(unknown.unknownTask, 'quantum')
  assert.ok(unknown.knownTasks.includes('native'))
})

test('an unknown task word is reported, not silently empty', () => {
  const result = searchCatalog(catalog, { task: 'quantum' })
  assert.equal(result.total, 0)
  assert.equal(result.unknownTask, 'quantum')
  assert.ok(result.knownTasks.length > 0)
})
