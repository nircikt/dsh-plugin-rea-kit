/**
 * The plugin object: one instance per Cordis context, created once at load.
 *
 * Everything here is defensive on purpose. A plugin that throws during `apply`
 * takes the session's tool surface with it, so every optional integration —
 * skills, the web route, the engine child — is attempted inside its own guard
 * and reported through `rea_kit_status` instead of crashing the mount.
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { loadConfig } from './config.mjs'
import { createEngine } from './engine.mjs'
import { createKitTools, createProxyTools } from './tools.mjs'
import { loadCatalog, PACKAGE_ROOT } from './catalog.mjs'
import { diagnose, providerEnv } from './doctor.mjs'
import { run } from './proc.mjs'

const ROUTE = '/dsh-plugin-rea-kit/status'
const SKILLS_DIR = join(PACKAGE_ROOT, 'skills')

function packageVersion() {
  try {
    return JSON.parse(readFileSync(join(PACKAGE_ROOT, 'package.json'), 'utf8')).version ?? '0.0.0'
  } catch {
    return '0.0.0'
  }
}

/**
 * Turn an `npm` launcher into something `spawn` can actually execute.
 *
 * On POSIX the launcher is a shell script with a shebang and runs directly. On
 * Windows it is `npm.cmd`, which `spawn` (without a shell) refuses with EINVAL —
 * the same trap that makes Apktool unusable through REA on Windows. Pointing at
 * the bundled `npm-cli.js` and the same Node the engine will use keeps the
 * install on the interpreter we already validated.
 *
 * @param {string} npm - resolved `npm` launcher path.
 * @param {string} nodePath - Node executable to run a `.js` CLI with.
 * @returns {{command: string, prefix: string[]}}
 */
export function npmInvocation(npm, nodePath) {
  if (!/\.(cmd|bat)$/i.test(npm)) return { command: npm, prefix: [] }
  const root = npm.replace(/[\\/]npm\.(cmd|bat)$/i, '')
  const cli = join(root, 'node_modules', 'npm', 'bin', 'npm-cli.js')
  if (existsSync(cli)) return { command: nodePath, prefix: [cli] }
  // Last resort: let the shell interpret the batch file.
  return { command: npm, prefix: [] }
}

/**
 * Read the bundled skills.
 *
 * Frontmatter is a deliberately tiny subset (`name`, `description`,
 * `whenToUse`) so a skill file stays readable in a diff and needs no YAML
 * dependency at runtime.
 */
export function readBundledSkills(dir = SKILLS_DIR) {
  if (!existsSync(dir)) return []
  const skills = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const file = join(dir, entry.name, 'SKILL.md')
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf8')
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    const meta = {}
    let body = text
    if (match) {
      body = match[2]
      for (const line of match[1].split(/\r?\n/)) {
        const kv = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/)
        if (!kv) continue
        meta[kv[1]] = kv[2].trim().replace(/^['"]|['"]$/g, '')
      }
    }
    if (!meta.name || !meta.description) continue
    skills.push({
      name: meta.name,
      description: meta.description,
      whenToUse: meta.whenToUse,
      content: body.trim(),
      path: file,
    })
  }
  return skills
}

/**
 * Create the plugin instance.
 *
 * @param {object} ctx - Cordis context with `tools` injected.
 * @param {{env?: NodeJS.ProcessEnv, configPath?: string|null}} [options] - test seams.
 */
