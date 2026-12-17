import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { CheckboxComponent } from './CheckboxComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { IconComponent } from './IconComponent.js';
import { LoaderComponent } from './LoaderComponent.js';
import { RadioButtonComponent } from './RadioButtonComponent.js';
import {
  DEFAULT_ACTION_TIMEOUT,
  clickAction,
  setActionChecked,
  setExpandedState,
} from './helpers/actions.js';

// Every inner part is looked up through direct children, so data blocks nested in the content
// of another data block are not matched
export class DataBlockComponent extends BaseComponent {
  static component = 'lx-data-block';

  get #block() {
    return this.root.locator(':scope > .lx-data-block');
  }

  get #icons() {
    return this.getHeader().locator(':scope > .lx-icons');
  }

  get #actions() {
    return this.#block.locator(':scope > .additional-buttons');
  }

  // Toggles the block with `expandable` (carries `aria-expanded`). With the `customHeader` slot,
  // it holds the slot content instead of the selection control, icon, name and description.
  getHeader() {
    return this.#block.locator(':scope > header.lx-data-block-header');
  }

  getName() {
    return this.getHeader().locator(':scope > .lx-content > .lx-title');
  }

  getDescription() {
    return this.getHeader().locator(':scope > .lx-content > .lx-secondary');
  }

  // Not rendered while `busy` or with `hasSelecting`
  getIcon() {
    return new IconComponent({ parent: this.#icons, directChild: true });
  }

  // Shown instead of the icon while `busy`
  getLoader() {
    return new LoaderComponent({ parent: this.#icons.locator(':scope > .lx-loader-container') });
  }

  // The chevron with `expandable`, or the invalid icon while `invalid`, which carries the
  // invalidation message as its title
  getIndicationIcon() {
    return new IconComponent({
      parent: this.getHeader().locator(':scope > .lx-indications'),
      directChild: true,
    });
  }

  // Not rendered when the block is not `selectable`
  async getSelectionControl() {
    const { hasSelecting, selectionKind } = await this.getState();

    if (!hasSelecting) {
      throw new Error('Selection control is not available for hasSelecting: false');
    }

    switch (selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent: this.#icons });
      case 'multiple':
        return new CheckboxComponent({ parent: this.#icons });
      default:
        throw new Error(`Unknown selectionKind: ${selectionKind}`);
    }
  }

  // Rendered with exactly one action. Action ids are not scoped by the block id, so the button is
  // looked up inside the block.
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.#actions, id });
  }

  // Rendered with two or more actions. Its `getActionButton({ id })` returns the menu actions by
  // action id.
  async getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.#actions,
      id: `${await this.getId()}-actions-menu`,
    });
  }

  /**
   * Clicks the action with this action id: the button shown for a single action, or the action in
   * the menu that holds two or more.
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
      message: `DataBlockComponent "${await this.getId()}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off in the
   * actions menu. A single action renders as a button, so a toggle action needs two or more
   * actions.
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
      message: `DataBlockComponent "${await this.getId()}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }

  /**
   * Expands or collapses the block with its header (`expandable`) and waits until the header's
   * `aria-expanded` matches. The header is clicked in the page, because its name, icons and
   * selection control cover it.
   *
   * @param {boolean} expanded
   * @param {{ timeout?: number }} [options]
   */
  async setExpanded(expanded, { timeout } = {}) {
    const header = this.getHeader();
    const message = `DataBlockComponent "${await this.getId()}" did not ${
      expanded ? 'expand' : 'collapse'
    }`;
    let state;

    try {
      state = await header.evaluate(
        (el) => ({
          expandable: el.hasAttribute('aria-expanded'),
          disabled: el.closest('.lx-data-block-disabled, .lx-data-block-busy') !== null,
        }),
        undefined,
        { timeout: timeout ?? DEFAULT_ACTION_TIMEOUT }
      );
    } catch (error) {
      throw new Error(`${message}: the header was not found`, { cause: error });
    }

    if (!state.expandable) {
      throw new Error(`${message}: the block is not expandable`);
    }

    if (state.disabled) {
      throw new Error(`${message}: the block is disabled or busy`);
    }

    await setExpandedState({ header, expanded, timeout, message });
  }

  /** @param {{ timeout?: number }} [options] */
  async expand(options) {
    await this.setExpanded(true, options);
  }

  /** @param {{ timeout?: number }} [options] */
  async collapse(options) {
    await this.setExpanded(false, options);
  }

  // Shown while expanded
  getBody() {
    return this.root.locator(':scope > .lx-data-block-content > .lx-main');
  }

  // The `toolbar` slot, shown below the body content
  getFooter() {
    return this.getBody().locator(':scope > footer.lx-button-set');
  }
}
