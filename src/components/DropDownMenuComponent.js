import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { ToggleComponent } from './ToggleComponent.js';
import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickElement,
  clickInPage,
  readAttribute,
  retry,
  setCheckedState,
} from './helpers/actions.js';
import { isTouchOnly } from './helpers/touch.js';

export class DropDownMenuComponent extends BaseComponent {
  static component = 'lx-drop-down-menu';

  // The element to click and focus; carries `aria-expanded`
  getToggler() {
    return this.root.locator('.lx-dropdown-toggler').first();
  }

  // The button in the toggler: the `mainButton`, or the one in the default slot. It holds the
  // label, icon and disabled state. Some menus render one button per viewport width and show one
  // of them, so only the visible one is matched.
  getTogglerButton() {
    return new ButtonComponent({ parent: this.getToggler(), directChild: true, visibleOnly: true });
  }

  #panelId() {
    if (!this.id) {
      throw new Error('DropDownMenuComponent requires id to locate its panel');
    }

    return `${this.id}-panel`;
  }

  // Teleported to #poppers, outside the root
  getPanel() {
    return this.root.page().locator(`#poppers [id="${this.#panelId()}"]`);
  }

  getPopper() {
    return this.root.page().locator(`#poppers .popper:has([id="${this.#panelId()}"])`);
  }

  getActionButtons() {
    return this.getPanel().locator('.lx-dropdown-menu-button [data-component="lx-button"]');
  }

  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.getPanel(), id: `${this.id}-action-${id}` });
  }

  getActionToggle({ id }) {
    return new ToggleComponent({ parent: this.getPanel(), id: `${this.id}-action-${id}` });
  }

  getGroupLabel({ groupId }) {
    return this.getPanel().locator(
      `.lx-dropdown-menu-group .lx-label[id="${this.id}-${groupId}-group"]`
    );
  }

  // Missing when the menu has no actions and no panel slot
  getPanelContent() {
    return this.getPanel().locator('.lx-dropdown-panel');
  }

  /**
   * Whether the panel renders the action with this action id, read from the menu's state, so the
   * menu does not need to be open.
   *
   * @param {{ id: string }} action
   * @returns {Promise<boolean>}
   */
  async hasAction({ id }) {
    const { actionIds = [] } = await this.getState();

    return actionIds.includes(id);
  }

  async #isOpen() {
    return (await readAttribute(this.getToggler(), 'aria-expanded')) === 'true';
  }

  // Menus toggle on a left click, or on a right click with `triggerClick="right"`. The DOM does not
  // say which, so attempts alternate: a click of the other kind does nothing.
  async #clickToggler(attempt) {
    const toggler = this.getToggler();

    if (attempt % 2 === 0) {
      await clickElement(toggler);
      return;
    }

    if (!(await isTouchOnly(toggler.page()))) {
      await clickElement(toggler, { button: 'right' });
      return;
    }

    await toggler.evaluate((el) => {
      el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    });
  }

  /**
   * Opens the menu, if it is not open yet, and waits for its panel.
   *
   * @param {{ timeout?: number }} [options]
   */
  async open({ timeout } = {}) {
    if (!this.id) return (await this.withId()).open({ timeout });

    const disabled = await readAttribute(this.getToggler(), 'aria-disabled', {
      timeout: timeout ?? DEFAULT_ACTION_TIMEOUT,
    });

    if (disabled === 'true') {
      throw new Error(`DropDownMenuComponent "${await this.getId()}" is disabled`);
    }

    let attempt = 0;

    await retry(
      async () => {
        if (!(await this.#isOpen())) {
          await this.#clickToggler(attempt);
          attempt += 1;
        }

        await this.getPanel().waitFor({ timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message: `DropDownMenuComponent "${await this.getId()}" did not open` }
    );
  }

  /**
   * Closes the menu, if it is open, and waits until its panel is gone.
   *
   * @param {{ timeout?: number }} [options]
   */
  async close({ timeout } = {}) {
    if (!this.id) return (await this.withId()).close({ timeout });

    let attempt = 0;

    await retry(
      async () => {
        if (await this.#isOpen()) {
          await this.#clickToggler(attempt);
          attempt += 1;
        }

        await this.getPanel().waitFor({ state: 'detached', timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message: `DropDownMenuComponent "${await this.getId()}" did not close` }
    );
  }

  /**
   * Opens the menu, clicks the action button with this action id and waits until the menu
   * closes, as it does after an action. The click is sent in the page, because the tooltips of
   * neighboring actions can cover the button.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, { timeout } = {}) {
    if (!this.id) return (await this.withId()).clickAction({ id }, { timeout });

    await this.open({ timeout });

    const button = this.getActionButton({ id }).getRoot();
    const message = `DropDownMenuComponent "${await this.getId()}" did not run action "${id}"`;

    try {
      await button.waitFor({ timeout: ATTEMPT_TIMEOUT });
    } catch (error) {
      if ((await this.getActionToggle({ id }).getRoot().count()) > 0) {
        throw new Error(`${message}: the action is a toggle, use setActionChecked()`, {
          cause: error,
        });
      }

      throw new Error(`${message}: the action is not in the menu`, { cause: error });
    }

    if (await button.isDisabled()) {
      throw new Error(`${message}: the action is disabled`);
    }

    await clickInPage(button, { timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
    await retry(() => this.getPanel().waitFor({ state: 'detached', timeout: ATTEMPT_TIMEOUT }), {
      timeout,
      message,
    });
  }

  /**
   * Opens the menu, switches the toggle action (`kind: 'toggle'`) with this action id on or off
   * and closes the menu, which stays open after a toggle switches. Does not click the toggle when
   * it already has that state. The toggle is clicked in the page, because the tooltips of
   * neighboring actions can cover it.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, { timeout } = {}) {
    if (!this.id) return (await this.withId()).setActionChecked({ id }, checked, { timeout });

    await this.open({ timeout });

    const toggle = this.getActionToggle({ id });
    const message = `DropDownMenuComponent "${await this.getId()}" did not switch action "${id}" ${
      checked ? 'on' : 'off'
    }`;

    try {
      await toggle.getRoot().waitFor({ timeout: ATTEMPT_TIMEOUT });
    } catch (error) {
      if ((await this.getActionButton({ id }).getRoot().count()) > 0) {
        throw new Error(`${message}: the action is not a toggle, use clickAction()`, {
          cause: error,
        });
      }

      throw new Error(`${message}: the action is not in the menu`, { cause: error });
    }

    await setCheckedState({
      input: toggle.getInput(),
      target: toggle.getLabelWrapper(),
      checked,
      timeout,
      message,
      inPage: true,
    });
    await this.close({ timeout });
  }
}
