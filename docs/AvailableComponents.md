## Available Components

Components covered by the test utils:

- `AppendableListComponent`
- `AutoCompleteComponent`
- `BadgeComponent`
- `ButtonComponent`
- `CameraComponent`
- `CardComponent`
- `ChatComponent`
- `CheckboxComponent`
- `ContentSwitcherComponent`
- `DataBlockComponent`
- `DataGridComponent`
- `DateTimePickerComponent`
- `DateTimeRangeComponent`
- `DialogComponent`
- `DropDownMenuComponent`
- `DurationInputComponent`
- `EmptyStateComponent`
- `EmptyValueComponent`
- `ExpanderComponent`
- `FileUploaderComponent`
- `FiltersComponent`
- `FormComponent`
- `IconComponent`
- `InfoBoxComponent`
- `InfoWrapperComponent`
- `ListComponent`
- `LoaderComponent`
- `MarkdownTextAreaComponent`
- `ModalComponent`
- `ModalFormComponent`
- `NotificationComponent`
- `NumberInputComponent`
- `PersonDisplayComponent`
- `RadioButtonComponent`
- `RowComponent`
- `SectionComponent`
- `SkipLinkComponent`
- `StateDisplayComponent`
- `StepsComponent`
- `TabControlComponent`
- `TextAreaComponent`
- `TextInputComponent`
- `ToggleComponent`
- `ToolbarComponent`
- `TooltipComponent`
- `ValuePickerComponent`

---

### `AppendableListComponent`

Use `AppendableListComponent` for LX appendable lists.

**Component selector (data-component):** `lx-appendable-list`

**Getters:**

- `getRoot()` - returns the appendable list component root **locator**.
- `getItemsWrapper()` - returns the items wrapper **locator** (the element with `role="list"`).
- `getItems()` - returns a **locator** matching every rendered list item.
- `getItem({ id, n })` - returns one list item **wrapper** by item id (the `idAttribute` value) or zero-based index. With virtualization, the item must be rendered. _Async_.
  - `getRoot()` - returns the appendable list item root **locator**.
  - `getContent()` - returns the item content **component**. _Async_.
    - If `expandable` - returns data block **component** (`DataBlockComponent`), which holds the header, the actions and, in its body, the item form. Use its getters for those.
    - Otherwise - returns form **component** (`FormComponent`), which holds the `customItem` slot rows.
  - `getRemoveButton()` - returns the remove button **component** (`ButtonComponent`), not rendered while `readOnly` or for items hidden by `removeVisibleByAttribute` (or, without `expandable`, by `hideRemoveAttribute`). With `expandable` and other actions, the remove action is in the data block actions menu instead (action id `appendableListDelete`).
- `getToolbar()` - returns the appendable list toolbar **component** (`ToolbarComponent`).

---

### `AutoCompleteComponent`

Use `AutoCompleteComponent` for LX auto completes.

**Component selector (data-component):** `lx-auto-complete`

**Getters:**

- `getRoot()` - returns the auto complete component root **locator**.
- `getInputWrapper()` - returns the input wrapper **locator**.
- `getInput()` - returns the underlying input **locator**.
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getInvalidationIconWrapper()` - returns the invalidation icon wrapper **locator**. Shown with `invalid`, not while `loading`.
- `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
- `getHelperText()` - returns the helper text **locator** (`helperTextKind = 'label'`). Not shown with `invalid`.
- `getHelperIconWrapper()` - returns the helper icon wrapper **locator** (`helperTextKind = 'icon'`). Not shown with `invalid` or while `loading`.
- `getHelperIcon()` - returns the helper icon **component** (`IconComponent`).
- `getModifierIcon()` - returns the input icon **component** (`IconComponent`): the chevron, or the search icon for function items and `kind = 'search'`. Not shown while `loading`, with `hasDetails` or with a single selected value.
- `getLoaderWrapper()` - returns the loader wrapper **locator**, shown while `loading`. It holds the loading tooltip.
- `getLoader()` - returns the loader **component** (`LoaderComponent`), shown while `loading`.
- `getPlaceholder()` - returns the placeholder **locator**.
- `getValue()` - returns the selected value **locator**, shown over the input while it is not typed in.
- `getValueText()` - returns the **locator** of the selected names inside the value, which truncates them.
- `getValueIcon()` - returns the selected value icon **component** (`IconComponent`). Only for `mode = 'new'` with an item icon (`iconAttribute`).
- `getSelectedCountTag()` - returns the selected count tag **locator**. Only for `selectionKind = 'multiple'`.
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.
- `getClearButton()` - returns the clear button **component** (`ButtonComponent`). With `selectionKind = 'single'` it is shown with a value, not while `loading`; with `selectionKind = 'multiple'` it is the button in the selected count tag. _Async_.
- `getDetailsButton()` - returns the details button **component** (`ButtonComponent`), shown with `hasDetails`, not while `loading`. _Async_.
- `getPopper()` - returns the popper **locator**.
- `getPanel()` - returns the open listbox **locator** (`role="listbox"`) inside `#poppers`.
- `getItems()` - returns a **locator** matching every value option in the panel, without the select all and "search for" options.
- `getItem({ id, name, n })` - returns one option **wrapper** by value id, exact label text or zero-based index:
  - `getRoot()` - returns the option root **locator** (carries `aria-selected`).
  - `getLabel()` - returns the visible option label **locator**.
  - `getIcon()` - returns the option icon **component** (`IconComponent`). Only for `mode = 'new'` with an item icon (`iconAttribute`).
  - `getCheckbox()` - returns the checkbox **component** (`CheckboxComponent`). Only for `selectionKind = 'multiple'`.
  - `getCheckmarkIcon()` - returns the selected checkmark icon **component** (`IconComponent`). Only for `selectionKind = 'single'`.
- `getSelectAll()` - returns the select all option **locator** (`hasSelectAll`). Only for `selectionKind = 'multiple'`.
- `getSearchFor()` - returns the "search for" option **locator**, shown while a query is typed. Picking it confirms the query as a search. Only for `kind = 'search'` (`mode = 'new'`).
- `getSearchForWrapper()` - returns the "search for" option wrapper **locator**. Its `::before` is the divider shown when options are listed.
- `getSearchForIcon()` - returns the "search for" option icon **component** (`IconComponent`).
- `getEmptyState()` - returns the empty list state **locator**, shown when the query matches no options. Not shown for `kind = 'search'` (`mode = 'new'`), which offers the "search for" option instead.

**Actions:**

- `open({ timeout })` - opens the panel, if it is not open yet, and waits until it is shown. Rejects for a disabled or read-only auto complete, and for `kind = 'search'` without items, which has no panel. _Async_.
- `close({ timeout })` - closes the panel, if it is open. _Async_.
- `search(query, { timeout })` - opens the panel and types the query. Does not wait for the results: wait for the expected option or for `getEmptyState()`. _Async_.
- `select({ id, name, n }, { query, timeout })` - opens the panel and selects an option by value id, exact label text or zero-based index. Pass `query` to type it first, for options that are loaded by a search (then use `id` or `name`). For `selectionKind = 'single'` it waits until the panel closes; for `selectionKind = 'multiple'` it leaves the panel open. _Async_.
- `deselect({ id, name, n }, { query, timeout })` - deselects an option the same way. Only for `selectionKind = 'multiple'`. _Async_.

---

### `BadgeComponent`

Use `BadgeComponent` for LX badges.

**Component selector (data-component):** `lx-badge`

**Getters:**

- `getRoot()` - returns the badge component root **locator**.
- `getText()` - returns the badge text **locator**.
- `getIcon()` - returns the badge icon **component** (`IconComponent`).

---

### `ButtonComponent`

Use `ButtonComponent` for LX buttons.

**Component selector (data-component):** `lx-button`

**Getters:**

- `getRoot()` - returns the button component root **locator**.
- `getLabel()` - returns the visible label **locator**.
- `getIcon()` - returns the icon **component** (`IconComponent`).
- `getBadge()` - returns the badge **component** (`BadgeComponent`).
- `getLoader()` - returns the loader **component** (`LoaderComponent`).

---

### `CameraComponent`

Use `CameraComponent` for LX cameras.

**Component selector (data-component):** `lx-camera`

The camera needs a video device and camera permission. In Playwright, grant the `camera` permission
and launch Chromium with `--use-fake-ui-for-media-stream` and `--use-fake-device-for-media-stream`.
Without access, the camera shows the error state.

**Getters:**

- `getRoot()` - returns the camera component root **locator**.
- `getFrame()` - returns the camera frame **locator** (carries `lx-disabled` while the stream is starting).
- `getVideo()` - returns the live video **locator**, shown while there is no photo.
- `getPhoto()` - returns the taken photo **locator** (`img`).
- `getLoader()` - returns the loader **component** (`LoaderComponent`), shown while the stream is starting.
- `getToolbar()` - returns the toolbar **component** (`ToolbarComponent`), shown while there is no photo. _Async_.
- `getSwitchCameraButton()` - returns the switch camera button **component** (`ButtonComponent`). Only for `cameraSwitcherMode = 'toggle'`, with more than one camera. _Async_.
- `getCameraMenu()` - returns the camera list **component** (`DropDownMenuComponent`), with one `camera-<deviceId>` action per camera. Only for `cameraSwitcherMode = 'list'`, with more than one camera. _Async_.
- `getFlashlightToggle()` - returns the flashlight toggle **component** (`ToggleComponent`). Only for `hasFlashlightToggle`, when the camera supports a torch. _Async_.
- `getTakePhotoButton()` - returns the take photo button **component** (`ButtonComponent`), shown while there is no photo. _Async_.
- `getDeletePhotoButton()` - returns the delete photo button **component** (`ButtonComponent`), shown while there is a photo. _Async_.
- `getErrorState()` - returns the error **component** (`EmptyStateComponent`), shown without camera access, with the `refresh` action. _Async_.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).

---

### `CardComponent`

Use `CardComponent` for LX cards.

**Component selector (data-component):** `lx-card`

**Getters:**

- `getRoot()` - returns the card component root **locator**.
- `getFront()` - returns the front face **locator**.
- `getBack()` - returns the back face **locator**.
- `getFlipButton()` - returns the flip button **component** (`ButtonComponent`). _Async_.

---

### `ChatComponent`

Use `ChatComponent` for LX chats.

**Component selector (data-component):** `lx-chat`

Messages are looked up by the message id (the `items` entry `id`). The chat layout follows its own
width, not the viewport: `size = 'l'` above 900px, `'m'` below.

**Getters:**

