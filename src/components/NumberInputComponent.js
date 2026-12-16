import { BaseComponent } from './BaseComponent.js';
import { TextInputComponent } from './TextInputComponent.js';
import { findHelperInfoWrapper, findHelperText } from './helpers/helperTextUtils.js';

export class NumberInputComponent extends BaseComponent {
  static component = 'lx-number-input';

  async getWrapper() {
    const { kind, readOnly } = await this.getState();

    if (readOnly) {
      throw new Error(`Wrapper is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }

    switch (kind) {
      case 'slider':
        return this.root.locator('.lx-number-slider-wrapper');
      case 'stepper':
        return this.root.locator('.lx-number-stepper');
      default:
        throw new Error(`Unknown kind: ${kind}`);
    }
  }

  // The element that carries the value: the range input for the slider, the text
  // input for the stepper with an input and the spinbutton for the one without
  async getInput() {
    const { kind, readOnly, hasInput } = await this.getState();

    if (readOnly) {
      throw new Error(`Input is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }

    switch (kind) {
      case 'slider':
        return this.root.locator('input.lx-number-input');
      case 'stepper':
        return hasInput
          ? (await this.getTextInput()).getInput()
          : this.root.locator('.lx-number-stepper-value');
      default:
        throw new Error(`Unknown kind: ${kind}`);
    }
  }

  // Not guarded by hasInput on purpose — without an input the container is
  // hidden (slider) or missing (stepper), which is worth asserting
  async getTextInputContainer() {
    const { kind, readOnly } = await this.getState();

    if (readOnly) {
      throw new Error(
        `Text input container is not available for kind: ${kind}, readOnly: ${readOnly}`
      );
    }

    switch (kind) {
      case 'slider':
        return this.root.locator('.lx-number-slider-range-text');
      case 'stepper':
        return this.root.locator('.lx-number-stepper');
      default:
        throw new Error(`Unknown kind: ${kind}`);
    }
  }

  async getTextInput() {
    const { kind, readOnly, hasInput } = await this.getState();

    if (readOnly || !hasInput) {
      throw new Error(
        `Text input is not available for kind: ${kind}, readOnly: ${readOnly}, hasInput: ${hasInput}`
      );
    }
    const container = await this.getTextInputContainer();

    return new TextInputComponent({ parent: container });
  }

  async getReadOnlyData() {
    const { kind, readOnly } = await this.getState();

    if (!readOnly) {
      throw new Error(`Read-only data is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-data');
  }

  // Only the slider paints its range, so only it exposes one
  async getRange() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Range is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    const input = await this.getInput();

    return input.evaluate((/** @type {HTMLInputElement} */ el) => ({
      value: Number(el.value),
      min: Number(el.min),
      max: Number(el.max),
    }));
  }

  async getSliderContainer() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Slider container is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-slider-container');
  }

  async getTrack() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Track is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-slider-track');
  }

  async getFilledTrack() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Filled track is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-slider-track-filled');
  }

  async getUnfilledTrack() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Unfilled track is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-slider-track-unfilled');
  }

  async getRangeLabels() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Range labels are not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-slider-range-label');
  }

  async getDecreaseButton() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'stepper') {
      throw new Error(`Decrease button is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-stepper-decrease');
  }

  async getIncreaseButton() {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'stepper') {
      throw new Error(`Increase button is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }
    return this.root.locator('.lx-number-stepper-increase');
  }

  async getStatus() {
    const { kind, readOnly, hasInput } = await this.getState();

    if (readOnly || (kind === 'stepper' && hasInput)) {
      throw new Error(
        `Status is not available for kind: ${kind}, readOnly: ${readOnly}, hasInput: ${hasInput}`
      );
    }
    return this.root.locator('[role="status"]');
  }

  // The filled share of the track, in percent
  async getFillPercent() {
    const container = await this.getSliderContainer();

    return parseFloat(
      await container.evaluate((el) => getComputedStyle(el).getPropertyValue('--fill'))
    );
  }

  // Clicks the track at `ratio` of its width, 0 being the start
  async clickTrackAt(ratio) {
    const { kind, readOnly } = await this.getState();

    if (readOnly || kind !== 'slider') {
      throw new Error(`Track is not available for kind: ${kind}, readOnly: ${readOnly}`);
    }

    const input = await this.getInput();
    const { x, y, width, height } = await input.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    });

    await this.root.page().mouse.click(x + width * ratio, y + height / 2);
  }

  getHelperText() {
    return findHelperText(this.root);
  }

  getHelperIconWrapper() {
    return this.root.locator('.lx-number-input-helper-wrapper');
  }

  async getHelperInfoWrapper() {
    return findHelperInfoWrapper(this.getHelperIconWrapper());
  }
}
