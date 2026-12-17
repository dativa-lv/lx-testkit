import { CalendarPickerBase } from './helpers/CalendarPickerBase.js';
import { clearValue, fillInputs, pickDates, pickInCalendar } from './helpers/calendar/calendarActions.js';
import { pickTime } from './helpers/calendar/timeActions.js';

export class DateTimePickerComponent extends CalendarPickerBase {
  static component = 'lx-date-time-picker';

  getInput() {
    return this.root.locator(`input.lx-date-time-picker[id="${this.id}"]`).first();
  }

  getInputWrapper() {
    return this.root.locator('.lx-input-wrapper').first();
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

  // A day of the shown month that is not selected
  getCalendarDay() {
    return this.getCalendarContainer()
      .locator('.lx-calendar-day:not(.lx-other-month):not(.lx-selected-day)')
      .first();
  }

  /**
   * Types a value in the picker's display format and commits it; an empty text clears the value.
   * Rejects when the picker does not keep the value, because it is out of range or not a date. For
   * kinds with a text input: dates, times and years.
   *
   * @param {string} text
   * @param {{ timeout?: number }} [options]
   */
  async fill(text, { timeout } = {}) {
    await fillInputs(this, [{ text }], {
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not fill "${text}"`,
    });
  }

  /**
   * Clears the value with the calendar's clear button. For every kind except `day-month`, also
   * for those without a text input to `fill`. Does nothing when the picker is empty.
   *
   * @param {{ timeout?: number }} [options]
   */
  async clear({ timeout } = {}) {
    await clearValue(this, {
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not clear`,
    });
  }

  /**
   * Picks a date in the calendar, for the kinds with days: `date`, `birth-date`, `date-time` and
   * `date-time-full`, which keep their time. Also works for the inline calendars, which have no text
   * input to `fill`.
   *
   * @param {{ year: number, month: number, day: number }} value - `month` is 1 to 12
   * @param {{ timeout?: number }} [options]
   */
  async selectDate({ year, month, day }, { timeout } = {}) {
    await pickDates(this, [{ year, month, day }], {
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not select ${JSON.stringify({ year, month, day })}`,
    });
  }

  /**
   * Picks a time in the time columns, for the kinds with time: `time`, `time-full`, `date-time` and
   * `date-time-full`. The `-full` kinds need `seconds`. A date time keeps its date; without one,
   * call `selectDate` first. Also works for the inline calendars, which have no text input to
   * `fill`.
   *
   * @param {{ hours: number, minutes: number, seconds?: number }} value - `hours` is 0 to 23
   * @param {{ timeout?: number }} [options]
   */
  async selectTime({ hours, minutes, seconds }, { timeout } = {}) {
    await pickTime(this, { hours, minutes, seconds }, {
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not select ${JSON.stringify({ hours, minutes, seconds })}`,
    });
  }

  /**
   * Picks a month in the calendar, for `kind="month-year"` and `kind="month"`, which needs no year.
   *
   * @param {{ year?: number, month: number }} value - `month` is 1 to 12
   * @param {{ timeout?: number }} [options]
   */
  async selectMonth({ year, month }, { timeout } = {}) {
    await pickInCalendar(this, [{ year, month }], {
      unit: 'month',
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not select ${JSON.stringify({ year, month })}`,
    });
  }

  /**
   * Picks a year in the calendar, for `kind="year"`. Also works for the inline calendar, which has
   * no text input to `fill`.
   *
   * @param {number} year
   * @param {{ timeout?: number }} [options]
   */
  async selectYear(year, { timeout } = {}) {
    await pickInCalendar(this, [{ year }], {
      unit: 'year',
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not select the year ${year}`,
    });
  }

  /**
   * Picks a quarter in the calendar, for `kind="quarters"`.
   *
   * @param {{ year: number, quarter: number }} value - `quarter` is 1 to 4
   * @param {{ timeout?: number }} [options]
   */
  async selectQuarter({ year, quarter }, { timeout } = {}) {
    await pickInCalendar(this, [{ year, quarter }], {
      unit: 'quarter',
      timeout,
      message: `DateTimePickerComponent "${await this.getId()}" did not select ${JSON.stringify({ year, quarter })}`,
    });
  }
}
