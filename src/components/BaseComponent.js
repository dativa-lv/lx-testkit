/** @import { Locator, Page } from '@playwright/test' */

export class BaseComponent {
  // Subclasses declare their data-component as `static component = 'lx-…'`
  /** @type {string} */
  static component;

  /**
   * @param {{ page?: Page, parent?: Locator, id?: string, directChild?: boolean,
   *   visibleOnly?: boolean }} [options]
   */
  constructor({
    page = null,
    parent = null,
    id = null,
    directChild = false,
    visibleOnly = false,
  } = {}) {
    const { component } = new.target;

    if (!component) {
      throw new Error(`${new.target.name} requires static component`);
    }

    if (!page && !parent) {
      throw new Error('BaseComponent requires page or parent');
    }

    if (!parent && !id) {
      throw new Error('BaseComponent requires id when parent is not provided');
    }

    // `directChild` matches only a direct child of `parent`, for components that can only be told
    // apart from nested ones of the same type by their position
    if (directChild && !parent) {
      throw new Error('BaseComponent requires parent when directChild is set');
    }

    const componentSelector = `${directChild ? ':scope > ' : ''}[data-component="${component}"]`;
    const escapedId = id ? (globalThis.CSS?.escape?.(id) ?? id) : id;
    const idSelector = id ? `[data-id="${escapedId}"], [id="${escapedId}"]` : '';

    const root = parent
      ? parent.locator(id ? `${componentSelector}:is(${idSelector})` : componentSelector)
      : page.locator(`${componentSelector}:is(${idSelector})`);

    this.page = page;
    this.id = id;
    // `visibleOnly` matches only visible elements, for components rendered in several variants of
    // which CSS shows one, depending on the viewport width
    /** @type {Locator} */
    this.root = visibleOnly ? root.filter({ visible: true }) : root;
  }

  getId() {
    return this.id;
  }

  getRoot() {
    return this.root;
  }

  async getState() {
    const state = await this.root.getAttribute('data-state');

    if (!state) {
      return {};
    }

    return JSON.parse(state);
  }
}
