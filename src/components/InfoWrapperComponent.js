import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { IconComponent } from './IconComponent.js';
import { ATTEMPT_TIMEOUT, clickElement, clickInPage, retry } from './helpers/actions.js';
import { isTouchOnly } from './helpers/touch.js';

export class InfoWrapperComponent extends BaseComponent {
  static component = 'lx-info-wrapper';

  getTrigger() {
    return this.root.locator('.lx-info-wrapper-content');
  }

  getDescriptionId() {
    return `${this.id}-description`;
  }

  getPopper() {
    return this.page.locator('#poppers .popper').filter({ has: this.getPanel() }).first();
  }

  getPanel() {
    return this.page
      .locator(`#poppers [id="${this.getDescriptionId()}"][aria-hidden="false"]`)
      .first();
  }

  getPanelData() {
    return this.getPanel().locator('.lx-data').first();
  }

  getTooltip() {
    return this.getPopper().locator('.lx-info-wrapper').first();
  }

  getArrow() {
    return this.getPopper().locator('.popper-floating-arrow').first();
  }

  getFieldWrapper() {
    return this.page.locator(`.popper-wrapper[id="${this.id}-popper"]`);
  }

  getCloseButton() {
    return new ButtonComponent({
      parent: this.getPanel(),
      id: `${this.id}-close-button`,
    });
  }

  getHandleIcon() {
    return new IconComponent({ parent: this.getPanel().locator('.handle-wrapper') });
  }

  /**
   * Opens the panel, if it is not open yet. On wide screens with a mouse the panel opens on hover
   * (after 300 ms) or focus (after 500 ms); on narrow screens (500px and below) and touch devices
   * it opens on click.
   *
   * @param {{ timeout?: number }} [options]
   */
  async open({ timeout } = {}) {
    if (!this.id) return (await this.withId()).open({ timeout });

    const trigger = this.getTrigger();
    const { disabled, opensOnClick } = await trigger.evaluate((el) => ({
      disabled: el.classList.contains('lx-disabled'),
      opensOnClick:
        el.classList.contains('lx-responsive-view') || window.matchMedia('(hover: none)').matches,
    }));

    if (disabled) {
      throw new Error(`InfoWrapperComponent "${await this.getId()}" is disabled or has no content`);
    }

    let attempt = 0;

    await retry(
      async () => {
        if (await this.getPanel().isVisible()) {
          return;
        }

        if (opensOnClick) {
          // A coordinate click also fires mouseenter, whose delayed open can undo the click toggle
          await clickInPage(trigger);
        } else if (attempt % 2 === 0) {
          // mouseenter only fires when the pointer comes from outside the trigger
          await trigger.page().mouse.move(0, 0);
          await trigger.hover({ timeout: ATTEMPT_TIMEOUT });
        } else {
          // For `hover: false`; focusin only fires when the trigger was not focused
          await trigger.evaluate((el) => {
            /** @type {HTMLElement} */ (el).blur();
            /** @type {HTMLElement} */ (el).focus();
          });
        }

        attempt += 1;
        await this.getPanel().waitFor({ timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message: `InfoWrapperComponent "${await this.getId()}" did not open` }
    );
  }

  /**
   * Closes the panel, if it is open: with the close button of the narrow screen bottom sheet, or
   * with Escape.
   *
   * @param {{ timeout?: number }} [options]
   */
  async close({ timeout } = {}) {
    if (!this.id) return (await this.withId()).close({ timeout });

    const page = this.root.page();

    await retry(
      async () => {
        if (!(await this.getPanel().isVisible())) {
          return;
        }

        const closeButton = this.getCloseButton().getRoot();

        if (await closeButton.isVisible()) {
          await clickElement(closeButton);
        } else if (!(await isTouchOnly(page))) {
          await page.keyboard.press('Escape');
        } else {
          await page.evaluate(() => {
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          });
        }

        await this.getPanel().waitFor({ state: 'hidden', timeout: ATTEMPT_TIMEOUT });
      },
      { timeout, message: `InfoWrapperComponent "${await this.getId()}" did not close` }
    );
  }
}
