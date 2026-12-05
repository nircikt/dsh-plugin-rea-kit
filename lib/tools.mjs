/**
 * Tool surface.
 *
 * Two families live here:
 *
 *   * `rea_kit_*` — owned by this plugin. They always load, they never need the
 *     engine, and each of them answers a question the engine cannot: what is
 *     broken, what should I install, which repo solves this, what should I try
 *     first.
 *   * `rea_<upstream>` — proxied from the engine, schema passed through after
 *     being narrowed to the harness's supported JSON Schema subset.
 *
 * Every definition is a plain object: no import from `@deepseek-ai/dsh-tools`,
 * because a plugin that cannot resolve a host package at load time is a plugin
 * that silently does nothing.
 */

import { diagnose, formatReport, resetDiagnosisCache } from './doctor.mjs'
import { MCP_ARGS, resolveEngine } from './resolve.mjs'
import { which } from './proc.mjs'
import { TARGETS, inferTarget } from './capabilities.mjs'
import { catalogStats, entryDetail, recommendForTask, searchCatalog } from './catalog.mjs'

const TEXT_OUTPUT = {
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: { text: { type: 'string' } },
    required: ['text'],
  },
  render: (_args, value) => [{ type: 'text', text: String(value?.text ?? '') }],
}

const MAX_DESCRIPTION = 320
const NAME_PATTERN = /[^A-Za-z0-9_-]+/g

/** Trim an upstream description to something that fits a tool list. */
function trim(text, limit = MAX_DESCRIPTION) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  return value.length <= limit ? value : `${value.slice(0, limit - 1)}…`
}

/** Normalize an upstream tool name into the harness's naming space. */
export function proxyToolName(rawName, { prefix = 'rea_' } = {}) {
  const cleaned = String(rawName).replace(NAME_PATTERN, '_').replace(/^_+|_+$/g, '')
  const name = `${prefix}${cleaned}`
  return name.length <= 64 ? name : name.slice(0, 64)
}

/**
 * The annotation keywords the harness accepts on a raw schema node.
 * Anything else (`minLength`, `format`, `$ref`, `default` on a constraint…) is
 * dropped, because `assertSupportedJsonSchema` rejects the whole tool for it.
 */
const ANNOTATIONS = ['description', 'title', 'default', 'examples']
const TYPES = new Set(['object', 'array', 'string', 'number', 'integer', 'boolean', 'null'])

function scalarOk(type, value) {
  if (type === 'string') return typeof value === 'string'
  if (type === 'number' || type === 'integer') {
    return typeof value === 'number' && Number.isFinite(value) && !Object.is(value, -0) && (type === 'number' || Number.isInteger(value))
  }
  if (type === 'boolean') return typeof value === 'boolean'
  if (type === 'null') return value === null
  return false
}

/**
 * Narrow an arbitrary JSON Schema to the subset the harness asserts on.
 *
 * `ctx.tools.register` runs `assertSupportedJsonSchema`, whose enforced subset
 * is exactly: one scalar `type`, `oneOf`, object `properties` / `required` /
 * boolean `additionalProperties`, array `items`, type-correct scalar `enum` /
 * `const`, and the four annotation keywords. One unsupported keyword anywhere
 * rejects the *whole tool*, so the narrowing has to be exhaustive rather than
 * best-effort.
 *
 * What is preserved matters for capability: `oneOf` survives (it is in the
 * subset, and REA uses it for "path or session" style arguments), nested
 * objects and arrays survive, and so do `enum` and `const`. What does not
 * survive degrades to a permissive node — the argument stays callable, which is
 * the opposite of what rejecting the schema would do.
 *
 * @param {unknown} schema - an upstream `inputSchema` or one of its branches.
 * @param {number} [depth] - recursion guard.
 * @param {Set<object>} [seen] - cycle guard for `$def`-free self-references.
 * @returns {object} a schema inside the enforced subset.
 */
