import { ButtonComponent } from './ButtonComponent.js';
import { CalendarPickerBase } from './helpers/CalendarPickerBase.js';
import { clearValue, fillInputs, pickDates, pickInCalendar } from './helpers/calendar/calendarActions.js';

function toOrder({ year = 0, month = 0, quarter = 0, day = 0 }) {
  return (year * 100 + month + quarter) * 100 + day;
}

export class DateTimeRangeComponent extends CalendarPickerBase {
  static component = 'lx-date-time-range-picker';

  getInput(name) {
    switch (name) {
      case 'from':
        return this.root.locator(`input[id="from-${this.id}"]`);
      case 'till':
        return this.root.locator(`input[id="till-${this.id}"]`);
      default:
        throw new Error(`Unknown name: ${name}`);
    }
  }

  getInputWrapper(name) {
    switch (name) {
      case 'from':
        return this.root.locator(
          `.lx-start-input-and-separator-wrapper.lx-input-wrapper:has(input[id="from-${this.id}"])`
        );
      case 'till':
        return this.root.locator(`.lx-input-wrapper:has(input[id="till-${this.id}"])`);
      default:
        throw new Error(`Unknown name: ${name}`);
    }
  }

  openCalendar(name = 'from') {
    return super.openCalendar(name);
  }

  getMinDateButton() {
    return new ButtonComponent({
      parent: this.getCalendarFooter(),
      id: `${this.id}-min-date-button`,
    });
  }

  getMaxDateButton() {
    return new ButtonComponent({
      parent: this.getCalendarFooter(),
      id: `${this.id}-max-date-button`,
    });
  }

  /**
   * Types the start and end in the display format and commits them; an empty text clears the value.
   * An omitted one is left as it is. Rejects when the range does not keep a value, because it is out
   * of range or the end is before the start. For kinds with text inputs: dates and years.
   *
   * @param {{ from?: string, till?: string }} value
   * @param {{ timeout?: number }} [options]
   */
  async fill({ from, till }, { timeout } = {}) {
    const entries = [];

    // The legacy kind limits the start by the current end, which a new end replaces anyway
    if (from && till && (await this.root.locator('.legacy-pickers-wrapper').count()) > 0) {
      entries.push({ name: 'till', text: '' });
    }

    const values = [
      { name: 'from', text: from },
      { name: 'till', text: till },
    ].filter(({ text }) => text !== undefined);

    if (values.length === 0) {
      throw new Error('DateTimeRangeComponent.fill requires from or till');
    }

    const options = {
      timeout,
      message: `DateTimeRangeComponent "${await this.getId()}" did not fill ${JSON.stringify({ from, till })}`,
    };

    if (entries.length > 0) {
      await fillInputs(this, entries, options);
    }

    await fillInputs(this, values, options);
  }

  /**
   * Clears the start and the end. Does nothing when the range is empty.
   *
   * @param {{ timeout?: number }} [options]
   */
  async clear({ timeout } = {}) {
    const message = `DateTimeRangeComponent "${await this.getId()}" did not clear`;

    // The legacy kind has a calendar per input, both with a text input
    if ((await this.root.locator('.legacy-pickers-wrapper').count()) > 0) {
      const entries = ['from', 'till'].map((name) => ({ name, text: '' }));

      await fillInputs(this, entries, { timeout, message });
      return;
    }

    await clearValue(this, { names: ['from', 'till'], timeout, message });
  }

  /**
   * Picks the first and last date in the calendar, for `kind="date"`. The legacy kind has a
   * calendar per input, so its dates are typed with `fill`.
   *
   * @param {{ from: { year: number, month: number, day: number },
   *   till: { year: number, month: number, day: number } }} value - `month` is 1 to 12
   * @param {{ timeout?: number }} [options]
   */
  async selectDates({ from, till }, { timeout } = {}) {
    await this.#selectRange('date', { from, till }, timeout);
  }

  /**
   * Picks the first and last month in the calendar, for `kind="month-year"` and `kind="month"`,
   * which needs no years.
   *
   * @param {{ from: { year?: number, month: number }, till: { year?: number, month: number } }} value
   *   - `month` is 1 to 12
   * @param {{ timeout?: number }} [options]
   */
  async selectMonths({ from, till }, { timeout } = {}) {
    await this.#selectRange('month', { from, till }, timeout);
  }

  /**
   * Picks the first and last quarter in the calendar, for `kind="quarters"`.
   *
   * @param {{ from: { year: number, quarter: number },
   *   till: { year: number, quarter: number } }} value - `quarter` is 1 to 4
   * @param {{ timeout?: number }} [options]
   */
  async selectQuarters({ from, till }, { timeout } = {}) {
    await this.#selectRange('quarter', { from, till }, timeout);
  }

  /**
   * Picks the first and last year in the calendar, for `kind="year"`.
   *
   * @param {{ from: number, till: number }} value
   * @param {{ timeout?: number }} [options]
   */
  async selectYears({ from, till }, { timeout } = {}) {
    await this.#selectRange('year', { from: { year: from }, till: { year: till } }, timeout);
  }

  async #selectRange(unit, { from, till }, timeout) {
    const message = `DateTimeRangeComponent "${await this.getId()}" did not select ${JSON.stringify({ from, till })}`;

    if (!from || !till) {
      throw new Error(`${message}: from and till are required`);
    }

    if (toOrder(till) < toOrder(from)) {
      throw new Error(`${message}: till is before from`);
    }

    const entries = [
      { ...from, name: 'from', edge: /** @type {const} */ ('start') },
      { ...till, name: 'till', edge: /** @type {const} */ ('end') },
    ];

    if (unit !== 'date') {
      await pickInCalendar(this, entries, { unit, timeout, message });
      return;
    }

    if ((await this.root.locator('.legacy-pickers-wrapper').count()) > 0) {
      throw new Error(`${message}: the legacy kind is typed with fill()`);
    }

    await pickDates(this, entries, { timeout, message });
  }
}
