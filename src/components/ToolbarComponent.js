import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { ToggleComponent } from './ToggleComponent.js';
import { AutoCompleteComponent } from './AutoCompleteComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { clickAction, setActionChecked } from './helpers/actions.js';

const MENU = '[data-component="lx-drop-down-menu"]';

export class ToolbarComponent extends BaseComponent {
  static component = 'lx-toolbar';

  getButton(id) {
    return new ButtonComponent({ parent: this.root, id });
  }

  getToggle(id) {
    return new ToggleComponent({ parent: this.root, id });
  }

  #overflowMenuRoot(toolbarId) {
    return this.root.locator(
      `${MENU}:is([data-id="${toolbarId}-overflow-left-menu"], ` +
        `[data-id="${toolbarId}-overflow-right-menu"])`
    );
  }

  // Holds the actions that do not fit the toolbar width, with the actions of overflowing nested
  // groups among them. It is on the side opposite the default area, and hidden while empty.
  async getOverflowMenu() {
    return DropDownMenuComponent.from(this.#overflowMenuRoot(await this.getId()));
  }

  // The menu of a nested group, shown in the toolbar while it fits, by the id of its parent action
  async getNestedMenu({ id }) {
    return new DropDownMenuComponent({
      parent: this.root,
      id: `${await this.getId()}-action-${id}-menu`,
    });
  }

  // The menus that can hold an action that is not shown in the toolbar itself: the overflow menu,
  // while it is visible, and the menus of the nested groups that fit the toolbar
  async #actionMenus(toolbarId) {
    const overflow = this.#overflowMenuRoot(toolbarId).filter({ visible: true });
    const nestedMenuIds = await this.root
      .locator(`${MENU}[data-id^="${toolbarId}-action-"][data-id$="-menu"]`)
      .evaluateAll((elements) => elements.map((el) => el.getAttribute('data-id')));

    return [
      ...((await overflow.count()) > 0 ? [await DropDownMenuComponent.from(overflow)] : []),
      ...nestedMenuIds.map((id) => new DropDownMenuComponent({ parent: this.root, id })),
    ];
  }

  /**
   * Clicks the action with this action id wherever the toolbar shows it at the current width: as a
   * button in the toolbar, in the menu of its nested group or in the overflow menu. Rejects for a
   * toggle action, which `setActionChecked` switches.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, { timeout } = {}) {
    const toolbarId = await this.getId();
    const actionId = `${toolbarId}-action-${id}`;

    await clickAction({
      toggle: new ToggleComponent({ parent: this.root, id: actionId }),
      button: new ButtonComponent({ parent: this.root, id: actionId }).getRoot(),
      getMenus: () => this.#actionMenus(toolbarId),
      id,
      timeout,
      message: `ToolbarComponent "${toolbarId}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off wherever the
   * toolbar shows it at the current width: in the toolbar, in the menu of its nested group or in
   * the overflow menu.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, { timeout } = {}) {
    const toolbarId = await this.getId();
    const actionId = `${toolbarId}-action-${id}`;

    await setActionChecked({
      toggle: new ToggleComponent({ parent: this.root, id: actionId }),
      button: new ButtonComponent({ parent: this.root, id: actionId }).getRoot(),
      getMenus: () => this.#actionMenus(toolbarId),
      id,
      checked,
      timeout,
      message: `ToolbarComponent "${toolbarId}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }

  // Rendered with `hasSelectAll`
  async getSelectAllButton() {
    return new ButtonComponent({
      parent: this.root,
      id: `${await this.getId()}-select-all`,
    });
  }

  async getSearchWrapper() {
    const { searchMode } = await this.getState();
    const id = await this.getId();

    const rootBySearchMode = {
      default: '.lx-toolbar-search',
      compact: '.toolbar-search',
    };

    const rootSelector = rootBySearchMode[searchMode];

    if (!rootSelector) {
      throw new Error(`Unknown searchMode: ${searchMode}`);
    }

    const root = this.root.locator(rootSelector);
    const input = new AutoCompleteComponent({
      page: this.page,
      parent: root,
      id: `${id}-search-input`,
    });

    return {
      getRoot: () => root,
      getInput: () => input,
      getClearButton: async () => input.getClearButton(),
      getExpandButton: () =>
        new ButtonComponent({ parent: this.root, id: `${id}-search-toggle-button` }),
    };
  }
}
