/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { ExpanderComponent } from '../ExpanderComponent.js';
import { ListItem, readItemId } from './ListItem.js';

// One `groupDefinitions` entry, rendered as an expander that holds the group items
export class ListGroup {
  constructor({ parentRoot, listId, kind, hasSelecting, selectionKind, id = null }) {
    if (id === null) {
      throw new Error('ListGroup requires id');
    }

    this.listId = listId;
    this.kind = kind;
    this.hasSelecting = hasSelecting;
    this.selectionKind = selectionKind;
    this.id = `${id}`;
    this.expander = new ExpanderComponent({ parent: parentRoot, id: `${listId}-${this.id}-group` });
    /** @type {Locator} */
    this.root = this.expander.getRoot();
  }

  async getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  getExpander() {
    return this.expander;
  }

  // Selects or clears the whole group (multiple selection only)
  getSelectButton() {
    return new ButtonComponent({
      parent: this.root.locator(':scope > .lx-expander-head .lx-expander-head-actions'),
      id: `${this.listId}-${this.id}-group-action-select-group`,
    });
  }

  getItems() {
    return this.expander.getBody().locator('[data-container="list-item"]');
  }

  async getItem({ id = null, n = null } = {}) {
    if (id === null && typeof n !== 'number') {
      throw new Error('ListGroup.getItem requires id or n');
    }

    const itemId = id ?? (await readItemId(this.getItems().nth(n), this.listId));

    return new ListItem({
      parentRoot: this.expander.getBody(),
      listId: this.listId,
      kind: this.kind,
      hasSelecting: this.hasSelecting,
      selectionKind: this.selectionKind,
      id: itemId,
    });
  }
}
