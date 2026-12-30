# Tester Guide - Using Playwright Test Utils

These **test utils** provide reusable components for Playwright tests.
Each util is a `*Component` class that wraps one LX component in the
app and lets you fetch the DOM parts you need without hand-writing CSS/XPath
selectors. You ask the component for the part you want and it returns a
Playwright [`Locator`](https://playwright.dev/docs/api/class-locator) pointing
at exactly the right element in the DOM.

## The one rule to remember

> **Components only return locators (or other components). They do not click, type, or assert.**

Once a component hands you a locator, everything else is plain Playwright:
`click()`, `fill()`, `inputValue()`, `getAttribute()`, `textContent()`,
`toBeVisible()`, `toBeChecked()`, `evaluate()`, and so on. The component's
job ends the moment you have the locator.

That means you never look for methods like `component.click()` or
`component.assertChecked()` — they don't exist on purpose. Call `.click()` on
the locator the component gave you.

The exception is a handful of components that are hard to drive correctly
without knowing LX/UI internals. They have action methods, described below.

## Quick start

```js
import { test, expect } from '@playwright/test';
import { CheckboxComponent } from '@dativa-lv/lx-testkit';

test('checkbox is checked and has the expected value and label', async ({ page }) => {
  await page.goto('/your/page');

  // 1. Build the component for a specific instance on the page.
  const checkbox = new CheckboxComponent({ page, id: 'accept-terms' });

  // 2. Ask the component for the locators you care about.
  const input = checkbox.getInput();
  const label = checkbox.getLabel();

  // 3. Use standard Playwright API on those locators.
  await expect(input).toBeChecked();
  await expect(input).toHaveValue('terms-accepted');
  await expect(label).toHaveText('Accept terms');
});
```

## How a component finds the element

Every LX component in the app renders two attributes that the utils
use to locate it:

- `data-component="lx-<name>"` — identifies the component type
  (e.g. `lx-checkbox`, `lx-radio-button`, `lx-icon`, `lx-value-picker`).
- `data-id="<id>"` or `id="<id>"` — matches the `id` prop passed to the
  component in the application code.

That's why every component you construct with `{ page, id }` needs the same
`id` the LX component was rendered with. If the LX component doesn't have a
stable `id` in the app, add one — it's the contract between the UI and your
tests.

## Constructing a component

There are two supported constructor shapes:

**By `id`, from the `page` root:**

```js
const checkbox = new CheckboxComponent({ page, id: 'accept-terms' });
```

Use this when the component is addressable directly by its `data-id` or `id`.
This is what page objects use to expose top-level components.

**By `parent`, scoped to another component's root:**

```js
const checkbox = new CheckboxComponent({ parent: someComponent.getRoot() });
```

Use this when a component lives inside another one (for example, a checkbox
rendered inside a value picker item). The `parent` locator scopes the search
so you don't accidentally match a component with the same type somewhere else
on the page.

If needed, you can combine `parent` and `id` to target one specific nested
instance:

```js
const checkbox = new CheckboxComponent({
  parent: someComponent.getRoot(),
  id: 'accept-terms'
});
```

You must always pass a lookup scope (`page` or `parent`).
If you pass only `page`, then `id` is required.

**From a locator you already have:**

```js
// `target` is any locator at or inside the component, e.g. page.getByTestId('city')
const autoComplete = await AutoCompleteComponent.from(target);
```

Use this when your page objects or helpers already hold locators, for example one that points at
the native `<input>`. `from()` walks up to the nearest element of that component type
(`ancestor-or-self`), so the locator can point at the root itself or at anything inside it. When
components of the same type are nested, the innermost one that contains the locator wins.

`from()` is `async` because it reads the component id from the DOM: parts rendered outside the root
(poppers, panels) are found by that id. It also works for components the app renders without an
`id`, because LX/UI generates one for them. Like any Playwright locator, it waits for the element
to appear and fails with a timeout if no such component contains it.

**From a parent, when you don't know the id:**

```js
const menu = await DropDownMenuComponent.fromParent(section.getHeader());
```

`fromParent()` finds the component inside `parent`, like `{ parent }` does, and also reads its id
from the DOM, so parts found by id (such as the menu panel) work too. Pass `{ directChild: true }`
to match only a direct child of `parent`.

## What a component gives you

Each component exposes `get*` methods that return locators for the parts
you commonly work with in tests. The general shape is:

- `getRoot()` — the root element of the component (inherited from
  `BaseComponent`).
- `getId()` — the component id, _async_ (inherited from `BaseComponent`). For a
  component built with `{ parent }` alone, it reads the id from the DOM. Await it
  before using it in a string: `` `${await form.getId()}-action-save` ``.
- `getInput()` — the underlying `<input>` for input-like components.
- `getLabel()` / `getLabelWrapper()` — the visible label / its container.
- Component-specific parts — e.g. `getAppearance()`, `getThumb()`, `getInvalidationMessage()`.

Because these are just locators, use them as you would anywhere in
Playwright:

```js
// Reading text
const text = await checkbox.getLabel().textContent();

// Reading a value
const value = await checkbox.getInput().inputValue();

// Reading an attribute
const name = await checkbox.getInput().getAttribute('name');

// Reading a computed style
const color = await checkbox
  .getLabel()
  .evaluate((el) => getComputedStyle(el).color);

// Interacting
await checkbox.getInput().click();

// Asserting
await expect(checkbox.getRoot()).toBeVisible();
await expect(checkbox.getInput()).toBeChecked();
```

## Action methods

Some components need more than one plain Playwright call to drive reliably:
checkbox, radio button and toggle inputs are visually hidden, a value picker
is clicked differently in every variant (a dropdown panel teleported out of the
component, tiles, tags, a rotator menu, ...), and a virtualized data grid
renders only the rows around the scrolled area. These components have
action methods that wait for the right moment, act, and wait until the result
is there. They are listed under **Actions** for each component in
[Available Components](AvailableComponents.md).

```js
const country = new ValuePickerComponent({ page, id: 'country' });
await country.select({ id: 'lv' });

const terms = new CheckboxComponent({ page, id: 'accept-terms' });
await terms.check();

const city = new AutoCompleteComponent({ page, id: 'city' });
await city.select({ id: 'riga' }, { query: 'Rīga' });

const period = new DateTimePickerComponent({ page, id: 'period' });
await period.selectMonth({ year: 2025, month: 6 });
```

Each action method rejects when the result does not happen in time (10 s by
default, `{ timeout }` as the last argument changes it), so you don't need to
retry them. Assert the business outcome afterwards as usual.

## Composed components

Some components are containers for other components. The value picker is one
of the examples: depending on its `variant` and `selectionKind`, each item is
backed by a different element (a radio button, a checkbox, an autocomplete, or a
custom container). The component handles that branching for you.

The API mirrors the component structure: value picker → items wrapper →
individual item → the concrete inner component or a set of locators for that
variant.

```js
import { ValuePickerComponent } from '@dativa-lv/lx-testkit';

const valuePicker = new ValuePickerComponent({ page, id: 'colors' });

// The items wrapper — the container that holds all items.
const itemsWrapper = await valuePicker.getItemsWrapper();
await expect(itemsWrapper.getRoot()).toBeVisible();

// The items wrapper may use gap to space items apart — assert it's
// not collapsed to 0.
const gap = await itemsWrapper
  .getRoot()
  .evaluate((el) => getComputedStyle(el).gap);
expect(parseFloat(gap)).toBeGreaterThan(0);

// A single item, either by its id or by 0-based index.
const firstItem = await valuePicker.getItem({ n: 0 });
const redItem   = await valuePicker.getItem({ id: 'red' });

// Ask the item for its container. What you get back depends on the variant:
//   default + single   → RadioButtonComponent
//   default + multiple → CheckboxComponent
//   horizontal / indicator / tags / tiles → an object of locator getters
const container = firstItem.getContainer();

// From there it's the usual pattern — get a locator, then use Playwright.
await expect(container.getInput()).toBeChecked();

// Icons that appear inside items are IconComponent instances.
const icon = firstItem.getIcon();
await expect(icon.getRoot()).toBeVisible();

// The value picker also exposes its toolbar when the variant supports one.
const toolbar = await valuePicker.getToolbar();
await expect(toolbar.getRoot()).toBeVisible();

// And you can keep going deeper — the toolbar returns components for its own
// children (buttons, search, …) which in turn return locators or more
// components you can drill into.
const addButton = toolbar.getButton('add');
await expect(addButton.getLabel()).toHaveText('Add');
await addButton.getRoot().click();
```

> Some of methods are `async` because they read the component's state
before deciding what to return, e.g., `getItemsWrapper`, `getItem`,
`getToolbar`, `getReadOnlyData`. However the methods on an item itself
(`getContainer`, `getIcon`, `getRoot`) are synchronous.

> Some combinations are intentionally not supported (for example, asking for a
toolbar on the `dropdown` variant). In those cases the component throws a
clear error like `Toolbar is not available for variant: dropdown`.

## Checking the lx-ui version

Each testkit release targets one lx-ui version: its `@dativa-lv/lx-ui` peer dependency, exported
from `@dativa-lv/lx-testkit/global-setup` as `LX_UI_PEER_VERSION`. The lx-ui version your project has installed comes from
`node_modules/@dativa-lv/lx-ui/package.json`, where the lx-ui release pipeline writes it. The check
compares the two once per test run, in the test runner. It never reads anything from the app in
the browser.

Add the ready-made global setup to `playwright.config`:

```js
export default defineConfig({
  globalSetup: '@dativa-lv/lx-testkit/global-setup',
  // ...
});
```

If the project already has a global setup, list both:
`globalSetup: ['@dativa-lv/lx-testkit/global-setup', './tests/e2e/globalSetup.js']`.

| Installed lx-ui | Result |
|---|---|
| Same as the peer version | Logs `📦 lx-ui 2.3.18 matches lx-testkit` |
| `0.0.1`, a linked lx-ui working copy | Logs that the check is skipped |
| A different version | Warns, and the tests still run |
| Not installed | Warns that the check could not run |

The lookup starts in the folder of the Playwright config and goes up through the parent folders,
the same way a package import is resolved. This covers hoisted and monorepo layouts.

**E2E tests in a separate repository.** A repository that only holds tests has no lx-ui of its own.
Add `@dativa-lv/lx-ui` to its `devDependencies` at the exact version the app under test uses, and
update it together with the app, e.g. with Renovate.

**Failing the run on a mismatch.** To stop the run instead of warning, e.g. in CI, write your own
global setup:

```js
// tests/e2e/globalSetup.js
import { checkLxUiVersion } from '@dativa-lv/lx-testkit/global-setup';

export default () => checkLxUiVersion({ strict: true });
```

The version helpers are exported only from `@dativa-lv/lx-testkit/global-setup`, not from the main
entry, so specs never load them.

`checkLxUiVersion({ root, lxUiVersion, strict })` returns `{ lxUiVersion, lxUiPeerVersion, matches }`.
`root` is the project folder to look up lx-ui from (the working directory by default), and
`lxUiVersion` is a version that is already known, used instead of the lookup. To only read the
installed version, use `findLxUiVersion(root)`.
