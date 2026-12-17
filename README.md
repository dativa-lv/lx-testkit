<h1 align="center">lx/testkit</h1>

<p align="center">
  Reusable <strong>Playwright</strong> testing utilities for <a href="https://github.com/dativa-lv/lx-ui"><strong>LX/UI</strong></a> components, providing stable locators and predictable interactions that keep automated tests readable, reliable, and resilient to UI changes.
</p>

<p align="center">
  Test behavior. Not implementation details.
</p>

<p align="center">
  <img alt="NPM Downloads" src="https://img.shields.io/npm/dw/%40dativa-lv%2Flx-testkit?color=green" />
  <img alt="NPM Version" src="https://img.shields.io/npm/v/%40dativa-lv%2Flx-testkit?color=green" />
  <img alt="NPM License" src="https://img.shields.io/npm/l/%40dativa-lv%2Flx-testkit?color=white" />
  <a href="https://github.com/dativa-lv/lx-ui"><img alt="Powered by LX/UI" src="https://img.shields.io/badge/powered%20by-lx%2Fui-0960BC"/></a>
</p>

<p align="center">
  <img src="https://img.shields.io/npm/dependency-version/%40dativa-lv%2Flx-testkit/peer/%40dativa-lv%2Flx-ui?color=blue&label=%40dativa-lv%2Flx-ui" alt="LX/UI version" />
  <img src="https://img.shields.io/github/package-json/dependency-version/dativa-lv/lx-testkit/peer/%40playwright%2Ftest?label=%40playwright%2Ftest" alt="@playwright/test version" />
  <img src="https://img.shields.io/github/package-json/dependency-version/dativa-lv/lx-testkit/%40axe-core%2Fplaywright?label=axe-core%2Fplaywright" alt="axe-core/playwright version" />
  <img src="https://img.shields.io/github/package-json/packageManager/dativa-lv/lx-testkit?label=package%20manager" alt="Package manager" />
</p>

![LX Testkit](/public/imgs/lx-testkit.png)

## Get

Get using bun:
```bash
bun add -d '@dativa-lv/lx-testkit@latest'
```

Get using pnpm:
```bash
pnpm i -D '@dativa-lv/lx-testkit@latest'
```

## How it works

Each `*Component` class locates one LX component instance by:

- `data-component="lx-..."`
- `data-id="..."` or `id="..."`

Components return Playwright locators (or nested components). Interactions and assertions are still done with regular Playwright API.
Components that are hard to drive without knowing LX/UI internals, for example the value picker or the checkbox, also have action methods such as `select()` and `check()`. See [Action methods](docs/TesterGuide.md#action-methods) for the full list.

### Basic example

```js
import { test, expect } from '@playwright/test';
import { CheckboxComponent } from '@dativa-lv/lx-testkit';

test('checkbox can be asserted with stable selectors', async ({ page }) => {
	await page.goto('/sandbox/checkbox/variations');

	const checkbox = new CheckboxComponent({ page, id: 'accept-terms' });

	await expect(checkbox.getRoot()).toBeVisible();
	await checkbox.getInput().check();
	await expect(checkbox.getInput()).toBeChecked();
});
```

### From an existing locator

Page objects that already hold locators can build a component from any element at or inside it:

```js
const autoComplete = await AutoCompleteComponent.from(page.getByTestId('city'));
```

### Nested component example

```js
import { test } from '@playwright/test';
import { ValuePickerComponent } from '@dativa-lv/lx-testkit';

test('value picker item is visible', async ({ page }) => {
  const valuePicker = new ValuePickerComponent({ page, id: 'colors' });
  const item = await valuePicker.getItem({ n: 0 });

  await expect(item.getRoot()).toBeVisible();
});
```

### Action method example

```js
import { test } from '@playwright/test';
import { ValuePickerComponent } from '@dativa-lv/lx-testkit';

test('colors can be picked by value id', async ({ page }) => {
  const colors = new ValuePickerComponent({ page, id: 'colors' });

  // Opens a dropdown, clicks a tile, checks a checkbox, ... depending on the variant, and waits
  // until the value is selected
  await colors.select({ id: 'red' });
  await colors.deselect({ id: 'blue' });
});
```

## Types

The package ships TypeScript declarations for both entry points (`@dativa-lv/lx-testkit` and
`@dativa-lv/lx-testkit/accessibility`). Editors use them for completion. In projects that typecheck
their tests (TypeScript, or JavaScript with `checkJs`), a call to a method that a testkit upgrade
removed or renamed fails the typecheck instead of a test run.

## lx-ui version

Each testkit release targets the lx-ui version in its peer dependency. `checkLxUiVersion(page)`
warns when the app under test runs a different one, see the
[Tester Guide](docs/TesterGuide.md#checking-the-lx-ui-version).

## What's new

New components, getters and fixes are listed in the
[release notes](https://github.com/dativa-lv/lx-testkit/releases) of each version. Breaking
changes and how to adapt are in the [Migration Guide](MIGRATION.md).

## Read the docs

For full API details and conventions, read:

- [ℹ️ Available Components](docs/AvailableComponents.md)
- [ℹ️ Tester Guide](docs/TesterGuide.md)
- [ℹ️ Developer Guide](docs/DeveloperGuide.md)
- [ℹ️ Accessibility Testing](docs/AccessibilityTesting.md)
- [ℹ️ Migration Guide](MIGRATION.md)
