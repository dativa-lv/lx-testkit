/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { CheckboxComponent } from '../CheckboxComponent.js';
import { DataBlockComponent } from '../DataBlockComponent.js';
import { DropDownMenuComponent } from '../DropDownMenuComponent.js';
import { RadioButtonComponent } from '../RadioButtonComponent.js';
import { AppendableListItem } from './AppendableListItem.js';
import { clickAction, setActionChecked } from './actions.js';

// One grid row, in either layout
class DataGridRow {
  /** @param {Record<string, any>} options */
  constructor({ root, gridId, hasSelecting, selectionKind, id }) {
    /** @type {Locator} */
    this.root = root;
    this.gridId = gridId;
    this.hasSelecting = hasSelecting;
    this.selectionKind = selectionKind;
    this.id = `${id}`;
  }

  async getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  get selectionControlId() {
    return `select-${this.gridId}-${this.id}`;
  }

  // Not rendered for rows that are not selectable (`selectableAttribute`)
  getSelectionControl() {
    if (!this.hasSelecting) {
      throw new Error('Selection control is not available for hasSelecting: false');
    }

    const id = this.selectionControlId;

    switch (this.selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent: this.root, id });
      case 'multiple':
        return new CheckboxComponent({ parent: this.root, id });
      default:
        throw new Error(`Unknown selectionKind: ${this.selectionKind}`);
    }
  }
}

// A row of the table, shown on wide screens
export class DataGridTableRow extends DataGridRow {
  constructor({ gridRoot, ...rest }) {
    super({
      ...rest,
      root: gridRoot.locator(`.lx-grid-content > [role="row"][id="${rest.gridId}-row-${rest.id}"]`),
    });
  }

  getCells() {
    return this.root.locator(':scope > [role="cell"][data-col-id]');
  }

  getCell({ colId }) {
    return this.root.locator(`:scope > [role="cell"][data-col-id="${colId}"]`);
  }

  // Up to two visible actions render as buttons; with more, only the first one stays a button and
  // the rest go into the actions menu
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.root, id: `${this.gridId}-${this.id}-action-${id}` });
  }

  async getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.root,
      id: `${this.gridId}-${this.id}-actions-menu`,
    });
  }

  /**
   * Clicks the row action with this action id, as a button or in the actions menu, wherever the
   * grid rendered it.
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
      message: `DataGrid "${this.gridId}" row "${this.id}" did not run action "${id}"`,
    });
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off in the row
   * actions menu. Actions shown as buttons render a toggle action as a button.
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
      message: `DataGrid "${this.gridId}" row "${this.id}" did not switch action "${id}" ${
        checked ? 'on' : 'off'
      }`,
    });
  }

  getHeader() {
    throw new Error('Header is not available for layout: table');
  }
}

// An item of the appendable list, shown on narrow screens. Each item is collapsed by default, with
// the cells as form rows in its content and the icon columns gathered in the last row.
export class DataGridListRow extends DataGridRow {
  /** @type {DataBlockComponent} */
  #dataBlock;

  constructor({ listRoot, ...rest }) {
    const item = new AppendableListItem({ parentRoot: listRoot, expandable: true, id: rest.id });

    super({ ...rest, root: item.getRoot() });
    // The data block reads its own id when needed, so it can be built in the constructor
    this.#dataBlock = new DataBlockComponent({ parent: item.getRoot(), directChild: true });
  }

  // The hidden table stays rendered, so the list ids have their own suffix
  get selectionControlId() {
    return `${super.selectionControlId}-responsive`;
  }

  // Cells are the values without their labels, so they read the same as table cells
  #cells(colId = null) {
    const col = colId === null ? '[data-col-id]' : `[data-col-id="${colId}"]`;

    return this.#dataBlock
      .getBody()
      .locator(
        `[data-component="lx-row"]${col} > :is(.lx-vertical, .lx-horizontal), ` +
          `.lx-responsive-grid-icons-row ${col}`
      );
  }

  getCells() {
    return this.#cells();
  }

  getCell({ colId }) {
    return this.#cells(colId);
  }

  // A single visible action renders as a button; with more, every action goes into the actions menu
  getActionButton({ id }) {
    return this.#dataBlock.getActionButton({ id });
  }

  async getActionsMenu() {
    return this.#dataBlock.getActionsMenu();
  }

  /**
   * Clicks the row action with this action id, as a button or in the actions menu, wherever the
   * grid rendered it.
   *
   * @param {{ id: string }} action
   * @param {{ timeout?: number }} [options]
   */
  async clickAction({ id }, options) {
    await this.#dataBlock.clickAction({ id }, options);
  }

  /**
   * Switches the toggle action (`kind: 'toggle'`) with this action id on or off in the row
   * actions menu. A single visible action renders as a button.
   *
   * @param {{ id: string }} action
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setActionChecked({ id }, checked, options) {
    await this.#dataBlock.setActionChecked({ id }, checked, options);
  }

  // Expands the row (carries `aria-expanded`)
  getHeader() {
    return this.#dataBlock.getHeader();
  }
}
