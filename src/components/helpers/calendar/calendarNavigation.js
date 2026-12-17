/** @import { Locator } from '@playwright/test' */
/** @import { CalendarPickerBase } from '../CalendarPickerBase.js' */
import { clickInPage, matching, retry } from '../actions.js';

// Moves the calendar to a year, quarter or month, and throws when the limits of the picker do not
// allow it

// How many decades a search for a year moves through before it gives up
const MAX_SLIDES = 50;

// While the calendar slides to other years, the old and the new ones are both rendered
async function waitForSlideEnd(calendar, { timeout, message }) {
  await retry(
    async () => {
      const count = await calendar.locator('[role="rowgroup"]').count();

      if (count !== 1) {
        throw new Error(`the calendar shows ${count} grids`);
      }
    },
    { timeout, message: `${message}: the calendar did not settle` }
  );
}

/**
 * Moves the year or quarter grid by decades until it shows `year`.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ year: number, getYear: (year: number) => Locator,
 *   labels: Locator, timeout: number, message: string }} options - `labels` are the elements
 *   whose text is a shown year
 */
async function slideToYear(picker, { year, getYear, labels, timeout, message }) {
  const calendar = picker.getCalendarContainer();

  for (let i = 0; i < MAX_SLIDES; i += 1) {
    await waitForSlideEnd(calendar, { timeout, message });

    const years = (await labels.allTextContents()).map(Number);
    const first = Math.min(...years);
    const last = Math.max(...years);

    if (year >= first && year <= last) {
      return;
    }

    const isBefore = year < first;
    const button = calendar.locator(
      `[id="${picker.getPrefixedId()}-${isBefore ? 'previous' : 'next'}-slide-button"]`
    );

    if (await button.isDisabled()) {
      throw new Error(`${message}: the year is out of range`);
    }

    await clickInPage(button, { timeout });
    await getYear(isBefore ? first - 5 : last + 5).waitFor({ state: 'attached', timeout });
  }

  throw new Error(`${message}: the year was not found`);
}

export async function findYearCell(picker, { year, timeout, message }) {
  const calendar = picker.getCalendarContainer();
  const years = calendar.locator('.lx-calendar-year');
  const getYear = (value) => calendar.locator(`.lx-calendar-year[aria-label="${value}"]`);

  await years.first().waitFor({ timeout });
  await slideToYear(picker, { year, getYear, labels: years, timeout, message });

  return getYear(year);
}

// Opens the year grid, if it is not shown yet, and picks the year
async function pickYear(picker, { year, timeout, message }) {
  const years = picker.getCalendarContainer().locator('.lx-calendar-year');

  if ((await years.count()) === 0) {
    const button = picker.getYearLayoutButton().getRoot();

    // Disabled when the limits leave a single year
    if (await button.isDisabled()) {
      throw new Error(`${message}: the year is out of range`);
    }

    await clickInPage(button, { timeout });
  }

  const yearCell = await findYearCell(picker, { year, timeout, message });

  if ((await matching(yearCell, '.lx-disabled-year').count()) > 0) {
    throw new Error(`${message}: the year is out of range`);
  }

  await clickInPage(yearCell, { timeout });
}

// Month cells have no id and a localized label, but the label ends with the year and the cells are
// in calendar order
export async function findMonthCell(picker, { year, month, mode, timeout, message }) {
  const calendar = picker.getCalendarContainer();
  const months = calendar.locator('.lx-calendar-month');

  if (mode === 'month') {
    return months.nth(month - 1);
  }

  const years = calendar.locator('.lx-calendar-year');
  const monthsOfYear = calendar.locator(`.lx-calendar-month[aria-label$=", ${year}"]`);

  await months.or(years).first().waitFor({ timeout });

  if ((await monthsOfYear.count()) === 0) {
    await pickYear(picker, { year, timeout, message });
    await monthsOfYear.first().waitFor({ timeout });
  }

  await waitForSlideEnd(calendar, { timeout, message });

  return monthsOfYear.nth(month - 1);
}

export async function findQuarterCell(picker, { year, quarter, timeout, message }) {
  const calendar = picker.getCalendarContainer();
  const labels = calendar.locator('.lx-calendar-quarter-label');
  const getYear = (value) =>
    calendar.locator('.lx-calendar-quarter-row').filter({
      has: calendar
        .page()
        .locator('.lx-calendar-quarter-label', { hasText: new RegExp(`^\\s*${value}\\s*$`) }),
    });

  await labels.first().waitFor({ timeout });
  await slideToYear(picker, { year, getYear, labels, timeout, message });

  return getYear(year).locator('.lx-calendar-quarter').nth(quarter - 1);
}

/**
 * Shows the days of a month through the month and year grids, whose labels hold the year. Variants
 * with several months show the picked one first.
 *
 * @param {CalendarPickerBase} picker
 * @param {{ year: number, month: number, timeout: number, message: string }} options
 */
export async function showMonth(picker, { year, month, timeout, message }) {
  const calendar = picker.getCalendarContainer();
  const weeks = calendar.locator('.lx-calendar-weeks').first();
  const months = calendar.locator('.lx-calendar-month');
  const years = calendar.locator('.lx-calendar-year');
  const monthsOfYear = calendar.locator(`.lx-calendar-month[aria-label$=", ${year}"]`);
  const monthButton = picker.getMonthLayoutButton().getRoot();

  // An empty birth date picker starts with the year grid, and shows the months after it
  await weeks.or(months.first()).or(years.first()).first().waitFor({ timeout });

  if ((await weeks.count()) > 0) {
    // Disabled when the limits leave a single month, which is then the one shown
    if (await monthButton.isDisabled()) {
      const shownYears = await picker.getYearLayoutButton().getRoot().textContent({ timeout });

      if (!shownYears?.match(/\d+/g)?.includes(String(year))) {
        throw new Error(`${message}: the year is out of range`);
      }

      return;
    }

    await clickInPage(monthButton, { timeout });
    await months.first().waitFor({ timeout });
  }

  if ((await monthsOfYear.count()) === 0) {
    await pickYear(picker, { year, timeout, message });
    await weeks.or(months.first()).first().waitFor({ timeout });

    if ((await months.count()) === 0) {
      await clickInPage(monthButton, { timeout });
    }

    await monthsOfYear.first().waitFor({ timeout });
  }

  await waitForSlideEnd(calendar, { timeout, message });

  const monthCell = monthsOfYear.nth(month - 1);

  if ((await matching(monthCell, '.lx-disabled-month').count()) > 0) {
    throw new Error(`${message}: the month is out of range`);
  }

  await clickInPage(monthCell, { timeout });
  await weeks.waitFor({ timeout });
}
