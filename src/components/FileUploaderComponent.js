import { BaseComponent } from './BaseComponent.js';
import { ButtonComponent } from './ButtonComponent.js';
import { EmptyStateComponent } from './EmptyStateComponent.js';
import { ToolbarComponent } from './ToolbarComponent.js';
import { FileUploaderItem } from './helpers/FileUploaderItem.js';
import { findHelperInfoWrapper } from './helpers/helperTextUtils.js';

export class FileUploaderComponent extends BaseComponent {
  static component = 'lx-file-uploader';

  async getInput() {
    const { readOnly } = await this.getState();

    if (readOnly) {
      throw new Error('File input is not available for readOnly: true');
    }

    return this.root.locator('input[type="file"]');
  }

  async getUploadButton() {
    const { readOnly } = await this.getState();

    if (readOnly) {
      throw new Error('Upload button is not available for readOnly: true');
    }

    return new ButtonComponent({
      parent: this.root,
      id: `${await this.getId()}-action-file-upload`,
    });
  }

  async getDropZone() {
    const { draggable, readOnly } = await this.getState();

    if (readOnly || !draggable) {
      throw new Error(
        `Drop zone is not available for draggable: ${draggable}, readOnly: ${readOnly}`
      );
    }

    return this.root.locator('.lx-draggable-drop-zone');
  }

  getItemsWrapper() {
    return this.root.locator('[data-container="file-uploader-items-wrapper"]');
  }

  getItems() {
    return this.getItemsWrapper().locator('[data-container="file-uploader-item"]');
  }

  async getItem({ id = null, n = null } = {}) {
    if (!id && typeof n !== 'number') {
      throw new Error('FileUploaderItem requires id or n');
    }

    const { mode } = await this.getState();
    const prefix = `${await this.getId()}-file-`;
    const domId = id ? `${prefix}${id}` : await this.getItems().nth(n).getAttribute('id');

    return new FileUploaderItem({
      parentRoot: this.getItemsWrapper(),
      mode,
      id: id ?? domId.slice(prefix.length),
      domId,
    });
  }

  getToolbar() {
    return new ToolbarComponent({ parent: this.getItemsWrapper() });
  }

  getEmptyState() {
    return new EmptyStateComponent({ parent: this.getItemsWrapper() });
  }

  getInvalidationMessage() {
    return this.root.locator(':scope > .lx-invalidation-message');
  }

  async getDetailsModal() {
    const modalId = `${await this.getId()}-info-modal`;
    const root = this.root.page().locator(`[id="${modalId}"]`);

    return {
      getRoot: () => root,
      getCloseButton: () => new ButtonComponent({ parent: root, id: `${modalId}-close-button` }),
    };
  }

  async getFileNames() {
    const names = await this.getItems()
      .locator('.lx-file-name-wrapper .lx-primary')
      .allTextContents();

    return names.map((name) => name.trim());
  }

  // `files` takes what Playwright's setInputFiles takes
  async uploadFiles(files) {
    await (await this.getInput()).setInputFiles(files);
  }

  // Dispatches a drag event with real File objects; `files` are { name, mimeType, buffer }, sent
  // as base64 so binary files arrive intact.
  // Without a drop zone it goes to the root, to check that drops are ignored there
  async dispatchDragEvent(type, files = []) {
    const { draggable, readOnly } = await this.getState();
    const target = draggable && !readOnly ? await this.getDropZone() : this.root;
    // One evaluate with no JS handle, as BrowserStack iOS drops the arguments of evaluateHandle
    await target.evaluate(
      (el, { eventType, list }) => {
        const dataTransfer = new DataTransfer();
        list.forEach(({ name, mimeType, content }) =>
          dataTransfer.items.add(
            new File([Uint8Array.from(atob(content), (c) => c.charCodeAt(0))], name, {
              type: mimeType,
            })
          )
        );

        const init = { bubbles: true, cancelable: true, dataTransfer };
        /** @type {Event & { dataTransfer?: DataTransfer }} */
        let event = typeof DragEvent === 'function' ? new DragEvent(eventType, init) : null;
        // Some engines ignore `dataTransfer` in the DragEvent init
        if (event?.dataTransfer !== dataTransfer) {
          event = new Event(eventType, init);
          Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
        }

        el.dispatchEvent(event);
      },
      {
        eventType: type,
        list: files.map(({ name, mimeType, buffer }) => ({
          name,
          mimeType,
          content: buffer.toString('base64'),
        })),
      }
    );
  }

  // Helper text and its icon are rendered after the root, not inside it
  getHelperText() {
    return this.root.locator('xpath=following-sibling::*[1][contains(@class, "lx-helper-text")]');
  }

  getHelperIconWrapper() {
    return this.root.locator(
      'xpath=following-sibling::*[1][contains(@class, "lx-helper-info-row")]'
    );
  }

  async getHelperInfoWrapper() {
    return findHelperInfoWrapper(this.getHelperIconWrapper());
  }
}
