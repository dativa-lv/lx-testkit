import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { IconComponent } from './IconComponent.js';
import { LoaderComponent } from './LoaderComponent.js';
import { AutoCompleteItem } from './helpers/AutoCompleteItem.js';
import {
  findHelperIcon,
  findHelperIconWrapper,
  findHelperText,
} from './helpers/helperTextUtils.js';

import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickElement,
  clickInPage,
  readAttribute,
  retry,
  selectOption,
} from './helpers/actions.js';

export class AutoCompleteComponent extends BaseComponent {
  static component = 'lx-auto-complete';

  getInputWrapper() {
    return this.root.locator('.lx-text-input-wrapper');
  }

  getInput() {
    return this.root.locator(`input[id="${this.id}"]`);
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  getInvalidationIconWrapper() {
    return this.root.locator('.lx-invalidation-icon-wrapper');
  }

  getInvalidationIcon() {
    return new IconComponent({ parent: this.getInvalidationIconWrapper() });
  }

  getHelperText() {
    return findHelperText(this.root);
  }

  getHelperIconWrapper() {
    return findHelperIconWrapper(this.root);
  }

  getHelperIcon() {
    return findHelperIcon(this.root);
  }

  // The chevron, or the search icon for function items and kind="search"
  getModifierIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-input-icon-wrapper') });
  }

  getLoaderWrapper() {
    return this.root.locator('.lx-autocomplete-loader');
  }

  getLoader() {
    return new LoaderComponent({ parent: this.getLoaderWrapper() });
  }

  getPlaceholder() {
    return this.root.locator('.lx-input-wrapper > .lx-placeholder');
  }

  // The selected value shown over the input while it is not being typed in
  getValue() {
    return this.root.locator('.lx-input-wrapper > .lx-value');
  }

  // The element that holds the selected names and truncates them
  getValueText() {
    return this.getValue().locator(':scope > div');
  }

  // Only for mode="new" with an item icon (iconAttribute)
  getValueIcon() {
    return new IconComponent({ parent: this.getValue().locator('.lx-autocomplete-item-content') });
  }

  // Multiple selection only, the tag with the selected count
  getSelectedCountTag() {
    return this.root.locator('.lx-input-wrapper > .lx-tag');
  }

  async getDetailsButton() {
    return new ButtonComponent({
      parent: this.root,
      id: `${await this.getId()}-detailsButton`,
    });
  }

  async getReadOnlyData() {
    const { readOnly } = await this.getState();

    if (!readOnly) {
      throw new Error('AutoCompleteComponent is not in read-only mode');
    }

    // TODO: implement and use EmptyStateComponent too
    return this.root.locator(
      '.lx-data > .lx-input-text, .lx-data > div, .lx-data > span > span:first-of-type'
    );
  }

  // With multiple selection, the button in the selected count tag
  async getClearButton() {
    return new ButtonComponent({
      parent: this.root,
      id: `${await this.getId()}-clearButton`,
    });
  }

  // TODO: implement and use PopperComponent?
  getPopper() {
    return this.root.page().locator(`[id="${this.id}-popper"]`);
  }

  // Teleported to #poppers, outside the root
  getPanel() {
    return this.root.page().locator(`#poppers [id="${this.id}-listbox"]`);
  }

  // Value options only, without the "select all" and "search for" options
  getItems() {
    return this.getPanel().locator(
      '[role="option"]:not(.select-all):not(.lx-autocomplete-search-for)'
    );
  }

  getItem({ id = null, name = null, n = null } = {}) {
    if (id !== null) {
      return new AutoCompleteItem({
        root: this.getPanel().locator(`[role="option"][id="${this.id}-item-${id}"]`),
      });
    }

    if (name !== null) {
      // Matches the option label exactly, so "Rīga" does not also match "Rīgas novads"
      const label = this.root
        .page()
        .locator(`[id$="-${this.id}-label"]`)
        .getByText(name, { exact: true });

      return new AutoCompleteItem({ root: this.getItems().filter({ has: label }) });
    }

    if (typeof n === 'number') {
      return new AutoCompleteItem({ root: this.getItems().nth(n) });
    }

    throw new Error('AutoCompleteComponent.getItem requires id, name or n');
  }

  // Multiple selection only
  getSelectAll() {
    return this.getPanel().locator('[role="option"].select-all');
  }

  // Only for kind="search" in mode="new", shown while a query is typed; picking it confirms the
  // query as a search instead of selecting a value
  getSearchFor() {
    return this.getPanel().locator('[role="option"].lx-autocomplete-search-for');
  }

  // Draws the divider above "search for" with ::before when options are listed
  getSearchForWrapper() {
    return this.getPanel().locator('.lx-autocomplete-search-for-wrapper');
  }

  getSearchForIcon() {
    return new IconComponent({ parent: this.getSearchFor() });
  }

  // Shown when a query matches no options; the minimum query length message has no highlighted
  // query, so it is not matched
  getEmptyState() {
    return this.getPanel().locator('.lx-empty:not(.additional-text):has(.lx-highlighted-item)');
  }

  async #requireEnabled({ timeout = DEFAULT_ACTION_TIMEOUT, message }) {
    await this.root.waitFor({ timeout });

    const { readOnly } = await this.getState();

