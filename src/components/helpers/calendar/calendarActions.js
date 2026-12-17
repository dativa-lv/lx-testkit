/** @import { Locator } from '@playwright/test' */
/** @import { CalendarPickerBase } from '../CalendarPickerBase.js' */
import {
  ATTEMPT_TIMEOUT,
  DEFAULT_ACTION_TIMEOUT,
  clickInPage,
  matching,
  readAttribute,
  retry,
} from '../actions.js';
import {
  findMonthCell,
  findQuarterCell,
  findYearCell,
  showMonth,
} from './calendarNavigation.js';
import {
  closeIfOpen,
  expectInputDate,
  expectInputText,
  getEditablePicker,
  openForEntry,
  requireInteger,
} from './calendarShared.js';

// Actions of the date time picker and the date time range, except for the time (timeActions.js)

const UNITS = {
  month: {
    modes: ['month', 'month-year'],
    max: 12,
    findCell: findMonthCell,
  },
  quarter: {
    modes: ['quarters'],
    max: 4,
    findCell: findQuarterCell,
  },
  year: {
    modes: ['year'],
    max: 9999,
    findCell: findYearCell,
  },
};

/**
 * Types the texts into the inputs, in order, and commits each one. The picker reads a typed value
 * only on `change`, which browsers send when the input loses focus; it is sent here directly, as
 * touch-only devices have no reliable keyboard or blur.
 *
 * @param {CalendarPickerBase} target
 * @param {{ name?: string, text: string }[]} entries
 * @param {{ timeout?: number, message: string }} options
 */
