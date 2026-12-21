/** @import { Locator } from '@playwright/test' */
import { BaseComponent } from '../BaseComponent.js';
import { ButtonComponent } from '../ButtonComponent.js';
import { findHelperInfoWrapper } from './helperTextUtils.js';
import { isTouchOnly } from './touch.js';

// Getters shared by DateTimePickerComponent and DateTimeRangeComponent. `name` is
// 'from' or 'till' for the legacy range, which is two pickers with prefixed ids
export class CalendarPickerBase extends BaseComponent {
  /**
   * Each picker finds its own input.
   *
   * @param {string | null} [_name]
   * @returns {Locator}
   */
  getInput(_name = null) {
    throw new Error(`${this.constructor.name} must implement getInput()`);
  }

  /**
   * Each picker finds its own input wrapper.
   *
   * @param {string | null} [_name]
   * @returns {Locator}
   */
  getInputWrapper(_name = null) {
    throw new Error(`${this.constructor.name} must implement getInputWrapper()`);
  }

  getDateTimePickerWrapper() {
    return this.root.locator('.lx-date-time-picker-wrapper').first();
  }

  // Each input of a range has its own icon
  #getIconScope(name) {
    return name ? this.getInputWrapper(name) : this.root;
  }

  // The calendar or clock icon in the input
  getModifierIcon(name = null) {
    return this.#getIconScope(name).locator('.lx-modifier-icon').first();
  }

  getInvalidationIcon(name = null) {
    return this.#getIconScope(name).locator('.lx-invalidation-icon').first();
  }

  async getHelperInfoWrapper(name = null) {
    return findHelperInfoWrapper(this.#getIconScope(name).locator('.lx-input-icon-wrapper'));
  }

  // The inputs of the legacy range also have their own texts, which only screen readers get
  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message:not(.lx-invisible)').first();
  }

  getHelperText() {
    return this.root.locator('.lx-helper-text:not(.lx-invisible)');
  }

  // Calendar ids are built from the picker's id, which the legacy range prefixes with its name
  getPrefixedId(name = null) {
    return `${name ? `${name}-` : ''}${this.id}`;
  }

  getCalendarId(name = null) {
    return `${this.getPrefixedId(name)}-calendar`;
  }

  async openCalendar(name = null) {
    const picker = await this.withId();
    const input = picker.getInput(name);

    if (!(await isTouchOnly(input.page()))) {
      await input.press('ArrowDown');
      return;
    }

    // press() focuses with a tap there, so send the keyup the picker listens to in the page
    await input.evaluate((el) => {
      el.scrollIntoView({ block: 'nearest' });
      el.focus();
      el.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowDown', bubbles: true }));
    });
  }

  // A bottom sheet covers the screen, so it closes through its manual input button. A dropdown
  // closes on an outside pointerdown and click, sent to the body in the page, since a tap on real
  // touch devices misses a target scrolled out of view
  async closeCalendar(name = null) {
    const picker = await this.withId();
    const manualButton = picker.getManualInputButton(name).getRoot();

    if (await manualButton.isVisible()) {
      await manualButton.click();
      await picker.getDropdownPanel(name).waitFor({ state: 'detached' });
      await this.root.evaluate(() =>
        /** @type {HTMLElement | null} */ (document.activeElement)?.blur()
      );
      return;
    }

    await this.root.evaluate(() => {
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await picker.getDropdownPanel(name).waitFor({ state: 'detached' });
  }

  // Shown in the handle of the mobile bottom sheet
  getManualInputButton(name = null) {
    return new ButtonComponent({
      parent: this.getDropdownPanel(name).locator('.dropdown-handle-toolbar .handle-wrapper'),
    });
  }

  // Inline or in the open dropdown
  getCalendarContainer(name = null) {
    return this.root.page().locator(`[id="${this.getCalendarId(name)}"]`);
  }

  // Holds the Tab trap and the placement
  getDropdownPanel(name = null) {
    return this.root
      .page()
      .locator(
        `.lx-dropdown-panel-wrapper.date-picker-type:has([id="${this.getCalendarId(name)}"])`
      );
  }

  getCalendarHeader(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-header').first();
  }

  getCalendarFooter(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-footer').first();
  }

  getCalendarDay(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-day').first();
  }

  getCalendarMonth(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-month').first();
  }

  getCalendarYear(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-year').first();
  }

  getCalendarQuarter(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-quarter').first();
  }

  // Days of the shown month, without the leading and trailing days of the neighbouring ones
  getMonthDays(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-day:not(.lx-other-month)');
  }

  // While the calendar slides to another month both months are rendered, so the first match is
  // taken and assertions retry until the slide ends
  getCalendarDayByNumber(day, name = null) {
    const content = this.root
      .page()
      .locator('.lx-calendar-day-content', { hasText: new RegExp(`^${day}$`) });

    return this.getMonthDays(name).filter({ has: content }).first();
  }

  // Needed when two months are shown, as both have a day with the same number
  getCalendarDayByLabel(label, name = null) {
    const content = this.root.page().locator(`.lx-calendar-day-content[aria-label*="${label}"]`);

    return this.getMonthDays(name).filter({ has: content });
  }

  getDisabledCalendarDays(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-day.lx-disabled-date');
  }

  getFocusedCalendarCell(name = null) {
    return this.getCalendarContainer(name).locator(
      ':is(.lx-calendar-day, .lx-calendar-month, .lx-calendar-year, .lx-calendar-quarter):focus'
    );
  }

  getTodayCell(name = null) {
    return this.getCalendarContainer(name).locator(
      '.lx-calendar-day.lx-today:not(.lx-other-month)'
    );
  }

  // Legacy ranges prefix their button ids with the input name
  getClearButton(name = null) {
    return new ButtonComponent({
      parent: this.getCalendarFooter(name),
      id: `${this.getPrefixedId(name)}-clear-button`,
    });
  }

  getMonthLayoutButton(name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-months-select-button`,
    });
  }

  getYearLayoutButton(name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-years-select-button`,
    });
  }

  getTodayButton(name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-today-button`,
    });
  }

  getMobileTimeButton(name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-mobile-time-selection-button`,
    });
  }

  getCalendarWeekday(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-weekday').first();
  }

  getCalendarDayWrapper(name = null) {
    return this.getCalendarContainer(name).locator('.lx-calendar-day-wrapper').first();
  }

  getTimePickerContainer(name = null) {
    return this.getCalendarContainer(name).locator('.lx-time-picker-container').first();
  }

  // Pass 'hours', 'minutes' or 'seconds' for the scroll window of that column
  getTimeList(column = null, name = null) {
    const container = this.getCalendarContainer(name);
    if (!column) return container.locator('.lx-time-list-viewport').first();

    return container
      .locator('.lx-time-column')
      .filter({ has: this.root.page().locator(`[data-column="${column}"]`) })
      .locator('.lx-time-list-viewport');
  }

  getTimeLists(name = null) {
    return this.getCalendarContainer(name).locator('.lx-time-list-viewport');
  }

  // A value of a time column. Values sliding out of the column stay rendered until their transition
  // ends, so they are left out
  getTimeItem(column, value, name = null) {
    return this.getTimeList(column, name)
      .locator(
        `.lx-time-list-item:is([data-value="${value}"], [data-value="0${value}"]):not([class*="-leave-active"])`
      )
      .first();
  }

  // The value in the middle of a time column
  getFocusedTimeItem(column, name = null) {
    return this.getTimeList(column, name)
      .locator('.lx-time-list-item.is-focused:not([class*="-leave-active"])')
      .first();
  }

  // Pass 'hours', 'minutes' or 'seconds'
  getTimeScrollUpButton(column, name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-${column}-scroll-up`,
    });
  }

  // Pass 'hours', 'minutes' or 'seconds'
  getTimeScrollDownButton(column, name = null) {
    return new ButtonComponent({
      parent: this.getCalendarContainer(name),
      id: `${this.getPrefixedId(name)}-${column}-scroll-down`,
    });
  }

  getActiveTimeItem(name = null) {
    return this.getCalendarContainer(name).locator('.lx-time-list-item.lx-active').first();
  }

  // The dimmed cover behind the mobile bottom sheet
  getCurtain(name = null) {
    return this.root
      .page()
      .locator(`.popper:has([id="${this.getCalendarId(name)}"]) + .popper-curtain`);
  }

  getReadOnlyData() {
    return this.root.locator('.lx-data').first();
  }
}
