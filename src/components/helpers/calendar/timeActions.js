/** @import { Locator } from '@playwright/test' */
/** @import { CalendarPickerBase } from '../CalendarPickerBase.js' */
import { DEFAULT_ACTION_TIMEOUT, clickInPage } from '../actions.js';
import {
  closeIfOpen,
  expectInputTime,
  getEditablePicker,
  openForEntry,
  requireInteger,
} from './calendarShared.js';

// Picks a time in the time columns of the date time picker

const TIME_MODES = ['time', 'time-full', 'date-time', 'date-time-full'];

/**
 * Picks a value in a time column. A column renders only a few values around the middle one, so it is
 * scrolled with its buttons until the value shows. The values on the way are not clicked, as every
 * click sets the time.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ column: string, value: number, timeout: number }} options
 * @returns {Promise<boolean>} `false` when the column does not offer the value now
 */
async function pickTimeValue(picker, { column, value, timeout }) {
  const list = picker.getTimeList(column);

  const isPicked = await list.evaluate(
    async (viewport, { id, target, count }) => {
      // Values that slide out of the list stay rendered until their transition ends
      const find = (selector) =>
        /** @type {HTMLElement | null} */ (
          viewport.querySelector(`.lx-time-list-item${selector}:not([class*="-leave-active"])`)
        );
      const getMiddle = () => Number(find('.is-focused')?.dataset.value);
      const start = getMiddle();
      const direction = (target - start + count) % count <= count / 2 ? 'down' : 'up';
      const button = document.getElementById(`${id}-scroll-${direction}`);

      for (let i = 0; i < count; i += 1) {
        const item = find(`:is([data-value="${target}"], [data-value="0${target}"])`);

        if (item) {
          if (item.classList.contains('is-disabled')) return false;
          if (!item.classList.contains('lx-active')) item.click();
          return true;
        }

        button?.click();
        await new Promise((resolve) => setTimeout(resolve));

        // Scrolling skips the values that cannot be selected, and starts over after the last one
        if (getMiddle() === start) return false;
      }

      return false;
    },
    {
      id: `${picker.getPrefixedId()}-${column}`,
      target: value,
      count: column === 'hours' ? 24 : 60,
    },
    { timeout }
  );

  if (isPicked) {
    await list
      .locator(`.lx-active:is([data-value="${value}"], [data-value="0${value}"])`)
      .first()
      .waitFor({ timeout });
  }

  return isPicked;
}

/**
 * Picks an hour next to `hours`. With limits, it allows all minutes and seconds, unless they are less
 * than two hours apart.
 */
async function pickNeighborHour(picker, { hours, timeout }) {
  const neighbors = [hours + 1, hours - 1].filter((value) => value >= 0 && value <= 23);

  for (const value of neighbors) {
    if (await pickTimeValue(picker, { column: 'hours', value, timeout })) {
      return;
    }
  }
}

/**
 * Picks the values of all columns. With limits, the values a column offers depend on the other
 * columns, so a value that is not offered is tried again after the others are set.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ column: string, value: number }[]} values - the hours first
 * @param {{ timeout: number, message: string }} options
 */
async function pickTimeValues(picker, values, { timeout, message }) {
  let pending = values;
  let isDetourTried = false;

  while (pending.length > 0) {
    const blocked = [];

    for (const entry of pending) {
      if (!(await pickTimeValue(picker, { ...entry, timeout }))) {
        blocked.push(entry);
      }
    }

    if (blocked.length < pending.length) {
      pending = blocked;
    } else if (!isDetourTried) {
      // Both limits can block every column, e.g. from 17:00 to 09:30 within 09:30 to 17:00
      isDetourTried = true;
      await pickNeighborHour(picker, { hours: values[0].value, timeout });
      pending = [...values].reverse();
    } else {
      const columns = blocked.map(({ column }) => column).join(' and ');

      throw new Error(`${message}: the ${columns} are out of range or not in the picker's steps`);
    }
  }
}

/**
 * Picks a time in the time columns and closes the dropdown calendar.
 *
 * @param {CalendarPickerBase} target
 * @param {{ hours: number, minutes: number, seconds?: number }} time
 * @param {{ timeout?: number, message: string }} options
 */
export async function pickTime(
  target,
  { hours, minutes, seconds },
  { timeout = DEFAULT_ACTION_TIMEOUT, message }
) {
  requireInteger(hours, { name: 'hours', min: 0, max: 23, message });
  requireInteger(minutes, { name: 'minutes', min: 0, max: 59, message });

  const picker = await getEditablePicker(target, { timeout, message });
  const { mode, hasDropdown } = await openForEntry(picker, { modes: TIME_MODES, timeout, message });
  const values = [
    { column: 'hours', value: hours },
    { column: 'minutes', value: minutes },
  ];

  if (mode.endsWith('-full')) {
    requireInteger(seconds, { name: 'seconds', min: 0, max: 59, message });
    values.push({ column: 'seconds', value: seconds });
  } else if (seconds !== undefined) {
    throw new Error(`${message}: the picker kind has no seconds`);
  }

  // Narrow screens show the time of a date time picker instead of its days, behind a button
  const timeButton = picker.getMobileTimeButton().getRoot();
  const lists = picker.getTimeLists();

  await lists.first().or(timeButton).first().waitFor({ timeout });

  const isBehindButton = (await lists.count()) === 0;

  if (isBehindButton) {
    await clickInPage(timeButton, { timeout });
    await lists.first().waitFor({ timeout });
  }

  await pickTimeValues(picker, values, { timeout, message });

  if (isBehindButton) {
    await clickInPage(timeButton, { timeout });
    await lists.first().waitFor({ state: 'detached', timeout });
  }

  if (hasDropdown) {
    await closeIfOpen(picker);
    await expectInputTime(picker.getInput(), {
      time: values.map(({ value }) => value),
      timeout,
      message,
    });
  }
}
