import { ButtonComponent } from '../ButtonComponent.js';
import { CheckboxComponent } from '../CheckboxComponent.js';
import { DropDownMenuComponent } from '../DropDownMenuComponent.js';
import { RadioButtonComponent } from '../RadioButtonComponent.js';

// One row of the table layout. Row element ids (`row-<rowId>`) are not unique across grids, so the
// row is always looked up inside its own grid.
export class DataGridRow {
  constructor({ parentRoot, gridId, hasSelecting, selectionKind, id }) {
    if (id == null) {
      throw new Error('DataGridRow requires id');
    }

    this.parentRoot = parentRoot;
    this.gridId = gridId;
    this.hasSelecting = hasSelecting;
    this.selectionKind = selectionKind;
    this.id = `${id}`;
    this.root = parentRoot.locator(`.lx-grid-content > [role="row"][id="row-${this.id}"]`);
  }

  getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  getCells() {
    return this.root.locator(':scope > [role="cell"][data-col-id]');
  }

  getCell({ colId }) {
    return this.root.locator(`:scope > [role="cell"][data-col-id="${colId}"]`);
  }

  // Not rendered for rows that are not selectable (`selectableAttribute`)
  getSelectionControl() {
    if (!this.hasSelecting) {
      throw new Error('Selection control is not available for hasSelecting: false');
    }

    const parent = this.root.locator(':scope > .lx-cell-selector');
    const id = `select-${this.gridId}-${this.id}`;

    switch (this.selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent, id });
      case 'multiple':
        return new CheckboxComponent({ parent, id });
      default:
        throw new Error(`Unknown selectionKind: ${this.selectionKind}`);
    }
  }

  // Up to two visible actions render as buttons; with more, only the first one stays a button and
  // the rest go into the actions menu
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.root, id: `${this.gridId}-${this.id}-action-${id}` });
  }

  getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.root,
      id: `${this.gridId}-${this.id}-actions-menu`,
    });
  }
}
