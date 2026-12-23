/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';

export class FileUploaderItem {
  constructor({ parentRoot, mode, id, domId }) {
    if (!id) {
      throw new Error('FileUploaderItem requires id');
    }

    /** @type {Locator} */
    this.parentRoot = parentRoot;
    this.mode = mode;
    this.id = id;
    this.domId = domId;
    /** @type {Locator} */
    this.root = this.parentRoot.locator(`[data-container="file-uploader-item"][id="${domId}"]`);
  }

  getRoot() {
    return this.root;
  }

  // The bordered box around the item, which carries the invalid state
  getContainer() {
    return this.root.locator('xpath=ancestor::*[contains(@class, "lx-list-item-container")][1]');
  }

  // The icon or image box; narrow items place the info button over it
  getPreview() {
    return this.root.locator('.lx-file-preview');
  }

  getPreviewImage() {
    return this.root.locator('.lx-file-preview img');
  }

  getDraftIndicator() {
    return this.root.locator('.lx-draft-indicator');
  }

  getName() {
    return this.root.locator('.lx-file-name-wrapper .lx-primary');
  }

  // Default mode lists size, extension and extra info as separate entries, compact joins them
  getMeta() {
    switch (this.mode) {
      case 'default':
        return this.root.locator('.lx-file-meta .lx-data');
      case 'compact':
        return this.root.locator('header .lx-secondary');
      default:
        throw new Error(`Unknown mode: ${this.mode}`);
    }
  }

  getRemoveButton() {
    return new ButtonComponent({ parent: this.root, id: `${this.domId}-remove-button` });
  }

  getInfoButton() {
    switch (this.mode) {
      case 'default':
        // Narrow items render a second info button with the same id over the preview and collapse the one next to the meta
        return new ButtonComponent({
          parent: this.root.locator(
            '.small-preview .lx-file-preview, .lx-uploaded-file-preview-wrapper:not(.small-preview) .lx-file-addition-data-wrapper'
          ),
          id: `${this.domId}-info-button`,
        });
      case 'compact':
        return new ButtonComponent({
          parent: this.root.locator('.lx-list-item-actions'),
          id: `${this.domId}-info-button`,
        });
      default:
        throw new Error(`Unknown mode: ${this.mode}`);
    }
  }

  getDownloadButton() {
    return this.root.locator('.lx-list-item[role="button"]');
  }

  getInvalidationMessage() {
    return this.root.locator(`[id="${this.domId}-invalidation-message"]`);
  }
}
