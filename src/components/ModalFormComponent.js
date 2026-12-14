import { BaseComponent, componentId } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { FormComponent } from './FormComponent.js';

// Rendered in #modals only while open. The label and the close button are in the header of the
// inner form; the `additional` actions are the inner form's header actions.
export class ModalFormComponent extends BaseComponent {
  static component = 'lx-modal-form';

  async getForm() {
    return new FormComponent({
      page: this.page,
      parent: this.root.locator(':scope > .lx-main'),
      id: `${await componentId(this)}-form`,
    });
  }

  // Holds the `header` slot when it is used
  async getLabel() {
    return (await this.getForm()).getHeaderTitle();
  }

  // In the form's `headerAdditional` slot. Not rendered with `disableClosing`.
  async getCloseButton() {
    return new ButtonComponent({
      parent: (await this.getForm()).getHeaderAdditionalSlot(),
      id: `${await componentId(this)}-close-button`,
    });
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
      id: `${await componentId(this)}-action-${id}`,
    });
  }
}
