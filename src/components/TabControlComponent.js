import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { ValuePickerComponent } from './ValuePickerComponent.js';
import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickInPage,
  matching,
  readAttribute,
  retry,
} from './helpers/actions.js';

export class TabControlComponent extends BaseComponent {
  static component = 'lx-tab-control';

  getItems() {
    return this.root.locator('.lx-tab-container > .lx-tab');
  }

  getItem({ id = null, n = null } = {}) {
    if (id) {
      return this.root.locator(`[id="${this.id}-tab-${id}"]`);
    }

    if (typeof n === 'number') {
      return this.getItems().nth(n);
    }

    throw new Error('getItem requires id or n');
  }

  getSelectedItem() {
    return this.root.locator('.lx-tab-container > .lx-tab.lx-selected');
  }

  getPreviousButton() {
    return new ButtonComponent({ parent: this.root, id: `${this.id}-prev-button` });
  }

  getNextButton() {
    return new ButtonComponent({ parent: this.root, id: `${this.id}-next-button` });
  }

  // Replaces the tabs on narrow viewports, only when the tabs have no icons
  getDropdown() {
    return new ValuePickerComponent({ parent: this.root, id: `${this.id}-dropdown` });
  }

  /**
   * Selects a tab and waits until it is the selected one. Narrow viewports replace tabs without
   * icons with a dropdown (CSS shows one of them), so the tab is picked in whichever is shown.
   *
   * @param {{ id?: string, n?: number }} tab
   * @param {{ timeout?: number }} [options]
   */
  async select({ id = null, n = null } = {}, { timeout } = {}) {
    if (!id && typeof n !== 'number') {
      throw new Error('select requires id or n');
    }

    // Read from the root for a tab control built with `{ parent }` alone
    const tabControlId = await this.getId();
    const tab = id
      ? this.root.locator(`[id="${tabControlId}-tab-${id}"]`)
      : this.getItems().nth(n);
    const message = `TabControlComponent "${tabControlId}" did not select ${
      JSON.stringify({ id, n })
    }`;

    try {
      await tab.waitFor({ state: 'attached', timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
    } catch (error) {
      throw new Error(`${message}: the tab was not found`, { cause: error });
    }

    const selected = matching(tab, '.lx-selected');

    if ((await selected.count()) > 0) {
      return;
    }

    if (await tab.isVisible()) {
      await retry(
        async () => {
          if ((await selected.count()) > 0) {
            return;
          }

          // A sticky form header can cover the tabs, so the click is dispatched in the page
          await clickInPage(tab);
          await selected.waitFor({ state: 'attached', timeout: ATTEMPT_TIMEOUT });
        },
        { timeout, message }
      );
      return;
    }

    const dropdown = new ValuePickerComponent({
      parent: this.root,
      id: `${tabControlId}-dropdown`,
    });

    if (!(await dropdown.getRoot().isVisible())) {
      throw new Error(`${message}: neither the tab nor the dropdown is shown`);
    }

    // The dropdown items are the tabs, so a tab's id is its item id
    const tabId = (await readAttribute(tab, 'id')).slice(`${tabControlId}-tab-`.length);

    await dropdown.select({ id: tabId }, { timeout });
    await selected.waitFor({ state: 'attached', timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
  }
}
