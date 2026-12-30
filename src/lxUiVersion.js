import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import packageJson from '../package.json' with { type: 'json' };

const LX_UI_PACKAGE = '@dativa-lv/lx-ui';

// The version in lx-ui's source package.json. The release pipeline replaces it, so a project that
// has it links an lx-ui working copy instead of a published release.
const LX_UI_LOCAL_VERSION = '0.0.1';

/**
 * The lx-ui version this testkit release targets: its `@dativa-lv/lx-ui` peer dependency.
 * @type {string}
 */
export const LX_UI_PEER_VERSION = packageJson.peerDependencies[LX_UI_PACKAGE];

/**
 * Find the lx-ui version installed in a project: the `version` in
 * `node_modules/@dativa-lv/lx-ui/package.json`, looked up from `root` and then each parent folder,
 * the way a package import is resolved. The release pipeline writes the released version there.
 * @param {string | URL} [root] - the project folder, path or `file:` URL; the working directory by default
 * @returns {Promise<string | null>} `null` when lx-ui is not installed
 */
export async function findLxUiVersion(root = process.cwd()) {
  let folder = path.resolve(
    root instanceof URL || root.startsWith('file:') ? fileURLToPath(root) : root
  );

  while (true) {
    // Read from disk: lx-ui's package `exports` leave out package.json, so it cannot be imported
    const file = path.join(folder, 'node_modules', LX_UI_PACKAGE, 'package.json');

    try {
      return JSON.parse(await readFile(file, 'utf8')).version ?? null;
    } catch (error) {
      if (/** @type {NodeJS.ErrnoException} */ (error).code !== 'ENOENT') {
        throw error;
      }
    }

    const parent = path.dirname(folder);

    if (parent === folder) {
      return null;
    }

    folder = parent;
  }
}

/**
 * Compare the lx-ui version a project has installed with the one this testkit release targets.
 * Logs a match, warns on a mismatch or when lx-ui is not installed, and skips a linked lx-ui
 * working copy. Run it once per test run, e.g. from Playwright `globalSetup`.
 * @param {object} [options]
 * @param {string | URL} [options.root] - the project folder that has lx-ui installed; the working directory by default
 * @param {string | null} [options.lxUiVersion] - an lx-ui version that is already known, instead of looking it up
 * @param {boolean} [options.strict] - throw instead of warning, e.g. to stop a CI run
 * @returns {Promise<{ lxUiVersion: string | null, lxUiPeerVersion: string, matches: boolean }>}
 */
export async function checkLxUiVersion({ root, lxUiVersion, strict = false } = {}) {
  const installedVersion = lxUiVersion === undefined ? await findLxUiVersion(root) : lxUiVersion;
  const lxUiPeerVersion = LX_UI_PEER_VERSION;
  const matches = installedVersion === lxUiPeerVersion;
  const result = { lxUiVersion: installedVersion, lxUiPeerVersion, matches };

  if (matches) {
    console.log(`📦 lx-ui ${installedVersion} matches lx-testkit`);
    return result;
  }

  if (installedVersion === LX_UI_LOCAL_VERSION) {
    console.log(`📦 lx-ui is a local build (${installedVersion}), version check skipped`);
    return result;
  }

  const message = installedVersion
    ? `lx-ui version mismatch: the project has lx-ui ${installedVersion}, lx-testkit expects ${lxUiPeerVersion}. Update lx-ui or lx-testkit so they match.`
    : `lx-ui version not checked: ${LX_UI_PACKAGE} is not installed. Add it as a dependency at the version the app under test uses (lx-testkit expects ${lxUiPeerVersion}).`;

  if (strict) {
    throw new Error(message);
  }

  console.warn(`❗ ${message}`);
  return result;
}
