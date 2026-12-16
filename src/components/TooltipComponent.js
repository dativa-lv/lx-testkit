// The v-tooltip directive shares one panel in #poppers, so it is found by page, not by id
export class TooltipComponent {
  constructor({ page }) {
    if (!page) {
      throw new Error('TooltipComponent requires page');
    }

    this.page = page;
  }

  // hide() removes the panel, and it keeps aria-hidden="true" when the trigger has aria-describedby
  getPanel() {
    return this.page.locator('#poppers [id="lx-tooltip-panel"]');
  }

  getText() {
    return this.getPanel().locator('.lx-tooltip-text');
  }
}