    if (readOnly) {
      throw new Error(`${message}: it is read-only`);
    }

    if (await this.getInput().isDisabled({ timeout })) {
      throw new Error(`${message}: it is disabled`);
    }
  }

  // kind="search" without items in mode="new" is a plain search field, which has no panel
  async #hasPanel({ timeout = DEFAULT_ACTION_TIMEOUT }) {
    return (await readAttribute(this.getInput(), 'role', { timeout })) === 'combobox';
  }

  // Not `aria-expanded`: in mode="new" it stays false while an open panel is loading, and another
  // click would close the panel
  #getOpened() {
    return this.root.locator('.lx-autocomplete-default.lx-opened');
  }

  // The selected value or the placeholder covers the input, so the wrapper is clicked. A click is
  // ignored while the component is loading, so it is repeated.
  async #openMenu({ timeout, message }) {
    await retry(
      async () => {
        if ((await this.#getOpened().count()) === 0) {
          await clickElement(this.getInputWrapper());
        }

        await this.#getOpened().waitFor({ timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message }
    );
  }

  /**
   * Opens the panel, if it is not open yet, and waits until it is shown.
   *
   * @param {{ timeout?: number }} [options]
   */
  async open({ timeout } = {}) {
    const component = await this.withId();
    const message = `AutoCompleteComponent "${component.id}" did not open`;

    await component.#requireEnabled({ timeout, message });

    if (!(await component.#hasPanel({ timeout }))) {
      throw new Error(`${message}: a search field without items has no panel`);
    }

    await component.#openMenu({ timeout, message });
    await component.getPanel().waitFor({ timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
  }

  /**
   * Closes the panel, if it is open. Only a click on the input itself closes it, and on touch
   * devices the first click focuses the input and the second one closes the panel.
   *
   * @param {{ timeout?: number }} [options]
   */
  async close({ timeout } = {}) {
    const component = await this.withId();

    await retry(
      async () => {
        if ((await component.#getOpened().count()) > 0) {
          await clickInPage(component.getInput());
        }

        await component.#getOpened().waitFor({ state: 'detached', timeout: ATTEMPT_TIMEOUT });
        await component.getPanel().waitFor({ state: 'hidden', timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message: `AutoCompleteComponent "${component.id}" did not close` }
    );
  }

  /**
   * Opens the panel and types the query, replacing the previous one. Does not wait for the results:
   * the search starts after a delay (`queryDebounce`), so wait for the expected option or for
   * `getEmptyState()`.
   *
   * @param {string} query
   * @param {{ timeout?: number }} [options]
   */
  async search(query, { timeout } = {}) {
    const component = await this.withId();
    const message = `AutoCompleteComponent "${component.id}" did not search for "${query}"`;

    await component.#requireEnabled({ timeout, message });

    // Opening clears the query, so the panel is opened first
    if (await component.#hasPanel({ timeout })) {
      await component.#openMenu({ timeout, message });
    }

    await component.getInput().fill(query, { timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
  }

  /**
   * Opens the panel and selects an option by value id, exact label text or index. Pass `query` to
   * type it first, for options that are loaded by a search. Single selection waits until the panel
   * closes; multiple selection waits until the option is selected and leaves the panel open.
   *
   * @param {{ id?: string, name?: string, n?: number }} item
   * @param {{ query?: string, timeout?: number }} [options]
   */
  async select({ id = null, name = null, n = null } = {}, { query, timeout } = {}) {
    await this.#setSelected({ id, name, n }, true, { query, timeout });
  }

  /**
   * Deselects an option the same way, leaving the panel open. Multiple selection only.
   *
   * @param {{ id?: string, name?: string, n?: number }} item
   * @param {{ query?: string, timeout?: number }} [options]
   */
  async deselect({ id = null, name = null, n = null } = {}, { query, timeout } = {}) {
    await this.#setSelected({ id, name, n }, false, { query, timeout });
  }

  async #setSelected({ id, name, n }, selected, { query, timeout }) {
    const component = await this.withId();
    const message = `AutoCompleteComponent "${component.id}" did not ${
      selected ? 'select' : 'deselect'
    } ${JSON.stringify({ id, name, n })}`;

    // The results of the previous query stay in the panel until the new ones arrive
    if (query !== undefined && id === null && name === null) {
      throw new Error(`${message}: with a query, pass id or name instead of n`);
    }

    const option = component.getItem({ id, name, n }).getRoot();

    if (query === undefined) {
      await component.open({ timeout });
    } else {
      await component.search(query, { timeout });
    }

    try {
      await option.waitFor({ timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
    } catch (error) {
      throw new Error(`${message}: the option was not found`, { cause: error });
    }

    // Only options of multiple selection hold a checkbox
    const multiple = (await option.locator(':scope > [data-component="lx-checkbox"]').count()) > 0;

    // Without any value the options have no `aria-selected`, and a click would select the option
    if (multiple && !selected) {
      const current = await readAttribute(option, 'aria-selected', {
        timeout: timeout ?? DEFAULT_ACTION_TIMEOUT,
      });

      if (current !== 'true') return;
    }

    await selectOption({
      option,
      panel: component.getPanel(),
      multiple,
      selected,
      timeout,
      message,
    });
  }
}
