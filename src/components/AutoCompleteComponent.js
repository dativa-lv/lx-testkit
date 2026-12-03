import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { AutoCompleteItem } from './helpers/AutoCompleteItem.js';

export class AutoCompleteComponent extends BaseComponent {
  static component = 'lx-auto-complete';

  getInputWrapper() {
    return this.root.locator('.lx-text-input-wrapper');
  }

  getInput() {
    return this.root.locator(`input[id="${this.id}"]`);
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  async getReadOnlyData() {
    const { readOnly } = await this.getState();

    if (!readOnly) {
      throw new Error('AutoCompleteComponent is not in read-only mode');
    }

    // TODO: implement and use EmptyStateComponent too
    return this.root.locator(
      '.lx-data > .lx-input-text, .lx-data > div, .lx-data > span > span:first-of-type'
    );
  }

  getClearButton() {
    return new ButtonComponent({
      parent: this.root,
      id: `${this.id}-clearButton`,
    });
  }

  // TODO: implement and use PopperComponent?
  getPopper() {
    return this.root.page().locator(`[id="${this.id}-popper"]`);
  }

  // Teleported to #poppers, outside the root
  getPanel() {
    return this.root.page().locator(`#poppers [id="${this.id}-listbox"]`);
  }

  // Value options only, without the "select all" and "search for" options
  getItems() {
    return this.getPanel().locator(
      '[role="option"]:not(.select-all):not(.lx-autocomplete-search-for)'
    );
  }

  getItem({ id = null, name = null, n = null } = {}) {
    if (id !== null) {
      return new AutoCompleteItem({
        root: this.getPanel().locator(`[role="option"][id="${this.id}-item-${id}"]`),
      });
    }

    if (name !== null) {
      // Matches the option label exactly, so "Rīga" does not also match "Rīgas novads"
      const label = this.root
        .page()
        .locator(`[id$="-${this.id}-label"]`)
        .getByText(name, { exact: true });

      return new AutoCompleteItem({ root: this.getItems().filter({ has: label }) });
    }

    if (typeof n === 'number') {
      return new AutoCompleteItem({ root: this.getItems().nth(n) });
    }

    throw new Error('AutoCompleteComponent.getItem requires id, name or n');
  }

  // Multiple selection only
  getSelectAll() {
    return this.getPanel().locator('[role="option"].select-all');
  }

  // Only for kind="search" in mode="new", shown while a query is typed; picking it confirms the
  // query as a search instead of selecting a value
  getSearchFor() {
    return this.getPanel().locator('[role="option"].lx-autocomplete-search-for');
  }

  // Shown when a query matches no options; the minimum query length message has no highlighted
  // query, so it is not matched
  getEmptyState() {
    return this.getPanel().locator('.lx-empty:not(.additional-text):has(.lx-highlighted-item)');
  }
}
