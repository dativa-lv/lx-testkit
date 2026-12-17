import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { ToggleComponent } from './ToggleComponent.js';
import { clickAction, setActionChecked } from './helpers/actions.js';

export class RowComponent extends BaseComponent {
  static component = 'lx-row';

  getHeader() {
    return this.root.locator(':scope > .lx-row-header');
  }

  getLabel() {
    return this.getHeader().locator('label');
  }

  getRequiredText() {
    return this.getLabel().locator('.lx-required');
  }

  getRequiredAsterisk() {
    return this.getLabel().locator('.lx-required-asterisk');
  }

  getOptionalText() {
    return this.getLabel().locator('.lx-optional');
  }

  getContent() {
    return this.root.locator(':scope > :is(.lx-vertical, .lx-horizontal)');
  }

  // A single action renders as a button, or as a toggle, more of them go into the actions menu
  async getActionButton({ id }) {
    return new ButtonComponent({
      parent: this.getHeader(),
      id: `${await this.getId()}-action-${id}`,
    });
  }

  async getActionToggle({ id }) {
    return new ToggleComponent({
      parent: this.getHeader(),
      id: `${await this.getId()}-action-${id}`,
    });
  }

  async getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.getHeader(),
      id: `${await this.getId()}-actions-menu`,
    });
  }

  /**
   * Clicks the action with this action id: the button shown for a single action, or the action in
   * the actions menu. Rejects for a toggle action, which `setActionChecked` switches.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, { timeout } = {}) {
    await clickAction({
      toggle: await this.getActionToggle({ id }),
      button: (await this.getActionButton({ id })).getRoot(),
      getMenus: async () => [await this.getActionsMenu()],
      id,
      timeout,
      message: `RowComponent "${await this.getId()}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off, as the toggle
   * shown for a single action or in the actions menu.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, { timeout } = {}) {
    await setActionChecked({
      toggle: await this.getActionToggle({ id }),
      button: (await this.getActionButton({ id })).getRoot(),
      getMenus: async () => [await this.getActionsMenu()],
      id,
      checked,
      timeout,
      message: `RowComponent "${await this.getId()}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }
}
