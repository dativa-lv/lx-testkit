/** @import { Locator, Page } from '@playwright/test' */

// The id LX/UI renders on a component root: `data-id`, or `id` where the root has no `data-id`
function readId(root) {
  return root.evaluate((el) => el.getAttribute('data-id') || el.getAttribute('id'));
}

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

    this.page = page ?? parent.page();
    this.id = id;
    // `visibleOnly` matches only visible elements, for components rendered in several variants of
    // which CSS shows one, depending on the viewport width
    /** @type {Locator} */
    this.root = visibleOnly ? root.filter({ visible: true }) : root;
  }

  /**
   * Builds the component from any locator at or inside its root. Reads the id from the DOM, as
   * parts outside the root (poppers, panels) are found by it.
   *
   * @template {typeof BaseComponent} T
   * @this {T}
   * @param {Locator} locator
   * @returns {Promise<InstanceType<T>>}
   */
  static async from(locator) {
    const { component } = this;

    if (!component) {
      throw new Error(`${this.name} requires static component`);
    }

    if (typeof locator?.locator !== 'function' || typeof locator?.page !== 'function') {
      throw new Error(`${this.name}.from requires a locator`);
    }

    const root = locator.locator(`xpath=ancestor-or-self::*[@data-component="${component}"][1]`);
    const id = await readId(root);

    if (!id) {
      throw new Error(`${this.name}.from found a root without data-id or id`);
    }

    const instance = /** @type {InstanceType<T>} */ (new this({ page: locator.page(), id }));
    // Keeps the resolved root, so a repeated id elsewhere on the page cannot be matched instead
    instance.root = root;

    return instance;
  }

  /**
   * Builds the component found inside `parent`, like `{ parent }` does, and reads its id like
   * `from()`.
   *
   * @template {typeof BaseComponent} T
   * @this {T}
   * @param {Locator} parent
   * @param {{ directChild?: boolean }} [options]
   * @returns {Promise<InstanceType<T>>}
   */
  static async fromParent(parent, { directChild = false } = {}) {
    if (typeof parent?.locator !== 'function') {
      throw new Error(`${this.name}.fromParent requires a parent locator`);
    }

    const scope = directChild ? ':scope > ' : '';

    return this.from(parent.locator(`${scope}[data-component="${this.component}"]`));
  }

  /**
   * Returns the component id: the one it was built with, or, for a component built with
   * `{ parent }` alone, the `data-id` or `id` read from its root.
   *
   * @returns {Promise<string | null>}
   */
  async getId() {
    return this.id ?? readId(this.root);
  }

  /**
   * Returns the component with its id: itself when it has one, or, for a component built with
   * `{ parent }` alone, the same component built by `from()` with the id read from its root. For
   * methods that find parts by the id, such as teleported panels.
   *
   * @template {BaseComponent} T
   * @this {T}
   * @returns {Promise<T>}
   */
  async withId() {
    if (this.id) {
      return this;
    }

    const Component = /** @type {typeof BaseComponent} */ (this.constructor);

    return /** @type {T} */ (await Component.from(this.root));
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
