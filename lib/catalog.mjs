/**
 * The bundled reverse-engineering index.
 *
 * Data provenance: `github.com/nircikt/REA` (MIT) — 97 repositories, one record
 * each, plus a per-repository Chinese summary and a README usage extract. The
 * same author maintains it; see `catalog/ATTRIBUTION.md`.
 *
 * The index is what makes this plugin more than a bridge: when the session has
 * to pick tooling ("which Ghidra MCP?", "what do people use for HarmonyOS?") the
 * answer is a local query, not a web round trip.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Package root, resolved from this module instead of the cwd. */
export const PACKAGE_ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
export const CATALOG_DIR = join(PACKAGE_ROOT, 'catalog')

/**
 * Curated first choices per task. Ordered pairs of `full_name` and the reason
 * this entry is listed first — a bare name is not advice.
 */
export const TASK_PICKS = {
  native: [
    ['morluto/rea', 'the engine this plugin mounts: one MCP for behaviour + binary level analysis'],
    ['NationalSecurityAgency/ghidra', 'free decompiler; also a REA provider via GHIDRA_INSTALL_DIR'],
    ['x64dbg/x64dbg', 'the Windows user-mode debugger to reach for when static analysis stalls'],
    ['WerWolv/ImHex', 'hex editor with a pattern language when you need the bytes, not pseudocode'],
    ['radareorg/radare2', 'scriptable CLI analysis for batch work'],
  ],
  mobile: [
    ['morluto/rea', 'APK/JADX/adb paths already wired into the mounted tool surface'],
    ['iBotPeaches/Apktool', 'the default for resources + smali round-trips'],
    ['OWASP/mastg', 'checklist for what to actually test once the APK is open'],
    ['CreditTone/hooker', 'Frida toolbox for Android runtime work'],
    ['Konloch/bytecode-viewer', 'switch decompilers when one produces nonsense'],
  ],
  web: [
    ['morluto/rea', 'static JS/Electron + browser observation without a native engine'],
    ['zhizhuodemao/js-reverse-mcp', 'JS-specific MCP: breakpoints, hooking, deobfuscation'],
    ['storytold/craft-anything', 'turns "understand this app" into a reconstruction workflow'],
    ['qybaihe/bla', 'the defensive counterpart: audit bundles instead of reading them'],
  ],
  game: [
    ['rehan-remade/universal-modder', 'skill + toolchain for PC game internals'],
    ['miscusi-peek/cheatengine-mcp-bridge', 'Cheat Engine exposed to an agent for pointer scans'],
    ['0xhackerfren/frida-game-hacking-mcp', 'Frida-based runtime patching, agent-driven'],
    ['1llu50ry/Decompile', 'many tools behind one MCP when the target is unfamiliar'],
  ],
  firmware: [
    ['zhaoxuya520/reverse-skill', 'routing skill that covers firmware/UART/JTAG entry points'],
    ['alphaSeclab/awesome-reverse-engineering', 'breadth when you do not know the platform yet'],
    ['morluto/rea', 'bundled UEFI/NVAR parsing on every host; binwalk/unblob on Linux'],
  ],
  malware: [
    ['WerWolv/ImHex', 'triage the bytes before running anything'],
    ['x64dbg/x64dbg', 'dynamic analysis on Windows with a plugin ecosystem'],
    ['mandiant/flare-ida', 'FLARE tooling for capa/YARA-class work'],
    ['google/bindiff', 'diff two samples to find what the patch changed'],
    ['meirwah/awesome-incident-response', 'DFIR side: what to collect, in what order'],
  ],
  'ai-agent': [
    ['morluto/rea', 'the reference implementation of "MCP for reverse engineering"'],
    ['mrexodia/ida-pro-mcp', 'if you already own IDA, this is the shortest path'],
    ['LaurieWired/GhidraMCP', 'if you do not, GhidraMCP is the free equivalent'],
    ['0x4m4/hexstrike-ai', 'offensive tooling surface, useful for CTF-style work'],
  ],
  knowledge: [
    ['Hack-with-Github/Awesome-Hacking', 'index of indexes; start here when lost'],
    ['mytechnotalent/Reverse-Engineering', 'a free, ordered curriculum'],
    ['HackTricks-wiki/hacktricks', 'the technique manual you keep open in a tab'],
    ['OWASP/mastg', 'mobile-specific depth'],
  ],
  defense: [
    ['qybaihe/bla', 'blue-team audit CLI for JS/Electron bundles'],
    ['rockbruno/swiftshield', 'hardening an iOS build'],
  ],
}

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'a', 'an', 'of', 'to', 'in', 'on', '工具', '逆向'])