- `getRoot()` - returns the chat component root **locator**.
- `getMessages()` - returns a **locator** matching every message.
- `getMessage({ id, n })` - returns one message **wrapper** by message id or zero-based index. _Async_.
  - `getId()` - returns the message id. _Async_.
  - `getRoot()` - returns the message root **locator**.
  - `getUserGroup()` - returns the **locator** of the group the message is in (messages of one user and day, carries `lx-chat-user-me` and `lx-chat-user-ai`).
  - `getHeader()` - returns the person header **locator** (name and time), shown at the start of a group or for every message without `messageGrouping`.
  - `getBadge()` - returns the header badge **component** (`BadgeComponent`), from `userDefinitions` or the default AI badge.
  - `getTime()` - returns the time label **locator**, shown instead of the header for own messages in a narrow chat and after a `messageGroupingInterval` gap.
  - `getBubble()` - returns the bubble **locator** (carries `lx-category-*` and `lx-invalid`).
  - `getText()` - returns the message text **locator** (the form prompt for a message with `schema`).
  - `getForm()` - returns the clarifying questions form **locator**, for a message with `schema` and `clarifyingQuestionsBuilder`.
  - `getFormActionButton({ id })` - returns a form action button **component** (`ButtonComponent`), by the message `actionDefinitions` id, `lx_submit_default` without them.
  - `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`), for an `invalid` message.
  - `getInvalidationMessage()` - returns the invalidation message **locator** (`invalidationMessage`).
  - `getActionButton({ id })` - returns a `messageActionDefinitions` button **component** (`ButtonComponent`), rendered when one action is visible.
  - `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), rendered when more actions are visible. _Async_.
  - `clickAction({ id }, { timeout })` - clicks a message action by id, as a button or through the actions menu, whichever the component renders. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_.
  - `setActionChecked({ id }, checked, { timeout })` - switches a toggle message action (`kind = 'toggle'`) on or off through the actions menu. Actions shown as buttons render a toggle action as a button, so the method rejects for them, as for a disabled action or one that is not rendered. _Async_.
- `getTypingIndicator()` - returns the typing indicator **wrapper**, shown while `typing` is on. _Async_.
  - `getRoot()` - returns the typing indicator root **locator**.
  - `getStatusText()` - returns the status **locator** (`typingUsers` names and the status text).
  - `getActionButton({ id })` - returns a `typingActionDefinitions` button **component** (`ButtonComponent`), rendered when one action is visible.
  - `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), rendered when more actions are visible. _Async_.
  - `clickAction({ id }, { timeout })` - clicks a typing indicator action by id, as a button or through the actions menu, whichever the component renders. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_.
  - `setActionChecked({ id }, checked, { timeout })` - switches a toggle typing indicator action (`kind = 'toggle'`) on or off through the actions menu. Actions shown as buttons render a toggle action as a button, so the method rejects for them, as for a disabled action or one that is not rendered. _Async_.
- `getEmptyState()` - returns the empty state **component** (`EmptyStateComponent`), shown without messages and typing. _Async_.
- `getScrollDownButton()` - returns the scroll to latest messages button **component** (`ButtonComponent`), shown while the list is scrolled up. _Async_.
- `getMessageInput()` - returns the message input **component** (`TextAreaComponent`). Enter sends, Shift+Enter adds a new line. _Async_.
- `getSendButton()` - returns the send button **component** (`ButtonComponent`), disabled while the input is empty. _Async_.

---

### `CheckboxComponent`

Use `CheckboxComponent` for LX checkboxes.

**Component selector (data-component):** `lx-checkbox`

**Getters:**

- `getRoot()` - returns the checkbox component root **locator**.
- `getInput()` - returns the underlying checkbox input **locator**.
- `getLabelWrapper()` - returns the checkbox label wrapper **locator**.
- `getLabel()` - returns the visible checkbox label **locator**.
- `getAppearance()` - returns the visual checkbox control **locator**.
- `getThumb()` - returns the checkbox thumb **locator**.
- `getThumbIcon()` - returns the checkbox thumb icon **locator**.
- `getInvalidationMessage()` - returns the invalidation message **locator**.

**Actions:**

- `setChecked(checked, { timeout })` - checks or unchecks the checkbox by clicking its visual box, and waits until the input has that state. The native input is visually hidden, so Playwright's `check()` on it can fail the actionability checks. Rejects for a disabled checkbox. _Async_.
- `check({ timeout })` / `uncheck({ timeout })` - shorthands for `setChecked(true)` / `setChecked(false)`. _Async_.

---

### `ContentSwitcherComponent`

Use `ContentSwitcherComponent` for LX content switchers.

**Component selector (data-component):** `lx-content-switcher`

**Getters:**

- `getRoot()` - returns the content switcher component root **locator**.
- `getItem({ id, n })` - returns one content switcher item **wrapper** by item id or zero-based index.
  - `getRoot()` - returns the content switcher item root **locator**.
  - `getLabel()` - returns the content switcher item label **locator**.
  - `getIcon()` - returns the content switcher item icon **component** (`IconComponent`).
  - `getBadge()` - returns the content switcher item badge **component** (`BadgeComponent`).
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.

---

### `DataBlockComponent`

Use `DataBlockComponent` for LX data blocks.

**Component selector (data-component):** `lx-data-block`

Inner parts are looked up through direct children, so data blocks nested in the content of another
data block are not matched.

**Getters:**

- `getRoot()` - returns the data block component root **locator** (carries `lx-data-block-expanded`, `lx-data-block-selected`, `lx-data-block-invalid`, `lx-data-block-disabled` and `lx-data-block-busy`).
- `getHeader()` - returns the header **locator**, which toggles the block with `expandable` (carries `aria-expanded`). With the `customHeader` slot it holds the slot content instead of the parts below.
- `getName()` - returns the name **locator**.
- `getDescription()` - returns the description **locator**.
- `getIcon()` - returns the icon **component** (`IconComponent`), not rendered while `busy` or with `hasSelecting`.
- `getLoader()` - returns the loader **component** (`LoaderComponent`), shown instead of the icon while `busy`.
- `getIndicationIcon()` - returns the indication icon **component** (`IconComponent`): the chevron with `expandable`, or the invalid icon while `invalid`, which carries the invalidation message as its title.
- `getSelectionControl()` - returns the selection control (`hasSelecting`), not rendered when the block is not `selectable`. _Async_:
  - If `selectionKind = 'single'` - returns radio button **component** (`RadioButtonComponent`).
  - If `selectionKind = 'multiple'` - returns checkbox **component** (`CheckboxComponent`).
- `getActionButton({ id })` - returns the action button **component** (`ButtonComponent`) by action id, rendered with exactly one action.
- `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), rendered with two or more actions. Its `getActionButton({ id })` returns the menu actions by action id. _Async_.
- `getBody()` - returns the content **locator** (default slot), shown while expanded.
- `getFooter()` - returns the footer **locator** (`toolbar` slot) inside the body.

**Actions:**

- `clickAction({ id }, { timeout })` - clicks an action by id, as a button or through the actions menu, whichever the block renders. Rejects for a disabled action or one that is not rendered. _Async_.
- `setActionChecked({ id }, checked, { timeout })` - switches a toggle action (`kind = 'toggle'`) on or off through the actions menu. A single action renders as a button, so the method rejects for it, as for a disabled action or one that is not rendered. _Async_.
- `setExpanded(expanded, { timeout })` - expands or collapses the block with its header and waits until `aria-expanded` matches. Does nothing when the block already has that state. Rejects for a block that is not `expandable`, or is disabled or busy. _Async_.
- `expand({ timeout })` / `collapse({ timeout })` - shorthands for `setExpanded(true)` / `setExpanded(false)`. _Async_.

---

### `DataGridComponent`

Use `DataGridComponent` for LX data grids.

**Component selector (data-component):** `lx-data-grid`

Rows are looked up by the row id (the item `idAttribute` value) inside their own grid, so two grids
on one page with the same row ids do not collide. With virtualization, only the rows around the
scrolled area are rendered; use `scrollToRow()` to bring a row into the DOM.

At `max-width: 800px` the grid shows its rows as an appendable list of collapsed data blocks
instead of the table (`state.layout = 'list'`). The row getters work the same in both layouts.

**Getters:**

- `getRoot()` - returns the data grid component root **locator**.
- `getLabel()` - returns the header label **locator** (`showHeader`).
- `getDescription()` - returns the header description **locator** (`showHeader`).
- `getBadge({ id })` - returns one header badge **component** (`BadgeComponent`) by `badgeDefinitions` id. _Async_.
- `getToolbar()` - returns the toolbar **component** (`ToolbarComponent`), which holds the search, the toolbar actions and the select all button (`hasSelecting`; for `selectionKind = 'single'` only while a row is selected, to clear the selection). _Async_.
- `getSelectionStatus()` - returns the selected rows count **locator** in the toolbar, shown while rows are selected.
- `getSelectionActionButton({ id })` - returns a selection action button **component** (`ButtonComponent`) by `selectionActionDefinitions` id, shown while rows are selected. _Async_.
- `getSelectionActionsMenu()` - returns the selection actions **component** (`DropDownMenuComponent`), which narrow screens show instead of the buttons when there is more than one selection action. _Async_.
- `getColumnHeaders()` - returns a **locator** matching every column header.
- `getColumnHeader({ id })` - returns one column header **locator** by column id (carries `aria-sort`).
- `getSortButton({ id })` - returns the sort button **locator** of one column header (`hasSorting`).
- `getRows()` - returns a **locator** matching every rendered row of the current layout. _Async_.
- `getRow({ id, n })` - returns one row **wrapper** by row id or zero-based position in the grid's current order (after sorting). With virtualization, the row at that position must be rendered. _Async_.
  - `getId()` - returns the row id. _Async_.
  - `getRoot()` - returns the row root **locator** (in the table layout, carries `lx-selected` and `lx-category-*`).
  - `getCells()` - returns a **locator** matching every data cell, without the selection and action cells. In the list layout, the cells are the row values without their labels, with the icon columns last; not matched with the `customResponsiveItem` slot.
  - `getCell({ colId })` - returns one data cell **locator** by column id.
  - `getSelectionControl()` - returns the selection control (`hasSelecting`), not rendered for rows that are not selectable:
    - If `selectionKind = 'single'` - returns radio button **component** (`RadioButtonComponent`).
    - If `selectionKind = 'multiple'` - returns checkbox **component** (`CheckboxComponent`).
  - `getActionButton({ id })` - returns a row action button **component** (`ButtonComponent`) by action id. In the table layout, with up to two visible actions every action is a button; with more, only the first one is. In the list layout, only a single visible action is a button.
  - `getActionsMenu()` - returns the row actions **component** (`DropDownMenuComponent`), rendered when not every visible action is a button. Its `getActionButton({ id })` returns the menu actions by action id. _Async_.
  - `clickAction({ id }, { timeout })` - clicks a row action by id, as a button or through the row actions menu, whichever the row renders for the layout and the action count. Rejects for a disabled action or one that is not rendered. _Async_.
  - `setActionChecked({ id }, checked, { timeout })` - switches a toggle row action (`kind = 'toggle'`) on or off through the row actions menu. Actions shown as buttons render a toggle action as a button, so the method rejects for them, as for a disabled action or one that is not rendered. _Async_.
  - `getHeader()` - returns the row header **locator**, which expands the row (carries `aria-expanded`); rows are collapsed by default. Only for `layout = 'list'`.
- `getEmptyState()` - returns the empty state **component** (`EmptyStateComponent`), shown when there are no items. _Async_.
- `getSkeleton()` - returns the loading skeleton **locator**, shown instead of the table while `loading`.
- `getItemsCount()` - returns the items count **locator** in the status bar.
- `getFirstPageButton()` - returns the first page button **component** (`ButtonComponent`) (`hasPaging`). _Async_.
- `getPreviousPageButton()` - returns the previous page button **component** (`ButtonComponent`) (`hasPaging`). _Async_.
- `getNextPageButton()` - returns the next page button **component** (`ButtonComponent`) (`hasPaging`). _Async_.
- `getItemsPerPageMenu()` - returns the items per page **component** (`DropDownMenuComponent`) (`hasPaging`, `showItemsCountSelector`). Its toggler shows the current page size. _Async_.
- `getItemsPerPageOption({ count })` - returns the items per page option button **component** (`ButtonComponent`) in the open menu, for `count` 10, 20, 30, 40 or 50. _Async_.

**Actions:**

- `sortBy({ colId, direction }, { timeout })` - sorts by a column, `direction` `'asc'` (default), `'desc'` or `'none'`. A sort button click cycles the column through ascending, descending and unsorted, so it clicks until the column's `aria-sort` matches. Only for `layout = 'table'` with `hasSorting`. _Async_.
- `scrollToRow({ id, n }, { timeout })` - scrolls the grid until the row is rendered and in view, and returns its row **wrapper** (like `getRow()`). With virtualization it scrolls step by step; by id it searches from the top. Rejects when the row is not in the grid; with `hasPaging` only the current page is searched. _Async_.
- `selectRow({ id, n }, { timeout })` - scrolls to the row and selects it with its selection control (`hasSelecting`). _Async_.
- `deselectRow({ id, n }, { timeout })` - scrolls to the row and deselects it. Only for `selectionKind = 'multiple'`. _Async_.

---

### `DateTimePickerComponent`

Use `DateTimePickerComponent` for LX date time pickers.

**Component selector (data-component):** `lx-date-time-picker`

**Getters:**

- `getRoot()` - returns the date time picker component root **locator**.
- `getInput()` - returns the underlying date time picker input **locator**.
- `getInputWrapper()` - returns the input wrapper **locator**.
- `getDateTimePickerWrapper()` - returns the date time picker wrapper **locator**.
- `getCalendarContainer()` - returns this picker's calendar container **locator**, inline or in the open dropdown.
- `getCalendarPanel()` - returns the open fullscreen calendar panel **locator**.
- `getMonthLayoutButton()` - returns the calendar month layout toggle **component** (`ButtonComponent`).
- `getYearLayoutButton()` - returns the calendar year layout toggle **component** (`ButtonComponent`).
- `getSelectedDay()` - returns the selected day **locator**.
- `getCalendarDayButton()` - returns the first calendar day button **locator**.
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getCalendarHeader()` - returns the open calendar header **locator**.
- `getCalendarFooter()` - returns the open calendar footer **locator**.
- `getCalendarWeekday()` - returns the first calendar weekday label **locator**.
- `getCalendarDayWrapper()` - returns the first calendar day wrapper **locator**.
- `getCalendarDay()` - returns the first regular calendar day **locator** (a day in the displayed
  month that is not selected).
