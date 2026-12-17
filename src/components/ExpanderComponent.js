import { BaseComponent } from './BaseComponent.js';
import { IconComponent } from './IconComponent.js';
import { BadgeComponent } from './BadgeComponent.js';
import { DEFAULT_ACTION_TIMEOUT, readAttribute, setExpandedState } from './helpers/actions.js';

export class ExpanderComponent extends BaseComponent {
  static component = 'lx-expander';

  getHeader() {
    return this.root.locator('header.lx-head');
  }

  getBody() {
    return this.root.locator('article.lx-body');
  }

  getLabel() {
    return this.root.locator('.lx-header-data .heading-4');
  }

  getDescription() {
    return this.root.locator('.lx-header-data .lx-description');
  }

  getChevronIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-chevron-icon') });
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message');
  }

  getBadge() {
    return new BadgeComponent({ parent: this.root });
  }

  /**
   * Expands or collapses the expander, if needed, and waits until its header shows that state.
   * The header is clicked in the page, because its center can hold a badge or a custom header
   * slot with its own buttons.
   *
   * @param {boolean} expanded
   * @param {{ timeout?: number }} [options]
   */
  async setExpanded(expanded, { timeout } = {}) {
    // The header with a default or a custom header slot; it carries `aria-expanded`
    const header = this.root.locator(':scope > .lx-expander-head > header[role="button"]');
    const message = `ExpanderComponent "${await this.getId()}" did not ${
      expanded ? 'expand' : 'collapse'
    }`;

    const disabled = await readAttribute(header, 'aria-disabled', {
      timeout: timeout ?? DEFAULT_ACTION_TIMEOUT,
    });

    if (disabled === 'true') {
      throw new Error(`${message}: the expander is disabled`);
    }

    await setExpandedState({ header, expanded, timeout, message });
  }

  /** @param {{ timeout?: number }} [options] */
  async expand(options) {
    await this.setExpanded(true, options);
  }

  /** @param {{ timeout?: number }} [options] */
  async collapse(options) {
    await this.setExpanded(false, options);
  }
}
