import { BaseComponent } from './BaseComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { RowComponent } from './RowComponent.js';
import { getOwnActionButton } from './helpers/actionButton.js';
import { clickAction, setActionChecked } from './helpers/actions.js';

export class SectionComponent extends BaseComponent {
  static component = 'lx-section';

  getHeader() {
    return this.root.locator(':scope > header');
  }

  getLabel() {
    return this.getHeader().locator('.heading-3');
  }

  getDescription() {
    return this.getHeader().locator('.lx-description');
  }

  // A single action renders as a button, more of them go into the actions menu
  getActionButton({ id }) {
    return getOwnActionButton({ parent: this.getHeader(), ownerId: this.id, id });
  }

  async getActionsMenu() {
    return DropDownMenuComponent.fromParent(this.getHeader());
  }

  // getActionsMenu() reads the menu id from the DOM, so it is called only for a rendered menu
  async #actionMenus() {
    return (await this.getHeader().locator('[data-component="lx-drop-down-menu"]').count()) > 0
      ? [await this.getActionsMenu()]
      : [];
  }

  /**
   * Clicks the action with this action id, as a button or in the actions menu, wherever the
   * component renders it. Rejects for a toggle action, which `setActionChecked` switches.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, { timeout } = {}) {
    await clickAction({
      button: this.getActionButton({ id }).getRoot(),
      getMenus: () => this.#actionMenus(),
      id,
      timeout,
      message: `SectionComponent "${await this.getId()}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off in the actions
   * menu. Actions shown as buttons render a toggle action as a button.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, { timeout } = {}) {
    await setActionChecked({
      button: this.getActionButton({ id }).getRoot(),
      getMenus: () => this.#actionMenus(),
      id,
      checked,
      timeout,
      message: `SectionComponent "${await this.getId()}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }

  getRows() {
    return this.root.locator('[data-component="lx-row"]');
  }

  // By n, the row id is read first, because RowComponent builds its action ids from it
  async getRow({ id = null, n = null } = {}) {
    if (id) {
      return new RowComponent({ parent: this.root, id });
    }

    if (typeof n === 'number') {
      const rowId = await this.getRows().nth(n).getAttribute('data-id');
      return new RowComponent({ parent: this.root, id: rowId });
    }

    throw new Error('getRow requires id or n');
  }
}
