/** @import { FullConfig } from '@playwright/test' */
import path from 'node:path';
import { checkLxUiVersion } from './lxUiVersion.js';

// Kept out of the main entry: specs that import components then never load this module, which
// Playwright cannot load in the same run both natively (here) and transpiled (a linked testkit)
export { LX_UI_PEER_VERSION, checkLxUiVersion, findLxUiVersion } from './lxUiVersion.js';

/**
 * Playwright global setup that checks, once per run, that the project's lx-ui version matches
 * the one this testkit release targets. Use it as `globalSetup: '@dativa-lv/lx-testkit/global-setup'`.
 * @param {FullConfig} [config]
 */
export default async function globalSetup(config) {
  const configFile = config?.configFile;

  await checkLxUiVersion({ root: configFile ? path.dirname(configFile) : undefined });
}
