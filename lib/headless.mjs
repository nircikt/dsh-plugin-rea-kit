/**
 * A kit that runs without Cordis.
 *
 * The CLI and `rea-kit mcp` both need the same objects the plugin builds, but
 * with a registry instead of a host. Rather than fork the logic, this module
 * hands `createKit` a stand-in context whose `register` is a Map — everything
 * else (config, catalog, engine, tool definitions) is the production path.
 */

import { createKit } from './kit.mjs'

/**
 * @param {{env?: NodeJS.ProcessEnv, configPath?: string|null, warm?: boolean}} [options]
 *   `warm` starts the engine eagerly. Only `status` and `mcp` need it — the
 *   index and doctor commands answer from the bundle and would otherwise pay
 *   for a 200 MB CLI they never touch.
 * @returns {Promise<{kit: object, registry: Map<string, object>}>}
 */
export async function createHeadlessKit({ env = process.env, configPath = null, warm = false } = {}) {
  const registry = new Map()
  const ctx = {
    tools: {
      register(definition) {
        if (registry.has(definition.name)) throw new Error(`tool "${definition.name}" is already registered`)
        registry.set(definition.name, definition)
        return () => registry.delete(definition.name)
      },
    },
    logger: { info() {}, warn() {}, debug() {} },
  }

  const kit = createKit(ctx, { env, configPath })
  await kit.start()

  if (warm) {
    // A failure here is expected on a machine without REA and stays non-fatal;
    // it surfaces through `rea_kit_status` instead.
    try {
      await kit.engine.start()
    } catch {
      /* already reported */
    }
  }

  return { kit, registry }
}
