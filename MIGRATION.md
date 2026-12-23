# LX/Testkit Migration Guide

As LX/Testkit evolves, some component methods are refined, renamed, or replaced by better
alternatives. This guide documents all breaking changes and recommended migration paths between
releases.

Testkit versions track [LX/UI](https://github.com/dativa-lv/lx-ui) releases, because the locators
follow LX/UI's markup. Upgrade both together.

## 2.3.18 → 2.4

### Breaking changes

#### `ListComponent`, `DataGridComponent`

LX/UI now starts the DOM ids of list items, groups, grid rows, badges and selection actions with the
id of their list or grid. The getters still take the plain ids and `getId()` still returns them, so
only your own `[id="…"]` selectors need changing (see the LX/UI migration guide).

**Method changes**

- `ListComponent.getSelectionActionButton({ id })` — now _async_.
- `DataGridComponent.getSelectionActionButton({ id })` — now _async_.
- `DataGridComponent.getBadge({ id })` — now _async_.

**Before:**

```js
await dataGrid.getSelectionActionButton({ id: 'delete' }).getRoot().click();
await expect(dataGrid.getBadge({ id: 'new' }).getRoot()).toBeVisible();
```

**After:**

```js
await (await dataGrid.getSelectionActionButton({ id: 'delete' })).getRoot().click();
await expect((await dataGrid.getBadge({ id: 'new' })).getRoot()).toBeVisible();
```

#### Actions, menus, rotator and file items

LX/UI also prefixes the ids of single actions (data block, section, empty state, appendable list),
drop down menu items and groups, rotator menu items and uploaded files. The getters, `clickAction()`
and `setActionChecked()` still take the plain ids, so only your own `[id="…"]` selectors and components
built with an action id need changing.

**Before:**

```js
new ButtonComponent({ parent: menu.getPanel(), id: 'edit' });
```

**After:**

```js
menu.getActionButton({ id: 'edit' });
```

#### `StateDisplayComponent`

- `getEmptyValue()` — new. The root is now rendered without a value too, with the empty value inside.

#### Playwright 1.65

Testkit now requires `@playwright/test` 1.65 or later (1.55 before), the first version with
[official Bun support](https://playwright.dev/docs/release-notes#version-165). Update the Playwright
browsers and the CI image together with it.

#### `testkit-a11y`

The command runs under Bun and no longer needs Node.

## 2.3.17 → 2.3.18

### Breaking changes

#### `getId()` is async

**Affected components:** all components, and the wrappers they return: data grid rows, list items
and groups, chat messages and the value picker rotator

- `getId()` — is now _async_. Returns the id the component or wrapper was built with, or, for a
  component built with `{ parent }` alone, the id read from its root instead of `null`. Await it: a
  template literal without `await` gives `[object Promise]`.

**Before:**

```js
const form = new FormComponent({ page, id: 'person' });
const actionId = `${form.getId()}-action-save`;

const row = await dataGrid.getRow({ n: 0 });
const rowId = row.getId();
```

**After:**

```js
const form = new FormComponent({ page, id: 'person' });
const actionId = `${await form.getId()}-action-save`;

const row = await dataGrid.getRow({ n: 0 });
const rowId = await row.getId();
```

#### `RowComponent`

**Method changes**

- `getActionButton({ id })`, `getActionToggle({ id })` — are now async. They derive the action id
  from the row id, which they read from the DOM for a row built with `{ parent }` alone.

**Before:**

```js
await row.getActionToggle({ id: 'edit' }).getRoot().click();
```

**After:**

```js
await (await row.getActionToggle({ id: 'edit' })).getRoot().click();
```

#### `AutoCompleteComponent`

**Method changes**

- `getClearButton()` — now _async_. It builds the button id from `getId()`, so a component built
  with `{ parent }` alone no longer looks for `null-clearButton`. With multiple selection
  it returns the button in the selected count tag.

**Before:**

```js
const autoComplete = new AutoCompleteComponent({ page, id: 'country' });
await autoComplete.getClearButton().getRoot().click();
```

**After:**

```js
const autoComplete = new AutoCompleteComponent({ page, id: 'country' });
await (await autoComplete.getClearButton()).getRoot().click();
```

#### `ToolbarComponent`

**Method changes**

- `getClearButton()` of the search wrapper from `getSearchWrapper()` — now _async_, as it returns
  the search field's `getClearButton()`.

**Before:**

```js
const searchWrapper = await toolbar.getSearchWrapper();
await searchWrapper.getClearButton().getRoot().click();
```

**After:**

```js
const searchWrapper = await toolbar.getSearchWrapper();
await (await searchWrapper.getClearButton()).getRoot().click();
```

## 2.3.16 → 2.3.17

### Breaking changes

#### `ListComponent`

**Method changes**

- `getEmptyState()` — now _async_ and finds the empty state by its id (`<listId>-empty-state`). It
  returns only the empty-list state. A client search that finds nothing has its own getter.
- `getNotFoundState()` — new. Returns the state shown when a client search finds nothing
  (`<listId>-not-found`). _Async_.
- `getLoadMoreButton()` — now _async_ and finds the button by its id (`<listId>-load-more-button`).
- `getSkipLink()` — now _async_ and finds the skip link by its id (`<listId>-skip-link`), so a
  skip link of a form inside the list no longer matches.

**Before:**

```js
const list = new ListComponent({ page, id: 'tasks' });
await expect(list.getEmptyState().getRoot()).toBeVisible();
await list.getLoadMoreButton().getRoot().click();
await list.getSkipLink().getButton().getRoot().focus();
```

**After:**

```js
const list = new ListComponent({ page, id: 'tasks' });
await expect((await list.getEmptyState()).getRoot()).toBeVisible();
await expect((await list.getNotFoundState()).getRoot()).toBeVisible(); // after a search
await (await list.getLoadMoreButton()).getRoot().click();
await (await list.getSkipLink()).getButton().getRoot().focus();
```

#### `DataGridComponent`

**Method changes**

- `getEmptyState()` — now _async_ and finds the empty state by its id (`<gridId>-empty-state`).

**Before:**

```js
const grid = new DataGridComponent({ page, id: 'payouts' });
await expect(grid.getEmptyState().getRoot()).toBeVisible();
```

**After:**

```js
const grid = new DataGridComponent({ page, id: 'payouts' });
await expect((await grid.getEmptyState()).getRoot()).toBeVisible();
```

#### `ChatComponent`

**Method changes**

- `getEmptyState()` — now _async_ and finds the empty state by its id (`<chatId>-empty-state`).

**Before:**

```js
const chat = new ChatComponent({ page, id: 'support' });
await expect(chat.getEmptyState().getRoot()).toBeVisible();
```

**After:**

```js
const chat = new ChatComponent({ page, id: 'support' });
await expect((await chat.getEmptyState()).getRoot()).toBeVisible();
```

#### `CameraComponent`

**Method changes**

- `getErrorState()` — now _async_ and finds the error state by its id (`<cameraId>-error-state`).

**Before:**

```js
const camera = new CameraComponent({ page, id: 'photo' });
await expect(camera.getErrorState().getRoot()).toBeVisible();
```

**After:**

```js
const camera = new CameraComponent({ page, id: 'photo' });
await expect((await camera.getErrorState()).getRoot()).toBeVisible();
```

#### `getComponentId()` removed

**Affected components:** `CameraComponent`, `ChatComponent`, `DataBlockComponent`,
`DataGridComponent`, `DialogComponent`, `FileUploaderComponent`, `ListComponent`,
`EmptyStateComponent`, `ModalComponent`, `ModalFormComponent`, `PersonDisplayComponent`

- `getComponentId()` — removed. It was a helper for the components' own getters; use `getId()`.
  `getId()` returns the id the component was built with, so it is `null` for a component built
  with `{ parent }` alone. When you need the id of such a component, pass its `id` if you know it,
  or build it with `fromParent()`, which reads the id from the DOM.

**Before:**

```js
const dataGrid = new DataGridComponent({ parent: section.getRoot() });
const id = await dataGrid.getComponentId();
```

**After**, when the id is known:

```js
const dataGrid = new DataGridComponent({ parent: section.getRoot(), id: 'orders' });
```

**After**, when the id is generated:

```js
const dataGrid = await DataGridComponent.fromParent(section.getRoot());
const id = dataGrid.getId();
```

#### `FiltersComponent`

**Method changes**

- `getShortlistForm()` — is now async. It reads the shortlist form's generated id, which the form's
  id-based getters (header, actions, sections, …) need.

**Before:**

```js
const form = filters.getShortlistForm();
```

**After:**

```js
const form = await filters.getShortlistForm();
```

#### `AppendableListComponent`

**Method changes**

- `getContent()` of the list item — is now async. It reads the generated id of the item's data block
  or form, which their id-based getters need.

**Before:**

```js
const item = await appendableList.getItem({ n: 0 });
await expect(item.getContent().getRoot()).toBeVisible();
```

**After:**

```js
const item = await appendableList.getItem({ n: 0 });
await expect((await item.getContent()).getRoot()).toBeVisible();
```

#### `@playwright/test` is a peer dependency

Testkit uses the `@playwright/test` installed in your project (`^1.55.0`) instead of its own
`playwright` dependency, so testkit locators and pages are the same types as the ones your tests
use. Projects that run Playwright tests already have it, because `test` and `expect` come from it.

### Other changes

#### Type declarations

The package ships TypeScript declarations for `@dativa-lv/lx-testkit` and
`@dativa-lv/lx-testkit/accessibility`. In projects that typecheck their tests (TypeScript, or
JavaScript with `checkJs`), testkit components are no longer typed as `any`, so the first typecheck
after upgrading can report mistakes that were hidden until now, such as calls to methods that do
not exist. Methods removed in later releases then fail the typecheck instead of a test run.

## 2.3.15 → 2.3.16

### Breaking changes

#### `FileUploaderComponent`

**Method changes**

- `getEmptyState()` — returns `EmptyStateComponent` instead of a locator. Use its `getRoot()` for the
  empty state element, and `getLabel()`, `getDescription()` or `getIcon()` for its parts.

**Before:**

```js
const fileUploader = new FileUploaderComponent({ page, id: 'attachments' });
await expect(fileUploader.getEmptyState()).toBeVisible();
```

**After:**

```js
const fileUploader = new FileUploaderComponent({ page, id: 'attachments' });
await expect(fileUploader.getEmptyState().getRoot()).toBeVisible();
await expect(fileUploader.getEmptyState().getLabel()).toHaveText('No files added');
```

#### `AppendableListComponent`

**Method changes**

- `getItem({ n })` — `n` is now the item position in the whole list (`data-index`) instead of the
  position among the rendered items. Results only differ with virtualization, where items outside
  the scrolled area are not rendered: the item at position `n` must now be rendered.
- `getContainer()` of the list item — replaced by the list item's `getContent()`, which returns a
  component instead of a locator: `DataBlockComponent` for `expandable` lists, otherwise
  `FormComponent`. Use their getters for the item parts, or `getRoot()` for the element
  `getContainer()` returned.
- `getItemsWrapper()` — returns the items wrapper locator instead of a wrapper object, and is no
  longer async. Use its locator in place of the wrapper's `getRoot()`. The wrapper's
  `getItem({ id, n })` was the same as the list's own `getItem({ id, n })`, use that instead.

**Before:**

```js
const item = await appendableList.getItem({ n: 0 });
await expect(item.getContainer()).toBeVisible();

const itemsWrapper = await appendableList.getItemsWrapper();
await expect(itemsWrapper.getRoot()).toBeVisible();
const firstItem = itemsWrapper.getItem({ n: 0 });
```

**After:**

```js
const item = await appendableList.getItem({ n: 0 });
await expect(item.getContent().getRoot()).toBeVisible();

await expect(appendableList.getItemsWrapper()).toBeVisible();
const firstItem = await appendableList.getItem({ n: 0 });
```

## 2.3.7 → 2.3.9

### Breaking changes

#### `ToolbarComponent`

LX/UI toolbar search (`LxToolbar`, `LxList`, `LxDataGrid`) is now an `LxAutoComplete` with
`kind="search"` instead of an `LxTextInput` with separate search and clear buttons.

**Method changes** (on the wrapper returned by `getSearchWrapper()`)

- `getInput()` — returns `AutoCompleteComponent` instead of `TextInputComponent`. Use its
  `getInput()` for the input element.
- `getSearchButton()` — removed, the separate search button no longer exists. Server side search runs
  on Enter or by picking a suggestion.
- `getClearButton()` — now returns the search field's own clear button, shown once a search value is
  set.

**Before:**

```js
const searchWrapper = await toolbar.getSearchWrapper();
await searchWrapper.getInput().getRoot().fill('query');
await searchWrapper.getSearchButton().getRoot().click();
```

**After:**

```js
const searchWrapper = await toolbar.getSearchWrapper();
await searchWrapper.getInput().getInput().fill('query');
await searchWrapper.getInput().getInput().press('Enter');
```

## 2.3.5 → 2.3.7

### Breaking changes

#### `NumberInputComponent`

**Method changes**

- `getFullTrack()` — replaced by `getTrack()` for the full slider track. Use the existing
  `getFilledTrack()` and new `getUnfilledTrack()` to locate the filled and unfilled segments of the track
  separately.

**Before:**

```js
const numberInput = new NumberInputComponent({ page, id: 'volume' });
const fullTrack = await numberInput.getFullTrack();
const filledTrack = await numberInput.getFilledTrack();
```

**After:**

```js
const numberInput = new NumberInputComponent({ page, id: 'volume' });
const fullTrack = await numberInput.getTrack();
const filledTrack = await numberInput.getFilledTrack();
const unfilledTrack = await numberInput.getUnfilledTrack();
```

## 2.3.1 → 2.3.3

### Breaking changes

#### `StateDisplayComponent`

LxStateDisplay was rebuilt on LxBadge's structure in LX/UI 2.3.3: every `displayShape` now renders a
real icon, and the label is a `<div class="lx-state-text">` instead of a `<p class="lx-primary">`.
The component's locators follow.

**Method removals**

- `getIndicator()` — the `.lx-state-indicator` element it located no longer exists. Circle and
  diamond shapes are now icons, so use `getIcon()` for every shape.

**Before:**

```js
const stateDisplay = new StateDisplayComponent({ page, id: 'status' });

// only for circle / diamond shapes
await expect(stateDisplay.getIndicator()).toBeVisible();
// only for icon / custom shapes
await expect(stateDisplay.getIcon().getRoot()).toBeVisible();
```

**After:**

```js
const stateDisplay = new StateDisplayComponent({ page, id: 'status' });

// every shape
await expect(stateDisplay.getIcon().getRoot()).toBeVisible();
```

Assertions on the indicator's `background-color` and `border-color` have no direct equivalent: the
shape is an SVG now, so assert its `fill` instead.

**`getLabel()` returns a different element**

`getLabel()` still returns the state's label, but it now locates `.lx-state-text` rather than
`.lx-primary`. No call site changes are needed — but a test that reached past the method with its
own `.lx-primary` selector, or that asserted the label is a `<p>`, has to be updated.

This makes testkit 2.3.2 require LX/UI 2.3.3 or newer.
