import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { ToggleComponent } from './ToggleComponent.js';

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
    return new ButtonComponent({ parent: this.getPanel(), id });
  }

  getActionToggle({ id }) {
    return new ToggleComponent({ parent: this.getPanel(), id });
  }

  getGroupLabel({ groupId }) {
    return this.getPanel().locator(`.lx-dropdown-menu-group .lx-label[id="${groupId}-group"]`);
  }

  // Missing when the menu has no actions and no panel slot
  getPanelContent() {
    return this.getPanel().locator('.lx-dropdown-panel');
  }
}
