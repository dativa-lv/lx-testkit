/** @import { Locator } from '@playwright/test' */
import { IconComponent } from '../IconComponent.js';

// One notification (toast). Clicking anywhere on it closes it.
export class NotificationItem {
  constructor({ root }) {
    if (!root) {
      throw new Error('NotificationItem requires root');
    }

    /** @type {Locator} */
    this.root = root;
  }

  // Carries `role="alert"` for warnings and errors, `role="status"` otherwise
  getRoot() {
    return this.root;
  }

  getIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-notification-icon') });
  }

  getTitle() {
    return this.root.locator('.lx-notification-content-wrapper > .lx-primary');
  }

  getSubtitle() {
    return this.root.locator('.lx-notification-content-wrapper > .lx-secondary');
  }

  // Decorative: the whole notification is the close target
  getCloseIcon() {
    return new IconComponent({ parent: this.root.locator('.lx-notification'), directChild: true });
  }
}
