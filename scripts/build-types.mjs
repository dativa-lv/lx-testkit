import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(import.meta.dirname, '../dist/types');

rmSync(outDir, { recursive: true, force: true });

const tsc = path.resolve(import.meta.dirname, '../node_modules/typescript/bin/tsc');

execFileSync(process.execPath, [tsc, '-p', '.'], { stdio: 'inherit' });

// tsc names inferred Playwright types by the package that declares them, `playwright-core`.
// Consumers may not be able to resolve it, and their `expect` only accepts the `Locator` of their
// own `@playwright/test`, which re-exports the same types.
for (const file of readdirSync(outDir, { recursive: true })) {
  if (!file.endsWith('.d.ts')) {
    continue;
  }

  const filePath = path.join(outDir, file);
  const content = readFileSync(filePath, 'utf8');

  writeFileSync(
    filePath,
    content.replaceAll('import("playwright-core")', 'import("@playwright/test")')
  );
}
