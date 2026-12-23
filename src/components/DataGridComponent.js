import { AppendableListComponent } from './AppendableListComponent.js';
import { BadgeComponent } from './BadgeComponent.js';
import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { EmptyStateComponent } from './EmptyStateComponent.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { DataGridListRow, DataGridTableRow } from './helpers/DataGridRow.js';
import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickInPage,
  matching,
  readAttribute,
  retry,
} from './helpers/actions.js';
import { revealInView, scrollUntilRendered } from './helpers/scroll.js';

const SORT_DIRECTIONS = { asc: 'ascending', desc: 'descending', none: 'none' };

export class DataGridComponent extends BaseComponent {
  static component = 'lx-data-grid';

  get #statusbar() {
    return this.root.locator('.lx-data-grid-table-wrapper > .lx-statusbar');
  }

  getLabel() {
    return this.root.locator(':scope > header > .heading-2');
  }

  getDescription() {
    return this.root.locator(':scope > header > .lx-description');
  }

  async getBadge({ id }) {
    return new BadgeComponent({
      parent: this.root.locator(':scope > header'),
      id: `${await this.getId()}-badge-${id}`,
    });
  }

  async getToolbar() {
    return new ToolbarComponent({
      parent: this.root,
      id: `${await this.getId()}-toolbar`,
    });
  }

  // Selected rows count, shown in the toolbar while rows are selected
  getSelectionStatus() {
    return this.root.locator('.lx-selection-status');
  }

  // Shown in the toolbar while rows are selected. A single selection action with an icon stays a
  // button on narrow screens; otherwise narrow screens show the actions in a menu.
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
      gridId: await this.getId(),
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

    return id.slice(`${await this.getId()}-row-`.length);
  }

  /**
   * Scrolls the row into view and returns it. Virtualized grids render only the rows around the
   * scrolled area, so a row further down is not in the DOM until the grid is scrolled to it: by
   * index the grid scrolls to the row's estimated position, by id it scrolls down from the top
   * until the row renders.
   *
   * @param {{ id?: string, n?: number }} row
   * @param {{ timeout?: number }} [options]
   */
  async scrollToRow({ id = null, n = null } = {}, { timeout = DEFAULT_ACTION_TIMEOUT } = {}) {
    if (id === null && typeof n !== 'number') {
      throw new Error('scrollToRow requires id or n');
    }

    const { layout } = await this.getState();
    const content =
      layout === 'list' ? this.#list.getRoot() : this.root.locator('.lx-grid-content').first();
    const rows =
      layout === 'list'
        ? content.locator('.lx-appendable-list-item')
        : content.locator(':scope > [role="row"]');
    const idSelector =
      layout === 'list' ? `[data-id="${id}"]` : `[id="${await this.getId()}-row-${id}"]`;
    const target = rows.and(
      content.page().locator(n === null ? idSelector : `[data-index="${n}"]`)
    );
    const virtualized = await content.evaluate(
      (el) =>
        el.classList.contains('lx-grid-content-virtualized') ||
        el.classList.contains('lx-appendable-list-virtualized')
    );
    const message = `DataGridComponent "${await this.getId()}" could not scroll to ${
      JSON.stringify({ id, n })
    }`;

    if (!virtualized) {
      return this.#revealRow({ id, n, row: n === null ? target : rows.nth(n), timeout, message });
    }

    await scrollUntilRendered({
      content,
      target,
      index: n,
      missing: 'the row is not in the grid',
      timeout,
      message,
    });

    return this.#revealRow({ id, n, row: target, timeout, message });
  }

  async #revealRow({ id, n, row, timeout, message }) {
    await revealInView({ target: row, missing: 'the row is not in the grid', timeout, message });

    return this.getRow({ id, n });
  }

  /**
   * Scrolls to the row and checks its selection checkbox (`selectionKind = 'multiple'`) or radio
   * button (`selectionKind = 'single'`).
   *
   * @param {{ id?: string, n?: number }} row
   * @param {{ timeout?: number }} [options]
   */
  async selectRow({ id = null, n = null } = {}, { timeout } = {}) {
    const row = await this.scrollToRow({ id, n }, { timeout });

    await row.getSelectionControl().check({ timeout });
  }

  /**
   * Scrolls to the row and unchecks its selection checkbox. Only for `selectionKind = 'multiple'`.
   *
   * @param {{ id?: string, n?: number }} row
   * @param {{ timeout?: number }} [options]
   */
  async deselectRow({ id = null, n = null } = {}, { timeout } = {}) {
    const { selectionKind } = await this.getState();

    if (selectionKind !== 'multiple') {
      throw new Error(`deselectRow is not available for selectionKind: ${selectionKind}`);
    }

    const row = await this.scrollToRow({ id, n }, { timeout });
    const checkbox = /** @type {import('./CheckboxComponent.js').CheckboxComponent} */ (
      row.getSelectionControl()
    );

    await checkbox.uncheck({ timeout });
  }

  /**
   * Sorts the grid by a column. A sort button click cycles the column through ascending,
   * descending and unsorted, and resets the other columns, so it clicks until the column's
   * `aria-sort` matches. Only for `layout = 'table'` with `hasSorting`.
   *
   * @param {{ colId: string, direction?: 'asc' | 'desc' | 'none' }} sorting
   * @param {{ timeout?: number }} [options]
   */
  async sortBy({ colId, direction = 'asc' }, { timeout } = {}) {
    const ariaSort = SORT_DIRECTIONS[direction];

    if (!ariaSort) {
      throw new Error(`Unknown sort direction: ${direction}`);
    }

    const { layout } = await this.getState();

    if (layout !== 'table') {
      throw new Error(`sortBy is not available for layout: ${layout}`);
    }

    const header = this.getColumnHeader({ id: colId });
    const button = this.getSortButton({ id: colId });
    const message = `DataGridComponent "${await this.getId()}" did not sort "${colId}" ${
      direction
    }`;

    try {
      await header.waitFor({ state: 'attached', timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
    } catch (error) {
      throw new Error(`${message}: the column is not in the grid`, { cause: error });
    }

    if ((await button.count()) === 0) {
      throw new Error(`${message}: the column cannot be sorted (hasSorting: false)`);
    }

    await retry(
      async () => {
        const before = await readAttribute(header, 'aria-sort');

        if (before === ariaSort) {
          return;
        }

        // The sticky header copy can cover the header, so the click is dispatched in the page
        await clickInPage(button);
        await matching(header, `:not([aria-sort="${before}"])`).waitFor({
          state: 'attached',
          timeout: ATTEMPT_TIMEOUT,
        });
        throw new Error(`the column is not sorted ${direction} yet`);
      },
      { timeout, message }
    );
  }

  async getEmptyState() {
    return new EmptyStateComponent({
      parent: this.root,
      id: `${await this.getId()}-empty-state`,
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
      id: `${await this.getId()}-action-${name}`,
    });
  }

  // Rendered with `hasPaging` and `showItemsCountSelector`
  async getItemsPerPageMenu() {
    return new DropDownMenuComponent({
      parent: this.#statusbar,
      id: `${await this.getId()}-items-per-page-menu`,
    });
  }

  async getItemsPerPageOption({ count }) {
    const menu = await this.getItemsPerPageMenu();

    return new ButtonComponent({
      parent: menu.getPanel(),
      id: `${await this.getId()}-items-per-page-${count}`,
    });
  }
}
