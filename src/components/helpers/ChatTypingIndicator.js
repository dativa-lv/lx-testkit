/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { DropDownMenuComponent } from '../DropDownMenuComponent.js';
import { clickAction, setActionChecked } from './actions.js';

// Shown after the messages while `typing` is on
export class ChatTypingIndicator {
  constructor({ parentRoot, chatId }) {
    /** @type {Locator} */
    this.root = parentRoot.locator(`[id="${chatId}-typing"]`);
    this.itemId = `${chatId}-typing-item`;
  }

  getRoot() {
    return this.root;
  }

  // The `typingUsers` names with the status text
  getStatusText() {
    return this.root.locator('.lx-chat-status-text');
  }

  // One `typingActionDefinitions` action renders as a button, more of them go into the actions menu
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.root, id: `${this.itemId}-action-${id}` });
  }

  async getActionsMenu() {
    return DropDownMenuComponent.fromParent(this.root.locator('.lx-list-item-actions'));
  }

  // getActionsMenu() reads the menu id from the DOM, so it is called only for a rendered menu
  async #actionMenus() {
    return (await this.root
      .locator('.lx-list-item-actions [data-component="lx-drop-down-menu"]')
      .count()) > 0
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
      message: `ChatTypingIndicator did not run action "${id}"`,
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
      message: `ChatTypingIndicator did not switch action "${id}" ${checked ? 'on' : 'off'}`,
    });
  }
}