export function narrowSchema(schema, depth = 0, seen = new Set()) {
  const unconstrained = (node) => {
    const out = {}
    if (node && typeof node.description === 'string') out.description = node.description
    return out
  }

  if (schema === null || typeof schema !== 'object' || Array.isArray(schema) || depth > 16 || seen.has(schema)) {
    return unconstrained(typeof schema === 'object' && schema !== null ? schema : {})
  }
  seen.add(schema)

  const hasType = typeof schema.type === 'string' && TYPES.has(schema.type)
  const hasOneOf = Array.isArray(schema.oneOf) && schema.oneOf.length >= 2
  if (!hasType && !hasOneOf) return unconstrained(schema)

  const out = {}
  for (const key of ANNOTATIONS) {
    if (schema[key] !== undefined && typeof schema[key] !== 'function') out[key] = schema[key]
  }

  // "type beside oneOf" is itself a violation; keep the union, it carries more
  // information than the single type would.
  if (hasOneOf) {
    out.oneOf = schema.oneOf.map((branch) => narrowSchema(branch, depth + 1, seen))
    seen.delete(schema)
    return out
  }

  out.type = schema.type
  if (out.type === 'object') {
    if (schema.properties && typeof schema.properties === 'object' && !Array.isArray(schema.properties)) {
      out.properties = Object.fromEntries(Object.entries(schema.properties).map(([key, value]) => [key, narrowSchema(value, depth + 1, seen)]))
      // A `required` name missing from `properties` is a violation; filter it.
      if (Array.isArray(schema.required)) {
        const required = schema.required.filter((name) => typeof name === 'string' && Object.hasOwn(out.properties, name))
        if (required.length > 0) out.required = required
      }
    }
    if (typeof schema.additionalProperties === 'boolean') out.additionalProperties = schema.additionalProperties
  } else if (out.type === 'array') {
    if (schema.items !== undefined) out.items = narrowSchema(schema.items, depth + 1, seen)
  } else if (Array.isArray(schema.enum) && schema.enum.length > 0 && schema.enum.every((value) => scalarOk(out.type, value))) {
    out.enum = schema.enum
  } else if (schema.const !== undefined && scalarOk(out.type, schema.const)) {
    out.const = schema.const
  }

  seen.delete(schema)
  return out
}

/**
 * Flatten an MCP `tools/call` result into text the model can read.
 *
 * Never drop structured content: when a server returns both a text summary and
 * a structured payload, the payload is usually the part that can be checked.
 */
export function renderToolResult(result) {
  if (!result || typeof result !== 'object') return String(result ?? '')
  const parts = []
  for (const item of Array.isArray(result.content) ? result.content : []) {
    if (item?.type === 'text' && typeof item.text === 'string') parts.push(item.text)
    else if (item?.type === 'image') parts.push(`[image ${item.mimeType ?? 'unknown'}, ${String(item.data ?? '').length} base64 chars]`)
    else if (item?.type === 'resource' && item.resource) parts.push(String(item.resource.text ?? item.resource.uri ?? '[resource]'))
    else if (item?.text) parts.push(String(item.text))
  }
  if (result.structuredContent !== undefined && parts.length === 0) {
    parts.push(JSON.stringify(result.structuredContent, null, 2))
  }
  const text = parts.join('\n\n').trim()
  return result.isError ? `[engine reported an error]\n${text || '(no message)'}` : text || '(empty result)'
}

function table(rows, headers) {
  const widths = headers.map((header, index) => Math.max(header.length, ...rows.map((row) => String(row[index] ?? '').length)))
  const line = (cells) => cells.map((cell, index) => String(cell ?? '').padEnd(widths[index])).join('  ')
  return [line(headers), widths.map((width) => '-'.repeat(width)).join('  '), ...rows.map(line)].join('\n')
}

/**
 * Build every tool this plugin owns.
 *
 * @param {object} kit - the plugin instance (`lib/kit.mjs`).
 * @returns {object[]} registry-ready definitions
 */
