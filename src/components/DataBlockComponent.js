import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { CheckboxComponent } from './CheckboxComponent.js';
import { DropDownMenuComponent } from './DropDownMenuComponent.js';
import { IconComponent } from './IconComponent.js';
import { LoaderComponent } from './LoaderComponent.js';
import { RadioButtonComponent } from './RadioButtonComponent.js';

// Every inner part is looked up through direct children, so data blocks nested in the content
// of another data block are not matched
export class DataBlockComponent extends BaseComponent {
  static component = 'lx-data-block';

  // The actions menu id is derived from the component id, which a parent-only lookup does not know
  async getComponentId() {
    return this.id ?? this.root.getAttribute('id');
  }

  get #block() {
    return this.root.locator(':scope > .lx-data-block');
  }

  get #icons() {
    return this.getHeader().locator(':scope > .lx-icons');
  }

  get #actions() {
    return this.#block.locator(':scope > .additional-buttons');
  }

  // Toggles the block with `expandable` (carries `aria-expanded`). With the `customHeader` slot,
  // it holds the slot content instead of the selection control, icon, name and description.
  getHeader() {
    return this.#block.locator(':scope > header.lx-data-block-header');
  }

  getName() {
    return this.getHeader().locator(':scope > .lx-content > .lx-title');
  }

  getDescription() {
    return this.getHeader().locator(':scope > .lx-content > .lx-secondary');
  }

  // Not rendered while `busy` or with `hasSelecting`
  getIcon() {
    return new IconComponent({ parent: this.#icons, directChild: true });
  }

  // Shown instead of the icon while `busy`
  getLoader() {
    return new LoaderComponent({ parent: this.#icons.locator(':scope > .lx-loader-container') });
  }

  // The chevron with `expandable`, or the invalid icon while `invalid`, which carries the
  // invalidation message as its title
  getIndicationIcon() {
    return new IconComponent({
      parent: this.getHeader().locator(':scope > .lx-indications'),
      directChild: true,
    });
  }

  // Not rendered when the block is not `selectable`
  async getSelectionControl() {
    const { hasSelecting, selectionKind } = await this.getState();

    if (!hasSelecting) {
      throw new Error('Selection control is not available for hasSelecting: false');
    }

    switch (selectionKind) {
      case 'single':
        return new RadioButtonComponent({ parent: this.#icons });
      case 'multiple':
        return new CheckboxComponent({ parent: this.#icons });
      default:
        throw new Error(`Unknown selectionKind: ${selectionKind}`);
    }
  }

  // Rendered with exactly one action. Action ids are not scoped by the block id, so the button is
  // looked up inside the block.
  getActionButton({ id }) {
    return new ButtonComponent({ parent: this.#actions, id });
  }

  // Rendered with two or more actions. Its `getActionButton({ id })` returns the menu actions by
  // action id.
  async getActionsMenu() {
    return new DropDownMenuComponent({
      parent: this.#actions,
      id: `${await this.getComponentId()}-actions-menu`,
    });
  }

  // Shown while expanded
  getBody() {
    return this.root.locator(':scope > .lx-data-block-content > .lx-main');
  }

  // The `toolbar` slot, shown below the body content
  getFooter() {
    return this.getBody().locator(':scope > footer.lx-button-set');
  }
}