- `getCalendarMonth()` - returns the first calendar month cell **locator**.
- `getCalendarYear()` - returns the first calendar year cell **locator**.
- `getCalendarQuarter()` - returns the first calendar quarter cell **locator**.
- `getClearButton()` - returns the calendar footer clear button **component** (`ButtonComponent`).
- `getTimePickerContainer()` - returns the calendar time picker container **locator**.
- `getTimeList(column)` - returns the calendar time list viewport **locator**; pass `'hours'`, `'minutes'` or `'seconds'` for the scroll window of that column.
- `getTimeLists()` - returns all calendar time list viewports (one per hours, minutes, seconds column) **locator**.
- `getTimeItem(column, value)` - returns the item of a value in a time column **locator**; values sliding out of the column are left out.
- `getFocusedTimeItem(column)` - returns the item in the middle of a time column **locator**.
- `getTimeScrollUpButton(column)` - returns the scroll up button of a time column **component** (`ButtonComponent`); pass `'hours'`, `'minutes'` or `'seconds'`.
- `getTimeScrollDownButton(column)` - returns the scroll down button of a time column **component** (`ButtonComponent`); pass `'hours'`, `'minutes'` or `'seconds'`.
- `getActiveTimeItem()` - returns the active time list item **locator**.
- `getMobileTimeButton()` - returns the mobile time selection toggle button **component** (`ButtonComponent`).
- `getDropdownPanel()` - returns the dropdown panel **locator** around the calendar.
- `getCalendarDayByNumber(day)` - returns the day cell **locator** of the shown month with that number.
- `getDisabledCalendarDays()` - returns the out-of-range day cell **locator**s.
- `getFocusedCalendarCell()` - returns the focused day, month, year or quarter cell **locator**.
- `getModifierIcon()` - returns the calendar or clock icon **locator** in the input.
- `getInvalidationIcon()` - returns the invalidation icon **locator**.
- `getReadOnlyData()` - returns the read-only data **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperInfoWrapper()` - returns the helperText info wrapper **component** (`InfoWrapperComponent`) (`helperTextKind="icon"`). _Async_.
- `getTodayButton()` - returns the today button **component** (`ButtonComponent`) in the calendar.
- `getTodayCell()` - returns the today day cell **locator** of the shown month.
- `getCurtain()` - returns the curtain **locator** behind the full-screen calendar sheet (viewport ≤500px).
- `getManualInputButton()` - returns the "input manually" button **component** (`ButtonComponent`) of the full-screen calendar sheet.

**Actions:**

- `openCalendar()` - opens the calendar by pressing `ArrowDown` on the input. On touch-only devices it
  focuses the input and dispatches the `ArrowDown` keyup in the page instead. _Async_.
- `closeCalendar()` - closes the calendar. A full-screen sheet closes through its "input manually" button and the focused input is blurred; a dropdown closes on an outside `pointerdown` and `click` sent to the page body. Waits until the panel is gone. _Async_.
- `fill(text, { timeout })` - types a value in the picker's display format and commits it; an empty text clears the value. Rejects when the picker does not keep the value, for example a date out of range or a text that is not a date. For kinds with a text input: dates, times and years. Not available for inline variants (`picker`, `full*`). _Async_.
- None of the actions below work for `kind = 'day-month'`, which is two value pickers: use `ValuePickerComponent` with the ids `${id}-day` and `${id}-month`.
- `clear({ timeout })` - clears the value with the calendar's clear button and closes the calendar. For every kind except `day-month`, and for the inline variants. Does nothing for an empty picker. _Async_.
- `selectDate({ year, month, day }, { timeout })` - picks a date in the calendar and closes it. For `kind = 'date'`, `'birth-date'`, `'date-time'` and `'date-time-full'`; the last two keep their time, and without one the picker sets its default. Also for the inline variants (`picker`, `full*`), which have no text input to `fill`. Does not depend on the language or the display format. When `minDate` and `maxDate` leave a single month, an inline calendar cannot tell whether `month` is the one it shows. _Async_.
- `selectTime({ hours, minutes, seconds }, { timeout })` - picks a time in the time columns and closes the calendar. For `kind = 'time'`, `'time-full'`, `'date-time'` and `'date-time-full'`; `seconds` is only for the `-full` kinds, which need it. `date-time` kinds keep their date; without one, call `selectDate` first. Also for the inline `picker` variant, which has no text input to `fill`. Rejects for a time out of range or between the steps of `cadenceOfMinutes` and `cadenceOfSeconds`. _Async_.
- `selectMonth({ year, month }, { timeout })` - picks a month (1 to 12) in the calendar and closes it. For `kind = 'month-year'` and `kind = 'month'`, which needs no `year`. Does not depend on the language. _Async_.
- `selectYear(year, { timeout })` - picks a year in the calendar and closes it. For `kind = 'year'`, including the inline `picker` variant, which has no text input to `fill`. _Async_.
- `selectQuarter({ year, quarter }, { timeout })` - picks a quarter (1 to 4) in the calendar and closes it. For `kind = 'quarters'`. _Async_.

---

### `DateTimeRangeComponent`

Use `DateTimeRangeComponent` for LX date time range pickers.

**Component selector (data-component):** `lx-date-time-range-picker`

**Getters:**

- `getRoot()` - returns the date time range picker component root **locator**.
- `getInput(name)` - returns the input **locator** by name - `from` or `till`.
- `getInputWrapper(name)` - returns the input wrapper **locator** by name - `from` or `till`.
- `getDateTimePickerWrapper()` - returns the date time picker wrapper **locator**.
- `getModifierIcon(name)` - returns the calendar icon **locator** in the `from` (default) or `till` input.
- `getInvalidationIcon(name)` - returns the invalidation icon **locator** in the `from` (default) or `till` input.
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`). Not shown for the legacy kind.
- `getHelperInfoWrapper(name)` - returns the helperText info wrapper **component** (`InfoWrapperComponent`) in the `from` (default) or `till` input (`helperTextKind="icon"`). _Async_.
- `getCalendarContainer(name)` - returns the calendar container **locator**; pass `'from'` or `'till'` for the legacy kind, which has two pickers.
- `getCalendarFooter(name)` - returns the calendar footer **locator**.
- `getCalendarDay()` - returns the first calendar day **locator**.
- `getCalendarMonth()` - returns the first calendar month cell **locator**.
- `getCalendarYear()` - returns the first calendar year cell **locator**.
- `getCalendarQuarter()` - returns the first calendar quarter cell **locator**.
- `getClearButton(name)` - returns the calendar footer clear button **component** (`ButtonComponent`). Pass
  `from` or `till` for the legacy kind, whose two pickers prefix their button ids with the input name.
- `getMinDateButton()` - returns the calendar footer min date button **component** (`ButtonComponent`).
- `getMaxDateButton()` - returns the calendar footer max date button **component** (`ButtonComponent`).
- `getCalendarDayByLabel(label, name)` - returns the day cell **locator** whose aria-label contains `label`, since both shown months have each day number.
- `getReadOnlyData()` - returns the read-only data **locator**.
- `getDropdownPanel(name)` - returns the dropdown panel **locator** around the calendar; pass `'from'` or `'till'` for the legacy kind.