export function createKit(ctx, { env = process.env, configPath = null } = {}) {
  const { config, paths, warnings } = loadConfig({ env, path: configPath })
  const version = packageVersion()
  const log = (message) => {
    try {
      ctx.logger?.info?.(message)
    } catch {
      /* logging must never be load-bearing */
    }
  }

  let catalog = { entries: [], byFullName: new Map(), byName: new Map(), usage: new Map() }
  try {
    catalog = loadCatalog()
  } catch (error) {
    warnings.push(`catalog failed to load: ${error instanceof Error ? error.message : String(error)}`)
  }

  /** @type {Map<string, () => void>} proxy registrations by public name */
  const proxyRegistrations = new Map()
  /** @type {Map<string, object>} upstream definition by public name */
  const proxyDefinitions = new Map()
  /** @type {Map<string, string>} registration signature, to detect a changed schema */
  const proxySignatures = new Map()
  const kitNames = new Set()
  const disposers = []
  let disposed = false
  /** Handle of the deferred engine warm-up, so dispose can cancel it. */
  let warmupTimer = null
  /** Bundled skills that the host actually accepted (0 when skills is absent). */
  let skillsRegistered = 0
  const skillNames = []

  const engine = createEngine({
    config,
    paths,
    env,
    log,
    onToolsChanged: (tools, reason) => {
      if (disposed) return
      try {
        reconcile(tools)
      } catch (error) {
        log(`[rea-kit] reconcile after ${reason} failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  /**
   * Only kit-owned names count as "taken". Proxy registrations are replaced in
   * place by `reconcile`, so counting them here would make every refresh report
   * its own previous generation as a collision and then dispose it.
   */
  function isNameTaken(name) {
    return kitNames.has(name)
  }

  function reconcile(upstreamTools) {
    const { definitions, skipped } = createProxyTools(upstreamTools, {
      call: (name, args, options) => engine.callTool(name, args, options),
      isNameTaken,
      maxTools: config.maxTools,
    })

    const keep = new Set(definitions.map((definition) => definition.name))
    for (const [name, dispose] of proxyRegistrations) {
      if (keep.has(name)) continue
      try {
        dispose()
      } catch {
        /* the tool was already gone */
      }
      proxyRegistrations.delete(name)
      proxyDefinitions.delete(name)
      proxySignatures.delete(name)
    }

    for (const definition of definitions) {
      // A registered tool keeps the definition object it was registered with,
      // so a changed description or schema needs a dispose + register. Comparing
      // a cheap signature is what makes hot-cold growth actually visible.
      const signature = `${definition.description}\u0000${JSON.stringify(definition.parameters)}`
      if (proxyRegistrations.has(definition.name) && proxySignatures.get(definition.name) === signature) {
        continue
      }
      if (proxyRegistrations.has(definition.name)) {
        try {
          proxyRegistrations.get(definition.name)()
        } catch {
          /* already gone */
        }
        proxyRegistrations.delete(definition.name)
      }
      try {
        const dispose = ctx.tools.register(definition)
        proxyRegistrations.set(definition.name, dispose)
        proxyDefinitions.set(definition.name, definition)
        proxySignatures.set(definition.name, signature)
      } catch (error) {
        skipped.push({ name: definition.name, reason: error instanceof Error ? error.message : String(error) })
      }
    }
    if (skipped.length > 0) log(`[rea-kit] ${skipped.length} upstream tool(s) not proxied: ${skipped.slice(0, 5).map((s) => s.name).join(', ')}`)
  }

  const kit = {
    version,
    config,
    paths,
    env,
    engine,
    catalog,
    warnings,
    get disposed() {
      return disposed
    },
    proxyNames: () => [...proxyRegistrations.keys()].sort(),
    proxyCount: () => proxyRegistrations.size,
    proxyDescription: (name) => proxyDefinitions.get(name)?.description ?? null,
    async installEngine({ npm, args }) {
      // On Windows `npm` is a `.cmd`, and spawn without a shell cannot execute
      // one (EINVAL). Resolve the CLI script and run it with the engine's Node
      // instead of handing a batch file to the OS.
      const plan = npmInvocation(npm, config.nodePath ?? process.execPath)
      const result = run(plan.command, [...plan.prefix, ...args], { env, timeout: 900000 })
      const tail = [result.stdout, result.stderr].filter(Boolean).join('\n').split(/\r?\n/).slice(-25).join('\n')
      const summary = result.ok
        ? `installed rea-agents into ${paths.managed}`
        : `install failed (exit ${result.code ?? 'n/a'}${result.timedOut ? ', timed out' : ''}): ${result.error ?? result.stderr.split(/\r?\n/).slice(-1)[0] ?? ''}`
      return { ok: result.ok, summary, tail }
    },
    async start() {
      // Kit tools first: they must exist even when the engine never starts.
      for (const definition of createKitTools(kit)) {
        kitNames.add(definition.name)
        try {
          disposers.push(ctx.tools.register(definition))
        } catch (error) {
          kitNames.delete(definition.name)
          warnings.push(`failed to register ${definition.name}: ${error instanceof Error ? error.message : String(error)}`)
        }
      }

      mountSkills()
      mountRoute()

      if (config.autoStart) {
        // Warm the engine off the critical path: a 200 MB CLI must never delay
        // boot. The timer is owned so `dispose()` can cancel it — a warm-up that
        // fires after dispose would spawn a child nothing is left to close.
        warmupTimer = setTimeout(() => {
          warmupTimer = null
          if (disposed) return
          engine.start().catch((error) => log(`[rea-kit] engine warm-up failed: ${error instanceof Error ? error.message : String(error)}`))
        }, 400)
        warmupTimer.unref?.()
      }
    },
    async dispose() {
      disposed = true
      if (warmupTimer) {
        clearTimeout(warmupTimer)
        warmupTimer = null
      }
      for (const dispose of disposers.splice(0)) {
        try {
          dispose()
        } catch {
          /* ignore */
        }
      }
      for (const [, dispose] of proxyRegistrations) {
        try {
          dispose()
        } catch {
          /* ignore */
        }
      }
      proxyRegistrations.clear()
      proxyDefinitions.clear()
      await engine.stop().catch(() => {})
    },
  }

  function mountSkills() {
    if (typeof ctx.inject !== 'function') return
    const skills = readBundledSkills()
    if (skills.length === 0) return
    try {
      ctx.inject(['skills'], (scope) => {
        const service = scope?.skills
        if (!service || typeof service.register !== 'function') return
        for (const skill of skills) {
          try {
            const dispose = service.register({
              name: skill.name,
              description: skill.description,
              ...(skill.whenToUse ? { whenToUse: skill.whenToUse } : {}),
              content: skill.content,
              source: `dsh-plugin-rea-kit@${version}`,
              invocation: { modelInvocable: true, userInvocable: true },
              metadata: { path: skill.path, bundle: 'rea-kit' },
            })
            if (typeof dispose === 'function') disposers.push(dispose)
            skillsRegistered += 1
            skillNames.push(skill.name)
          } catch (error) {
            warnings.push(`skill ${skill.name} not registered: ${error instanceof Error ? error.message : String(error)}`)
          }
        }
        log(`[rea-kit] ${skills.length} bundled skill(s) registered`)
      })
    } catch (error) {
      warnings.push(`skills integration unavailable: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  function mountRoute() {
    if (typeof ctx.inject !== 'function') return
    try {
      ctx.inject(['webServer'], (scope) => {
        const server = scope?.webServer
        if (!server || typeof server.register !== 'function') return
        const dispose = server.register({
          kind: 'exact',
          path: ROUTE,
          handler: (req, res) => {
            const payload = kit.statusPayload()
            const body = JSON.stringify(payload)
            res.writeHead(200, {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store',
              'content-length': Buffer.byteLength(body),
            })
            res.end(req.method === 'HEAD' ? undefined : body)
          },
        })
        if (typeof dispose === 'function') disposers.push(dispose)
      })
    } catch (error) {
      warnings.push(`web route unavailable: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  kit.statusPayload = () => {
    const report = diagnose({ config, paths, env })
    const snapshot = engine.snapshot
    return {
      plugin: { name: 'dsh-plugin-rea-kit', version, route: ROUTE },
      config: {
        launch: config.launch,
        catalogProfile: config.catalogProfile,
        callTimeoutMs: config.callTimeoutMs,
        maxTools: config.maxTools,
        toolFamilies: config.toolFamilies,
      },
      warnings,
      engine: {
        running: snapshot.running,
        profile: snapshot.profile,
        version: snapshot.plan?.version ?? null,
        source: snapshot.plan?.source ?? null,
        entry: snapshot.plan?.entry ?? null,
        nodePath: snapshot.plan?.nodePath ?? null,
        lastError: snapshot.lastError,
      },
      tools: { kit: [...kitNames].sort(), proxied: kit.proxyCount() },
      skills: { registered: skillsRegistered, names: skillNames },
      catalog: { entries: catalog.entries.length },
      doctor: {
        summary: report.summary,
        failures: report.checks.filter((item) => item.status === 'fail').map((item) => ({ id: item.id, detail: item.detail, fix: item.fix })),
      },
      providerEnv: providerEnv(report, env),
    }
  }

  return kit
}