function tokens(text) {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9\u4e00-\u9fff+#._-]+/u)
    .map((token) => token.trim())
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token))
}

/**
 * Target vocabulary → index task vocabulary.
 *
 * The index tags tasks `native / mobile / web / game / firmware / malware /
 * ai-agent / knowledge / defense`, while the capability table and the docs talk
 * about `android`, `dotnet`, `data`. Without this map those names silently
 * return zero results, which reads like "the index has nothing" rather than
 * "you used a different word".
 */
export const TASK_ALIASES = {
  android: 'mobile',
  ios: 'mobile',
  apk: 'mobile',
  mobile: 'mobile',
  dotnet: 'native',
  'dot-net': 'native',
  binary: 'native',
  native: 'native',
  data: 'knowledge',
  pcap: 'knowledge',
  js: 'web',
  javascript: 'web',
  electron: 'web',
  website: 'web',
  web: 'web',
  unity: 'game',
  il2cpp: 'game',
  game: 'game',
  firmware: 'firmware',
  rom: 'firmware',
  malware: 'malware',
  triage: 'malware',
  agent: 'ai-agent',
  'ai-agent': 'ai-agent',
  mcp: 'ai-agent',
  learn: 'knowledge',
  knowledge: 'knowledge',
  defense: 'defense',
}

/** Resolve any accepted task word onto an index task id, or null. */
export function normalizeTask(task) {
  if (task === null || task === undefined || task === '') return null
  const key = String(task).trim().toLowerCase()
  return TASK_ALIASES[key] ?? (key in TASK_PICKS ? key : null)
}

/**
 * Load the index once per process.
 *
 * @param {string} [dir] - catalog directory (tests override it).
 * @returns {{entries: object[], byFullName: Map<string, object>, byName: Map<string, object[]>, builtFrom: string, usage: Map<string, string>}}
 */
export function loadCatalog(dir = CATALOG_DIR) {
  const file = join(dir, 'repos.json')
  if (!existsSync(file)) {
    return { entries: [], byFullName: new Map(), byName: new Map(), builtFrom: 'missing', usage: new Map() }
  }
  const entries = JSON.parse(readFileSync(file, 'utf8'))
  const byFullName = new Map()
  const byName = new Map()
  for (const entry of entries) {
    byFullName.set(String(entry.full_name).toLowerCase(), entry)
    const key = String(entry.name).toLowerCase()
    const bucket = byName.get(key)
    if (bucket) bucket.push(entry)
    else byName.set(key, [entry])
  }
  return { entries, byFullName, byName, builtFrom: file, usage: loadUsage(dir) }
}

/** Parse the README usage extract into `full_name → markdown block`. */
export function loadUsage(dir = CATALOG_DIR) {
  const file = join(dir, 'usage-extracts.md')
  const usage = new Map()
  if (!existsSync(file)) return usage

  let current = null
  let buffer = []
  const flush = () => {
    if (current) usage.set(current, buffer.join('\n').trim())
    buffer = []
  }
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const heading = line.match(/^###\s+(.+?)\s+★/)
    if (heading) {
      flush()
      current = heading[1].trim().toLowerCase()
      continue
    }
    if (/^##\s+/.test(line)) {
      flush()
      current = null
      continue
    }
    if (current) buffer.push(line)
  }
  flush()
  return usage
}

