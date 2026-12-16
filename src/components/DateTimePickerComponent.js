import { CalendarPickerBase } from './helpers/CalendarPickerBase.js';
import { findHelperInfoWrapper } from './helpers/helperTextUtils.js';

export class DateTimePickerComponent extends CalendarPickerBase {
  static component = 'lx-date-time-picker';

  getInput() {
    return this.root.locator(`input.lx-date-time-picker[id="${this.id}"]`).first();
  }

  getInputWrapper() {
    return this.root.locator('.lx-input-wrapper').first();
  }

  getDateTimePickerWrapper() {
    return this.root.locator('.lx-date-time-picker-wrapper').first();
  }

  getCalendarPanel() {
    return this.page
      .locator('.popper.fullscreen-popper .lx-dropdown-panel')
      .first();
  }

  getSelectedDay() {
    return this.root.locator('.lx-selected-day').first();
  }

  getCalendarDayButton() {
    return this.root.locator('.lx-calendar-day button').first();
  }

  getInvalidationMessage() {
    return this.root.locator('.lx-invalidation-message').first();
  }

  // A day of the shown month that is not selected
  getCalendarDay() {
    return this.getCalendarContainer()
      .locator('.lx-calendar-day:not(.lx-other-month):not(.lx-selected-day)')
      .first();
  }

  // The calendar or clock icon in the input
  getModifierIcon() {
    return this.root.locator('.lx-modifier-icon').first();
  }

  getInvalidationIcon() {
    return this.root.locator('.lx-invalidation-icon').first();
  }

  getHelperText() {
    return this.root.locator('.lx-helper-text');
  }

  async getHelperInfoWrapper() {
    return findHelperInfoWrapper(this.root.locator('.lx-input-icon-wrapper'));
  }
}
