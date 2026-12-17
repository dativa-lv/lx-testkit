import { BaseComponent } from './BaseComponent.js';
import { IconComponent } from './IconComponent.js';
import { findHelperText } from './helpers/helperTextUtils.js';
import { setCheckedState } from './helpers/actions.js';

export class ToggleComponent extends BaseComponent {
  static component = 'lx-toggle';

  getAppearance() {
    return this.root.locator('.lx-toggle-appearance');
  }

  getThumb() {
    return this.root.locator('.lx-toggle-thumb');
  }

  getLabelWrapper() {
    return this.root.locator('.lx-toggle-label-wrapper');
  }

  getText() {
    return this.root.locator('.lx-toggle-text');
  }

  getWrapper() {
    return this.root.locator('.lx-toggle-wrapper');
  }

  getInput() {
    return this.root.locator('input.lx-toggle');
  }

  getInvalidationIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-invalidation-icon-wrapper') });
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  getHelperText() {
    return findHelperText(this.root);
  }

  getHelperIconWrapper() {
    return this.root.locator('.lx-toggle-helper-wrapper');
  }

  getHelperIcon() {
    return new IconComponent({ parent: this.getHelperIconWrapper() });
  }

  /**
   * Switches the toggle on or off by clicking its label wrapper, which forwards the click to the
   * visually hidden native input. From the indeterminate state (`null` model) the first click
   * switches it on, so switching it off takes two clicks.
   *
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setChecked(checked, { timeout } = {}) {
    const { readOnly } = await this.getState();

    if (readOnly) {
      throw new Error('setChecked is not available for readOnly: true');
    }

    await setCheckedState({
      input: this.getInput(),
      target: this.getLabelWrapper(),
      checked,
      timeout,
      message: `ToggleComponent "${await this.getId()}" did not switch ${checked ? 'on' : 'off'}`,
    });
  }

  /** @param {{ timeout?: number }} [options] */
  async check(options) {
    await this.setChecked(true, options);
  }

  /** @param {{ timeout?: number }} [options] */
  async uncheck(options) {
    await this.setChecked(false, options);
  }
}