function scoreEntry(entry, queryTokens, phrase) {
  let score = 0
  const name = String(entry.name ?? '').toLowerCase()
  const fullName = String(entry.full_name ?? '').toLowerCase()
  const zh = String(entry.description_zh ?? '').toLowerCase()
  const en = String(entry.description ?? '').toLowerCase()
  const topics = (entry.topics ?? []).join(' ').toLowerCase()
  const haystack = `${name} ${fullName} ${zh} ${en} ${topics} ${(entry.tasks ?? []).join(' ')} ${entry.kind ?? ''} ${entry.category ?? ''}`.toLowerCase()

  if (phrase && (name === phrase || fullName === phrase)) score += 200
  if (phrase && fullName.endsWith(`/${phrase}`)) score += 60
  if (phrase && haystack.includes(phrase)) score += 30

  for (const token of queryTokens) {
    if (name === token) score += 80
    else if (name.includes(token)) score += 26
    if (fullName.includes(token)) score += 12
    if (zh.includes(token)) score += 10
    if (en.includes(token)) score += 6
    if (topics.includes(token)) score += 5
  }
  if (queryTokens.length > 1 && queryTokens.every((token) => haystack.includes(token))) score += 25
  return score
}

/**
 * Search the index.
 *
 * @param {ReturnType<typeof loadCatalog>} catalog - loaded index.
 * @param {{query?: string, task?: string, kind?: string, language?: string, minStars?: number, limit?: number, includeArchived?: boolean}} [filters]
 * @returns {{total: number, results: object[]}}
 */
export function searchCatalog(catalog, filters = {}) {
  const {
    query = '',
    task = null,
    kind = null,
    language = null,
    minStars = 0,
    limit = 8,
    includeArchived = false,
  } = filters

  const phrase = String(query).trim().toLowerCase()
  const queryTokens = tokens(query)
  let pool = catalog.entries

  const normalizedTask = normalizeTask(task)
  if (task && normalizedTask === null) {
    // An unknown word is a typo, not an empty index. Say so instead of lying.
    return { total: 0, results: [], unknownTask: String(task), knownTasks: Object.keys(TASK_PICKS) }
  }
  if (normalizedTask) pool = pool.filter((entry) => (entry.tasks ?? []).includes(normalizedTask))
  if (kind) pool = pool.filter((entry) => String(entry.kind) === kind)
  if (language) pool = pool.filter((entry) => String(entry.language ?? '').toLowerCase() === String(language).toLowerCase())
  if (minStars > 0) pool = pool.filter((entry) => Number(entry.stars ?? 0) >= minStars)
  if (!includeArchived) pool = pool.filter((entry) => !entry.archived)

  const ranked = pool
    .map((entry) => ({
      entry,
      score: queryTokens.length === 0 && !phrase ? 0 : scoreEntry(entry, queryTokens, phrase),
    }))
    .filter((row) => (queryTokens.length === 0 && !phrase ? true : row.score > 0))
    .sort((left, right) => right.score - left.score || Number(right.entry.stars ?? 0) - Number(left.entry.stars ?? 0))

  const results = ranked.slice(0, Math.max(1, limit)).map((row) => shapeEntry(row.entry, row.score))
  return { total: ranked.length, results }
}

function shapeEntry(entry, score = 0) {
  return {
    repo: entry.full_name,
    name: entry.name,
    url: entry.url,
    stars: entry.stars,
    kind: entry.kind,
    category: entry.category,
    tasks: entry.tasks ?? [],
    language: entry.language ?? '',
    license: entry.license ?? '',
    archived: Boolean(entry.archived),
    pushedAt: entry.pushed_at ?? '',
    summary: entry.description_zh || entry.description || '',
    install: installationHint(entry),
    score,
  }
}

/** A one-line install hint, only when the index states one. */
export function installationHint(entry) {
  const name = String(entry.full_name ?? '')
  if (name === 'morluto/rea') return 'npx rea-agents setup   (or `rea-kit setup` inside DSH)'
  if (name === 'NationalSecurityAgency/ghidra') return 'install Ghidra, then set GHIDRA_INSTALL_DIR'
  if (/mcp$/i.test(name) || String(entry.kind) === 'mcp') return 'see the repo README for its MCP server entry'
  if (String(entry.kind) === 'skill') return 'copy the skill folder into your agent skills directory'
  return null
}