Both pickers share their calendar getters (`CalendarPickerBase`), so `DateTimeRangeComponent` also has
the calendar, layout button, today button, time list, curtain and manual input getters described for
`DateTimePickerComponent` (for example `getCalendarHeader`, `getCalendarDayByNumber`, `getMonthLayoutButton`,
`getTodayButton`, `getTimeList` and `getCurtain`). Each takes `name` for the legacy kind, which prefixes
the calendar ids with `from-` or `till-`; `getTimeList`, `getFocusedTimeItem`,
`getTimeScrollUpButton` and `getTimeScrollDownButton` take it as their second argument, `getTimeItem` as
its third.

**Actions:**

- `openCalendar(name)` - opens the calendar by pressing `ArrowDown` on the `from` (default) or `till` input. On touch-only devices it focuses the input and dispatches the `ArrowDown` keyup in the page instead. _Async_.
- `closeCalendar(name)` - closes the calendar, like `DateTimePickerComponent.closeCalendar`; pass `'from'` or `'till'` for the legacy kind. _Async_.
- `fill({ from, till }, { timeout })` - types the start and end in the display format and commits them; an empty text clears the value and an omitted one is left as it is. Rejects when the range does not keep a value, for example an end before the start. For kinds with text inputs: `date`, `legacy` and `year`. _Async_.
- `clear({ timeout })` - clears the start and the end, for every kind. Does nothing for an empty range. _Async_.
- `selectDates({ from, till }, { timeout })` - picks the first and last date in the calendar and closes it, each as `{ year, month, day }`. For `kind = 'date'`; use `fill` for `legacy`. _Async_.
- `selectMonths({ from, till }, { timeout })` - picks the first and last month in the calendar and closes it, each as `{ year, month }`. For `kind = 'month-year'` and `kind = 'month'`, which needs no `year`. _Async_.
- `selectYears({ from, till }, { timeout })` - picks the first and last year in the calendar and closes it, each as a number. For `kind = 'year'`. _Async_.
- `selectQuarters({ from, till }, { timeout })` - picks the first and last quarter in the calendar and closes it, each as `{ year, quarter }`. For `kind = 'quarters'`. _Async_.

---

### `DialogComponent`

Use `DialogComponent` for LX dialogs (`LxDialog`), including the confirmation dialog of
`LxConfirmButton`, whose id is `<button id>-dialog`.

**Component selector (data-component):** `lx-dialog`

The dialog is rendered in `#modals` only while it is open, so look it up from the page by id. With
`kind = 'warning'` or `kind = 'error'` the root has `role="alertdialog"`, otherwise `role="dialog"`.

**Getters:**

- `getRoot()` - returns the dialog component root **locator**.
- `getHeader()` - returns the header **locator** (holds the illustration, the label and the close button).
- `getIllustration()` - returns the illustration wrapper **locator** (follows `kind`, or `pictogram` for `kind = 'custom'`).
- `getLabel()` - returns the label **locator**, rendered with `label`.
- `getCloseButton()` - returns the close button **component** (`ButtonComponent`), not rendered with `disableClosing`. _Async_.
- `getDescription()` - returns the description **locator**, rendered with `description`. _Async_.
- `getFooter()` - returns the footer **locator**.
- `getActionButtons()` - returns a **locator** matching every footer action button.
- `getActionButton({ id })` - returns a footer action button **component** (`ButtonComponent`) by `actionDefinitions` id. Only the first primary and the first secondary action are rendered. _Async_.

---

### `DropDownMenuComponent`

Use `DropDownMenuComponent` for LX drop down menus.

**Component selector (data-component):** `lx-drop-down-menu`

The panel is rendered only while the menu is open and is teleported to `#poppers`, so panel methods
look it up at page level through the component id (`id` is required for them).

**Getters:**

- `getRoot()` - returns the drop down menu component root **locator**.
- `getToggler()` - returns the toggler **locator** (`role="button"`, carries `aria-expanded`). Click and focus the menu through it.
- `getTogglerButton()` - returns the button **component** (`ButtonComponent`) in the toggler, which holds its label, icon and disabled state.
- `getPanel()` - returns the open panel **locator** (`role="menu"`) inside `#poppers`.
- `getPopper()` - returns the popper container **locator** that positions the panel.
- `getActionButtons()` - returns a **locator** matching every action button in the panel.
- `getActionButton({ id })` - returns one action button **component** (`ButtonComponent`).
- `getActionToggle({ id })` - returns one toggle action **component** (`ToggleComponent`).
- `hasAction({ id })` - resolves whether the panel renders the action, read from the menu state, so the menu does not need to be open. _Async_.
- `getGroupLabel({ groupId })` - returns the group label **locator** for an `actionGroupDefinitions` group.
- `getPanelContent()` - returns the inner `.lx-dropdown-panel` **locator**; missing when the menu has no actions and no panel slot.

**Actions:**

- `open({ timeout })` - opens the menu with its toggler and waits for the panel. Works with either `triggerClick` value (left or right click). Rejects for a disabled menu. _Async_.
- `close({ timeout })` - closes the menu with its toggler and waits until the panel is removed. _Async_.
- `clickAction({ id }, { timeout })` - opens the menu, clicks an action and waits until the menu closes. Rejects for a disabled action, a toggle action or one that is not in the menu. _Async_.
- `setActionChecked({ id }, checked, { timeout })` - opens the menu, switches a toggle action (`kind = 'toggle'`) on or off and closes the menu. Does nothing to a toggle that already has that state. The toggle is clicked in the page, as tooltips of neighboring actions can cover it. Rejects for a disabled action, one that is not a toggle or one that is not in the menu. _Async_.

---

### `DurationInputComponent`

Use `DurationInputComponent` for LX duration inputs.

**Component selector (data-component):** `lx-duration-input`

**Getters:**

- `getRoot()` - returns the duration input component root **locator**.
- `getInput(name)` - returns one duration input by name, based on current component variant. _Async_.
  - If `variant = 'default'`:
    - If `name = 'single-value'` - returns text input **component** (`TextInputComponent`).
    - If `name = 'single-unit'` - returns value picker **component** (`ValuePickerComponent`).
  - If `variant = 'hours'`:
    - If `name = 'hours'`, `name = 'minutes'` - returns the corresponding field **locator**.
  - If `variant = 'days'`:
    - If `name = 'days'`, `name = 'hours'`, `name = 'minutes'` - returns the corresponding field **locator**.
  - If `variant = 'months'`:
    - If `name = 'months'`, `name = 'days'`, `name = 'hours'`, `name = 'minutes'` - returns the corresponding field **locator**.
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.
- `getInvalidationMessage()` - returns the invalidation message **locator**.

---

### `EmptyStateComponent`

Use `EmptyStateComponent` for LX empty states.

**Component selector (data-component):** `lx-empty-state`

**Getters:**

- `getRoot()` - returns the empty state component root **locator**.
- `getIcon()` - returns the icon **component** (`IconComponent`).
- `getLabel()` - returns the label **locator**.
- `getDescription()` - returns the description **locator**.
- `getActionButton({ id })` - returns an action button **component** (`ButtonComponent`), for up to three actions.
- `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), for more than three actions. _Async_.

**Actions:**

- `clickAction({ id }, { timeout })` - clicks an action by id, as a button or through the actions menu, whichever the component renders. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_.
- `setActionChecked({ id }, checked, { timeout })` - switches a toggle action (`kind = 'toggle'`) on or off through the actions menu. Actions shown as buttons render a toggle action as a button, so the method rejects for them, as for a disabled action or one that is not rendered. _Async_.

---

### `EmptyValueComponent`

Use `EmptyValueComponent` for LX empty values (the `—` shown in place of a missing value).

**Component selector (data-component):** `lx-empty-value`

**Getters:**

- `getRoot()` - returns the empty value component root **locator**.
- `getValue()` - returns the visible dash **locator**, which carries the empty value tooltip.

---

### `ExpanderComponent`

Use `ExpanderComponent` for LX expanders.

**Component selector (data-component):** `lx-expander`

**Getters:**

- `getRoot()` - returns the expander component root **locator**.
- `getHeader()` - returns the expander header **locator**.
- `getBody()` - returns the expandable body **locator**.
- `getLabel()` - returns the expander label **locator**.
- `getDescription()` - returns the expander description **locator**.
- `getIcon()` - returns the header icon **component** (`IconComponent`).
- `getChevronIcon()` - returns the chevron icon **component** (`IconComponent`).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getBadge()` - returns the badge **component** (`BadgeComponent`).

**Actions:**

- `setExpanded(expanded, { timeout })` - expands or collapses the expander with its header and waits until `aria-expanded` matches. Does nothing when the expander already has that state. Rejects for a disabled expander. _Async_.
- `expand({ timeout })` / `collapse({ timeout })` - shorthands for `setExpanded(true)` / `setExpanded(false)`. _Async_.

---

### `FileUploaderComponent`

Use `FileUploaderComponent` for LX file uploaders.

**Component selector (data-component):** `lx-file-uploader`

The details modal is rendered outside the component root, so `getDetailsModal()` looks it up at
page level through the component id.

**Getters:**

- `getRoot()` - returns the file uploader component root **locator**.
- `getInput()` - returns the hidden file input **locator** (for `setInputFiles`). Not available for `readOnly`. _Async_.
- `getUploadButton()` - returns the upload button **component** (`ButtonComponent`), which opens the file chooser. _Async_.
- `getDropZone()` - returns the drop zone **locator**, which receives the drag-and-drop events. It is not focusable, use `getUploadButton()` for click and keyboard interaction. _Async_.
- `getItemsWrapper()` - returns the uploaded files list **locator**.
- `getItems()` - returns a **locator** matching every uploaded file item.
- `getItem({ id, n })` - returns one uploaded file item **wrapper** by file id or zero-based index. _Async_.
  - `getRoot()` - returns the item root **locator**.
  - `getName()` - returns the file name **locator**.
  - `getMeta()` - returns the file meta **locator**:
    - If `mode = 'default'` - one entry per value (size, extension, extra info).
    - If `mode = 'compact'` - one joined text.
  - `getRemoveButton()` - returns the remove button **component** (`ButtonComponent`).
  - `getInfoButton()` - returns the details button **component** (`ButtonComponent`).
  - `getDownloadButton()` - returns the download trigger **locator** (with `hasDownloadButton`).
  - `getInvalidationMessage()` - returns the item invalidation message **locator**.
