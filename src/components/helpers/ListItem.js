/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { CheckboxComponent } from '../CheckboxComponent.js';
import { DropDownMenuComponent } from '../DropDownMenuComponent.js';
import { IconComponent } from '../IconComponent.js';
import { LoaderComponent } from '../LoaderComponent.js';
import { RadioButtonComponent } from '../RadioButtonComponent.js';
import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickAction,
  clickElement,
  finalError,
  retry,
  setActionChecked,
} from './actions.js';

const MOVE_DIRECTIONS = ['first', 'up', 'down', 'last'];

/**
 * Reads the item id (the `idAttribute` value) of a list item from its DOM id `<listId>-item-<id>`.
 *
 * @param {Locator} item
 * @param {string} listId
 */
export async function readItemId(item, listId) {
  const domId = await item.locator(':scope > .lx-list-item-wrapper').getAttribute('id');

  return domId.slice(`${listId}-item-`.length);
}

export class ListItem {
  constructor({ parentRoot, listId, kind, hasSelecting, selectionKind, id = null }) {
    if (id === null) {
      throw new Error('ListItem requires id');
    }

    /** @type {Locator} */
    this.parentRoot = parentRoot;
    this.kind = kind;
    this.hasSelecting = hasSelecting;
    this.selectionKind = selectionKind;
    this.id = `${id}`;
    this.domId = `${listId}-item-${this.id}`;
    /** @type {Locator} */
    this.root = parentRoot.locator(
      `[data-container="list-item"]:has(> .lx-list-item-wrapper[id="${this.domId}"])`
    );
    this.wrapper = this.root.locator(':scope > .lx-list-item-wrapper');
  }

