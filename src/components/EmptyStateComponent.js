import { BaseComponent } from './BaseComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { IconComponent } from './IconComponent.js';
import { getOwnActionButton } from './helpers/actionButton.js';
import { clickAction, setActionChecked } from './helpers/actions.js';

export class EmptyStateComponent extends BaseComponent {
  static component = 'lx-empty-state';

  get #data() {
    return this.root.locator(':scope > .lx-empty-state-data');
  }

  getIcon() {
    return new IconComponent({ parent: this.#data, directChild: true });
  }

  getLabel() {
    return this.#data.locator(':scope > .lx-primary');
  }

  getDescription() {
    return this.#data.locator(':scope > .lx-secondary');
  }

  // Up to three actions render as buttons, more of them go into the actions menu
  getActionButton({ id }) {
    return getOwnActionButton({
      parent: this.#data.locator('.lx-empty-state-buttons'),
      ownerId: this.id,
      id,
    });
  }

  async getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.#data,
      id: `${await this.getId()}-actions-menu`,
    });
  }

  async #actionMenus() {
    return [await this.getActionsMenu()];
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
      message: `EmptyStateComponent "${await this.getId()}" did not run action "${id}"`,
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
      message: `EmptyStateComponent "${await this.getId()}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }
}
