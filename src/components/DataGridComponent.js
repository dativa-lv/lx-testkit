import { AppendableListComponent } from './AppendableListComponent.js';
import { BadgeComponent } from './BadgeComponent.js';
import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { EmptyStateComponent } from './EmptyStateComponent.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { DataGridListRow, DataGridTableRow } from './helpers/DataGridRow.js';

export class DataGridComponent extends BaseComponent {
  static component = 'lx-data-grid';

  // Inner ids are derived from the component id, which a parent-only lookup does not know
  async getComponentId() {
    return this.id ?? this.root.getAttribute('data-id');
  }

  get #statusbar() {
    return this.root.locator('.lx-data-grid-table-wrapper > .lx-statusbar');
  }

  getLabel() {
    return this.root.locator(':scope > header > .heading-2');
  }

  getDescription() {
    return this.root.locator(':scope > header > .lx-description');
  }

  getBadge({ id }) {
    return new BadgeComponent({ parent: this.root.locator(':scope > header'), id });
  }

  async getToolbar() {
    return new ToolbarComponent({
      parent: this.root,
      id: `${await this.getComponentId()}-toolbar`,
    });
  }

  // Selected rows count, shown in the toolbar while rows are selected
  getSelectionStatus() {
    return this.root.locator('.lx-selection-status');
  }

  // Shown in the toolbar while rows are selected. A single selection action with an icon stays a
  // button on narrow screens; otherwise narrow screens show the actions in a menu.
  getSelectionActionButton({ id }) {
    return new ButtonComponent({ parent: this.root.locator('.selection-action-buttons'), id });
  }

  async getSelectionActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.root,
      id: `${await this.getComponentId()}-selection-actions-menu`,
    });
  }

  getColumnHeaders() {
    return this.root.locator('.lx-grid-header-row > [role="columnheader"][data-col-id]');
  }

  // Carries `aria-sort`
  getColumnHeader({ id }) {
    return this.root.locator(`.lx-grid-header-row > [role="columnheader"][data-col-id="${id}"]`);
  }

  // Rendered with `hasSorting`
  getSortButton({ id }) {
    return this.getColumnHeader({ id }).locator(':scope > .lx-cell-header-sort-button');
  }

  // Narrow screens (800px and below) show the rows as an appendable list instead of the table
  get #list() {
    return new AppendableListComponent({
      parent: this.root.locator(':scope > .lx-data-grid-table-wrapper'),
      directChild: true,
    });
  }

  // Rendered rows only: with virtualization, rows outside the scrolled area are not in the DOM.
  // The list layout keeps the hidden table rendered, so the rows are picked by the layout.
  async getRows() {
    const { layout } = await this.getState();

    return layout === 'list'
      ? this.#list.getItems()
      : this.root.locator('.lx-grid-content > [role="row"]');
  }

  // `n` is the row position in the grid's current order (after sorting)
  async getRow({ id = null, n = null } = {}) {
    if (id === null && typeof n !== 'number') {
      throw new Error('DataGridRow requires id or n');
    }

    const { hasSelecting, selectionKind, layout } = await this.getState();
    const rowId = id ?? (await this.#getRowIdAt(n, layout));
    const row = {
      gridId: await this.getComponentId(),
      hasSelecting,
      selectionKind,
      id: rowId,
    };

    switch (layout) {
      case 'table':
        return new DataGridTableRow({ ...row, gridRoot: this.root });
      case 'list':
        return new DataGridListRow({ ...row, listRoot: this.#list.getRoot() });
      default:
        throw new Error(`Unknown layout: ${layout}`);
    }
  }

  // Virtualized table rows carry their position in `data-index`, as only the rows around the
  // scrolled area are rendered; otherwise every table row is rendered in order. List items always
  // carry it.
  async #getRowIdAt(n, layout) {
    if (layout === 'list') {
      return (await this.#list.getItem({ n })).getRoot().getAttribute('data-id');
    }

    const id = await this.root
      .locator(
        `.lx-grid-content-virtualized > [role="row"][data-index="${n}"], ` +
          `.lx-grid-content:not(.lx-grid-content-virtualized) > [role="row"]:nth-child(${n + 1})`
      )
      .getAttribute('id');

    return id.replace(/^row-/, '');
  }

  getEmptyState() {
    return new EmptyStateComponent({
      parent: this.root.locator('.lx-data-grid-table-wrapper'),
      directChild: true,
    });
  }

  // Shown instead of the table while `loading`
  getSkeleton() {
    return this.root.locator('.lx-skeleton-grid-table');
  }

  getItemsCount() {
    return this.#statusbar.locator('.count-display > span');
  }

  // The paging buttons are rendered with `hasPaging`
  async getFirstPageButton() {
    return this.#getPagingButton('first-page');
  }

  async getPreviousPageButton() {
    return this.#getPagingButton('previous-page');
  }

  async getNextPageButton() {
    return this.#getPagingButton('next-page');
  }

  async #getPagingButton(name) {
    return new ButtonComponent({
      parent: this.#statusbar,
      id: `${await this.getComponentId()}-action-${name}`,
    });
  }

  // Rendered with `hasPaging` and `showItemsCountSelector`
  async getItemsPerPageMenu() {
    return new DropDownMenuComponent({
      parent: this.#statusbar,
      id: `${await this.getComponentId()}-items-per-page-menu`,
    });
  }

  async getItemsPerPageOption({ count }) {
    const menu = await this.getItemsPerPageMenu();

    return new ButtonComponent({
      parent: menu.getPanel(),
      id: `${await this.getComponentId()}-items-per-page-${count}`,
    });
  }
}
