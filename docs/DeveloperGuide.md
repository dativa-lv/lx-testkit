# Developer Guide - Developing Playwright Test Utils

This document is for developers who build and maintain these test utils.

The goal of the utils is simple: expose stable, reusable locators for LX
components so tests do not rely on fragile CSS/XPath selectors.

## Core design rules

1. A `*Component` returns locators (or other components).
2. Tests do interactions and assertions (`click`, `fill`, `expect`, etc.).
3. The exception: when driving a component correctly depends on LX/UI internals, the component
   also has an action method for it (see [Action methods](#action-methods)).
4. Prefer stable selectors.
5. Throw explicit errors for unsupported modes/variants/etc.

## Required DOM contract in lx/ui

When introducing or updating an LX component that should be testable via
these utils, make sure the rendered DOM includes the contract below.

### 1) `data-component` on the component root

Each testable component root must have a unique component marker:

```html
<div data-component="lx-checkbox" ...>
```

Use the `lx-<name>` naming convention. This value is used directly by
`BaseComponent`:

- Root from page: `[data-component="..."][data-id="..."], [data-component="..."][id="..."]`
- Root from parent without id: `[data-component="..."]`
- Root from parent with id: `[data-component="..."][data-id="..."], [data-component="..."][id="..."]`

### 2) `data-id` or `id` for page-level lookup

If the component is instantiated with `{ page, id }`, the component must expose
that same `id` through `data-id` or `id`:

```html
<div data-component="lx-checkbox" data-id="accept-terms" ...>
```

Without `data-id` or `id`, page-level lookup cannot work reliably.

Inner elements that tests target (buttons, empty states, inputs) carry an id derived from the
component id, as `${id}-<part>` (for example `${id}-empty-state`, `${id}-load-more-button`).
Getters build these ids from the component id, read from the DOM when not given, so they work both
with and without a known id.
Pass the id explicitly in lx/ui instead of relying on a generated one.

### 3) `data-container` for stable internal containers (when needed)

Use `data-container` for important nested structures inside a component when
test utils need to target them directly and class names or other selectors alone
are too fragile. It is especially useful when the same component renders different
variants, so helpers can find equivalent internal parts in one stable way.

Example values used by the value picker helpers:

- `data-container="value-picker-items-wrapper"`
- `data-container="value-picker-item"`

Unlike `data-component`, this is not for top-level component lookup. It is for
stable, explicit targeting of meaningful internal containers.

### 4) `data-state` for state-dependent APIs (when needed)

If a wrapper method must branch by runtime state (variant, selection kind,
read-only mode, etc.), the component root should expose that state in
`data-state` as JSON string:

```html
<div
	data-component="lx-value-picker"
	data-id="colors"
	data-state='{"variant":"default","selectionKind":"single"}'
></div>
```

`BaseComponent.getState()` parses this JSON and returns an object. If
`data-state` is missing, it returns `{}`.

Use `data-state` only for stable state needed by test-utils API decisions.

## BaseComponent usage (default pattern)

For standard LX wrappers, always extend `BaseComponent`.

Minimal skeleton - the `data-component` name only:

```js
import { BaseComponent } from './BaseComponent.js';

export class MyComponent extends BaseComponent {
	static component = 'lx-my-component';

	// Add component-specific get* methods below when needed.
}
```

Component-specific methods are optional and should be added only when they make
sense for that component's DOM contract.

Example (for components that render an input):

```js
getInput() {
	return this.root.locator('input');
}
```

`BaseComponent` validates constructor arguments:

- The wrapper must declare `static component`.
- At least one of `page` or `parent` is required.
- `id` is required when `parent` is not provided.
- `parent` is required when `directChild` is set.
- When both `page` and `parent` are provided, `parent` is used as lookup scope.

`BaseComponent` also provides inherited methods that wrappers can use directly:

- `getRoot()` - returns the root locator for the component.
- `getId()` - async. Returns the component id passed in the constructor or read from the DOM
  by `from()` or `fromParent()`, or for a wrapper built with `{ parent }` alone, the `data-id` or
  `id` read from its root.
- `getState()` - reads and parses `data-state` JSON from the root element.

Every wrapper also inherits two static factories, both async:

- `from(locator)` - resolves the nearest `[data-component]` root of the wrapper's type at or above
  `locator`, reads its `data-id` or `id`, and returns the wrapper with that root and id.
- `fromParent(parent, { directChild })` - finds the wrapper's component inside `parent`, like
  `new MyComponent({ parent })`, and reads its id the same way.

Write `get*` methods so they work for every construction path: build selectors from `this.root`
and `this.id`, and do not override the constructor. A wrapper built with `{ parent }` alone has no
`this.id`, so:

- In async methods, derive inner ids and name the wrapper in error messages with
  `await this.getId()` instead of `this.id`.
- To return a nested component whose own getters derive ids from its id, and which has no id the
  parent knows (e.g. a generated one), build it with `await MyComponent.fromParent(...)`.

## Constructor conventions

Every wrapper takes the same options, handled by `BaseComponent`:

```js
new MyComponent({ page, parent, id, directChild, visibleOnly });
```

Support all these forms:

1. `{ page, id }` for top-level instances.
2. `{ parent }` for nested instances inside another component.
3. `{ parent, id }` for nested instances when you need to target a specific child by id.

`{ parent }` matches the component anywhere inside `parent`. When the parent also holds nested
components of the same type (e.g. the icon inside every button), pass `directChild: true` to match
only a direct child of `parent`:

```js
new IconComponent({ parent: this.data, directChild: true });
```

When a component renders several variants of the same child and CSS shows one of them depending on
the viewport width, pass `visibleOnly: true` to match only the visible one:

```js
new ButtonComponent({ parent: this.getToggler(), directChild: true, visibleOnly: true });
```

Do not add extra constructor requirements unless they are truly necessary.

## Method conventions

These rules are for getters. Action methods have their own rules, see
[Action methods](#action-methods).

1. Use `get*` names (`getRoot`, `getInput`, `getLabel`, ...).
2. Keep methods focused on returning one locator/component.
3. Do not call Playwright actions in `get*` methods.
4. Keep methods sync unless state lookup is required.

Use `async` methods only when you need `await this.getState()` to decide which
locator/component to return. For example, see `ValuePickerComponent`.

## Types

`bun run build` generates the `.d.ts` files the package ships into `dist/types`, from the code and
JSDoc in `src`. CI runs it and fails on type errors.

When TypeScript cannot infer a type, annotate it with JSDoc. Helper classes that do not extend
`BaseComponent` need `/** @type {Locator} */` on `this.root`; without it, every method built on it
is typed as `any`. Import Playwright types from `@playwright/test`, never from `playwright` or
`playwright-core`: consumers' `expect` only accepts locators from their own `@playwright/test`.

## Action methods

Some components are hard to drive correctly without knowing LX/UI internals: a checkbox input is
visually hidden, a value picker dropdown panel is teleported to `#poppers`, a rotator changes its
value on every click. For these, the component has action methods (`select()`, `deselect()`,
`setChecked()`, ...), so the people who change the internals also keep the recipe that drives them
up to date.

Add an action method only where a plain Playwright action on a getter's locator is not enough.
When you add one:

1. Build it from the component's own getters and the helpers in `helpers/actions.js`
   (`retry`, `finalError`, `matching`, `clickElement`, `clickInPage`, `selectOption`,
   `setItemChecked`, `setCheckedState`, `setExpandedState`, `clickAction`,
   `setActionChecked`), and for virtualized lists in `helpers/scroll.js` (`scrollUntilRendered`,
   `revealInView`, etc.). Inside `retry`, throw `finalError()` for an outcome that more attempts cannot
   change, so the action fails at once.
   Do not click again once the first click took effect: when the outcome renders slowly, a
   second click on a toggle undoes it.
   Read attributes with `readAttribute()`, not `locator.getAttribute()`: on BrowserStack it throws
   for a missing attribute (such as `aria-disabled` on an enabled element) instead of returning
   `null`.
2. Wait on DOM signals (`aria-expanded`, `aria-selected`, `aria-checked`, checked state, panel
   visibility), never on fixed delays.
3. End by waiting for the intended outcome, so a failure names the action that did not happen.
4. Take `{ timeout }` as the last argument.
5. Throw explicit errors for states the action does not support (`readOnly`, wrong variant).
6. Say in a comment which LX/UI behavior the method depends on, and update the method in the same
   release as that behavior.
7. Do not import `@playwright/test` at runtime (for example `expect`): with a linked testkit it
   loads a second Playwright copy next to the consumer's. Type imports are fine.
8. Cover it with an e2e test step that drives the real LX/UI component in a browser.

## Handling variants and unsupported combinations

For components with multiple render variants:

1. Read state from `data-state`.
2. Branch with explicit `switch` statements.
3. Throw clear errors for unsupported/invalid combinations.

Example error style:

- `Unknown variant: ${variant}`
- `Toolbar is not available for variant: ${variant}`

This keeps failures actionable and avoids silent false positives.

## Composition patterns

Prefer composition when a component contains other components.

Examples:

- `ValuePickerComponent` -> `ValuePickerItem`
- `ValuePickerComponent` -> `ValuePickerItemsWrapper` -> `ValuePickerItem` (optional path when you need items-wrapper-level access)
- `ValuePickerItem` -> `RadioButtonComponent` or `CheckboxComponent` (depending on state)
- `ValuePickerComponent` -> `ToolbarComponent` -> `ButtonComponent` -> `IconComponent`

When building composed APIs:

1. Keep each class narrow in responsibility.
2. Pass parent root locators down to child wrappers.
3. Keep return types stable and documented.

## Selector strategy

Use this priority order for selectors:

1. `data-component`, `data-id`, `id`, `data-container`, `data-state` contracts.
2. Stable semantic element selectors (like `input`).
3. Stable internal class selectors only when attribute contract is not enough.

Avoid text-based or position-based selectors unless unavoidable.

## Adding a new component wrapper

1. Ensure lx/ui renders `data-component` and `data-id`/`id` on component's root.
2. Add `data-container` if you need stable cross-variant targeting.
3. Add `data-state` if wrapper API needs runtime branching.
4. Create `<Name>Component.js` extending `BaseComponent`.
5. Add focused `get*` methods for commonly used DOM parts.
6. Add/update tests that consume the wrapper in real flows.
7. Update docs.