- `getToolbar()` - returns the list toolbar **component** (`ToolbarComponent`), which holds the search when `hasSearch` is on.
- `getEmptyState()` - returns the empty state **component** (`EmptyStateComponent`), shown for an empty list or when a search finds nothing.
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getDetailsModal()` - returns the file details modal **wrapper**. _Async_.
  - `getRoot()` - returns the modal root **locator**.
  - `getCloseButton()` - returns the modal close button **component** (`ButtonComponent`).
- `getFileNames()` - returns the shown file names, in order. _Async_.
- `getHelperText()` - returns the inline helperText **locator**, rendered after the root (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText icon row **locator**, rendered after the root (`helperTextKind="icon"`).
- `getHelperInfoWrapper()` - returns the helperText info wrapper **component** (`InfoWrapperComponent`) (`helperTextKind="icon"`). _Async_.
- Items (`getItem()`) also have `getContainer()` (the bordered item box, which carries the invalid state), `getPreview()` (the preview box, icon or image), `getPreviewImage()` and `getDraftIndicator()`.

**Actions:**

- `uploadFiles(files)` - sets files on the file input; takes what Playwright `setInputFiles` takes. _Async_.
- `dispatchDragEvent(type, files)` - dispatches `dragover`, `dragleave` or `drop` with real `File`s (`{ name, mimeType, buffer }`) on the drop zone, or on the root when there is none. _Async_.

---

### `FiltersComponent`

Use `FiltersComponent` for LX filters. It extends `ExpanderComponent`, so the expander getters
(`getHeader()`, `getBody()`, `getLabel()`, `getDescription()`, `getChevronIcon()`, `getBadge()`)
work the same way.

**Component selector (data-component):** `lx-expander` (the expander rendered by `LxFilters`, which has the filter's id)

**Getters:**

- `getRoot()` - returns the filter expander root **locator**.
- `getWrapper()` - returns the `lx-filter-wrapper` element **locator**, which also holds the shortlist.
- `getForm()` - returns the filter form **component** (`FormComponent`) inside the expanded body.
- `getShortlist()` - returns the shortlist wrapper **locator**, shown while the filter is collapsed.
- `getShortlistForm()` - returns the shortlist form **component** (`FormComponent`). _Async_.
- `getSearchButton()` - returns the search button **component** (`ButtonComponent`) in the body.
- `getClearButton()` - returns the clear button **component** (`ButtonComponent`) in the body.
- `getShortlistResetButton()` - returns the reset button **component** (`ButtonComponent`) in the header, shown with `hasShortlistReset`.
- `getFastFilterButton()` - returns the single fast filter button **component** (`ButtonComponent`).
- `getFastFilterMenuButton()` - returns the fast filters menu button **component** (`ButtonComponent`), shown with several fast filters or `enableFilterEditing`.

---

### `FormComponent`

Use `FormComponent` for LX forms.

**Component selector (data-component):** `lx-form`

Rows from the default slot are placed in the built-in section with id `default`. Row ids are generated
unless set, so give rows an `id` to look them up by id; otherwise look them up by position.

**Getters:**

- `getRoot()` - returns the form component root **locator**.
- `getHeader()` - returns the header **locator**. Not rendered for `showHeader = false` or `kind = 'stripped'`.
- `getHeaderTitle()` - returns the header title **locator** (`header` slot).
- `getPreHeader()` - returns the pre-header **locator** (`preHeader` slot).
- `getPostHeader()` - returns the post-header **locator** (`postHeader` slot).
- `getPreHeaderInfo()` - returns the pre-header info **component** (`InfoWrapperComponent`). Only with the `preHeaderInfo` slot and `showPreHeaderInfo`.
- `getPostHeaderInfo()` - returns the post-header info **component** (`InfoWrapperComponent`). Only with the `postHeaderInfo` slot and `showPostHeaderInfo`.
- `getHeaderOverflowInfo()` - returns the header overflow info **component** (`InfoWrapperComponent`). Only with the `preHeader` or `postHeader` slot. Shown on narrow viewports, where the header slots move into its panel.
- `getHeaderAdditionalSlot()` - returns the `headerAdditional` slot **locator**, which holds whatever the app puts there. Unrelated to the `additional` actions, see `getAction(actionId)` and `getHeaderActionsMenu()`.
- `getHeaderActionsMenu()` - returns the header actions **component** (`DropDownMenuComponent`). Rendered for more than one action with `kind = 'additional'` (or one, with a `default` index). Its panel holds the `additional` actions, `getActionButton({ id: '<form id>-action-<action id>' })`.
- `getFooter()` - returns the footer **locator**. Not rendered for `showFooter = false` or `kind = 'stripped'`.
- `getFooterButtonSet()` - returns the **locator** of the footer group that holds the primary and secondary actions.
- `getFooterSlot()` - returns the footer slot **locator** (`footer` slot).
- `getFooterOverflowButton()` - returns the footer overflow menu button **component** (`ButtonComponent`). Rendered for more than one secondary or tertiary action, shown on narrow viewports, where those actions move into its menu.
- `getAction(actionId)` - returns the action button **component** (`ButtonComponent`) from `actionDefinitions`.
- `getFooterActions()` - returns a **locator** matching every action button in the footer (from `actionDefinitions`, including the wizard step buttons). The overflow menu button and buttons in the `footer` slot are not included. On narrow viewports some actions move to the overflow menu, and their footer buttons are hidden but still matched.
- `getRows()` - returns a **locator** matching every row in the form.
- `getRow({ id, n })` - returns the row **component** (`RowComponent`) by the `LxRow` id or zero-based index. _Async_.
- `getSection(sectionId)` - returns the section **component** (`SectionComponent`) by the `LxSection` id.
- `getIndex()` - returns the table of contents **locator** (the aside shown for `indexType = 'default'` with `index`). The form has a full and a small table of contents and shows one of them depending on the viewport width; this returns the one that is shown.
- `getIndexItems()` - returns a **locator** matching every table of contents item.
- `getIndexItem({ id, n })` - returns the table of contents item **locator** by the `index` item id (the section id) or zero-based index.
- `getSelectedIndexItems()` - returns a **locator** matching the selected table of contents items (sections in view).
- `getIndexItemContent(item)` - returns the **locator** of the styled, clickable part of a table of contents item. The selection colors are on this element, not on the item itself.
- `getIndexMenu()` - returns the header menu **component** (`DropDownMenuComponent`) that holds the table of contents on the narrowest viewports. Without header actions it is a separate menu, otherwise the header actions menu. _Async_.
- `getIndexMenuItems()` - returns a **locator** matching the table of contents items in the open header menu. The selected one has the `lx-active` class. _Async_.
- `getTabControl()` - returns the tabs **component** (`TabControlComponent`) for `indexType = 'tabs'`.
- `getWizardSteps()` - returns the wizard steps **component** (`StepsComponent`) for `indexType = 'wizard'`. The step buttons are `getAction('_lx_prev_step')` and `getAction('_lx_next_step')`.
- `getSectionExpander(sectionId)` - returns the expander **component** (`ExpanderComponent`) that wraps the section for `indexType = 'expanders'`. The section itself is `getSection(sectionId)`.

**Actions:**

- `clickAction(actionId, { timeout })` - clicks an `actionDefinitions` action wherever the form shows it at the current viewport width: as a button, in the footer overflow menu (secondary and tertiary actions on narrow viewports) or in the header actions menu (`additional` actions). Rejects for a disabled action or one that is not rendered. _Async_.

---

### `IconComponent`

Use `IconComponent` for LX icons.

**Component selector (data-component):** `lx-icon`

**Getters:**

- `getRoot()` - returns the icon component root **locator**.

---

### `InfoBoxComponent`

Use `InfoBoxComponent` for LX info boxes.

**Component selector (data-component):** `lx-info-box`

**Getters:**

- `getRoot()` - returns the info box component root **locator**.
- `getTitle()` - returns the info box title **locator**.
- `getDescription()` - returns the info box description **locator**.
- `getIcon()` - returns the info box icon **component** (`IconComponent`).
- `getButton()` - returns the action button **component** (`ButtonComponent`).

---

### `InfoWrapperComponent`

Use `InfoWrapperComponent` for LX info wrappers.

**Component selector (data-component):** `lx-info-wrapper`

**Getters:**

- `getRoot()` - returns the info wrapper component root **locator**.
- `getTrigger()` - returns the trigger/content area **locator**.
- `getDescriptionId()` - returns the computed description id string (`${id}-description`).
- `getPopper()` - returns the active popper container **locator** for this info wrapper.
- `getPanel()` - returns the currently visible panel **locator** inside popper.
- `getPanelData()` - returns the panel text/data **locator**.
- `getTooltip()` - returns the tooltip body **locator** inside popper.
- `getArrow()` - returns the popper arrow **locator**.
- `getFieldWrapper()` - returns the popper field wrapper **locator**.
- `getCloseButton()` - returns the panel close button **component** (`ButtonComponent`).
- `getHandleIcon()` - returns the panel handle icon **component** (`IconComponent`).

**Actions:**

- `open({ timeout })` - opens the panel the way the device does: by hover or focus on pointer devices, by click on touch devices and on narrow screens (bottom sheet). Rejects when the info wrapper is disabled or has no content. _Async_.
- `close({ timeout })` - closes the panel with its close button when it has one, otherwise with Escape, and waits until it is hidden. _Async_.

---

### `ListComponent`

Use `ListComponent` for LX lists.

**Component selector (data-component):** `lx-list`

Items are looked up by the LxListItem id (the item `idAttribute` value). A virtualized default list
(`state.virtualized`) renders only the rows around the viewport; use `scrollToItem()` to bring an
item into the DOM.

Treelist renders either a wide (nested) or, at `max-width: 800px`, a narrow (one level at a time)
layout, and item getters work on the rendered one. While a client search runs, it is replaced by a
flat list of matches.

**Getters:**

- `getRoot()` - returns the list component root **locator**.
- `getItems()` - returns a **locator** matching every rendered item.
- `getItem({ id, n })` - returns one item **wrapper** by item id or zero-based index. _Async_.
  - `getId()` - returns the item id. _Async_.
  - `getRoot()` - returns the item container **locator** (holds the list item and its selection control or drag handle).
  - `getContent()` - returns the list item **locator** (`.lx-list-item`, carries `role="button"` for clickable items, `lx-selected`, `lx-list-item-disabled` and `lx-category-*`).
  - `getLabel()` - returns the item name **locator**.
  - `getDescription()` - returns the item description **locator**.
  - `getSearchHighlights()` - returns a **locator** matching the parts of the label and description that match the client search string. Not rendered with the `customItem` slot.
  - `getIcon()` - returns the clickable / href item icon **component** (`IconComponent`).
  - `getLoader()` - returns the busy item loader **component** (`LoaderComponent`).
  - `getActionButton({ id })` - returns the action button **component** (`ButtonComponent`), rendered when one action is visible.
  - `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), rendered when more actions are visible. _Async_.
  - `getSelectionControl()` - returns the selection control (`hasSelecting`, not for `draggable`):
    - If `selectionKind = 'single'` - returns radio button **component** (`RadioButtonComponent`).
    - If `selectionKind = 'multiple'` - returns checkbox **component** (`CheckboxComponent`). Its text label is visually hidden, click `getAppearance()`.
  - `getHandle()` - returns the drag handle **locator** (focusable, arrow keys move the item). Only for `kind = 'draggable'`.
  - `getMoveMenu()` - returns the move menu **component** (`DropDownMenuComponent`) opened by right clicking the handle, with actions `move-first`, `move-up`, `move-down`, `move-last`. Only for `kind = 'draggable'`. _Async_.
  - `getExpandButton()` - returns the expand button **component** (`ButtonComponent`). Only for `kind = 'treelist'`:
    - Wide layout - expands or collapses the children in place.
    - Narrow layout - opens the children as the next level (for the opened parent, it is the back button).
  - `getReloadButton()` - returns the reload button **component** (`ButtonComponent`) shown for `itemsStates[id].invalid`. Only for `kind = 'treelist'`. The narrow layout shows it for the opened parent only.
  - `getLoadingError()` - returns the loading error text **locator** next to the reload button. Only for `kind = 'treelist'`.
  - `clickAction({ id }, { timeout })` - clicks an item action by id, as the button shown for a single visible action or through the actions menu. Rejects for a disabled action or one that is not rendered. _Async_.
  - `setActionChecked({ id }, checked, { timeout })` - switches a toggle item action (`kind = 'toggle'`) on or off through the actions menu. A single visible action renders as a button, so the method rejects for it, as for a disabled action or one that is not rendered. _Async_.
  - `move(direction, { timeout })` - moves the item `'first'`, `'up'`, `'down'` or `'last'` with its move menu and waits until the item order changes. In a grouped list, an item at the edge of its group moves into the next group. Only for `kind = 'draggable'`. _Async_.
  - `expand({ timeout })` - shows the item's children and waits for them, also while they load: in the wide layout they expand in place, in the narrow layout the item opens as the next level. Rejects when the children fail to load (use `getReloadButton()`). Only for `kind = 'treelist'`. _Async_.
  - `collapse({ timeout })` - hides the item's children: in the wide layout it collapses them, in the narrow layout it goes back from the item's level. Only for `kind = 'treelist'`. _Async_.
