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
 * @param {{env?: NodeJS.ProcessEnv, configPath?: string|null}} [options]
 * @returns {Promise<{kit: object, registry: Map<string, object>}>}
 */
export async function createHeadlessKit({ env = process.env, configPath = null } = {}) {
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

  // Warm the engine so `rea-kit mcp` can advertise upstream tools straight away.
  // A failure here is expected on a machine without REA and stays non-fatal.
  try {
    await kit.engine.start()
  } catch {
    /* reported through rea_kit_status */
  }

  return { kit, registry }
}
