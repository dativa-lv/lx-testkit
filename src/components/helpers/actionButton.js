/** @import { Locator } from '@playwright/test' */
import { ButtonComponent } from '../ButtonComponent.js';

/**
 * Returns the button of an action that a component shows itself. LX/UI prefixes its id with the id
 * of the component; for a component built with `{ parent }` alone, only the end of the id is known.
 *
 * @param {{ parent: Locator, ownerId: string | null, id: string }} options
 * @returns {ButtonComponent}
 */
export function getOwnActionButton({ parent, ownerId, id }) {
  if (ownerId) {
    return new ButtonComponent({ parent, id: `${ownerId}-action-${id}` });
  }

  const button = new ButtonComponent({ parent });
  button.root = button.root.and(parent.page().locator(`[id$="-action-${id}"]`));

  return button;
}
