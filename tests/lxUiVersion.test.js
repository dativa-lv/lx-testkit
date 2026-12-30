import { afterAll, afterEach, beforeAll, describe, expect, spyOn, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as testkit from '../src/components/index.js';
import globalSetup, {
  LX_UI_PEER_VERSION,
  checkLxUiVersion,
  findLxUiVersion,
} from '../src/globalSetup.js';

let root;
let project;
let local;

// Writes `<folder>/node_modules/@dativa-lv/lx-ui/package.json` with the given version
function installLxUi(folder, version) {
  return Bun.write(
    join(folder, 'node_modules', '@dativa-lv', 'lx-ui', 'package.json'),
    JSON.stringify({ name: '@dativa-lv/lx-ui', version })
  );
}

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'lx-ui-version-'));

  await installLxUi(join(root, 'project'), '9.9.9');
  await installLxUi(join(root, 'local'), '0.0.1');
  await installLxUi(join(root, 'hash#folder'), '8.8.8');
  await mkdir(join(root, 'project', 'apps', 'e2e'), { recursive: true });

  project = pathToFileURL(join(root, 'project/'));
  local = pathToFileURL(join(root, 'local/'));
});

afterAll(() => rm(root, { recursive: true, force: true }));

describe('lx-ui version', () => {
  const warn = spyOn(console, 'warn').mockImplementation(() => {});
  const log = spyOn(console, 'log').mockImplementation(() => {});

  afterEach(() => {
    warn.mockClear();
    log.mockClear();
  });

  test('finds the installed version in the project folder', async () => {
    expect(await findLxUiVersion(project)).toBe('9.9.9');
  });

  test('finds the installed version in a parent folder', async () => {
    expect(await findLxUiVersion(new URL('apps/e2e/', project))).toBe('9.9.9');
  });

  test('takes a folder path as well as a URL', async () => {
    expect(await findLxUiVersion(Bun.fileURLToPath(project))).toBe('9.9.9');
  });

  test('takes a folder path that has a #', async () => {
    expect(await findLxUiVersion(join(root, 'hash#folder'))).toBe('8.8.8');
  });

  test('is not exported from the main entry', () => {
    expect(testkit).not.toHaveProperty('checkLxUiVersion');
  });

  test('a matching version is logged', async () => {
    const result = await checkLxUiVersion({ lxUiVersion: LX_UI_PEER_VERSION, strict: true });

    expect(result).toEqual({
      lxUiVersion: LX_UI_PEER_VERSION,
      lxUiPeerVersion: LX_UI_PEER_VERSION,
      matches: true,
    });
    expect(log).toHaveBeenCalledWith(`📦 lx-ui ${LX_UI_PEER_VERSION} matches lx-testkit`);
    expect(warn).not.toHaveBeenCalled();
  });

  test('a different version warns', async () => {
    const result = await checkLxUiVersion({ root: project });

    expect(result).toEqual({
      lxUiVersion: '9.9.9',
      lxUiPeerVersion: LX_UI_PEER_VERSION,
      matches: false,
    });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(`project has lx-ui 9.9.9, lx-testkit expects ${LX_UI_PEER_VERSION}`)
    );
  });

  test('a different version throws in strict mode', async () => {
    await expect(checkLxUiVersion({ root: project, strict: true })).rejects.toThrow(
      'project has lx-ui 9.9.9'
    );
  });

  test('a local lx-ui build skips the check, also in strict mode', async () => {
    const result = await checkLxUiVersion({ root: local, strict: true });

    expect(result.matches).toBe(false);
    expect(log).toHaveBeenCalledWith('📦 lx-ui is a local build (0.0.1), version check skipped');
    expect(warn).not.toHaveBeenCalled();
  });

  test('a missing lx-ui warns, or throws in strict mode', async () => {
    const result = await checkLxUiVersion({ lxUiVersion: null });

    expect(result.matches).toBe(false);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('is not installed'));
    await expect(checkLxUiVersion({ lxUiVersion: null, strict: true })).rejects.toThrow(
      'is not installed'
    );
  });

  test('global setup checks the project that has the Playwright config', async () => {
    const configFile = Bun.fileURLToPath(new URL('playwright.config.ts', project));

    await globalSetup(/** @type {any} */ ({ configFile }));

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('project has lx-ui 9.9.9'));
  });
});
