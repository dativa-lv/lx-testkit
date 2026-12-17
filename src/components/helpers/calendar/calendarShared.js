/** @import { Locator } from '@playwright/test' */
/** @import { CalendarPickerBase } from '../CalendarPickerBase.js' */
import { ATTEMPT_TIMEOUT, DEFAULT_ACTION_TIMEOUT, readAttribute, retry } from '../actions.js';

// Building blocks for the actions of the date time picker and the date time range. `name` is the
// range input, 'from' or 'till'. The calendar is looked up without it: only the legacy range has a
// calendar per input, and its dates are typed.

/**
 * Returns the picker to act on, with its id, which a picker built with `{ parent }` alone does not
 * have: the inputs and the calendar are found by it. Throws for a picker that cannot be changed.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ timeout?: number, message: string }} options
 * @returns {Promise<CalendarPickerBase>}
 */
export async function getEditablePicker(
  picker,
  { timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  const root = picker.getRoot();

  await root.waitFor({ timeout });

  // Read-only pickers render the value without this wrapper
  const wrapper = root.locator('.lx-date-time-picker-wrapper');

  if ((await wrapper.count()) === 0) {
    throw new Error(`${message}: the picker is read-only`);
  }

  if ((await readAttribute(wrapper, 'data-disabled', { timeout })) !== null) {
    throw new Error(`${message}: the picker is disabled`);
  }

  if ((await root.locator('.lx-day-month-picker').count()) > 0) {
    throw new Error(
      `${message}: the day-month kind is two value pickers, use ValuePickerComponent with the ids "${await picker.getId()}-day" and "${await picker.getId()}-month"`
    );
  }

  return picker.withId();
}

export function requireInteger(value, { name, min, max, message }) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${message}: ${name} must be an integer from ${min} to ${max}`);
  }
}

function numbersOf(text) {
  return (text.match(/\d+/g) ?? []).map(Number);
}

/**
 * Waits until the input shows the expected value. A picker replaces a value it rejects with the
 * current date or clears it, without any error. `timeout` is for a page that is slow to respond;
 * once it responds, the value has only a short time to change, so rejected values fail fast.
 *
 * @param {Locator} input
 * @param {{ isExpected: (numbers: number[], value: string) => boolean, reason: string,
 *   timeout: number, message: string }} options - `numbers` are the numbers in the value
 */
async function expectInput(input, { isExpected, reason, timeout, message }) {
  await input.waitFor({ timeout });
  await retry(
    async () => {
      const value = await input.inputValue({ timeout });

      if (!isExpected(numbersOf(value), value)) {
        throw new Error(`the input shows "${value}", so ${reason}`);
      }
    },
    { timeout: ATTEMPT_TIMEOUT, message }
  );
}

/**
 * Only the numbers are compared, so "1.2.2025" and "01.02.2025." are equal.
 *
 * @param {Locator} input
 * @param {{ text: string, timeout: number, message: string }} options
 */
export async function expectInputText(input, { text, timeout, message }) {
  await expectInput(input, {
    isExpected: (numbers, value) =>
      numbers.join() === numbersOf(text).join() && (value === '') === (text === ''),
    reason: 'the value is out of range or not in the display format',
    timeout,
    message,
  });
}

/**
 * The date comes first in the input, with its parts in the order of the display format.
 *
 * @param {Locator} input
 * @param {{ year: number, month: number, day: number, timeout: number, message: string }} options
 */
export async function expectInputDate(input, { year, month, day, timeout, message }) {
  const sort = (numbers) => [...numbers].sort((a, b) => a - b).join();

  await expectInput(input, {
    isExpected: (numbers) => sort(numbers.slice(0, 3)) === sort([year, month, day]),
    reason: 'the date is out of range',
    timeout,
    message,
  });
}

/**
 * The time comes last in the input.
 *
 * @param {Locator} input
 * @param {{ time: number[], timeout: number, message: string }} options
 */
export async function expectInputTime(input, { time, timeout, message }) {
  await expectInput(input, {
    isExpected: (numbers) => numbers.slice(-time.length).join() === time.join(),
    reason: 'the time was not kept',
    timeout,
    message,
  });
}

/**
 * Opens the calendar for an entry, unless it is inline or already open.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ name?: string, edge?: 'start' | 'end', modes: string[], timeout: number,
 *   message: string }} options
 * @returns {Promise<{ calendar: Locator, mode: string, hasDropdown: boolean }>}
 */
export async function openForEntry(picker, { name, edge, modes, timeout, message }) {
  const calendar = picker.getCalendarContainer();
  const hasDropdown = (await picker.getInput(name).count()) > 0;

  // Opening an open range calendar again moves the selection to the other input
  if (hasDropdown && (edge || (await calendar.count()) === 0)) {
    await picker.openCalendar(name);
  }

  await calendar.waitFor({ timeout });

  const classes = (await readAttribute(calendar, 'class', { timeout })) ?? '';
  const mode = modes.find((value) => classes.split(/\s+/).includes(`mode-${value}`));

  if (!mode) {
    throw new Error(`${message}: the picker kind is not ${modes.join(' or ')}`);
  }

  return { calendar, mode, hasDropdown };
}

/** @param {CalendarPickerBase} picker */
export async function closeIfOpen(picker) {
  if ((await picker.getDropdownPanel().count()) > 0) {
    await picker.closeCalendar();
  }
}
