/** @import { Locator } from '@playwright/test' */
import { isTouchOnly } from './touch.js';

// Shared building blocks for the action methods of components whose correct driving depends on
// LX/UI internals. They never import @playwright/test at runtime: a linked testkit would load a
// second Playwright copy next to the consumer's.

export const DEFAULT_ACTION_TIMEOUT = 10000;

// How long one attempt waits for the UI to react before the attempt is retried
export const ATTEMPT_TIMEOUT = 1000;

const RETRY_INTERVALS = [100, 250, 500, 1000];

/**
 * Returns an error that makes `retry` stop at once, for states that further attempts cannot fix.
 *
 * @param {string} message
 * @returns {Error}
 */
export function finalError(message) {
  return Object.assign(new Error(message), { final: true });
}

/**
 * Runs `attempt` until it resolves without throwing, like `expect(...).toPass()`. An error from
 * `finalError()` stops it at once.
 *
 * @template T
 * @param {() => Promise<T>} attempt
 * @param {{ timeout?: number, message: string }} options
 * @returns {Promise<T>}
 */
export async function retry(attempt, { timeout = DEFAULT_ACTION_TIMEOUT, message }) {
  const deadline = Date.now() + timeout;
  let lastError;

  for (let i = 0; ; i += 1) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
    }

    if (lastError?.final || Date.now() >= deadline) {
      const after = lastError?.final ? '' : ` (after ${timeout} ms)`;

      throw new Error(`${message}${after}: ${lastError?.message}`, {
        cause: lastError,
      });
    }

    const interval = RETRY_INTERVALS[Math.min(i, RETRY_INTERVALS.length - 1)];
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
}

/**
 * Returns the element's attribute, or `null` when the element does not have it. Use it instead of
 * `locator.getAttribute()`, which throws for a missing attribute on BrowserStack.
 *
 * @param {Locator} locator
 * @param {string} name
 * @param {{ timeout?: number }} [options]
 * @returns {Promise<string | null>}
 */
export async function readAttribute(locator, name, { timeout = ATTEMPT_TIMEOUT } = {}) {
  return locator.evaluate((el, attribute) => el.getAttribute(attribute), name, { timeout });
}

/**
 * Narrows `locator` to the elements that also match `selector`, so `waitFor()` can wait for an
 * attribute or a pseudo-class such as `[aria-expanded="true"]` or `:checked`.
 *
 * @param {Locator} locator
 * @param {string} selector
 * @returns {Locator}
 */
export function matching(locator, selector) {
  return locator.and(locator.page().locator(selector));
}

/**
 * Clicks the element. Touch-only devices get the click in the page, because a coordinate tap
 * there can land on a neighboring element. The element is centered first, because at the viewport
 * edge a sticky header or footer can cover it. The short default timeout suits calls inside
 * `retry()`.
 *
 * @param {Locator} locator
 * @param {{ timeout?: number, button?: 'left' | 'right' }} [options] - `button` applies to
 *   pointer devices; touch-only devices get a plain click
 * @returns {Promise<void>}
 */
export async function clickElement(locator, { timeout = ATTEMPT_TIMEOUT, button = 'left' } = {}) {
  if (!(await isTouchOnly(locator.page()))) {
    await locator.evaluate(
      (el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }),
      undefined,
      { timeout }
    );
    await locator.click({ timeout, button });
    return;
  }

  await clickInPage(locator, { timeout });
}

/**
 * Clicks the element in the page, without hit-testing its coordinates. For elements that tooltips
 * or their own inner buttons can cover, and for triggers whose pointer events race the click.
 *
 * @param {Locator} locator
 * @param {{ timeout?: number }} [options]
 * @returns {Promise<void>}
 */
export async function clickInPage(locator, { timeout = ATTEMPT_TIMEOUT } = {}) {
  await locator.evaluate(
    (el) => {
      el.scrollIntoView({ block: 'nearest' });
      /** @type {HTMLElement} */ (el).click();
    },
    undefined,
    { timeout }
  );
}

