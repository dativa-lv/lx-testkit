import { BaseComponent } from './BaseComponent.js';
import {
  findHelperIcon,
  findHelperIconWrapper,
  findHelperText,
} from './helpers/helperTextUtils.js';
import { ValuePickerItemsWrapper } from './helpers/ValuePickerItemsWrapper.js';
import { ValuePickerItem } from './helpers/ValuePickerItem.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { AutoCompleteComponent } from './AutoCompleteComponent.js';
import { ValuePickerDropDown } from './helpers/ValuePickerDropDown.js';
import { ValuePickerRotator } from './helpers/ValuePickerRotator.js';
import { RadioButtonComponent } from './RadioButtonComponent.js';
import { CheckboxComponent } from './CheckboxComponent.js';
import { setItemChecked } from './helpers/actions.js';

export class ValuePickerComponent extends BaseComponent {
  static component = 'lx-value-picker';

  // Dropdown and rotator items live in their own panels, so point to the variant specific getters
  #requireInlineItems(name, variant) {
    switch (variant) {
      case 'dropdown':
      case 'dropdown-custom':
        throw new Error(`${name} is not available for variant: ${variant}, use getDropDown()`);
      case 'rotator':
      case 'rotator-custom':
        throw new Error(`${name} is not available for variant: ${variant}, use getRotator()`);
    }
  }

  async getItemsWrapper() {
    const { variant, selectionKind } = await this.getState();
    this.#requireInlineItems('Items wrapper', variant);

    return new ValuePickerItemsWrapper({ parentRoot: this.root, variant, selectionKind });
  }

  async getItem({ id = null, n = null } = {}) {
    const { variant, selectionKind } = await this.getState();
    this.#requireInlineItems('Item', variant);

    return new ValuePickerItem({ parentRoot: this.root, variant, selectionKind, id, n });
  }

  async getReadOnlyData() {
    const { readOnlyRenderType } = await this.getState();

    switch (readOnlyRenderType) {
      case 'row':
        return this.root.locator('.lx-data');
      case 'column':
        return this.root.locator('.lx-column-read-only-data');
      default:
        throw new Error(`Unknown readOnlyRenderType: ${readOnlyRenderType}`);
    }
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  getHelperText() {
    return findHelperText(this.root);
  }

  getHelperIconWrapper() {
    return findHelperIconWrapper(this.root);
  }

  getHelperIcon() {
    return findHelperIcon(this.root);
  }

  async getToolbar() {
    const { variant } = await this.getState();

    switch (variant) {
      case 'default':
      case 'default-custom':
      case 'horizontal':
      case 'horizontal-custom':
      case 'indicator':
      case 'tags':
      case 'tags-custom':
      case 'tiles':
      case 'tiles-custom':
        return new ToolbarComponent({ parent: this.root });
      case 'dropdown':
      case 'dropdown-custom':
      case 'rotator':
      case 'rotator-custom':
        throw new Error(`Toolbar is not available for variant: ${variant}`);
      default:
        throw new Error(`Unknown variant: ${variant}`);
    }
  }

  async getDropDown() {
    const { variant, selectionKind, hasSearch, readOnly } = await this.getState();

    if (variant !== 'dropdown' && variant !== 'dropdown-custom') {
      throw new Error(`DropDown is not available for variant: ${variant}`);
    }

    if (readOnly) {
      throw new Error('DropDown is not available for readOnly: true, use getReadOnlyData()');
    }

    const id = await this.getId();

    if (hasSearch) {
      return new AutoCompleteComponent({ parent: this.root, id });
    }

    return new ValuePickerDropDown({ parentRoot: this.root, id, selectionKind });
  }

  async getRotator() {
    const { variant, readOnly } = await this.getState();

    if (variant !== 'rotator' && variant !== 'rotator-custom') {
      throw new Error(`Rotator is not available for variant: ${variant}`);
    }

    if (readOnly) {
      throw new Error('Rotator is not available for readOnly: true, use getReadOnlyData()');
    }

    const id = await this.getId();
    // The rotator does not pass an id to its drop down menu, so read the generated one
    const menuId = await this.root
      .locator('[data-component="lx-drop-down-menu"]')
      .getAttribute('data-id');

    return new ValuePickerRotator({ parentRoot: this.root, id, menuId });
  }

  /**
   * Selects a value by value id or index (as `getItem({ n })` counts the items), and waits until
   * it is selected. Dropdown variants open the panel first; for `selectionKind = 'single'` they
   * wait until it closes again.
   *
   * @param {{ id?: string, n?: number }} item
   * @param {{ timeout?: number }} [options]
   */
  async select({ id = null, n = null } = {}, { timeout } = {}) {
    await this.#setSelected({ id, n }, true, timeout);
  }

  /**
   * Deselects a value by value id or index, and waits until it is deselected. Only for
   * `selectionKind = 'multiple'`.
   *
   * @param {{ id?: string, n?: number }} item
   * @param {{ timeout?: number }} [options]
   */
  async deselect({ id = null, n = null } = {}, { timeout } = {}) {
    const { selectionKind } = await this.getState();

    if (selectionKind !== 'multiple') {
      throw new Error(`deselect is not available for selectionKind: ${selectionKind}`);
    }

    await this.#setSelected({ id, n }, false, timeout);
  }

  async #setSelected({ id, n }, selected, timeout) {
    const action = selected ? 'select' : 'deselect';
    const { variant, selectionKind, readOnly } = await this.getState();

    if (readOnly) {
      throw new Error(`${action} is not available for readOnly: true, use getReadOnlyData()`);
    }

    if (id === null && typeof n !== 'number') {
      throw new Error(`${action} requires id or n`);
    }

    switch (variant) {
      case 'dropdown':
      case 'dropdown-custom': {
        // An auto complete with `hasSearch`, which selects the same way
        const dropDown = await this.getDropDown();

        if (selected) {
          await dropDown.select({ id, n }, { timeout });
        } else {
          await dropDown.deselect({ id, n }, { timeout });
        }
        return;
      }
      case 'rotator':
      case 'rotator-custom':
        await (await this.getRotator()).select({ id, n }, { timeout });
        return;
      case 'default':
      case 'default-custom':
      case 'horizontal':
      case 'horizontal-custom': {
        const input = await this.#getItemInput({ id, n, selectionKind });

        if (selected) {
          await input.check({ timeout });
        } else {
          await /** @type {CheckboxComponent} */ (input).uncheck({ timeout });
        }
        return;
      }
      case 'indicator':
      case 'tags':
      case 'tags-custom':
      case 'tiles':
      case 'tiles-custom':
        await setItemChecked({
          item: await this.#getCheckableItem({ id, n }),
          checked: selected,
          timeout,
          message: `ValuePickerComponent "${await this.getId()}" did not ${action} ${
            JSON.stringify({ id, n })
          }`,
        });
        return;
      default:
        throw new Error(`Unknown variant: ${variant}`);
    }
  }

  // Default and horizontal items hold a radio button or checkbox with the id
  // `<pickerId>-item-<valueId>`
  async #getItemInput({ id, n, selectionKind }) {
    const parent = id === null ? (await this.getItem({ n })).getRoot() : this.root;
    const itemId = id === null ? null : `${await this.getId()}-item-${id}`;

    switch (selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent, id: itemId });
      case 'multiple':
        return new CheckboxComponent({ parent, id: itemId });
      default:
        throw new Error(`Unknown selectionKind: ${selectionKind}`);
    }
  }

  // Indicator, tag and tile items are `role="radio"` / `role="checkbox"` elements with the id
  // `<pickerId>-item-<valueId>`
  async #getCheckableItem({ id, n }) {
    if (id === null) {
      return (await this.getItem({ n })).getRoot();
    }

    return this.root.locator(`[id="${await this.getId()}-item-${id}"]`);
  }
}
