import { BaseComponent } from './BaseComponent.js';
import { IconComponent } from './IconComponent.js';
import { setCheckedState } from './helpers/actions.js';

export class CheckboxComponent extends BaseComponent {
  static component = 'lx-checkbox';

  getInput() {
    return this.root.locator('input');
  }

  getLabelWrapper() {
    return this.root.locator('.lx-checkbox-text-wrapper');
  }

  getLabel() {
    return this.root.locator('.lx-checkbox-label');
  }

  getAppearance() {
    return this.root.locator('.lx-checkbox-container');
  }

  getThumb() {
    return this.root.locator('.lx-checkbox-thumb');
  }

  getThumbIcon() {
    return new IconComponent({ parent: this.getThumb() });
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  /**
   * Checks or unchecks the checkbox by clicking its visual box. The native input is visually
   * hidden, so Playwright's `check()` on it can fail the actionability checks.
   *
   * @param {boolean} checked
   * @param {{ timeout?: number }} [options]
   */
  async setChecked(checked, { timeout } = {}) {
    await setCheckedState({
      input: this.getInput(),
      target: this.root.locator('label.lx-selecting-block'),
      checked,
      timeout,
      message: `CheckboxComponent "${await this.getId()}" did not become ${
        checked ? 'checked' : 'unchecked'
      }`,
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