/**
 * Selects or deselects an option in an open listbox. Single selection closes the panel, so it
 * waits for that; multiple selection keeps the panel open and marks the option `aria-selected`.
 * Options are clicked in the page, because tooltips of the field or of other options can cover
 * them and take a coordinate click.
 *
 * @param {{ option: Locator, panel: Locator, multiple: boolean, selected?: boolean,
 *   timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function selectOption({ option, panel, multiple, selected = true, timeout, message }) {
  if (!multiple && !selected) {
    throw new Error(`${message}: single selection options cannot be deselected`);
  }

  let isClicked = false;

  await retry(
    async () => {
      // On a busy page the panel can close later than the attempt waits for it, after the click
      // has selected the option
      if (!multiple && isClicked && !(await panel.isVisible())) {
        return;
      }

      await option.waitFor({ timeout: ATTEMPT_TIMEOUT });

      if (!multiple) {
        await clickInPage(option);
        isClicked = true;
        await panel.waitFor({ state: 'hidden', timeout: ATTEMPT_TIMEOUT });
        return;
      }

      if ((await readAttribute(option, 'aria-selected')) !== String(selected)) {
        await clickInPage(option);
      }

      await matching(option, `[aria-selected="${selected}"]`).waitFor({
        timeout: ATTEMPT_TIMEOUT,
      });
    },
    { timeout, message }
  );
}

/**
 * Clicks an item with `role="radio"` or `role="checkbox"` (value picker tiles, tags and
 * indicators) until its `aria-checked` is `checked`.
 *
 * @param {{ item: Locator, checked: boolean, timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function setItemChecked({ item, checked, timeout = DEFAULT_ACTION_TIMEOUT, message }) {
  let disabled;

  try {
    disabled = await readAttribute(item, 'disabled', { timeout });
  } catch (error) {
    throw new Error(`${message}: the item was not found`, { cause: error });
  }

  // Vue renders the disabled prop of these divs as `disabled="false"` when enabled
  if (disabled !== null && disabled !== 'false') {
    throw new Error(`${message}: the item is disabled`);
  }

  await retry(
    async () => {
      const current = await readAttribute(item, 'aria-checked');

      if (current === String(checked)) {
        return;
      }

      await clickElement(item);
      await matching(item, `[aria-checked="${checked}"]`).waitFor({
        state: 'attached',
        timeout: ATTEMPT_TIMEOUT,
      });
    },
    { timeout, message }
  );
}

const CHECKED_STATE_SELECTORS = {
  true: ':checked:not(:indeterminate)',
  false: ':not(:checked):not(:indeterminate)',
  null: ':indeterminate',
};

/**
 * @param {Locator} input
 * @returns {Promise<boolean | null>} `null` when the input is indeterminate
 */
async function readCheckedState(input) {
  return input.evaluate((el) => {
    const checkbox = /** @type {HTMLInputElement} */ (el);

    return checkbox.indeterminate ? null : checkbox.checked;
  });
}

/**
 * Clicks `target` until the visually hidden native `input` reaches `checked`. A click from the
 * indeterminate state checks the input, so reaching `false` from there takes two clicks.
 *
 * @param {{ input: Locator, target: Locator, checked: boolean, timeout?: number,
 *   message: string, inPage?: boolean }} options - `inPage` clicks `target` in the page, for
 *   targets that tooltips of neighboring elements can cover
 * @returns {Promise<void>}
 */
export async function setCheckedState({
  input,
  target,
  checked,
  timeout = DEFAULT_ACTION_TIMEOUT,
  message,
  inPage = false,
}) {
  try {
    await input.waitFor({ state: 'attached', timeout });
  } catch (error) {
    throw new Error(`${message}: the input was not found`, { cause: error });
  }

  if (await input.isDisabled()) {
    throw new Error(`${message}: the input is disabled`);
  }

  await retry(
    async () => {
      const before = await readCheckedState(input);

      if (before === checked) {
        return;
      }

      await (inPage ? clickInPage(target) : clickElement(target));
      await matching(input, CHECKED_STATE_SELECTORS[String(before)]).waitFor({
        state: 'detached',
        timeout: ATTEMPT_TIMEOUT,
      });

      const after = await readCheckedState(input);

      if (after !== checked) {
        throw new Error(`the input is ${after === null ? 'indeterminate' : after}`);
      }
    },
    { timeout, message }
  );
}

