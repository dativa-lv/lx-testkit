import { BaseComponent } from './BaseComponent.js';
import { setCheckedState } from './helpers/actions.js';

export class RadioButtonComponent extends BaseComponent {
  static component = 'lx-radio-button';

  getInput() {
    return this.root.locator('input');
  }

  getLabelWrapper() {
    return this.root.locator('.lx-radio-button-text-wrapper');
  }

  getLabel() {
    return this.root.locator('.lx-radio-button-label');
  }

  getAppearance() {
    return this.root.locator('.lx-radio-button-container');
  }

  getThumb() {
    return this.root.locator('.lx-radio-button-thumb');
  }

  /**
   * Checks the radio button by clicking its visual circle. The native input is visually hidden,
   * so Playwright's `check()` on it can fail the actionability checks.
   *
   * @param {{ timeout?: number }} [options]
   */
  async check({ timeout } = {}) {
    await setCheckedState({
      input: this.getInput(),
      target: this.root.locator('label.lx-selecting-block'),
      checked: true,
      timeout,
      message: `RadioButtonComponent "${await this.getId()}" did not become checked`,
    });
  }
}
