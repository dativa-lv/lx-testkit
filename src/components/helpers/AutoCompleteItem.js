/** @import { Locator } from '@playwright/test' */
import { CheckboxComponent } from '../CheckboxComponent.js';
import { IconComponent } from '../IconComponent.js';

// One option in the auto complete listbox. The option markup is the same for single and multiple
// selection, apart from the checkbox (multiple) and the checkmark icon (single, selected only).
export class AutoCompleteItem {
  constructor({ root }) {
    /** @type {Locator} */
    this.root = root;
  }

  getRoot() {
    return this.root;
  }

  // Single selection shows the label element; multiple selection shows the checkbox text and
  // keeps the label element visually hidden
  getLabel() {
    return this.root.locator(
      ':scope > [id$="-label"]:not(.lx-invisible), :scope > [data-component="lx-checkbox"] .lx-checkbox-text-wrapper'
    );
  }

  // Multiple selection only
  getCheckbox() {
    return new CheckboxComponent({ parent: this.root });
  }

  // Only for mode="new" with an item icon (iconAttribute)
  getIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-autocomplete-item-content') });
  }

  // Single selection only, shown on the selected option
  getCheckmarkIcon() {
    // The checkmark class is on the lx-icon element itself, so narrow the root instead of scoping
    // the parent; this skips icons rendered inside customItem slot content
    const icon = new IconComponent({ parent: this.root });
    icon.root = icon.root.and(this.root.locator('.lx-popover-item-checkmark'));

    return icon;
  }
}