/**
 * Clicks `header` until its `aria-expanded` is `expanded`. The header is clicked in the page,
 * because its content (names, icons, badges, selection controls, custom header slots) covers its
 * center.
 *
 * @param {{ header: Locator, expanded: boolean, timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function setExpandedState({ header, expanded, timeout, message }) {
  await retry(
    async () => {
      const current = await readAttribute(header, 'aria-expanded');

      if (current === String(expanded)) {
        return;
      }

      await clickInPage(header);
      await matching(header, `[aria-expanded="${expanded}"]`).waitFor({
        state: 'attached',
        timeout: ATTEMPT_TIMEOUT,
      });
    },
    { timeout, message }
  );
}

/**
 * Returns the rendered menu that holds the action. Of several rendered menus, it is picked by the
 * action ids each publishes, so no menu is opened to look. A single rendered menu is returned as it
 * is, and reports a missing action itself.
 *
 * @param {() => Promise<import('../DropDownMenuComponent.js').DropDownMenuComponent[]>} getMenus
 * @param {string} id
 * @returns {Promise<import('../DropDownMenuComponent.js').DropDownMenuComponent | null>}
 */
async function findActionMenu(getMenus, id) {
  const menus = [];

  for (const menu of await getMenus()) {
    if ((await menu.getRoot().count()) > 0) {
      menus.push(menu);
    }
  }

  if (menus.length === 1) {
    return menus[0];
  }

  for (const menu of menus) {
    if (await menu.hasAction({ id })) {
      return menu;
    }
  }

  return null;
}

/**
 * Clicks an action button, or the action in the menu that holds it when the component moved it
 * there. Components show a few actions as buttons and the rest in menus, and which ones depends on
 * the action count, visibility and the viewport width.
 *
 * @param {{ toggle?: import('../ToggleComponent.js').ToggleComponent, button: Locator,
 *   getMenus: () => Promise<import('../DropDownMenuComponent.js').DropDownMenuComponent[]>,
 *   id: string, timeout?: number, message: string }} options - `toggle` is the toggle the
 *   component shows among its own actions for a toggle action, which `clickAction` rejects
 * @returns {Promise<void>}
 */
export async function clickAction({ toggle, button, getMenus, id, timeout, message }) {
  if ((await button.count()) > 0) {
    if (await button.isDisabled()) {
      throw new Error(`${message}: the action is disabled`);
    }

    await clickElement(button, { timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
    return;
  }

  if (toggle && (await toggle.getRoot().count()) > 0) {
    throw new Error(`${message}: the action is a toggle, use setActionChecked()`);
  }

  const menu = await findActionMenu(getMenus, id);

  if (!menu) {
    throw new Error(`${message}: the action is not rendered`);
  }

  await menu.clickAction({ id }, { timeout });
}

/**
 * Switches a toggle action (`kind: 'toggle'`) on or off: the toggle shown among the component's
 * own actions, or the toggle in the menu that holds it. The menu is picked by the action ids it
 * publishes, so no menu is opened to look. Components that show their own actions as buttons
 * render a toggle action as a toggle only in a menu, so they pass no `toggle`.
 *
 * @param {{ toggle?: import('../ToggleComponent.js').ToggleComponent, button: Locator,
 *   getMenus: () => Promise<import('../DropDownMenuComponent.js').DropDownMenuComponent[]>,
 *   id: string, checked: boolean, timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function setActionChecked({
  toggle,
  button,
  getMenus,
  id,
  checked,
  timeout,
  message,
}) {
  if (toggle && (await toggle.getRoot().count()) > 0) {
    await toggle.setChecked(checked, { timeout });
    return;
  }

  if ((await button.count()) > 0) {
    throw new Error(`${message}: the action is rendered as a button`);
  }

  const menu = await findActionMenu(getMenus, id);

  if (!menu) {
    throw new Error(`${message}: the action is not rendered`);
  }

  await menu.setActionChecked({ id }, checked, { timeout });
}
