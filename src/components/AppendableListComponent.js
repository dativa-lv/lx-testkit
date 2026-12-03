import { BaseComponent } from './BaseComponent.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { AppendableListItem } from './helpers/AppendableListItem.js';

export class AppendableListComponent extends BaseComponent {
  static component = 'lx-appendable-list';

  // The element with `role="list"` that holds the items
  getItemsWrapper() {
    return this.root.locator(':scope > .lx-appendable-list');
  }

  // Rendered items only: with virtualization, items outside the scrolled area are not in the DOM
  getItems() {
    return this.getItemsWrapper().locator(':scope > .lx-appendable-list-item');
  }

  async getItem({ id = null, n = null } = {}) {
    const { expandable } = await this.getState();

    return new AppendableListItem({ parentRoot: this.root, expandable, id, n });
  }

  getToolbar() {
    return new ToolbarComponent({ parent: this.root });
  }
}
