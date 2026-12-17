import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';

// Rendered in #modals only while open. `kind` 'warning' and 'error' carry role="alertdialog".
export class DialogComponent extends BaseComponent {
  static component = 'lx-dialog';

  getHeader() {
    return this.root.locator(':scope > header');
  }

  getIllustration() {
    return this.getHeader().locator('.illustration-wrapper');
  }

  getLabel() {
    return this.getHeader().locator('.lx-primary');
  }

  // Not rendered with `disableClosing`
  async getCloseButton() {
    return new ButtonComponent({
      parent: this.getHeader(),
      id: `${await this.getId()}-close-button`,
    });
  }

  async getDescription() {
    return this.root.locator(
      `:scope > article.lx-main > [id="${await this.getId()}-description"]`
    );
  }

  getFooter() {
    return this.root.locator(':scope > footer');
  }

  getActionButtons() {
    return this.getFooter().locator('[data-component="lx-button"]');
  }

  // Only the first primary and the first secondary action are rendered
  async getActionButton({ id }) {
    return new ButtonComponent({
      parent: this.getFooter(),
      id: `${await this.getId()}-action-${id}`,
    });
  }
}
