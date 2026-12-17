import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, spyOn, test } from 'bun:test';
import { LX_UI_PEER_VERSION, checkLxUiVersion, getLxUiVersion } from '../src/lxUiVersion.js';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

// Runs the evaluated function here, against a version set the way createLx sets it
function fakePage(version) {
  return {
    evaluate: async (fn) => {
      if (version) {
        Object.defineProperty(globalThis, '__LX_UI_VERSION__', {
          value: version,
          configurable: true,
        });
      }

      try {
        return fn();
      } finally {
        delete globalThis.__LX_UI_VERSION__;
      }
    },
  };
}

describe('lx-ui version', () => {
  const warn = spyOn(console, 'warn').mockImplementation(() => {});
  const log = spyOn(console, 'log').mockImplementation(() => {});

  afterEach(() => {
    warn.mockClear();
    log.mockClear();
  });

  test('the peer version comes from package.json', () => {
    expect(LX_UI_PEER_VERSION).toBe(packageJson.peerDependencies['@dativa-lv/lx-ui']);
  });

  test('reads the version from the page global', async () => {
    expect(await getLxUiVersion(fakePage('2.3.10'))).toBe('2.3.10');
  });

  test('a matching version passes and is logged', async () => {
    const result = await checkLxUiVersion(fakePage(LX_UI_PEER_VERSION), { strict: true });

    expect(result).toEqual({
      lxUiVersion: LX_UI_PEER_VERSION,
      lxUiPeerVersion: LX_UI_PEER_VERSION,
      matches: true,
    });
    expect(log).toHaveBeenCalledWith(
      `📦 lx-ui version matches lx-testkit: ${LX_UI_PEER_VERSION}`
    );
    expect(warn).not.toHaveBeenCalled();
  });

  test('a different version warns', async () => {
    const result = await checkLxUiVersion(fakePage('0.0.1'));

    expect(result.matches).toBe(false);
    expect(result.lxUiVersion).toBe('0.0.1');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('mismatch: page runs 0.0.1'));
  });

  test('a different version throws in strict mode', async () => {
    await expect(checkLxUiVersion(fakePage('0.0.1'), { strict: true })).rejects.toThrow(
      'mismatch: page runs 0.0.1'
    );
  });

  test('a missing version warns, or throws in strict mode', async () => {
    const result = await checkLxUiVersion(fakePage(null));

    expect(result.matches).toBe(false);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('version unknown'));
    await expect(checkLxUiVersion(fakePage(null), { strict: true })).rejects.toThrow(
      'version unknown'
    );
  });
});