  #requireKind(name, kind) {
    if (this.kind !== kind) {
      throw new Error(`${name} is not available for kind: ${this.kind}`);
    }
  }

  async getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  getContent() {
    return this.wrapper.locator(':scope > .lx-list-item');
  }

  getLabel() {
    return this.getContent().locator('header > .lx-primary');
  }

  getDescription() {
    return this.getContent().locator('header > .lx-secondary');
  }

  getSearchHighlights() {
    return this.getContent().locator('header .lx-highlight');
  }

  getIcon() {
    return new IconComponent({ parent: this.getContent().locator('.lx-list-icon-wrapper') });
  }

  getLoader() {
    return new LoaderComponent({ parent: this.wrapper.locator(':scope > .lx-list-item-loader') });
  }

  // One visible action renders as a button, more of them go into the actions menu
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.wrapper, id: `${this.domId}-action-${id}` });
  }

  async getActionsMenu() {
    return new DropDownMenuComponent({ parent: this.wrapper, id: `${this.domId}-actions-menu` });
  }

  /**
   * Clicks the action with this action id: the button shown for a single visible action, or the
   * action in the menu that holds more of them.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, { timeout } = {}) {
    await clickAction({
      button: this.getActionButton({ id }).getRoot(),
      getMenus: async () => [await this.getActionsMenu()],
      id,
      timeout,
      message: `ListItem "${this.id}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off in the
   * actions menu. A single visible action renders as a button.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, { timeout } = {}) {
    await setActionChecked({
      button: this.getActionButton({ id }).getRoot(),
      getMenus: async () => [await this.getActionsMenu()],
      id,
      checked,
      timeout,
      message: `ListItem "${this.id}" did not switch action "${id}" ${checked ? 'on' : 'off'}`,
    });
  }

  getSelectionControl() {
    if (!this.hasSelecting) {
      throw new Error('Selection control is not available for hasSelecting: false');
    }

    if (this.kind === 'draggable') {
      throw new Error(`Selection control is not available for kind: ${this.kind}`);
    }

    switch (this.selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent: this.root, directChild: true });
      case 'multiple':
        return new CheckboxComponent({ parent: this.root, directChild: true });
      default:
        throw new Error(`Unknown selectionKind: ${this.selectionKind}`);
    }
  }

  getHandle() {
    this.#requireKind('Handle', 'draggable');

    return this.root.locator(':scope > [data-component="lx-drop-down-menu"] .lx-handle');
  }

  async getMoveMenu() {
    this.#requireKind('Move menu', 'draggable');

    return DropDownMenuComponent.fromParent(this.root, { directChild: true });
  }

  /**
   * Moves the item with the move menu that a right click on its handle opens, and waits until the
   * item order changes. Grouped lists move an item at the edge of its group into the next group.
   * Only for `kind = 'draggable'`.
   *
   * @param {'first' | 'up' | 'down' | 'last'} direction
   * @param {{ timeout?: number }} [options]
   */
  async move(direction, { timeout } = {}) {
    this.#requireKind('move', 'draggable');

    if (!MOVE_DIRECTIONS.includes(direction)) {
      throw new Error(`Unknown move direction: ${direction}`);
    }

    const message = `ListItem "${this.id}" did not move ${direction}`;
    const order = () =>
      this.parentRoot
        .locator('[data-container="list-item"] > .lx-list-item-wrapper')
        .evaluateAll((wrappers) => wrappers.map((wrapper) => wrapper.id).join('\n'));
    const before = await order();
    const menu = await this.getMoveMenu();

    await menu.clickAction({ id: `move-${direction}` }, { timeout });
    await retry(
      async () => {
        if ((await order()) === before) {
          throw new Error('the item order did not change; the item may already be at that end');
        }
      },
      { timeout, message }
    );
  }

  /**
   * Opens the item's children and waits until they are shown. In the wide layout the children
   * expand in place; in the narrow layout (`max-width: 800px`) the item opens as the next level,
   * with the item as the parent row. Waits while the children load, and rejects when they fail to
   * load (use `getReloadButton()`). Only for `kind = 'treelist'`.
   *
   * @param {{ timeout?: number }} [options]
   */
  async expand(options) {
    await this.#setExpanded(true, options);
  }

  /**
   * Hides the item's children: in the wide layout it collapses them, in the narrow layout it goes
   * back from the item's level to its parent's. Only for `kind = 'treelist'`.
   *
   * @param {{ timeout?: number }} [options]
   */
  async collapse(options) {
    await this.#setExpanded(false, options);
  }

  /**
   * @param {boolean} expanded
   * @param {{ timeout?: number }} [options]
   */
  async #setExpanded(expanded, { timeout } = {}) {
    this.#requireKind(expanded ? 'expand' : 'collapse', 'treelist');

    const message = `ListItem "${this.id}" did not ${expanded ? 'expand' : 'collapse'}`;
    let narrow;

    try {
      narrow = await this.root.evaluate(
        (el) => el.closest('.tree-list-small') !== null,
        undefined,
        { timeout: timeout ?? DEFAULT_ACTION_TIMEOUT }
      );
    } catch (error) {
      throw new Error(`${message}: the item was not found`, { cause: error });
    }

    // Narrow: the opened item is the parent row. Wide: the children render next to the item row.
    const shown = narrow
      ? this.parentRoot.locator(
          `.tree-item-small-parent > [data-container="list-item"] > .lx-list-item-wrapper[id="${this.domId}"]`
        )
      : this.root.locator('xpath=../..').locator(':scope > .tree-item').first();
    const loader = this.getLoader().getRoot();
    const button = this.getExpandButton().getRoot();
    // Wide: the toggle's label switches between expand and collapse. Narrow: the item's button
    // becomes the back button once its level opens. Either way the click took effect, and a
    // second click would undo it while the children are still rendering.
    const signature = () =>
      button.evaluate((el) => `${el.id}|${el.getAttribute('aria-label')}`, undefined, {
        timeout: ATTEMPT_TIMEOUT,
      });
    const before = (await button.count()) > 0 ? await signature() : null;

    await retry(
      async () => {
        if ((await shown.count()) > 0 === expanded) {
          return;
        }

        if ((await loader.count()) > 0) {
          throw new Error('the children are loading');
        }

        if (expanded && (await this.getReloadButton().getRoot().isVisible())) {
          throw finalError('the children failed to load, use getReloadButton()');
        }

        if ((await button.count()) === 0) {
          throw finalError(
            expanded ? 'the item has no children' : 'the item is not the opened level'
          );
        }

        if (await button.isDisabled()) {
          throw finalError('the item is disabled');
        }

        if ((await signature()) === before) {
          await clickElement(button);
        }

        throw new Error(
          expanded ? 'the children are not shown yet' : 'the children are still shown'
        );
      },
      { timeout, message }
    );
  }

  // Wide layout: chevron that expands the children in place. Narrow layout: arrow that opens the
  // children as the next level. Not rendered for items without children or in client search.
  getExpandButton() {
    this.#requireKind('Expand button', 'treelist');

    const row = this.root.locator('xpath=..');

    return new ButtonComponent({ parent: row, directChild: true });
  }

  getReloadButton() {
    this.#requireKind('Reload button', 'treelist');

    return new ButtonComponent({ parent: this.parentRoot, id: `${this.domId}-reload` });
  }

  getLoadingError() {
    this.#requireKind('Loading error', 'treelist');

    return this.parentRoot.locator(
      `.tree-item-invalid:has([id="${this.domId}-reload"]) > .invalid-text`
    );
  }
}