/**
 * Ranked advice for one task: curated picks first, then the best by stars.
 *
 * @param {ReturnType<typeof loadCatalog>} catalog
 * @param {{task: string, limit?: number, includeArchived?: boolean}} input
 */
export function recommendForTask(catalog, { task, limit = 8, includeArchived = false }) {
  const resolved = normalizeTask(task)
  if (!resolved) return { task: String(task ?? ''), total: 0, picks: [], unknownTask: String(task ?? ''), knownTasks: Object.keys(TASK_PICKS) }
  const picks = TASK_PICKS[resolved] ?? []
  const seen = new Set()
  const rows = []

  for (const [fullName, why] of picks) {
    const entry = catalog.byFullName.get(fullName.toLowerCase())
    if (!entry) continue
    if (!includeArchived && entry.archived) continue
    seen.add(fullName.toLowerCase())
    rows.push({ ...shapeEntry(entry), why })
  }

  const filler = catalog.entries
    .filter((entry) => (entry.tasks ?? []).includes(resolved))
    .filter((entry) => includeArchived || !entry.archived)
    .filter((entry) => !seen.has(String(entry.full_name).toLowerCase()))
    .sort((left, right) => Number(right.stars ?? 0) - Number(left.stars ?? 0))

  for (const entry of filler) {
    if (rows.length >= limit) break
    rows.push({ ...shapeEntry(entry), why: 'highest-starred remaining match for this task' })
  }

  return { task: resolved, requested: String(task), total: rows.length, picks: rows.slice(0, limit) }
}

/**
 * Resolve one repository by `owner/name`, bare name, or URL.
 *
 * @param {ReturnType<typeof loadCatalog>} catalog
 * @param {string} id
 */
export function findEntry(catalog, id) {
  const key = String(id).trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '').toLowerCase()
  if (!key) return null
  const direct = catalog.byFullName.get(key)
  if (direct) return direct
  const byName = catalog.byName.get(key)
  if (byName?.length) return byName.slice().sort((left, right) => Number(right.stars ?? 0) - Number(left.stars ?? 0))[0]
  // Last resort: unique substring match, so "ghidra" works when unambiguous.
  const matches = catalog.entries.filter((entry) => String(entry.full_name).toLowerCase().includes(key))
  if (matches.length === 1) return matches[0]
  return null
}

/**
 * Full record for one repository: metadata, Chinese summary, usage extract.
 *
 * @param {ReturnType<typeof loadCatalog>} catalog
 * @param {string} id
 * @param {{dir?: string}} [options]
 */
export function entryDetail(catalog, id, { dir = CATALOG_DIR } = {}) {
  const entry = findEntry(catalog, id)
  if (!entry) return null

  let summary = null
  if (entry.summary_path) {
    const relative = String(entry.summary_path).replace(/^docs\/summaries\//, '')
    const file = join(dir, 'summaries', relative)
    if (existsSync(file)) summary = readFileSync(file, 'utf8').trim()
  }

  return {
    ...shapeEntry(entry),
    forks: entry.forks ?? 0,
    homepage: entry.homepage ?? '',
    createdAt: entry.created_at ?? '',
    flags: entry.flags ?? '',
    summaryMarkdown: summary,
    usageMarkdown: catalog.usage.get(String(entry.full_name).toLowerCase()) ?? null,
  }
}

/** Counts for status output. */
export function catalogStats(catalog) {
  const tasks = new Map()
  const kinds = new Map()
  for (const entry of catalog.entries) {
    for (const task of entry.tasks ?? []) tasks.set(task, (tasks.get(task) ?? 0) + 1)
    kinds.set(entry.kind, (kinds.get(entry.kind) ?? 0) + 1)
  }
  return {
    entries: catalog.entries.length,
    tasks: Object.fromEntries([...tasks].sort((left, right) => right[1] - left[1])),
    kinds: Object.fromEntries([...kinds].sort((left, right) => right[1] - left[1])),
    archived: catalog.entries.filter((entry) => entry.archived).length,
  }
}
