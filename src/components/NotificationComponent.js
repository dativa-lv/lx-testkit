import { BaseComponent } from './BaseComponent.js';
import { NotificationItem } from './helpers/NotificationItem.js';

const TYPES = new Set(['info', 'success', 'warning', 'error']);

// The notification (toast) list. LxShell renders it with the id `lx-shell-notification-list`.
export class NotificationComponent extends BaseComponent {
  static component = 'lx-notification';

  // Closed notifications stay in the DOM until their leave transition ends, so they are skipped
  getNotifications({ type = null, text = null } = {}) {
    let items = this.root.locator(
      ':scope > li.lx-notification-wrapper:not(.slide-left-leave-active)'
    );

    if (type != null) {
      if (!TYPES.has(type)) {
        throw new Error(`Unknown notification type: ${type}`);
      }

      items = items.filter({ has: this.root.page().locator(`.lx-notification-${type}`) });
    }

    if (text != null) {
      items = items.filter({ hasText: text });
    }

    return items;
  }

  // `id` is the notification object `uid`. Otherwise `type` and `text` (title or subtitle) narrow
  // the notifications, and `n` picks one of them by zero-based position, oldest first.
  getNotification({ id = null, type = null, text = null, n = null } = {}) {
    if (id != null) {
      return new NotificationItem({
        root: this.root.locator(`:scope > li.lx-notification-wrapper[id="notification-${id}"]`),
      });
    }

    if (type == null && text == null && typeof n !== 'number') {
      throw new Error('NotificationItem requires id, type, text or n');
    }

    const items = this.getNotifications({ type, text });

    return new NotificationItem({ root: typeof n === 'number' ? items.nth(n) : items });
  }
}
