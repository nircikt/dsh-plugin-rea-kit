#!/usr/bin/env node
/**
 * `rea-kit` — the terminal face of the plugin.
 *
 * Every command is read-only except `setup --apply`, `skills install` and
 * `mcp` (which serves a process). That boundary is intentional: an installer
 * that also "fixes" things is the reason the adapter this replaces needed a
 * 140 KB provisioning script.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHeadlessKit } from '../lib/headless.mjs'
import { diagnose, formatReport } from '../lib/doctor.mjs'
import { loadConfig, resolveDshHome } from '../lib/config.mjs'
import { catalogStats, entryDetail, recommendForTask, searchCatalog } from '../lib/catalog.mjs'
import { readBundledSkills } from '../lib/kit.mjs'
import { createMcpServer, serveStreams } from '../lib/mcp-server.mjs'
import { resolveEngine } from '../lib/resolve.mjs'

const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

// Windows consoles default to the ANSI code page; without this, a box-drawing
// character or a Chinese summary aborts the command with UnicodeEncodeError.
for (const stream of [process.stdout, process.stderr]) {
  try {
    stream.setDefaultEncoding?.('utf8')
  } catch {
    /* not every stream is configurable */
  }
}

const HELP = `rea-kit — REA Kit for DeepSeek Harness

Usage: rea-kit <command> [options]

Commands
  doctor [--json] [--verbose]     Offline environment check with fixes
  status                          Engine, tool and index summary
  setup [--apply] [--force]       Plan the engine install (--apply runs it)
  index search <query>            Search the bundled index (97 repositories)
  index detail <owner/name>       Full summary + README usage extract
  index recommend <task>          Curated picks for native/android/web/game/...
  index stats                     Counts per task and kind
  skills [list|install]           Show or install the bundled skills
  mcp                             Serve this tool surface over stdio MCP
  version                         Print the plugin version

Environment
  REA_KIT_REA_BIN   explicit path to a rea launcher
  REA_KIT_LAUNCH    auto | path | managed | npx | none
  REA_KIT_NODE      node executable used to run a JS rea entry
  REA_KIT_CATALOG_PROFILE  auto | hot-cold | full
  DSH_HOME          harness home (config, managed engine, logs)
`

function parseArgs(argv) {
  const positional = []
  const flags = {}
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]
    if (arg.startsWith('--')) {
      const [key, inline] = arg.slice(2).split('=')
      if (inline !== undefined) flags[key] = inline
      else if (argv[index + 1] && !argv[index + 1].startsWith('--')) flags[key] = argv[++index]
      else flags[key] = true
    } else {
      positional.push(arg)
    }
  }
  return { positional, flags }
}

function print(text) {
  process.stdout.write(`${text}\n`)
}

/**
 * Build a headless kit and guarantee it is disposed.
 *
 * Without this, a command that warms the engine leaves the child process
 * holding the event loop open: the command prints, then never exits.
 *
 * @param {boolean} warm - start the engine eagerly.
 * @param {(kit: object, registry: Map<string, object>) => Promise<number>} run
 * @returns {Promise<number>} the command's exit code.
 */
async function withKit(warm, run) {
  const { kit, registry } = await createHeadlessKit({ warm })
  let code = 0
  try {
    code = await run(kit, registry)
  } catch (error) {
    process.stderr.write(`command failed: ${error instanceof Error ? error.message : String(error)}\n`)
    code = 1
  } finally {
    await kit.dispose().catch(() => {})
  }
  return code
}