export function createKitTools(kit) {
  const { config, paths, env } = kit

  const status = {
    name: 'rea_kit_status',
    description:
      'REA Kit status: whether the REA engine is up, which Node/REA it resolved, how many upstream tools are registered, and the bundled index size. Use this first when a rea_* tool is missing or a call failed.',
    parameters: { type: 'object', properties: {} },
    output: TEXT_OUTPUT,
    async execute() {
      const report = diagnose({ config, paths, env })
      const snapshot = kit.engine.snapshot
      const stats = kit.catalog ? catalogStats(kit.catalog) : { entries: 0 }
      const failures = report.checks.filter((item) => item.status === 'fail')
      const lines = [
        `REA Kit ${kit.version} · ${process.platform}/${process.arch} · node v${process.versions.node}`,
        `engine: ${snapshot.running ? `running (rea ${snapshot.plan?.version ?? '?'} via ${snapshot.plan?.source ?? '?'}, profile ${snapshot.profile})` : 'not started'}`,
        `upstream tools registered: ${kit.proxyCount()}`,
        `index: ${stats.entries} repositories (nircikt/REA snapshot)`,
        `doctor: ${report.summary.ok} ok · ${report.summary.warn} warn · ${report.summary.fail} fail · ${report.summary.skip} skipped`,
      ]
      if (snapshot.lastError) lines.push(`last engine error: ${snapshot.lastError}`)
      for (const item of failures) lines.push(`FAIL ${item.label}: ${item.detail}${item.fix ? `\n     ↳ ${item.fix}` : ''}`)
      if (!snapshot.running && !snapshot.lastError) {
        const plan = resolveEngine(config, { env, paths, probeVersion: false })
        lines.push(`engine source: ${plan.source} — ${plan.reason}`)
      }
      lines.push('next: rea_kit_doctor | rea_kit_plan {target} | rea_kit_index_search {query} | rea_kit_tools')
      return { text: lines.join('\n') }
    },
  }

  const doctor = {
    name: 'rea_kit_doctor',
    description:
      'Run the offline environment check: Node vs REA engine floor, the REA launcher itself, JDK, Ghidra, adb, JADX, Apktool, ILSpy, tshark, browser. Each failing check comes with the exact fix. Read-only, cached for one minute.',
    parameters: {
      type: 'object',
      properties: {
        verbose: { type: 'boolean', description: 'Include passing checks as well as problems (default: true).' },
        refresh: { type: 'boolean', description: 'Ignore the one-minute cache and probe again.' },
      },
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      const report = diagnose({ config, paths, env, force: args.refresh === true })
      const verbose = args.verbose !== false
      const reportForText = verbose
        ? report
        : { ...report, checks: report.checks.filter((item) => item.status !== 'ok' && item.status !== 'skip') }
      return { text: formatReport(reportForText) }
    },
  }

  const setup = {
    name: 'rea_kit_setup',
    description:
      'Show exactly how to get the REA engine onto this machine, and optionally install it into the plugin-owned directory (npm install --prefix <DSH_HOME>/plugins/rea-kit/managed). Never touches a global npm prefix. Requires the call to set apply=true to change anything.',
    parameters: {
      type: 'object',
      properties: {
        apply: { type: 'boolean', description: 'Run the managed install for real (default false: plan only).' },
        force: { type: 'boolean', description: 'Reinstall even when an engine already resolves.' },
      },
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      const plan = resolveEngine(config, { env, paths })
      const lines = [
        `engine source: ${plan.source} · ${plan.reason}`,
        `node: v${process.versions.node} (${plan.nodeOk ? 'in range' : `outside ${plan.nodeRange}`})`,
        `managed directory: ${paths.managed}`,
      ]

      if (plan.kind !== 'missing' && plan.version && args.force !== true) {
        lines.push('', 'Already installed — nothing to do. Use rea_kit_doctor to check the rest of the toolchain.')
        return { text: lines.join('\n') }
      }

      const npm = which('npm', { env })
      if (!npm) {
        lines.push('', 'npm was not found on PATH. Install Node.js (which ships npm), then run this again.')
        return { text: lines.join('\n') }
      }

      const installArgs = ['install', '--prefix', paths.managed, '--no-audit', '--no-fund', 'rea-agents@latest']
      lines.push('', `npm: ${npm}`, `command: ${npm} ${installArgs.join(' ')}`)

      if (args.apply !== true) {
        lines.push('', 'Dry run. Call rea_kit_setup with {"apply": true} to run it, or copy the command above.')
        return { text: lines.join('\n') }
      }
      if (config.allowInstall !== true) {
        lines.push('', 'Refused: config "allowInstall" is false. Set it to true (or unset it) to let this tool install.')
        return { text: lines.join('\n') }
      }

      const result = await kit.installEngine({ npm, args: installArgs })
      resetDiagnosisCache()
      await kit.engine.restart().catch(() => {})
      lines.push('', result.summary)
      if (result.tail) lines.push('', '--- npm output (tail) ---', result.tail)
      return { text: lines.join('\n') }
    },
  }

  const indexSearch = {
    name: 'rea_kit_index_search',
    description:
      'Search the bundled reverse-engineering index (97 repositories: MCP servers, agent skills, toolchains, tutorials — Chinese one-line summaries). Filter by task (native/android/web/game/firmware/malware/ai-agent/knowledge/defense), kind (mcp/tool/skill/awesome/learn/plugin/workbench/case/defense) or language. Offline, no network.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to match against name, full name, topics and both descriptions.' },
        task: { type: 'string', description: 'native | android | web | game | firmware | malware | ai-agent | knowledge | defense' },
        kind: { type: 'string', description: 'mcp | tool | skill | awesome | learn | plugin | workbench | case | defense' },
        language: { type: 'string', description: 'Primary language, e.g. Python, TypeScript, C++.' },
        minStars: { type: 'number', description: 'Only entries with at least this many stars.' },
        limit: { type: 'number', description: 'Maximum results (1-20, default 8).' },
      },
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      const limit = Math.min(20, Math.max(1, Number(args.limit) || 8))
      const { total, results, unknownTask, knownTasks } = searchCatalog(kit.catalog, {
        query: args.query ?? '',
        task: args.task ?? null,
        kind: args.kind ?? null,
        language: args.language ?? null,
        minStars: Number(args.minStars) || 0,
        limit,
      })
      if (unknownTask) {
        return { text: `Unknown task "${unknownTask}". Accepted: ${knownTasks.join(', ')} (android/ios map to mobile, dotnet to native).` }
      }
      if (total === 0) {
        return { text: 'No entry matched. Try fewer words, or drop the task/kind filter — the index is 97 repositories, not the whole web.' }
      }
      const rows = results.map((entry) => [entry.repo, `★${entry.stars}`, entry.kind, entry.summary.slice(0, 46)])
      return {
        text: [`${total} match(es), showing ${results.length}:`, table(rows, ['repo', 'stars', 'kind', '中文一句话']), '', 'next: rea_kit_index_detail {repo:"owner/name"}'].join('\n'),
      }
    },
  }

  const indexDetail = {
    name: 'rea_kit_index_detail',
    description:
      'Full record for one indexed repository: metadata, the Chinese summary (core capabilities, use cases) and the README usage extract with real install/start commands when the index mined one.',
    parameters: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'owner/name, a bare name, or a GitHub URL.' },
      },
      required: ['repo'],
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      const detail = entryDetail(kit.catalog, args.repo ?? '')
      if (!detail) return { text: `Not in the index: ${args.repo}. Use rea_kit_index_search to find the right name.` }
      const lines = [
        `${detail.repo} · ★${detail.stars} · ${detail.kind}/${detail.category} · ${detail.language || 'n/a'} · ${detail.license || 'no license'}${detail.archived ? ' · ARCHIVED' : ''}`,
        `${detail.url}  (last push ${detail.pushedAt || 'unknown'})`,
        `tasks: ${detail.tasks.join(', ') || 'none'}`,
      ]
      if (detail.install) lines.push(`entry point: ${detail.install}`)
      lines.push('', detail.summaryMarkdown ?? detail.summary ?? '(no summary bundled for this entry)')
      if (detail.usageMarkdown) lines.push('', '--- README 使用入口 ---', detail.usageMarkdown)
      return { text: lines.join('\n') }
    },
  }

  const plan = {
    name: 'rea_kit_plan',
    description:
      'Plan an investigation: given a target kind (native/android/web/dotnet/game/firmware/malware/data, or free text like "unity apk"), return what REA will actually return, what it requires on this host, which checks currently fail, which rea_* tools to try first, and which indexed repositories fill the gaps.',
    parameters: {
      type: 'object',
      properties: {
        target: { type: 'string', description: 'Target kind or free text describing the thing to analyse.' },
        question: { type: 'string', description: 'What you want to learn, used to pick the first tool.' },
      },
      required: ['target'],
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      const id = TARGETS[args.target] ? args.target : inferTarget(`${args.target} ${args.question ?? ''}`)
      if (!id) {
        return {
          text: `Could not map "${args.target}" to a target kind. Known kinds: ${Object.keys(TARGETS).join(', ')}.`,
        }
      }
      const spec = TARGETS[id]
      const report = diagnose({ config, paths, env })
      const relevant = report.checks.filter((item) => (spec.checks ?? []).includes(item.id))
      const brokerTools = kit
        .proxyNames()
        .filter((name) => spec.tools.some((tool) => name === `rea_${tool.replace(NAME_PATTERN, '_')}`))
        .slice(0, 8)

      const lines = [
        `target: ${id} — ${spec.label}`,
        `REA returns: ${spec.returns}`,
        `requires: ${spec.requires}`,
        '',
        'host readiness:',
        ...relevant.map((item) => `  [${item.status}] ${item.label}: ${item.detail}${item.status !== 'ok' && item.fix ? `\n        ↳ ${item.fix}` : ''}`),
      ]
      if (relevant.some((item) => item.status === 'fail')) {
        lines.push('  → fix the failures above first, or accept the reduced surface described in the notes.')
      }
      lines.push('', `first tools: ${brokerTools.length > 0 ? brokerTools.join(', ') : spec.tools.length > 0 ? spec.tools.map((tool) => `rea_${tool}`).join(', ') + ' (after the engine is up)' : 'none — this target is served by static parsers, ask rea_kit_tools what is advertised'}`)
      if (args.question) lines.push(`question: ${args.question}`)
      if (spec.notes?.length) {
        lines.push('', 'notes:')
        for (const note of spec.notes) lines.push(`  - ${note}`)
      }
      const advice = recommendForTask(kit.catalog, { task: id, limit: 4 })
      if (advice.picks.length > 0) {
        lines.push('', 'index picks:')
        for (const pick of advice.picks) lines.push(`  - ${pick.repo} (★${pick.stars}) — ${pick.why}`)
      }
      return { text: lines.join('\n') }
    },
  }

  const tools = {
    name: 'rea_kit_tools',
    description:
      'List the upstream REA tools currently registered in this session (name, one-line purpose), so you can pick one without guessing. With the hot-cold catalog profile only a few are advertised until REA loads more on demand.',
    parameters: {
      type: 'object',
      properties: {
        filter: { type: 'string', description: 'Only show tools whose name or description contains this text.' },
        limit: { type: 'number', description: 'Maximum rows (default 60).' },
      },
    },
    output: TEXT_OUTPUT,
    async execute(args) {
      let entries = kit.proxyNames()
      const filter = String(args.filter ?? '').toLowerCase()
      if (filter) entries = entries.filter((name) => name.includes(filter))
      if (entries.length === 0) {
        const snapshot = kit.engine.snapshot
        return {
          text: [
            'No upstream tools are registered yet.',
            snapshot.lastError ? `engine error: ${snapshot.lastError}` : 'engine has not started.',
            'Run rea_kit_status for the reason, or rea_kit_setup to install the engine.',
          ].join('\n'),
        }
      }
      const limit = Math.min(300, Math.max(1, Number(args.limit) || 60))
      const rows = entries.slice(0, limit).map((name) => {
        const description = kit.proxyDescription(name) ?? ''
        return [name, trim(description, 96)]
      })
      const more = entries.length > limit ? `\n… ${entries.length - limit} more (raise limit or filter)` : ''
      return { text: `${entries.length} upstream tool(s):\n${table(rows, ['tool', 'purpose'])}${more}` }
    },
  }

  const call = {
    name: 'rea_kit_call',
    description:
      'Call any upstream REA tool by its canonical name, including tools that are not currently advertised (hot-cold profile) and tools whose schema could not be proxied. Use rea_kit_tools to discover names first.',
    parameters: {
      type: 'object',
      properties: {
        tool: { type: 'string', description: 'Canonical upstream tool name, e.g. open_binary.' },
        arguments: { type: 'object', description: 'Arguments object for that tool.' },
      },
      required: ['tool'],
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const name = String(args.tool ?? '').trim()
      if (!name) return { text: 'tool is required.' }
      try {
        const result = await kit.engine.callTool(name, args.arguments ?? {}, { signal: exec?.signal })
        return { text: renderToolResult(result) }
      } catch (error) {
        const fix = error?.fix ? `\nfix: ${error.fix}` : ''
        const stderr = error?.stderr ? `\nengine stderr (tail):\n${error.stderr}` : ''
        return { text: `${name} failed: ${error instanceof Error ? error.message : String(error)}${fix}${stderr}` }
      }
    },
  }

  return [status, doctor, setup, indexSearch, indexDetail, plan, tools, call]
}

