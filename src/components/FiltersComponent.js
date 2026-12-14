import { ExpanderComponent } from './ExpanderComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { FormComponent } from './FormComponent.js';

// LxFilters renders an LxExpander with the filter's own id, so the root is that expander
// and the header, body, label, description and badge getters are inherited from it
export class FiltersComponent extends ExpanderComponent {
  getWrapper() {
    return this.root.locator('xpath=..');
  }

  getForm() {
    return new FormComponent({
      page: this.page,
      parent: this.getBody(),
      id: `${this.id}-form`,
    });
  }

  getShortlist() {
    return this.getWrapper().locator(':scope > .shortlist-wrapper');
  }

  // The shortlist form has a generated id, which its getters need
  async getShortlistForm() {
    return FormComponent.fromParent(this.getShortlist());
  }

  getSearchButton() {
    return new ButtonComponent({
      parent: this.getBody(),
      id: `${this.id}-search-button`,
    });
  }

  getClearButton() {
    return new ButtonComponent({
      parent: this.getBody(),
      id: `${this.id}-clear-button`,
    });
  }

  // The reset button in the header, shown when the filter has a shortlist reset
  getShortlistResetButton() {
    return new ButtonComponent({
      parent: this.getHeader(),
      id: `${this.id}-clear-button`,
    });
  }

  getFastFilterButton() {
    return new ButtonComponent({
      parent: this.getBody(),
      id: `${this.id}-fast-filter-button`,
    });
  }

  getFastFilterMenuButton() {
    return new ButtonComponent({
      parent: this.getBody(),
      id: `${this.id}-fast-filter-menu`,
    });
  }
}