- `getGroups()` - returns a **locator** matching every group expander.
- `getGroup({ id })` - returns one `groupDefinitions` group **wrapper** by group id. Not available without `groupDefinitions`. _Async_.
  - `getId()` - returns the group id. _Async_.
  - `getRoot()` - returns the group expander root **locator**.
  - `getExpander()` - returns the group **component** (`ExpanderComponent`).
  - `getSelectButton()` - returns the select / clear whole group button **component** (`ButtonComponent`) (`hasSelecting`, `selectionKind = 'multiple'`).
  - `getItems()` - returns a **locator** matching every item in the group.
  - `getItem({ id, n })` - see `getItem({ id, n })` above, within the group. _Async_.
- `getToolbar()` - returns the toolbar **component** (`ToolbarComponent`). _Async_.
- `getSelectionStatus()` - returns the selected item count **locator**, shown while items are selected.
- `getSelectionActionButton({ id })` - returns a `selectionActionDefinitions` button **component** (`ButtonComponent`), shown while items are selected. _Async_.
- `getSelectionActionsMenu()` - returns the selection actions **component** (`DropDownMenuComponent`) used instead of the buttons in a narrow list. _Async_.
- `getTreeBackButton()` - returns the back button **component** (`ButtonComponent`) of the opened level in the narrow treelist layout. Only for `kind = 'treelist'`. _Async_.
- `getEmptyState()` - returns the empty state **component** (`EmptyStateComponent`), shown for an empty list (with `emptyStateIcon` and `emptyStateActionDefinitions`). _Async_.
- `getNotFoundState()` - returns the empty state **component** (`EmptyStateComponent`) with the label only, shown when a client search finds nothing. _Async_.
- `getLoadMoreButton()` - returns the load more button **component** (`ButtonComponent`) (`showLoadMore`). _Async_.
- `getLoader()` - returns the list loader **component** (`LoaderComponent`) (`loading` without `showLoadMore`).
- `getSkipLink()` - returns the skip link **component** (`SkipLinkComponent`) (`hasSkipLink`). _Async_.

**Actions:**

- `scrollToItem({ id, n }, { timeout })` - scrolls the list until the item is rendered and in view, and returns its item **wrapper** (like `getItem()`). With virtualization it scrolls step by step; by id it searches from the top. Rejects when the item is not in the list. _Async_.

---

### `LoaderComponent`

Use `LoaderComponent` for LX loaders.

**Component selector (data-component):** `lx-loader`

**Getters:**

- `getRoot()` - returns the loader component root **locator**.
- `getTrack()` - returns the loader track **locator**.
- `getIndicator()` - returns the loader indicator **locator**.
- `getPrimaryText()` - returns the primary text **locator**.
- `getSecondaryText()` - returns the secondary text **locator**.
- `getStateIcon()` - returns the state icon **component** (`IconComponent`).

---

### `MarkdownTextAreaComponent`

Use `MarkdownTextAreaComponent` for LX markdown text areas.

**Component selector (data-component):** `lx-markdown-text-area`

**Getters:**

- `getRoot()` - returns the markdown text area component root **locator**.
- `getWrapper()` - returns the editable markdown wrapper **locator** (absent in read-only mode).
- `getComplexInput()` - returns the complex input container **locator** (holds the toolbar and the editor).
- `getInputWrapper()` - returns the input wrapper **locator**.
- `getToolbar()` - returns the embedded toolbar **component** (`ToolbarComponent`).
- `getEditor()` - returns the editor container **locator** (carries the `rows` driven min height).
- `getEditorContent()` - returns the tiptap editor root **locator**.
- `getEditorPlaceholder()` - returns the empty first paragraph **locator** that renders the placeholder through its `::before`.
- `getInvalidationIconWrapper()` - returns the invalidation icon wrapper **locator**.
- `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).
- `getFooter()` - returns the input footer **locator** (holds the invalidation message / helperText and the counter).
- `getMaxLengthCounter()` - returns the character max length counter **locator**.
- `getColorPickerButton()` - returns the color picker toolbar button **component** (`ButtonComponent`).
- `getPlaceholderPickerButton()` - returns the placeholder picker toolbar button **component** (`ButtonComponent`).
- `getReadOnlyData()` - returns the read-only rich text **locator**. _Async_.

---

### `ModalComponent`

Use `ModalComponent` for LX modals (`LxModal`), both `kind = 'default'` and `kind = 'native'`.

**Component selector (data-component):** `lx-modal`

The modal is rendered in `#modals` only while it is open, so look it up from the page by id.

**Getters:**

- `getRoot()` - returns the modal component root **locator**.
- `getHeader()` - returns the header **locator** (holds the label and the close button).
- `getLabel()` - returns the label **locator**.
- `getCloseButton()` - returns the close button **component** (`ButtonComponent`), not rendered with `disableClosing`. _Async_.
- `getBody()` - returns the content **locator** (holds the default slot).
- `getFooter()` - returns the footer **locator**.
- `getActionButtons()` - returns a **locator** matching every footer action button.
- `getActionButton({ id })` - returns a footer action button **component** (`ButtonComponent`) by `actionDefinitions` id. Only the first primary and the first secondary action are rendered. _Async_.

---

### `ModalFormComponent`

Use `ModalFormComponent` for LX modal forms (`LxModalForm`).

**Component selector (data-component):** `lx-modal-form`

The modal is rendered in `#modals` only while it is open, so look it up from the page by id. Its
content is an `LxForm` with the id `<modal id>-form`, reached with `getForm()`: the label and the
close button are in the form header, and the `additional` actions, rows and sections belong to the
form. A single `additional` action is the form's `getAction(id)`; with more, they are in the form's
`getHeaderActionsMenu()`.

**Getters:**

- `getRoot()` - returns the modal form component root **locator**.
- `getForm()` - returns the inner form **component** (`FormComponent`), for the `additional` actions, rows, sections and index of the content. _Async_.
- `getLabel()` - returns the label **locator** in the form header, which holds the `header` slot when it is used. _Async_.
- `getCloseButton()` - returns the close button **component** (`ButtonComponent`), not rendered with `disableClosing`. _Async_.
- `getFooter()` - returns the footer **locator**.
- `getActionButtons()` - returns a **locator** matching every footer action button.
- `getActionButton({ id })` - returns a footer action button **component** (`ButtonComponent`) by `actionDefinitions` id. Only the first primary and the first secondary action are rendered. _Async_.

---

### `NotificationComponent`

Use `NotificationComponent` for LX notifications (toasts), the list LX shell renders for the
`notifications` model.

**Component selector (data-component):** `lx-notification`

LxShell renders the list with the id `lx-shell-notification-list`.
Closed notifications stay in the DOM until their leave transition ends; the getters skip them.

**Getters:**

- `getRoot()` - returns the notification list root **locator**.
- `getNotifications({ type, text })` - returns a **locator** matching every notification, optionally narrowed by `type` (`info`, `success`, `warning` or `error`) and by `text` in the title or subtitle.
- `getNotification({ id, type, text, n })` - returns one notification **wrapper** by id (the notification object `uid`), or by `type` and `text` as in `getNotifications()`, with `n` picking one of the matches by zero-based position, oldest first.
  - `getRoot()` - returns the notification root **locator** (carries `role="alert"` for warnings and errors, `role="status"` otherwise). Clicking it closes the notification.
  - `getIcon()` - returns the type icon **component** (`IconComponent`).
  - `getTitle()` - returns the title **locator**.
  - `getSubtitle()` - returns the subtitle **locator**.
  - `getCloseIcon()` - returns the close icon **component** (`IconComponent`). It is decorative, the whole notification is the close target.

---

### `NumberInputComponent`

Use `NumberInputComponent` for LX number inputs.

**Component selector (data-component):** `lx-number-input`

The number input renders as a slider or as a stepper, with or without a text input,
but you ask for the same things either way — the component reads its own state and
returns whatever the current kind renders.

**Getters:**

- `getRoot()` - returns the number input component root **locator**.
- `getWrapper()` - returns the wrapper **locator** of the current kind (slider or stepper). _Async_.
- `getInput()` - returns the input that carries the value. _Async_.
  - If `kind = 'slider'` - returns the range input **locator**.
  - If `kind = 'stepper'`:
    - If `hasInput = true` - returns the text input **locator**.
    - If `hasInput = false` - returns the spinbutton **locator**.
