import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { LoaderComponent } from './LoaderComponent.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { EmptyStateComponent } from './EmptyStateComponent.js';
import { SkipLinkComponent } from './SkipLinkComponent.js';
import { ListGroup } from './helpers/ListGroup.js';
import { ListItem, readItemId } from './helpers/ListItem.js';
import { DEFAULT_ACTION_TIMEOUT } from './helpers/actions.js';
import { revealInView, scrollUntilRendered } from './helpers/scroll.js';

export class ListComponent extends BaseComponent {
  static component = 'lx-list';

  getItems() {
    return this.root.locator('[data-container="list-item"]');
  }

  async getItem({ id = null, n = null } = {}) {
    if (id === null && typeof n !== 'number') {
      throw new Error('ListItem requires id or n');
    }

    const { kind, hasSelecting, selectionKind } = await this.getState();
    const listId = await this.getId();
    const itemId = id ?? (await readItemId(this.getItems().nth(n), listId));

    return new ListItem({
      parentRoot: this.root,
      listId,
      kind,
      hasSelecting,
      selectionKind,
      id: itemId,
    });
  }

  /**
   * Scrolls the item into view and returns it. A virtualized list (`state.virtualized`) renders
   * only the items around the viewport: by index it scrolls to the item's estimated position, by id
   * it scrolls down from the top until the item renders.
   *
   * @param {{ id?: string, n?: number }} item
   * @param {{ timeout?: number }} [options]
   */
  async scrollToItem({ id = null, n = null } = {}, { timeout = DEFAULT_ACTION_TIMEOUT } = {}) {
    if (id === null && typeof n !== 'number') {
      throw new Error('scrollToItem requires id or n');
    }

    const { virtualized } = await this.getState();
    const items = this.getItems();
    const message = `ListComponent "${await this.getId()}" could not scroll to ${
      JSON.stringify({ id, n })
    }`;
    let target;

    if (id !== null) {
      target = (await this.getItem({ id })).getRoot();
    } else {
      target = virtualized
        ? items.and(this.root.page().locator(`[data-index="${n}"]`))
        : items.nth(n);
    }

    if (virtualized) {
      await scrollUntilRendered({
        content: this.root.locator('ul.lx-list-default').first(),
        target,
        index: n,
        missing: 'the item is not in the list',
        timeout,
        message,
      });
    }

    await revealInView({ target, missing: 'the item is not in the list', timeout, message });

    return this.getItem({ id: id ?? (await readItemId(target, await this.getId())) });
  }

  getGroups() {
    return this.root.locator('[data-component="lx-expander"]');
  }

  async getGroup({ id }) {
    const { kind, hasGroups, hasSelecting, selectionKind } = await this.getState();

    if (!hasGroups) {
      throw new Error('Group is not available for hasGroups: false');
    }

    const listId = await this.getId();

    return new ListGroup({ parentRoot: this.root, listId, kind, hasSelecting, selectionKind, id });
  }

  async getToolbar() {
    return new ToolbarComponent({
      parent: this.root,
      id: `${await this.getId()}-toolbar`,
    });
  }

  getSelectionStatus() {
    return this.root.locator('.lx-selection-status');
  }

  // Wide lists show the selection actions as buttons, narrow ones (`.is-narrow`) in a menu
  async getSelectionActionButton({ id }) {
    return new ButtonComponent({
      parent: this.root.locator('.selection-action-buttons'),
      id: `${await this.getId()}-selection-action-${id}`,
    });
  }

  async getSelectionActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.root,
      id: `${await this.getId()}-selection-actions-menu`,
    });
  }

  // Back button of the opened level in the narrow treelist layout
  async getTreeBackButton() {
    const { kind } = await this.getState();

    if (kind !== 'treelist') {
      throw new Error(`Tree back button is not available for kind: ${kind}`);
    }

    const parentRow = this.root.locator('.tree-list-small > .tree-item-small-parent');

    return new ButtonComponent({ parent: parentRow, directChild: true });
  }

  async getEmptyState() {
    return new EmptyStateComponent({
      parent: this.root,
      id: `${await this.getId()}-empty-state`,
    });
  }

  async getNotFoundState() {
    return new EmptyStateComponent({
      parent: this.root,
      id: `${await this.getId()}-not-found`,
    });
  }

  async getLoadMoreButton() {
    return new ButtonComponent({
      parent: this.root,
      id: `${await this.getId()}-load-more-button`,
    });
  }

  getLoader() {
    return new LoaderComponent({ parent: this.root.locator('.lx-list-loader') });
  }

  async getSkipLink() {
    return new SkipLinkComponent({
      parent: this.root,
      id: `${await this.getId()}-skip-link`,
    });
  }
}