export async function fillInputs(
  target,
  entries,
  { timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  const picker = await getEditablePicker(target, { timeout, message });

  for (const { name, text } of entries) {
    const input = picker.getInput(name);

    if ((await input.count()) === 0) {
      throw new Error(`${message}: the picker has no text input`);
    }

    if ((await readAttribute(input, 'readonly', { timeout })) !== null) {
      throw new Error(`${message}: values of this kind are picked in the calendar, not typed`);
    }

    await input.fill(text, { timeout });
    await input.evaluate((el) => el.dispatchEvent(new Event('change', { bubbles: true })));
    await expectInputText(input, { text, timeout, message });
  }

  // A later value can clear an earlier one, e.g. an end date before the start date
  for (const { name, text } of entries) {
    await expectInputText(picker.getInput(name), { text, timeout, message });
  }
}

/**
 * Clears the value with the calendar's clear button and closes the dropdown calendar. Unlike an
 * empty text, it works for read-only inputs and for inline calendars. Does nothing for an empty
 * picker, whose clear button is disabled.
 *
 * @param {CalendarPickerBase} target
 * @param {{ names?: string[], timeout?: number, message: string }} options - `names` are the
 *   inputs of a range
 */
export async function clearValue(
  target,
  { names = [undefined], timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  const picker = await getEditablePicker(target, { timeout, message });
  const calendar = picker.getCalendarContainer();
  const hasDropdown = (await picker.getInput(names[0]).count()) > 0;

  if (hasDropdown && (await calendar.count()) === 0) {
    await picker.openCalendar(names[0]);
  }

  const button = picker.getClearButton().getRoot();

  await button.waitFor({ state: 'attached', timeout });
  await retry(
    async () => {
      if (await button.isDisabled({ timeout: ATTEMPT_TIMEOUT })) {
        return;
      }

      await clickInPage(button);
      await matching(button, ':disabled').waitFor({ state: 'attached', timeout: ATTEMPT_TIMEOUT });
    },
    { timeout, message }
  );

  if (!hasDropdown) {
    return;
  }

  await picker.closeCalendar();

  for (const name of names) {
    await expectInputText(picker.getInput(name), { text: '', timeout, message });
  }
}

/**
 * Waits until one of the cells is selected. The calendar can close by itself instead, when the
 * limits leave nothing else to pick.
 *
 * @param {Locator} calendar
 * @param {{ cells: Locator, unit: string, edge?: 'start' | 'end', timeout: number,
 *   message: string }} options
 */
async function waitForPick(calendar, { cells, unit, edge, timeout, message }) {
  const selected = matching(cells, `.lx-selected-${edge ? `${edge}-` : ''}${unit}`);

  await retry(
    async () => {
      const isClosed = (await calendar.count()) === 0;

      if (!isClosed && (await selected.count()) === 0) {
        throw new Error(`the ${unit} is not selected`);
      }
    },
    { timeout, message }
  );
}

/**
 * Picks months, quarters or years in the calendar, in order, and closes the dropdown calendar.
 *
 * @param {CalendarPickerBase} target
 * @param {{ name?: string, year?: number, month?: number, quarter?: number,
 *   edge?: 'start' | 'end' }[]} entries - `edge` is the end of the range the entry sets
 * @param {{ unit: 'month' | 'quarter' | 'year', timeout?: number, message: string }} options
 */
export async function pickInCalendar(
  target,
  entries,
  { unit, timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  const { modes, max, findCell } = UNITS[unit];

  for (const entry of entries) {
    requireInteger(entry[unit], { name: unit, min: 1, max, message });
  }

  const picker = await getEditablePicker(target, { timeout, message });

  for (const { name, year, month, quarter, edge } of entries) {
    const { calendar, mode, hasDropdown } = await openForEntry(picker, {
      name,
      edge,
      modes,
      timeout,
      message,
    });

    if (mode !== 'month') {
      requireInteger(year, { name: 'year', min: 1, max: 9999, message });
    }

    const cell = await findCell(picker, {
      year,
      month,
      quarter,
      mode,
      timeout,
      message,
    });

    if ((await matching(cell, `.lx-disabled-${unit}`).count()) > 0) {
      throw new Error(`${message}: the ${unit} is out of range`);
    }

    await clickInPage(cell, { timeout });

    // Only the single picker closes by itself. For a month of a year it does only when the limits
    // leave a single year, which waitForPick allows for
    if (hasDropdown && !edge && mode !== 'month-year') {
      await picker.getDropdownPanel().waitFor({ state: 'detached', timeout });
      continue;
    }

    await waitForPick(calendar, { cells: cell, unit, edge, timeout, message });
  }

  await closeIfOpen(picker);
}

const DATE_MODES = ['date', 'birth-date', 'date-time', 'date-time-full'];

function requireDate({ year, month, day }, message) {
  requireInteger(year, { name: 'year', min: 1, max: 9999, message });
  requireInteger(month, { name: 'month', min: 1, max: 12, message });

  const date = new Date(2000, month, 0);

  // Set separately, because the constructor reads the years 0 to 99 as 1900 to 1999
  date.setFullYear(year, month, 0);
  requireInteger(day, { name: 'day', min: 1, max: date.getDate(), message });
}

/**
 * Picks dates in the calendar, in order, and closes the dropdown calendar.
 *
 * @param {CalendarPickerBase} target
 * @param {{ name?: string, year: number, month: number, day: number,
 *   edge?: 'start' | 'end' }[]} entries - `edge` is the end of the range the entry sets
 * @param {{ timeout?: number, message: string }} options
 */
export async function pickDates(
  target,
  entries,
  { timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  for (const entry of entries) {
    requireDate(entry, message);
  }

  const picker = await getEditablePicker(target, { timeout, message });

  for (const { name, year, month, day, edge } of entries) {
    const { calendar } = await openForEntry(picker, {
      name,
      edge,
      modes: DATE_MODES,
      timeout,
      message,
    });

    await showMonth(picker, { year, month, timeout, message });

    const content = calendar
      .page()
      .locator('.lx-calendar-day-content', { hasText: new RegExp(`^\\s*${day}\\s*$`) });
    const days = calendar
      .locator('.lx-calendar-day:not(.lx-other-month)')
      .filter({ has: content });
    const enabledDay = calendar
      .locator('.lx-calendar-weeks')
      .first()
      .locator('.lx-calendar-day:not(.lx-other-month):not(.lx-disabled-date)')
      .filter({ has: content });

    if ((await enabledDay.count()) === 0) {
      throw new Error(`${message}: the day is out of range`);
    }

    await clickInPage(enabledDay, { timeout });
    await waitForPick(calendar, { cells: days, unit: 'day', edge, timeout, message });
  }

  await closeIfOpen(picker);

  for (const { name, year, month, day } of entries) {
    const input = picker.getInput(name);

    if ((await input.count()) > 0) {
      await expectInputDate(input, { year, month, day, timeout, message });
    }
  }
}
