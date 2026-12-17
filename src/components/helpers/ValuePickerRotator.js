/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { DropDownMenuComponent } from '../DropDownMenuComponent.js';
import { IconComponent } from '../IconComponent.js';
import { ATTEMPT_TIMEOUT, clickElement, matching, readAttribute, retry } from './actions.js';
import { isTouchOnly } from './touch.js';

// Covers the rotator variant. Left click (or Space / Enter) rotates to the next item, right click
// opens a drop down menu with every item. The menu panel is teleported to #poppers, so panel
// lookups go through DropDownMenuComponent.
export class ValuePickerRotator {
  constructor({ parentRoot, id, menuId }) {
    /** @type {Locator} */
    this.parentRoot = parentRoot;
    this.id = id;
    /** @type {Locator} */
    this.root = parentRoot.locator(`.lx-rotator[id="${id}"]`);
    this.menu = new DropDownMenuComponent({ parent: this.root, id: menuId });
  }

  async getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  getMenu() {
    return this.menu;
  }

  getInputWrapper() {
    return this.root.locator('.lx-rotator-dropdown-wrapper');
  }

  getInputArea() {
    return this.root.locator('.lx-rotator-set');
  }

  // Previous, current and next items; leaving items are skipped while the rotate transition runs
  getItems() {
    return this.getInputArea().locator('.lx-rotator-tag:not(.rotator-leave-active)');
  }

  getCurrentItem() {
    return this.getItems().nth(1);
  }

  getRotatorIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-input-icon-wrapper') });
  }

  getPopper() {
    return this.menu.getPopper();
  }

  getPanel() {
    return this.menu.getPanel();
  }

  getMenuItems() {
    return this.getPanel().locator('[data-component="lx-button"]');
  }

  getMenuItem({ id = null, n = null } = {}) {
    if (!id && typeof n !== 'number') {
      throw new Error('ValuePickerRotator.getMenuItem requires id or n');
    }

    if (id) {
      return new ButtonComponent({ parent: this.getPanel(), id: `${id}-item-button` });
    }

    const button = new ButtonComponent({ parent: this.getPanel() });
    button.root = button.root.nth(n);

    return button;
  }

  async rotate() {
    await this.getInputWrapper().click();
  }

  // Touch-only devices have no right click, so the menu gets the contextmenu event in the page
  async #rightClick() {
    const wrapper = this.getInputWrapper();

    if (!(await isTouchOnly(wrapper.page()))) {
      await wrapper.click({ button: 'right' });
      return;
    }

    await wrapper.evaluate((el) => {
      el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    });
  }

  async open() {
    if ((await readAttribute(this.menu.getToggler(), 'aria-expanded')) !== 'true') {
      await this.#rightClick();
    }

    await this.getPanel().waitFor();
  }

  async close() {
    if ((await readAttribute(this.menu.getToggler(), 'aria-expanded')) === 'true') {
      await this.#rightClick();
    }

    await this.getPanel().waitFor({ state: 'detached' });
  }

  /**
   * Selects an item through the right click menu and waits until the rotator shows it. Rotating
   * would step through every item in between, and each step changes the value.
   *
   * @param {{ id?: string, n?: number }} item
   * @param {{ timeout?: number }} [options]
   */
  async select({ id = null, n = null } = {}, { timeout } = {}) {
    const button = this.getMenuItem({ id, n }).getRoot();

    await this.open();

    // Menu item buttons carry the id `<valueId>-item-button`, rotator items `<pickerId>-item-<valueId>`
    const buttonId = await button.getAttribute('id');
    const valueId = buttonId.slice(0, -'-item-button'.length);
    const shownItem = matching(this.getCurrentItem(), `[id="${this.id}-item-${valueId}"]`);

    await retry(
      async () => {
        if (await shownItem.isVisible()) {
          return;
        }

        await this.open();
        await clickElement(button);
        await shownItem.waitFor({ timeout: ATTEMPT_TIMEOUT });
      },
      {
        timeout,
        message: `ValuePickerRotator "${this.id}" did not select ${JSON.stringify({ id, n })}`,
      }
    );

    await this.close();
  }
}