async function main(argv) {
  const { positional, flags } = parseArgs(argv)
  const command = positional[0] ?? 'status'

  if (command === 'help' || flags.help) {
    print(HELP)
    return 0
  }
  if (command === 'version' || flags.version) {
    print(VERSION)
    return 0
  }

  if (command === 'doctor') {
    const { config, paths } = loadConfig()
    const report = diagnose({ config, paths, force: true })
    if (flags.json) {
      print(JSON.stringify(report, null, 2))
    } else {
      const shown = flags.quiet ? { ...report, checks: report.checks.filter((item) => item.status !== 'ok' && item.status !== 'skip') } : report
      print(formatReport(shown))
    }
    return report.healthy ? 0 : 1
  }

  if (command === 'index') {
    const sub = positional[1] ?? 'stats'
    return withKit(false, async (kit) => {
      if (sub === 'stats') {
        const stats = catalogStats(kit.catalog)
        print(`${stats.entries} repositories · ${stats.archived} archived`)
        print(`tasks: ${Object.entries(stats.tasks).map(([task, count]) => `${task}=${count}`).join(' ')}`)
        print(`kinds: ${Object.entries(stats.kinds).map(([kind, count]) => `${kind}=${count}`).join(' ')}`)
        return 0
      }
      if (sub === 'search') {
        const query = positional.slice(2).join(' ')
        const { total, results } = searchCatalog(kit.catalog, {
          query,
          task: flags.task,
          kind: flags.kind,
          language: flags.language,
          minStars: Number(flags['min-stars']) || 0,
          limit: Number(flags.limit) || 12,
        })
        print(`${total} match(es)`)
        for (const entry of results) print(`  ${entry.repo.padEnd(46)} ★${String(entry.stars).padStart(7)}  ${entry.summary}`)
        return total > 0 ? 0 : 1
      }
      if (sub === 'detail') {
        const detail = entryDetail(kit.catalog, positional[2] ?? '')
        if (!detail) {
          print(`not in the index: ${positional[2] ?? '(nothing given)'}`)
          return 1
        }
        print(`${detail.repo} · ★${detail.stars} · ${detail.kind}/${detail.category} · ${detail.language} · ${detail.license}`)
        print(detail.url)
        print('')
        print(detail.summaryMarkdown ?? detail.summary)
        if (detail.usageMarkdown) {
          print('')
          print('--- README usage ---')
          print(detail.usageMarkdown)
        }
        return 0
      }
      if (sub === 'recommend') {
        const task = positional[2] ?? 'native'
        const advice = recommendForTask(kit.catalog, { task, limit: Number(flags.limit) || 8 })
        if (advice.unknownTask) {
          print(`unknown task "${advice.unknownTask}". Accepted: ${advice.knownTasks.join(', ')} (android/ios → mobile, dotnet → native)`)
          return 2
        }
        print(`${advice.total} pick(s) for ${advice.task}${advice.requested !== advice.task ? ` (requested "${advice.requested}")` : ''}`)
        for (const pick of advice.picks) print(`  ${pick.repo.padEnd(46)} ★${String(pick.stars).padStart(7)}  ${pick.why}`)
        return 0
      }
      print(`unknown index subcommand: ${sub}\n${HELP}`)
      return 2
    })
  }

  if (command === 'skills') {
    const sub = positional[1] ?? 'list'
    const skills = readBundledSkills()
    if (sub === 'list') {
      for (const skill of skills) print(`${skill.name.padEnd(24)} ${skill.description}`)
      return 0
    }
    if (sub === 'install') {
      const target = join(resolveDshHome(), 'skills')
      for (const skill of skills) {
        const directory = join(target, skill.name)
        mkdirSync(directory, { recursive: true })
        writeFileSync(join(directory, 'SKILL.md'), `---\nname: ${skill.name}\ndescription: ${skill.description}\n${skill.whenToUse ? `whenToUse: ${skill.whenToUse}\n` : ''}---\n\n${skill.content}\n`, 'utf8')
        print(`wrote ${join(directory, 'SKILL.md')}`)
      }
      return 0
    }
    print(`unknown skills subcommand: ${sub}`)
    return 2
  }

  if (command === 'setup') {
    return withKit(false, async (_kit, registry) => {
      const definition = registry.get('rea_kit_setup')
      if (!definition) {
        print('rea_kit_setup is not registered; the plugin failed to initialise')
        return 1
      }
      const result = await definition.execute({ apply: flags.apply === true || flags.apply === 'true', force: flags.force === true })
      print(result.text)
      return 0
    })
  }

  if (command === 'status') {
    return withKit(true, async (kit, registry) => {
      const definition = registry.get('rea_kit_status')
      print(definition ? (await definition.execute({})).text : 'rea_kit_status is not registered')
      const plan = resolveEngine(kit.config, { env: process.env, paths: kit.paths, probeVersion: false })
      print(`config: ${kit.paths.config}${existsSync(kit.paths.config) ? '' : ' (absent — defaults in use)'}`)
      print(`engine probe: ${plan.source} · ${plan.reason}`)
      return 0
    })
  }

  if (command === 'mcp') {
    return withKit(true, async (_kit, registry) => {
      const listTools = () =>
        [...registry.values()].map((definition) => ({
          name: definition.name,
          description: definition.description,
          inputSchema: toInputSchema(definition.parameters),
        }))
      const server = createMcpServer({
        name: 'dsh-plugin-rea-kit',
        version: VERSION,
        instructions:
          'REA Kit: reverse-engineering tools proxied from the local REA engine, plus an offline index of 97 reverse-engineering repositories. Start with rea_kit_status when a tool is missing.',
        listTools,
        callTool: async (name, args) => {
          const definition = registry.get(name)
          if (!definition) throw new Error(`unknown tool: ${name}`)
          return definition.execute(args, {})
        },
      })
      await serveStreams({ input: process.stdin, output: process.stdout, server })
      return 0
    })
  }

  print(`unknown command: ${command}\n\n${HELP}`)
  return 2
}

/**
 * Convert the author-facing parameter spec into raw JSON Schema for MCP clients.
 * The DSH registry does this itself; a plain MCP client needs the schema.
 */
function toInputSchema(parameters) {
  if (!parameters || typeof parameters !== 'object') return { type: 'object', properties: {} }
  if (parameters.type === 'object' && parameters.properties) return parameters
  const properties = {}
  const required = []
  for (const [key, spec] of Object.entries(parameters)) {
    const { required: isRequired, ...rest } = spec ?? {}
    properties[key] = rest
    if (isRequired) required.push(key)
  }
  return { type: 'object', properties, ...(required.length > 0 ? { required } : {}) }
}

const started = Date.now()
main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code
    if (process.env.REA_KIT_TIMING === '1') process.stderr.write(`[rea-kit] ${Date.now() - started} ms\n`)
  })
  .catch((error) => {
    process.stderr.write(`rea-kit failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
    process.exitCode = 1
  })