- `getTextInputContainer()` - returns the container **locator** around the text input. Not guarded by `hasInput`, so you can assert that it is hidden or missing. _Async_.
- `getTextInput()` - returns the text input **component** (`TextInputComponent`). _Async_.
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.
- `getRange()` - returns the slider's `{ value, min, max }`. _Async_.
- `getSliderContainer()` - returns the slider container **locator**. _Async_.
- `getTrack()` - returns the full slider track **locator**. _Async_.
- `getFilledTrack()` - returns the filled part **locator** of the slider track. _Async_.
- `getUnfilledTrack()` - returns the unfilled part **locator** of the slider track. _Async_.
- `getRangeLabels()` - returns the min and max label **locator**. _Async_.
- `getDecreaseButton()` - returns the stepper's decrease button **locator**. _Async_.
- `getIncreaseButton()` - returns the stepper's increase button **locator**. _Async_.
- `getStatus()` - returns the live region **locator**. _Async_.
- `getFillPercent()` - returns the filled share of the slider track in percent, from `--fill` (`kind="slider"`). _Async_.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText icon wrapper **locator** (`helperTextKind="icon"`).
- `getHelperInfoWrapper()` - returns the helperText info wrapper **component** (`InfoWrapperComponent`) (`helperTextKind="icon"`). _Async_.

**Not available for every kind:** the tracks, the range labels and the range belong to the
slider, the buttons to the stepper. Asking for one on the other kind throws
a clear error like `Filled track is not available for kind: stepper, readOnly: false`.

**Actions:**

- `clickTrackAt(ratio)` - clicks the slider track at `ratio` of its width, 0 being the start (`kind="slider"`). _Async_.

---

### `PersonDisplayComponent`

Use `PersonDisplayComponent` for LX person displays.

**Component selector (data-component):** `lx-person-display`

**Getters:**

- `getRoot()` - returns the person display component root **locator**.
- `getAvatars()` - returns all avatar **locators** (generated avatars, user icons and custom icons).
- `getAvatar({ n })` - returns one avatar **locator** by zero-based index (defaults to the first).
- `getInitials({ n })` - returns the initials **locator** of one avatar, for `kind: 'initials'`.
- `getIcon({ n })` - returns the icon **component** (`IconComponent`) of one avatar, for the user icon and custom icons (generated avatars are plain SVG).
- `getName()` - returns the name **locator**, for a single person in the `full` variant.
- `getDescription()` - returns the description **locator**, for a single person of size `l`.
- `getOverflowCounter()` - returns the `+ N` counter **locator**, for more people than `maxLength`.
- `getEmptyValue()` - returns the empty value **component** (`EmptyValueComponent`), for no people, a missing name or a missing description.
- `getInfoWrapper()` - returns the info wrapper **component** (`InfoWrapperComponent`) holding the person details panel. _Async_.

---

### `RadioButtonComponent`

Use `RadioButtonComponent` for LX radio buttons.

**Component selector (data-component):** `lx-radio-button`

**Getters:**

- `getRoot()` - returns the radio button component root **locator**.
- `getInput()` - returns the underlying radio input **locator**.
- `getLabelWrapper()` - returns the radio button label wrapper **locator**.
- `getLabel()` - returns the visible radio button label **locator**.
- `getAppearance()` - returns the visual radio button control **locator**.
- `getThumb()` - returns the radio button thumb **locator**.

**Actions:**

- `check({ timeout })` - checks the radio button by clicking its visual circle, and waits until the input is checked. Rejects for a disabled radio button. _Async_.

---

### `RowComponent`

Use `RowComponent` for LX form rows.

**Component selector (data-component):** `lx-row`

**Getters:**

- `getRoot()` - returns the row component root **locator** (carries the `lx-row-column-*` and `lx-row-row-*` span classes).
- `getHeader()` - returns the row header **locator**.
- `getLabel()` - returns the row label **locator**.
- `getRequiredText()` - returns the required text **locator** in the label, for `requiredMode = 'required'`.
- `getRequiredAsterisk()` - returns the required asterisk **locator** in the label, for `requiredMode = 'required-asterisk'`.
- `getOptionalText()` - returns the optional text **locator** in the label, for `requiredMode = 'optional'`.
- `getContent()` - returns the row content **locator** (default slot).
- `getActionButton({ id })` - returns the action button **component** (`ButtonComponent`) by action id, for a single action. _Async_.
- `getActionToggle({ id })` - returns the action toggle **component** (`ToggleComponent`) by action id, for a single action with `kind = 'toggle'`. _Async_.
- `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), for more than one action. _Async_.

**Actions:**

- `clickAction({ id }, { timeout })` - clicks an action by id, as the button shown for a single action or through the actions menu. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_.
- `setActionChecked({ id }, checked, { timeout })` - switches a toggle action (`kind = 'toggle'`) on or off, as the toggle shown for a single action or through the actions menu. Rejects for a disabled action, a button action or one that is not rendered. _Async_.

---

### `SectionComponent`

Use `SectionComponent` for LX form sections.

**Component selector (data-component):** `lx-section`

The section is found by `<form id>-<section id>`, so get it from `FormComponent.getSection(sectionId)`.

**Getters:**

- `getRoot()` - returns the section component root **locator** (the grid that holds the rows).
- `getHeader()` - returns the section header **locator**.
- `getLabel()` - returns the section label **locator**.
- `getDescription()` - returns the section description **locator**.
- `getActionButton({ id })` - returns the action button **component** (`ButtonComponent`) by action id, for a single action. Only for `indexType = 'default'` or `'none'`: with `'expanders'` the actions are in the expander header, and with `'tabs'` or `'wizard'` the section header is hidden (tabs show the actions in the tab header, the wizard does not show them).
- `getActionsMenu()` - returns the actions **component** (`DropDownMenuComponent`), for more than one action. Same `indexType` limits as `getActionButton`. _Async_.
- `getRows()` - returns a **locator** matching every row in the section.
- `getRow({ id, n })` - returns the row **component** (`RowComponent`) by the `LxRow` id or zero-based index. _Async_.

**Actions:**

- `clickAction({ id }, { timeout })` - clicks an action by id, as a button or through the actions menu, whichever the component renders. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_. Same `indexType` limits as `getActionButton`.
- `setActionChecked({ id }, checked, { timeout })` - switches a toggle action (`kind = 'toggle'`) on or off through the actions menu. Actions shown as buttons render a toggle action as a button, so the method rejects for them, as for a disabled action or one that is not rendered. _Async_. Same `indexType` limits as `getActionButton`.

---

### `SkipLinkComponent`

Use `SkipLinkComponent` for LX skip links.

**Component selector (data-component):** `lx-skip-link`

**Getters:**

- `getRoot()` - returns the skip link component root **locator**.
- `getButton()` - returns the skip link button **component** (`ButtonComponent`). It is clipped until it gets keyboard focus.

---

### `StateDisplayComponent`

Use `StateDisplayComponent` for LX state displays.

**Component selector (data-component):** `lx-state-display`

**Getters:**

- `getRoot()` - returns the state display component root **locator**.
- `getLabel()` - returns the state label **locator**.
- `getIcon()` - returns the state icon **component** (`IconComponent`), for every `displayShape`.
- `getEmptyValue()` - returns the empty value **component** (`EmptyValueComponent`), shown when there is no value.

---

### `StepsComponent`

Use `StepsComponent` for LX steps.

**Component selector (data-component):** `lx-steps`

**Getters:**

- `getRoot()` - returns the steps component root **locator**.
- `getItem({ id })` - returns one step item **wrapper** by item id.
  - `getRoot()` - returns the step item root **locator**.
  - `getLabel()` - returns the step label **locator**.
  - `getDescription()` - returns the step description **locator**.
  - `getIcon()` - returns the step icon **component** (`IconComponent`).
  - `getLoader()` - returns the step loader **component** (`LoaderComponent`).
- `getSlider()` - returns the steps slider **locator**.
- `getFilledSlider()` - returns the filled slider **locator**.
- `getFullSlider()` - returns the full slider **locator**.


---

### `TabControlComponent`

Use `TabControlComponent` for LX tab controls, such as the tabs of a form with `indexType = 'tabs'`
(`FormComponent.getTabControl()`).

**Component selector (data-component):** `lx-tab-control`

**Getters:**

- `getRoot()` - returns the tab control component root **locator**.
- `getItems()` - returns a **locator** matching every tab item.
- `getItem({ id, n })` - returns the tab item **locator** by item id or zero-based index.
- `getSelectedItem()` - returns the selected tab item **locator**.
- `getPreviousButton()` - returns the previous tab button **component** (`ButtonComponent`).
- `getNextButton()` - returns the next tab button **component** (`ButtonComponent`).
- `getDropdown()` - returns the dropdown **component** (`ValuePickerComponent`) that replaces the tabs on narrow viewports, only when the tabs have no icons.

**Actions:**

- `select({ id, n }, { timeout })` - selects a tab by item id or zero-based index and waits until it is selected. On narrow viewports it picks the tab in the dropdown when the dropdown is shown instead of the tabs. _Async_.

---

### `TextAreaComponent`

Use `TextAreaComponent` for LX text areas.

**Component selector (data-component):** `lx-text-area`

**Getters:**

- `getRoot()` - returns the text area component root **locator**.
- `getTextArea()` - returns the underlying text area **locator**.
- `getInvalidationIconWrapper()` - returns the invalidation icon wrapper **locator**.
- `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.
- `getMaxLengthCounter()` - returns the character max length counter **locator**.

---

### `TextInputComponent`

Use `TextInputComponent` for LX text inputs.

**Component selector (data-component):** `lx-text-input`

**Getters:**

- `getRoot()` - returns the text input component root **locator**.
- `getInputWrapper()` - returns the text input wrapper **locator**.
- `getInput()` - returns the underlying input **locator**.
- `getSearchIcon()` - returns the search modifier icon **component** (`IconComponent`) (`kind="search"`).
- `getFlagWrapper()` - returns the input flag wrapper **locator**.
- `getInvalidationIconWrapper()` - returns the invalidation icon wrapper **locator**.
- `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.
- `getPasswordToggleButton()` - returns the show/hide password toggle button **component** (`ButtonComponent`) for password kind text inputs. _Async_.
- `getHelperInfoWrapper()` - returns the helperText info wrapper **component** (`InfoWrapperComponent`) (`helperTextKind="icon"`). _Async_.

---

### `ToggleComponent`

Use `ToggleComponent` for LX toggles.

**Component selector (data-component):** `lx-toggle`

**Getters:**

- `getRoot()` - returns the toggle component root **locator**.
- `getAppearance()` - returns the toggle appearance **locator**.
- `getThumb()` - returns the toggle thumb **locator**.
- `getLabelWrapper()` - returns the toggle label wrapper **locator**.
- `getText()` - returns the toggle text **locator**.
- `getWrapper()` - returns the toggle wrapper **locator**.
- `getInput()` - returns the toggle input **locator**.
- `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).

**Actions:**

