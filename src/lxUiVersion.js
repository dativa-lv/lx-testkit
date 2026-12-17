/** @import { Page } from '@playwright/test' */
import packageJson from '../package.json' with { type: 'json' };

/**
 * The lx-ui version this testkit release targets (its `@dativa-lv/lx-ui` peer dependency).
 * @type {string}
 */
export const LX_UI_PEER_VERSION = packageJson.peerDependencies['@dativa-lv/lx-ui'];

/**
 * Read the lx-ui version the page runs. `createLx` sets it as `globalThis.__LX_UI_VERSION__`.
 * @param {Page} page
 * @returns {Promise<string | null>} `null` when the page does not report it
 */
export function getLxUiVersion(page) {
  // @ts-ignore
  return page.evaluate(() => globalThis.__LX_UI_VERSION__ ?? null);
}

/**
 * Compare the lx-ui version the page runs with the one this testkit targets. Logs a match; warns
 * on a mismatch, or throws with `strict`, e.g. to stop a run against a stale deployment.
 * @param {Page} page - a page with the app loaded
 * @param {{ strict?: boolean }} [options] - `strict`: throw instead of warning
 * @returns {Promise<{ lxUiVersion: string | null, lxUiPeerVersion: string, matches: boolean }>}
 */
export async function checkLxUiVersion(page, { strict = false } = {}) {
  const lxUiVersion = await getLxUiVersion(page);
  const lxUiPeerVersion = LX_UI_PEER_VERSION;
  const matches = lxUiVersion === lxUiPeerVersion;

  if (matches) {
    console.log(`📦 lx-ui version matches lx-testkit: ${lxUiVersion}`);
  } else {
    const expected = `lx-testkit expects ${lxUiPeerVersion}`;
    const message = lxUiVersion
      ? `⚠️ lx-ui version mismatch: page runs ${lxUiVersion}, ${expected}`
      : `⚠️ lx-ui version unknown: page does not report it, ${expected}`;

    if (strict) {
      throw new Error(message);
    }

    console.warn(message);
  }

  return { lxUiVersion, lxUiPeerVersion, matches };
}