/**
 * Build proxy definitions for upstream tools.
 *
 * @param {object[]} upstreamTools - `tools/list` entries.
 * @param {{call: Function, isNameTaken: (name: string) => boolean, maxTools?: number}} options
 * @returns {{definitions: object[], skipped: {name: string, reason: string}[]}}
 */
export function createProxyTools(upstreamTools, { call, isNameTaken, maxTools = 0 }) {
  const definitions = []
  const skipped = []
  const used = new Set()

  for (const tool of upstreamTools) {
    const raw = String(tool?.name ?? '')
    if (!raw) continue
    const name = proxyToolName(raw)
    if (used.has(name)) {
      skipped.push({ name: raw, reason: 'duplicate after normalization' })
      continue
    }
    if (isNameTaken(name)) {
      skipped.push({ name: raw, reason: 'name collides with a kit tool' })
      continue
    }
    if (maxTools > 0 && definitions.length >= maxTools) {
      skipped.push({ name: raw, reason: `beyond maxTools=${maxTools}` })
      continue
    }
    used.add(name)
    definitions.push({
      name,
      description: trim(tool.description ? `${trim(tool.description)} — upstream REA tool (${raw}).` : `Upstream REA tool ${raw}.`),
      parameters: narrowSchema(tool.inputSchema ?? {}),
      output: TEXT_OUTPUT,
      async execute(args, exec) {
        try {
          const result = await call(raw, args ?? {}, { signal: exec?.signal })
          return { text: renderToolResult(result) }
        } catch (error) {
          const fix = error?.fix ? `\nfix: ${error.fix}` : ''
          const stderr = error?.stderr ? `\nengine stderr (tail):\n${error.stderr}` : ''
          return { text: `${raw} failed: ${error instanceof Error ? error.message : String(error)}${fix}${stderr}` }
        }
      },
    })
  }

  return { definitions, skipped }
}