- `setChecked(checked, { timeout })` - switches the toggle on or off by clicking its label wrapper, and waits until the input has that state. From the indeterminate state (`null` value) it takes two clicks to switch off. Not available for `readOnly`; rejects for a disabled toggle. _Async_.
- `check({ timeout })` / `uncheck({ timeout })` - shorthands for `setChecked(true)` / `setChecked(false)`. _Async_.

---

### `ToolbarComponent`

Use `ToolbarComponent` for LX toolbars.

**Component selector (data-component):** `lx-toolbar`

**Getters:**

- `getRoot()` - returns the toolbar component root **locator**.
- `getButton(id)` - returns the button **component** (`ButtonComponent`).
- `getToggle(id)` - returns the toggle **component** (`ToggleComponent`).
- `getOverflowMenu()` - returns the overflow menu **component** (`DropDownMenuComponent`), which holds the actions that do not fit the toolbar width, among them the actions of overflowing nested groups. Hidden while empty. _Async_.
- `getNestedMenu({ id })` - returns the menu **component** (`DropDownMenuComponent`) of a nested group by the id of its parent action, while the group fits the toolbar. _Async_.
- `getSelectAllButton()` - returns the select all button **component** (`ButtonComponent`), rendered with `hasSelectAll`. Its icon and label switch between select all and clear selection. _Async_.
- `getSearchWrapper()` - returns search **wrapper** for the current toolbar search mode. _Async_.
  - `getRoot()` - returns the search wrapper root **locator**.
  - `getInput()` - returns the search field **component** (`AutoCompleteComponent`).
  - `getClearButton()` - returns the search field clear button **component** (`ButtonComponent`). _Async_.
  - `getExpandButton()` - returns the expand button **component** (`ButtonComponent`).

**Actions:**

- `clickAction({ id }, { timeout })` - clicks an action by action id, wherever the toolbar shows it at the current width: as a button in the toolbar, in the menu of its nested group or in the overflow menu. The menu is picked by the action ids it publishes, without opening other menus. Rejects for a disabled action, a toggle action (use `setActionChecked`) or one that is not rendered. _Async_.
- `setActionChecked({ id }, checked, { timeout })` - switches a toggle action (`kind = 'toggle'`) on or off by action id, wherever the toolbar shows it at the current width: in the toolbar, in the menu of its nested group or in the overflow menu. The menu is picked by the action ids it publishes, without opening other menus. Rejects for a disabled action, a button action or one that is not rendered. Works the same for toolbars in other components, such as `DataGridComponent.getToolbar()`. _Async_.

---

### `TooltipComponent`

Use `TooltipComponent` for the panel the `v-tooltip` directive shows. It is shared by the page, so it is created with `{ page }` only.

**Getters:**

- `getPanel()` - returns the shown tooltip panel **locator** in `#poppers`; missing while no tooltip is shown.
- `getText()` - returns the tooltip text **locator**.

---

### `ValuePickerComponent`

Use `ValuePickerComponent` for LX value pickers.

**Component selector (data-component):** `lx-value-picker`

**Getters:**

- `getRoot()` - returns the value picker component root **locator**.
- `getItem({ id, n })` - returns one value picker item **wrapper** by item id or zero-based index. Not available for `dropdown*` and `rotator*` variants, use `getDropDown()` / `getRotator()`. _Async_.
  - `getRoot()` - returns the item root **locator**.
  - `getContainer()` - returns a variant-specific item container:
    - If `variant = 'default'`, `variant = 'default-custom'`:
      - If `selectionKind = 'single'` - returns radio button **component** (`RadioButtonComponent`).
      - If `selectionKind = 'multiple'` - returns checkbox **component** (`CheckboxComponent`).
    - If `variant = 'horizontal'`, `variant = 'horizontal-custom'` - returns object with `getRoot()`, `getLabelWrapper()`, `getLabel()`, `getIconWrapper()`, `getIcon()`.
    - If `variant = 'indicator'` - returns object with `getRoot()`, `getIcon()`.
    - If `variant = 'tags'`, `variant = 'tags-custom'` - returns object with `getRoot()`.
    - If `variant = 'tiles'`, `variant = 'tiles-custom'` - returns object with `getRoot()`, `getHeader()`, `getName()`, `getIcon()`, `getDescription()`.
  - `getIcon()` - returns item icon **component** (`IconComponent`) for icon-capable variants (`horizontal*`, `indicator`, `tiles*`).
  - `getDescription()` - returns item description **locator** for `variant = 'default'` and `variant = 'tiles'` (custom variants render the description in the slot).
- `getInvalidationMessage()` - returns the invalidation message **locator**.
- `getHelperText()` - returns the inline helperText **locator** (`helperTextKind="label"`).
- `getHelperIconWrapper()` - returns the helperText info wrapper **locator** (`helperTextKind="icon"`).
- `getHelperIcon()` - returns the helperText info icon **component** (`IconComponent`) (`helperTextKind="icon"`).
- `getItemsWrapper()` - returns the items **wrapper**. Not available for `dropdown*` and `rotator*` variants, use `getDropDown()` / `getRotator()`. _Async_.
  - `getRoot()` - returns the items wrapper root **locator**.
  - `getItem({ id, n })` - see `getItem({ id, n })` above (except this is _not async_).
- `getToolbar()` - returns the toolbar **component** (`ToolbarComponent`) for supported variants (`default*`, `horizontal*`, `indicator`, `tags*`, `tiles*`). _Async_.
- `getDropDown()` - returns the drop down for `dropdown*` variants. Not available for `readOnly`, use `getReadOnlyData()`. _Async_.
  - If `hasSearch = true` - returns auto complete **component** (`AutoCompleteComponent`).
  - If `hasSearch = false` - returns drop down **wrapper**:
    - `getRoot()` - returns the combobox **locator** (carries `aria-expanded`).
    - `getInputWrapper()` - returns the input wrapper **locator** (carries `lx-invalid` / `lx-disabled`).
    - `getValue()` - returns the displayed value **locator** (joined names for `selectionKind = 'multiple'`).
    - `getPlaceholder()` - returns the placeholder **locator**, rendered only while nothing is selected.
    - `getChevronIcon()` - returns the chevron icon **component** (`IconComponent`).
    - `getInvalidationIcon()` - returns the invalidation icon **component** (`IconComponent`).
    - `getSelectedCount()` - returns the selected item count **locator**. Only for `selectionKind = 'multiple'`.
    - `getClearButton()` - returns the clear selection button **component** (`ButtonComponent`). Only for `selectionKind = 'multiple'`.
    - `getPopper()` - returns the open popper container **locator** inside `#poppers`.
    - `getPanel()` - returns the open listbox **locator** (`role="listbox"`) inside `#poppers`.
    - `getItems()` - returns a **locator** matching every option in the panel.
    - `getItem({ id, n })` - returns one option **wrapper** by item id or zero-based index:
      - `getRoot()` - returns the option root **locator** (carries `aria-selected`).
      - `getLabel()` - returns the option label **locator**.
      - `getCheckbox()` - returns the checkbox **component** (`CheckboxComponent`). Only for `selectionKind = 'multiple'`.
      - `getCheckmarkIcon()` - returns the selected checkmark icon **component** (`IconComponent`). Only for `selectionKind = 'single'`.
    - `getSelectAll()` - returns the select all **locator** (`hasSelectAll`). Only for `selectionKind = 'multiple'`.
    - `getEmptyState()` - returns the empty list state **locator**.
    - `open()` - opens the panel by clicking the combobox, if it is not open yet. _Async_.
    - `close()` - closes the panel by clicking the combobox, if it is open. _Async_.
    - On touch-only devices both click the combobox in the page instead of by coordinates.
    - `select({ id, n }, { timeout })` / `deselect({ id, n }, { timeout })` - open the panel and select or deselect an option, like `ValuePickerComponent.select()` / `deselect()`. _Async_.
- `getRotator()` - returns the rotator **wrapper** for `rotator*` variants. Not available for `readOnly`, use `getReadOnlyData()`. _Async_.
  - `getId()` - returns the value picker id (rotator items have ids `${id}-item-${itemId}`). _Async_.
  - `getRoot()` - returns the rotator root **locator**.
  - `getMenu()` - returns the drop down menu **component** (`DropDownMenuComponent`) opened by right click.
  - `getInputWrapper()` - returns the input wrapper **locator** (carries `lx-invalid` / `lx-disabled`, `aria-invalid`, `aria-disabled`).
  - `getInputArea()` - returns the rotator set **locator** (`.lx-rotator-set`).
  - `getItems()` - returns a **locator** matching the previous, current and next rotator items.
  - `getCurrentItem()` - returns the visible (current) rotator item **locator**.
  - `getRotatorIcon()` - returns the rotator icon **component** (`IconComponent`).
  - `getPopper()` - returns the open menu popper container **locator** inside `#poppers`.
  - `getPanel()` - returns the open menu panel **locator** inside `#poppers`.
  - `getMenuItems()` - returns a **locator** matching every item button in the menu panel.
  - `getMenuItem({ id, n })` - returns one menu item button **component** (`ButtonComponent`) by item id or zero-based index (carries `lx-active` / `aria-pressed` when selected).
  - `rotate()` - selects the next item by clicking the rotator. _Async_.
  - `open()` - opens the menu by right clicking the rotator, if it is not open yet. _Async_.
  - `close()` - closes the menu by right clicking the rotator, if it is open. _Async_.
  - `select({ id, n }, { timeout })` - selects an item through the menu, like `ValuePickerComponent.select()`. _Async_.
- `getReadOnlyData()` - returns the read-only data **locator**. _Async_.

**Actions:**

- `select({ id, n }, { timeout })` - selects a value by item id or zero-based index, and waits until it is selected. Not available for `readOnly`. _Async_.
  - If `variant = 'dropdown'`, `variant = 'dropdown-custom'` - opens the panel and selects the option. For `selectionKind = 'single'` it waits until the panel closes; for `selectionKind = 'multiple'` it leaves the panel open. With `hasSearch`, use `getDropDown()` to select by label or after a search.
  - If `variant = 'default'`, `'default-custom'`, `'horizontal'`, `'horizontal-custom'` - checks the item's radio button (`selectionKind = 'single'`) or checkbox (`selectionKind = 'multiple'`).
  - If `variant = 'indicator'`, `'tags'`, `'tags-custom'`, `'tiles'`, `'tiles-custom'` - clicks the item until its `aria-checked` is `true`. Rejects for a disabled item.
  - If `variant = 'rotator'`, `variant = 'rotator-custom'` - picks the item in the right click menu, instead of rotating through every item in between, and waits until the rotator shows it.
- `deselect({ id, n }, { timeout })` - deselects a value the same way and waits until it is deselected. Only for `selectionKind = 'multiple'` and not for rotators. _Async_.

The drop down and rotator menu panels are rendered only while open and are teleported to
`#poppers`, so call `open()` before using the panel methods.
