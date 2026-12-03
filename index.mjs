/**
 * Package entry.
 *
 * Deliberately thin: create the kit, start it, and tie its lifetime to this
 * plugin's Cordis effect. The row in `cordis.patch.yml` names this package and
 * nothing else — no command line, no launcher path, no setup script. The engine
 * is a child of *this* process and is stopped when the plugin unloads.
 */

import { createKit } from './lib/kit.mjs'

/** Cordis plugin name; also the package name, which is what the loader resolves. */
export const name = 'rea-kit'

/** The tool registry is the one hard dependency: without it there is nothing to add. */
export const inject = ['tools']

/**
 * Mount the plugin.
 *
 * @param {object} ctx - Cordis context providing `tools`.
 */
export function apply(ctx) {
  if (!ctx || typeof ctx.tools?.register !== 'function') return

  let kit
  try {
    kit = createKit(ctx)
  } catch (error) {
    try {
      ctx.logger?.warn?.(`[rea-kit] failed to initialise: ${error instanceof Error ? error.message : String(error)}`)
    } catch {
      /* nothing left to report to */
    }
    return
  }

  const started = kit.start().catch((error) => {
    try {
      ctx.logger?.warn?.(`[rea-kit] start failed: ${error instanceof Error ? error.message : String(error)}`)
    } catch {
      /* ignore */
    }
  })

  if (typeof ctx.effect === 'function') {
    ctx.effect(() => () => {
      void started.then(() => kit.dispose())
    })
  }
}
