/** @import { Locator } from '@playwright/test' */
import { ATTEMPT_TIMEOUT, DEFAULT_ACTION_TIMEOUT, retry } from './actions.js';

// The height the virtualizer assumes for rows it has not measured yet
const ESTIMATED_ROW_HEIGHT = 72;

// How long a scroll step waits for the virtualizer to render rows for the new position
const RENDER_WAIT = 500;

// About one animation frame
const RENDER_POLL_INTERVAL = 16;

// How long a revealed row must keep its position to count as settled
const SETTLE_DELAY = 50;

// Values the page function needs; it cannot read module constants
const SCROLL_OPTIONS = {
  rowHeight: ESTIMATED_ROW_HEIGHT,
  renderWait: RENDER_WAIT,
  pollInterval: RENDER_POLL_INTERVAL,
};

// Runs in the page, so it cannot call other module functions. Returns whether the scroll
// container moved, once the virtualizer has rendered rows for the new position (the rendered
// `data-index` values change) or after `renderWait`, so the next step cannot skip rows. Rows are
// estimated `rowHeight` high until measured, so `towards` steps toward the rendered rows' indexes
// instead of jumping to `index * rowHeight`.
/**
 * @param {Element} content
 * @param {{ to: 'top' | 'down' | 'towards', index?: number, rowHeight: number,
 *   renderWait: number, pollInterval: number }} options
 */
async function scrollContent(content, { to, index = 0, rowHeight, renderWait, pollInterval }) {
  let scroller = document.scrollingElement;

  for (
    let node = content.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (
      /(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY) &&
      node.scrollHeight > node.clientHeight
    ) {
      scroller = node;
      break;
    }
  }

  const before = scroller.scrollTop;
  const renderedIndexes = () =>
    Array.from(content.querySelectorAll('[data-index]'), (row) => row.getAttribute('data-index'))
      .sort()
      .join();
  const renderedBefore = renderedIndexes();

  if (to === 'top') {
    const scrollerTop =
      scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    scroller.scrollTop += content.getBoundingClientRect().top - scrollerTop;
  } else if (to === 'down') {
    // Half a viewport per step, measured on the rows in view: rows measured after a step move the
    // others, and rows still rendered for an earlier position are not in view
    const viewTop =
      scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    const viewBottom = viewTop + scroller.clientHeight;
    const inView = Array.from(content.querySelectorAll('[data-index]'))
      .filter((row) => {
        const rect = row.getBoundingClientRect();
        return rect.bottom > viewTop && rect.top < viewBottom;
      })
      .sort((a, b) => Number(a.getAttribute('data-index')) - Number(b.getAttribute('data-index')));
    const middle = inView[Math.floor(inView.length / 2)];

    if (middle) {
      middle.scrollIntoView({ block: 'start' });
    } else {
      scroller.scrollTop += Math.max(scroller.clientHeight / 2, rowHeight);
    }
  } else {
    const rendered = Array.from(content.querySelectorAll('[data-index]'), (row) =>
      Number(row.getAttribute('data-index'))
    );
    const first = rendered.length ? Math.min(...rendered) : 0;
    const last = rendered.length ? Math.max(...rendered) : 0;

    if (index > last) {
      scroller.scrollTop += (index - last) * rowHeight;
    } else if (index < first) {
      scroller.scrollTop -= (first - index) * rowHeight;
    }
  }

  if (scroller.scrollTop === before) {
    return false;
  }

  const deadline = Date.now() + renderWait;

  while (renderedIndexes() === renderedBefore && Date.now() < deadline) {
    await new Promise((resolve) => {
      setTimeout(resolve, pollInterval);
    });
  }

  return true;
}

/**
 * Scrolls a virtualized container until the target renders. Virtualized lists render only the
 * items around the scrolled area: by index the container steps toward the item's position, by id
 * it scrolls down from the top until the item renders. Rejects at once when the container cannot
 * scroll further.
 *
 * @param {{ content: Locator, target: Locator, index: number | null, missing: string,
 *   timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function scrollUntilRendered({
  content,
  target,
  index,
  missing,
  timeout = DEFAULT_ACTION_TIMEOUT,
  message,
}) {
  const deadline = Date.now() + timeout;

  // By id the item's position is unknown, so search from the top
  if (index === null) {
    await content.evaluate(scrollContent, { ...SCROLL_OPTIONS, to: 'top' });
  }

  for (;;) {
    if ((await target.count()) > 0) {
      return;
    }

    const scrolled =
      index === null
        ? await content.evaluate(scrollContent, { ...SCROLL_OPTIONS, to: 'down' })
        : await content.evaluate(scrollContent, { ...SCROLL_OPTIONS, to: 'towards', index });

    if (!scrolled) {
      if ((await target.count()) > 0) {
        return;
      }

      throw new Error(`${message}: ${missing}`);
    }

    if (Date.now() > deadline) {
      throw new Error(`${message} (after ${timeout} ms): the item is not rendered yet`);
    }
  }
}

/**
 * Centers the target in its scroll container and waits until it stays there. A virtualizer
 * estimates the size of rows it has not measured yet, so rows keep moving for a moment after they
 * render; this retries until the target's position holds and it is in the viewport.
 *
 * @param {{ target: Locator, missing: string, timeout?: number, message: string }} options
 * @returns {Promise<void>}
 */
export async function revealInView({ target, missing, timeout, message }) {
  try {
    await target.waitFor({ state: 'attached', timeout: timeout ?? DEFAULT_ACTION_TIMEOUT });
  } catch (error) {
    throw new Error(`${message}: ${missing}`, { cause: error });
  }

  await retry(
    async () => {
      const settled = await target.evaluate(
        async (el, settleDelay) => {
          el.scrollIntoView({ block: 'center', inline: 'nearest' });
          const { top } = el.getBoundingClientRect();
          await new Promise((resolve) => {
            setTimeout(resolve, settleDelay);
          });
          const rect = el.getBoundingClientRect();
          const viewportHeight = window.visualViewport?.height ?? window.innerHeight;

          return rect.top === top && rect.bottom > 0 && rect.top < viewportHeight;
        },
        SETTLE_DELAY,
        { timeout: ATTEMPT_TIMEOUT }
      );

      if (!settled) {
        throw new Error('the item is still moving while the rows are measured');
      }
    },
    { timeout, message }
  );
}
