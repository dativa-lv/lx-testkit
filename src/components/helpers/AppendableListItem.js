/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';
import { DataBlockComponent } from '../DataBlockComponent.js';
import { FormComponent } from '../FormComponent.js';

const REMOVE_ACTION_ID = 'appendableListDelete';

// `id` is the item `idAttribute` value. `n` is the item position in the list; every rendered item
// carries it in `data-index`, so it also works when virtualization renders only part of the list.
export class AppendableListItem {
  constructor({ parentRoot, expandable, id = null, n = null }) {
    if (id === null && typeof n !== 'number') {
      throw new Error('AppendableListItem requires id or n');
    }

    /** @type {Locator} */
    this.parentRoot = parentRoot;
    this.expandable = expandable;
    /** @type {Locator} */
    this.root = parentRoot.locator(
      id === null
        ? `.lx-appendable-list-item[data-index="${n}"]`
        : `.lx-appendable-list-item:is([data-id="${id}"], [id="${id}"])`
    );
  }

  getRoot() {
    return this.root;
  }

  // With `expandable`, a data block with the item form in its body; otherwise the item form. The
  // form holds the rows of the `customItem` slot. Both have generated ids, which their getters need.
  async getContent() {
    const Content = this.expandable ? DataBlockComponent : FormComponent;

    return Content.fromParent(this.root, { directChild: true });
  }

  // With `expandable`, the remove action is a button only while it is the only action, otherwise
  // it is in the data block actions menu
  getRemoveButton() {
    return this.expandable
      ? new DataBlockComponent({ parent: this.root, directChild: true }).getActionButton({
          id: REMOVE_ACTION_ID,
        })
      : new ButtonComponent({ parent: this.root.locator('.appendable-list-remove') });
  }
}
