# Evenemangskalendern: design spec, Round 4

Use this together with the "Round 4" page on the design canvas. The canvas shows how it looks and moves. This file gives the rules, the exact values and the cases a picture can't show.

**If they disagree:** this file wins on behaviour and data, the canvas wins on appearance.

**Status:** everything here is decided. The decisions are listed in section 13.

Sizes are for a 390 × 844 screen. Read `px` as `dp`/`sp` on Android or `pt` on iOS. Interface text is quoted in Swedish, exactly as it should appear. Swedish is the first translation, not text to put in the code. See section 12.

---

## 1. What the app is for

A calendar of days worth knowing about. It answers three questions, in this order:

1. What is happening today?
2. What comes next?
3. What does the year look like?

It is not about where to go tonight, so there are no clock times, maps or check-ins.

### Principles

- **The day leads.** Dates are the heaviest text on a row.
- **One strong thing at a time.** Strong colour is only for today, ongoing events and the next event.
- **Nothing moves under the finger.** Opening one row never shifts the row you tapped.
- **Colour is never the only clue.** Categories are also written out.
- **Ready for any language.** No text is hardcoded, and the layout copes with longer words.
- **Finished without categories.** The app must look complete without them, because the API may not have them at first release.

---

## 2. Screens on the canvas

| Artboard | Shows |
|---|---|
| Kommande | The list, with ongoing events at the top |
| Evenemangets egen dag | A one-day event on its day (31 December) |
| Sista dagen | A longer event on its last day (2 January) |
| Öppnat och sparat | An open row and a saved row |
| Ingen tillgång till kalendern | An open row when the app may not use the calendar |
| Härnäst, två samma dag | Nothing ongoing, and two events on the next date |
| Med kategorier | The list with category colours |
| Kommande, mörkt | The list in dark mode |
| Året | The year, with May open |
| Året, 11 maj | The year with the today ring and faded past days |
| Året, mörkt | The year in dark mode |
| Året, utan kategorier | The year when the API has no categories: all green, no filters |
| Första hämtningen | First load, nothing saved yet |
| Första hämtningen misslyckas | First load failed |
| Utan anslutning | Offline, showing the saved list |
| Fler dagar misslyckas | Loading more days failed |
| Året hämtas | The year while loading |
| Året utan anslutning | Offline, showing a saved year |
| Ett år som inte är hämtat | Offline, for a year that was never fetched |
| Inställningar (two) | Choice of appearance and language |

The share sheet has no artboard of its own. To see it, press Play and tap "Dela" on an open event.

---

## 3. Structure

Two views in a bottom menu: **Kommande** (start view) and **Året**. A gear at the top right of both opens **Inställningar**.

| Area | Height | Notes |
|---|---|---|
| Header, Kommande | 104 | Includes space for the status bar. Stays in place |
| Header and filters, Året | 206 | Stays in place. 118 without filters |
| Content | The rest | The only part that scrolls |
| Bottom menu | 88 | 56 high buttons, with 24 below |

- Side margin: 20.
- Event rows and blocks run edge to edge, with square corners.
- Gap between coloured rows: 3.
- Minimum touch target: 44 × 44.

---

## 4. Visual foundations

### 4.1 Type

One family: **Instrument Sans**, weights 400 to 700.

| Use | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| Year | 60 | 700 | 1.0 | -0.065 em |
| Name, "Idag" block | 50 | 700 | 1.04 | -0.03 em |
| Name, ongoing block | 36 | 700 | 1.04 | -0.03 em |
| Screen title | 34 | 700 | 1.1 | -0.03 em |
| Date number on a row | 30 | 700 | 1.0 | -0.04 em |
| Month heading in the list | 26 | 700 | 1.15 | -0.025 em |
| Event name on a row | 19 | 600 | 1.2 | 0 |
| Description | 17 | 400 | 1.4 | 0 |
| Buttons, block details | 16 | 600 | normal | 0 |
| Month name in Året | 15 | 600 | normal | 0 |
| Weekday, line under the name, filters | 14 | 500 (filters 600) | 16–18 px | 0 |
| Bottom menu | 13 | 500, selected 700 | normal | 0 |

### 4.2 Neutral colours

| Role | Light | Dark |
|---|---|---|
| Background | `#ffffff` | `#12161c` |
| Text and icons | `#14181f` | `#ffffff` |
| Selected menu item, filter or month | `#e4e9ee` | `#2a323d` |
| Quiet surface (banner, skeleton) | `#eceff2` | `#262d37` |
| Empty-day dot | `#bcc4ce` | `#4d5866` |
| Day hidden by a filter | `#7d8896` | `#8b96a5` |
| "2 pågår" button, background | `#c9ecd0` | `#0f4423` |
| "2 pågår" button, text | `#0f4423` | `#ffffff` |
| Share sheet | `#ffffff` | `#1c222b` |

### 4.3 Category colours, light

| Category | Row | Next event | Today or ongoing | Dot in Året |
|---|---|---|---|---|
| Övrigt (default) | `#c9ecd0` | `#a0dcae` | `#0f4423` | `#0f4423` |
| Musik | `#f0dbf7` | `#e0b6ee` | `#4d145f` | `#a24bbd` |
| Sport | `#fff0b3` | `#ffe27a` | `#ffd02b` | `#ffd02b` with a 1.5 ring in `#6b5200` |
| Nöje | `#fddfe2` | `#f9b9c0` | `#701020` | `#d62f47` |
| Temadag | `#ffe3c9` | `#ffc894` | `#6b2800` | `#e06a00` |
| Årsdag | `#dbe7fd` | `#b5cffa` | `#12337a` | `#2a5fc4` |

Text on rows and next events is `#14181f`. Text on today and ongoing blocks is white, except on Sport, where it is `#14181f`.

### 4.4 Category colours, dark

| Category | Row | Next event | Today or ongoing | Dot in Året |
|---|---|---|---|---|
| Övrigt (default) | `#0f4423` | `#2a7a42` | `#c9ecd0` | `#a8f0bb` |
| Musik | `#4d145f` | `#86329f` | `#f0dbf7` | `#d68cf0` |
| Sport | `#463600` | `#6b5200` | `#fff0b3` | `#ffd84a` |
| Nöje | `#701020` | `#b82235` | `#fddfe2` | `#ff7484` |
| Temadag | `#6b2800` | `#a04304` | `#ffe3c9` | `#ff9a4d` |
| Årsdag | `#12337a` | `#2a5fc4` | `#dbe7fd` | `#78abff` |

Text on rows and next events is white. Text on today and ongoing blocks is `#14181f`.

All text pairs above have a contrast of at least 5.3:1.

### 4.5 Rules for colour

- **Hue** means category. **Strength** means closeness in time.
- An event without a category uses the Övrigt colours and shows no category name on its row.
- If the API sends no categories, every event is green. That is a finished look, not an error.

### 4.6 Icons

Line icons on a 24 grid, stroke 2, round ends. Shown at 20 to 26. An icon-only button always has a spoken label.

---

## 5. Kommande

### 5.1 Header title

| Situation | Title |
|---|---|
| At the top, a one-day event is today | "Idag" |
| At the top, only longer events are ongoing | "Pågående" |
| At the top, nothing is ongoing | "Kommande" |
| Scrolled past a month heading | That month, for example "Mars" |
| First load, or first load failed | "Kommande" |

The title changes when the month heading has scrolled out of view, so the same month is never shown twice.

Once a month is in the title and something is ongoing, a button appears beside the gear. It reads "Idag" if a one-day event is today, otherwise "2 pågår" with the right number. It scrolls back to the top.

### 5.2 Blocks for today and ongoing events

One-day events today come first, then longer events in order of start date.

| Case | Left | Right | Bar |
|---|---|---|---|
| One-day event today | "Idag" | "Torsdag 31 december" | No |
| First day of a longer event | "Första dagen" | "Slutar om 10 dagar" | Yes |
| In between | "Dag 4 av 11" | "Slutar om 7 dagar" | Yes |
| Next to last day | "Dag 10 av 11" | "Slutar imorgon" | Yes |
| Last day | "Sista dagen" | "Pågått i 35 dagar" | Full |

- The "Idag" block shows the description straight away. Longer events show it when opened.
- Bar: 14 high, radius 7, with diagonal stripes 8 wide. It uses the category's "next event" colour with stripes in its row colour. Sport in light mode uses `#6b5200` with stripes in `#463600`, because its own colours don't show on yellow. The track is the text colour at 15 %. Changed after Jesse's phone check on 31 December 2026, because a bar in the text colour looked dull.
- Bar length = current day ÷ total days. Both the first and last day count.
- Never show "Dag 1 av 1", "om 0 dagar" or "om 1 dagar".
- A name with a word that is wider than the block is written smaller, so the word isn't split. This also goes for the block in 5.3 and the share card. It never gets smaller than the names in the list. Decided by Jesse on 31 December 2026. With larger text on the phone, screen titles and the choices in Utseende do the same.

### 5.3 Nothing ongoing

The title is "Kommande", and the next event gets a large block at the top.

- If several events share the next date, each gets a block.
- Left: the date, "Måndag 4 oktober". Right: "Imorgon" or "Om 9 dagar". Name in 46, no bar.
- The description shows when the block is opened.
- These events are not repeated in the list below, which starts the day after.
- There is no button beside the gear when scrolling, because nothing is ongoing.

### 5.4 Event row, closed

Minimum height 66, padding 9 top and bottom, 20 left, 16 right.

From left to right:

1. **Date**, 44 wide: the number, with the weekday below ("mån", "tis", "ons", "tor", "fre", "lör", "sön").
2. **Name**, with an optional line below it.
3. **Saved icon**, only if saved.
4. **Arrow**, pointing down when closed and up when open.

The line under the name holds these parts, in this order, separated by a comma and a space:

1. Time left, only for the next event: "Imorgon" or "Om 2 dagar".
2. Date range, only for longer events: "20–21 maj", or "28 apr–3 maj" across two months.
3. Category, if there is one: "Musik", "Sport", "Nöje", "Temadag" or "Årsdag". Övrigt is never written out.

If it would be empty, leave the line out. For longer events, the date shown is the first day.

All events on the next date get the "next event" colour.

### 5.5 Event row, open

The row grows in place and shows:

- Time left: "Om 75 dagar". Not for the next event, which has it on the closed row (5.4). The date isn't repeated, because the closed row shows it (Jesse, 31 December 2026).
- The description.
- Two buttons: "Spara i kalender" (filled) and "Dela" (outline), 48 high.

**Rows stay open until the user closes them.** Opening one never closes another. This is what keeps the tapped row still.

### 5.6 Saving

- "Spara i kalender" adds the event to the phone's calendar.
- The button then changes to "Visa i kalender", with a calendar icon. The closed row shows the same icon.
- **Decided:** tapping "Visa i kalender" opens the event in the phone's calendar app. If the phone can't open a single event, open that day instead.
- The app never removes anything from the calendar. The user does that in the calendar app.
- Store which events are saved on the phone, together with the reference the calendar gives back. It is needed to open the right event.
- If the event has been removed from the calendar, the button goes back to "Spara i kalender".
- If the app has no access to the calendar, the open row says so below the buttons: "Appen har inte tillgång till din kalender. Du kan ändra det i telefonens inställningar." A link, "Öppna inställningar", goes there. The message shows when the user tries to save, never before.

Added in phase 5, approved by Jesse on 31 December 2026:

- Events are saved as whole days. On an iPhone they go in the default calendar. On Android they go in the first visible main calendar that can be changed, or else the first one that can.
- An iPhone can't open its calendar app on a single event, so there "Visa i kalender" opens the event's first day.
- If something else goes wrong, the open row says "Det gick inte att spara i kalendern." or "Det gick inte att öppna kalendern."
- The large blocks have no saved icon when closed, because the canvas shows none. The button inside says "Visa i kalender".

### 5.7 Empty days

A run of days without events is a 22 high row of dots. Each dot is 5 wide in a step of 11.

- A dot sits where its day falls in the month: day 1 at the left margin, day 31 at the right.
- Days covered by a coming event that lasts several days get no dot.
- Draw dots only up to the last event that has loaded. Otherwise days look empty when they are only not loaded.
- Dots can't be tapped. A screen reader hears one phrase, such as "5 dagar utan evenemang".

### 5.8 Months

Every month gets a heading, also when it is empty. The first month shown, and every January, include the year: "Januari 2027".

### 5.9 Loading more

- Fetch the next batch when about 400 of content remains below the screen. The app fetches 25 events at a time today.
- Show one grey row and "Hämtar fler dagar".
- At the end, write "Inga fler evenemang just nu".

---

## 6. Året

### 6.1 Header

The year, arrows for the previous and next year, and the gear. An arrow with nothing to go to is dimmed to 30 % and can't be tapped.

The view opens on the current year. The canvas opens on 2027 so that the sample year is full.

### 6.2 Filters

Six buttons in two rows, each with a dot, a name and the number of events that year: "Musik", "Sport", "Nöje", "Temadagar", "Årsdagar", "Övrigt".

- One filter at a time. Tapping the selected one again turns it off.
- Days that don't match shrink to a small dot in the "hidden by a filter" colour, so the shape of the year stays.
- Without categories from the API, the filters are not shown and the months move up. See "Året, utan kategorier".

### 6.3 Month rows

Twelve rows, 44 high. Month name first ("jan", "feb"), then one step of 10 per day.

| Day | Drawn as |
|---|---|
| Nothing | Small dot, 5 |
| One-day event | Circle, 16, with a 1.5 gap in the background colour so neighbours don't merge |
| Longer event | A bar, 16 high, rounded where it starts and ends |
| Two categories on one day | Split into an upper and a lower half |
| One-day event during a longer one | A small dot on the bar |
| Today | A 2.5 thick ring |
| Past days this year | 40 % opacity |

When the current year is shown, a line above January explains the ring: "Idag, 11 maj".

### 6.4 Opening a month

Tapping a month opens its events right below it, using the same rows as in Kommande. Several months can be open at once, and rows open in place with save and share.

- An event that began in an earlier month is listed first, dated the 1st, with its real range below the name.
- An empty month says "Inget inlagt i juli än."
- With a filter on, it says "Inget i den kategorin i juli."
- Changing year closes all months.

Added in phase 6, approved by Jesse on 31 December 2026:

- The filters show in every year as soon as any fetched event, in any year or in Kommande, has a category. A year without categorised events then shows zeros instead of losing its filters.
- A filter stays on when the year changes.
- A row that is opened in one month stays closed in the other months the event is listed in.
- A day is 10 wide at 390, less on narrower screens or with larger text, and at most 14 on wider ones.
- On a day split into two halves, a yellow half keeps its dark ring in light mode.

---

## 7. Sharing

"Dela" opens a sheet from the bottom called "Dela dagen", with a preview of a card made by the app.

- The card is 290 × 340 with a pattern in the category's colours. A white panel holds the date number, time left, name and full date. Longer events write the range out: "20 till 21 maj", "28 april till 3 maj".
- There are four patterns: rings, rays, waves and dots. An event always gets the same one, chosen from its `id`.
- "Dela kortet" opens the phone's share menu with the card as an image.
- The round button copies the event as text. Spoken label: "Kopiera som text".
- The sheet closes with the cross, by tapping outside, or by going back.
- In dark mode the sheet is dark. The card looks the same in both modes, because the receiver sees it outside the app.

Added in phase 5, approved by Jesse on 31 December 2026:

- The text that is copied is the name, the date with its year and the description, each on its own line. The sheet then says "Kopierat".
- The card grows if the name needs more room than 340 allows. A name with a very long word is written smaller, so the word isn't split.

---

## 8. Inställningar

Two settings. Changes happen at once, without a save button. Both choices are stored on the phone.

### 8.1 Utseende

Three previews to choose from. Both views follow the choice.

| Choice | Explanation shown below |
|---|---|
| "System" (default) | "Appen byter mellan ljust och mörkt när telefonen gör det." |
| "Ljust" | "Appen är alltid ljus." |
| "Mörkt" | "Appen är alltid mörk." |

If a label needs two lines, the previews stay lined up at the top.

### 8.2 Språk

A list with one choice: "Som telefonen" (default), then every language the app has, such as "Svenska" and "English".

- Rows are at least 48 high. The selected row has the "selected" colour, bold text and a tick.
- Each language is written in its own language, so people can find theirs whatever the app is set to.
- Below the list: "Evenemangens texter är alltid på svenska. Dina val sparas på den här telefonen."
- Hide the whole setting while the app has only one language.

### 8.3 För redaktörer

Added in phase 7, approved by Jesse on 31 December 2026. It follows the canvas page "Sign-in and editing (proposal)".

**Signing in**

- The last section in Inställningar has one line and a button: "Logga in" when signed out, and "Inloggad som {name}" with "Logga ut" when signed in. This is the only thing about editing that shows when signed out.
- Signing in needs a connection. Signing out works without one.
- Wrong details, too many tries and no connection each have their own text (12.6).
- When a sign-in has ended, the app says so the next time a change is saved, and offers "Logga in". What was typed is kept.

**When signed in, with role 1 or higher**

- A plus button beside the gear in Kommande and Året opens "Nytt evenemang".
- Open rows and blocks get "Redigera" and "Radera" below the ordinary buttons, under a thin line.

**The form**

- Name, description, first and last day, category, and a preview of the row in the list.
- A new event starts on today's date and as Övrigt. The end follows the start for an event of one day, or when it would come before the start.
- Only the name is required. A missing name is pointed out when the editor tries to save.
- The dates open the phone's own date picker.
- A failed save keeps everything that was typed. Nothing is saved for later.
- If someone else has deleted the event, the app says so instead of saving.

**Deleting** always asks first, in a sheet from the bottom. A copy that someone has saved in their own calendar stays there.

**After a change** Kommande and every saved year show it at once, and what is on screen is fetched again.

---

## 9. Loading, offline and errors

**Decided:** the app keeps the last list it fetched on the phone.

### 9.1 Which screen to show in Kommande

| Saved list? | Fetch | Show |
|---|---|---|
| No | In progress | Grey skeleton |
| No | Failed | Full error screen |
| Yes | In progress | The saved list, with no loading screen |
| Yes | Failed | The saved list with a banner at the top |
| Any | More days failed | The list, with an error at the bottom |

Added in phase 4, approved by Jesse on 31 December 2026:

- A saved list where every event has ended counts as no saved list.
- More days are not fetched until the saved list has been updated, because positions have shifted since it was saved and events could be skipped. If the update failed, the end of the list shows the error for more days, and "Försök igen" there updates the whole list.
- The banner scrolls with the list. It appears without moving rows that are on screen, except when the list is at the top and no row is open.

### 9.2 Texts

| Case | Text | Button |
|---|---|---|
| Full error | "Det gick inte att hämta evenemangen" and "Kontrollera att telefonen är ansluten till internet." | "Försök igen" |
| Banner | "Ingen anslutning. Du ser det som hämtades senast." | "Försök igen" |
| A year | "Det gick inte att hämta 2028" and "Kontrollera att telefonen är ansluten till internet." | "Försök igen" |
| More days | "Det gick inte att hämta fler dagar" | "Försök igen" |

### 9.3 Using a saved list

Work out "Idag", "Om 3 dagar" and similar from the phone's date every time the list is shown, never from when it was saved. Remove events that have ended.

Update at midnight if the app is open.

### 9.4 Året

Året has its own fetch, so it can be loading or offline while Kommande works. Every year that has been fetched is kept on the phone.

| Case | Show |
|---|---|
| Loading, year not saved | Header, filter names without numbers, "Hämtar 2027" and all months with small dots only |
| Loading, year saved | The saved year at once, updated when the new data arrives |
| Offline, year saved | The year, with the same banner as Kommande below the filters |
| Offline, year not saved | The error text below the header, without filters. The arrows still work, also when the list of years isn't saved |

Added in phase 6, approved by Jesse on 31 December 2026: months can't be opened while a year that isn't saved is loading. The list of years with events is saved too, so the arrows know where to stop without a connection.

---

## 10. Data

### 10.1 Fields

| Field | Status | Used for |
|---|---|---|
| `id` | Exists | Saved events, card pattern |
| `name` | Exists | Everywhere |
| `description` | Exists | Open row, "Idag" block |
| `startDate`, `endDate` | Exist | All dates. Both days are included |
| `category` | Missing today, date not known. A fixed key such as `temadag`, not a display name | Colours, names, filters |

A one-day event has the same start and end date. Treat dates as calendar days without time zones, so an event never moves a day.

**Decided:** there are six categories. A row uses the singular name and a filter the plural.

| Category | On a row | On a filter |
|---|---|---|
| Musik | "Musik" | "Musik" |
| Sport | "Sport" | "Sport" |
| Nöje | "Nöje" | "Nöje" |
| Temadagar | "Temadag" | "Temadagar" |
| Årsdagar | "Årsdag" | "Årsdagar" |
| Övrigt | Nothing | "Övrigt" |

The admin of the API source decides which category an event gets, including public holidays. The app never picks a category itself. In the sample data, holidays are in Övrigt.

An event with an unknown or missing category counts as Övrigt. If a category is added later, the app needs an update with its name and colour. Until a user has that update, the events show as Övrigt.

**The app must work with and without `category`.** It is not certain that the API has it at first release, so the app should decide from the data:

- **No event has a category:** all green, no category names, no filters.
- **At least one event has a category:** colours, names and filters appear.

That way the API can start sending these six categories later without a new version of the app.

### 10.2 New endpoint for a whole year

**Decided:** the API gets an endpoint that returns a whole year. It must:

- return every event for the year in one response, without pages
- include every event that touches the year: `startDate` on or before 31 December **and** `endDate` on or after 1 January
- return the same fields as the list
- tell the app which years have events, so the arrows know where to stop

Test case: Gävlebocken (29 November 2026 to 2 January 2027 in the sample data) must be in both 2026 and 2027.

---

## 11. Accessibility

- Text contrast is at least 4.5:1. Category dots in Året have at least 3:1 against the background; yellow gets there with its dark ring in light mode.
- Every row is one button that says whether it is open or closed.
- A month row reads as one phrase: "Maj, 9 evenemang". Its dots are not read one by one.
- The saved icon has the label "Sparad i kalendern". After saving, "Sparad i kalendern" is also read out, because the button changes its text.
- Banners and errors are announced when they appear.
- When the share sheet opens, focus moves into it. When it closes, focus returns to "Dela".
- With reduced motion on, scrolling to the top jumps instead of gliding.
- Follow the phone's text size. Heights in this file are minimums: rows grow and names wrap, and nothing is cut off. **This has not been tested in the mock.**

---

## 12. Languages

**Decided:** the app is built for several languages from the start. No text is hardcoded.

### 12.1 Text

- Every text comes from a translation file, by key. That includes spoken labels, errors and the text on the share card.
- Translate whole sentences with placeholders. Never build a sentence from parts, because word order differs.
- Use the platform's plural rules, not "one or many". Some languages have more than two forms.
- Don't change upper and lower case in code, except the first letter where a date starts a line.
- An event's own text (`name`, `description`) comes from the API and is never translated by the app.

### 12.2 Dates and numbers

Let the platform format all dates for the chosen language. Never assemble them by hand, because the order and punctuation differ.

| Used for | Swedish | English (UK) |
|---|---|---|
| Full date | Söndag 14 mars | Sunday 14 March |
| Date on the share card | Söndag 14 mars 2027 | Sunday 14 March 2027 |
| Month heading | Mars, Januari 2027 | March, January 2027 |
| Short weekday | sön | Sun |
| Short month | mar | Mar |
| Range in one month | 20–21 maj | 20–21 May |
| Range across months | 28 apr–3 maj | 28 Apr–3 May |

### 12.3 Categories

The API sends a fixed key, and the app holds the translated names. If the API sent "Temadagar" as text, it could not be translated.

### 12.4 Choosing the language

**Decided:**

- Swedish comes first.
- The app follows the phone's language, unless the user has picked one in Inställningar.
- If the phone's language is missing in the app, use English. Until there is an English translation, use Swedish.
- Event texts are always in Swedish, whatever language the app is in. The API has them in Swedish only.
- Changing language does not fetch anything again. Only the interface texts and the dates change.

What follows from this:

- With the app in English, an event looks like this: "Sunday 14 March. In 75 days." followed by a Swedish name and description. That is intended.
- The share card does the same: date and time left in the app's language, name in Swedish.
- Mark event texts as Swedish for screen readers. Otherwise they are read with the wrong pronunciation.
- If the phone keeps its own language setting per app, that setting and the one in the app must always show the same choice.

### 12.5 Layout

Leave room for texts 40 % longer than the Swedish. The mock was tested with part of the interface text in German, on five screens. Everything fitted except the filters in Året, which ran off the edge.

| Part | When the text doesn't fit |
|---|---|
| Filters in Året | Two columns and three rows instead of three columns. The months move down |
| "Spara i kalender" and "Dela" | Stack them, both full width |
| Offline banner | The text wraps. If it needs more than three lines, the button goes below it |
| Two texts at the top of a block | The right one goes on its own line |
| Screen title | Shrinks to 28, then wraps |
| Weekday and month columns | Grow to the longest name in that language, the same on every row |
| Bottom menu | Smallest size 12, on one line. Choose short translations |

- Position everything from the start and end of the line, not left and right. Then languages written from right to left work: the rows, arrows and month dots mirror.
- Instrument Sans covers languages with Latin letters. Use the phone's own font for others.

### 12.6 Texts

Language names ("Svenska", "English") are not translated. "Spoken" means it is only read by a screen reader. "Plural" means it needs plural forms.

| Key | Swedish | English |
|---|---|---|
| `nav_upcoming` | Kommande | Upcoming |
| `nav_year` | Året | Year |
| `title_today` | Idag | Today |
| `title_ongoing` | Pågående | Happening now |
| `title_next` | Kommande | Up next |
| `ongoing_count` (plural) | {n} pågår | {n} ongoing |
| `day_first` | Första dagen | First day |
| `day_last` | Sista dagen | Last day |
| `day_of` | Dag {day} av {total} | Day {day} of {total} |
| `ends_in` (plural) | Slutar om {n} dagar | Ends in {n} days |
| `ends_tomorrow` | Slutar imorgon | Ends tomorrow |
| `lasted` (plural) | Pågått i {n} dagar | On for {n} days |
| `starts_in` (plural) | Om {n} dagar | In {n} days |
| `starts_tomorrow` | Imorgon | Tomorrow |
| `is_past` | Tidigare | Past |
| `empty_days` (plural, spoken) | {n} dagar utan evenemang | {n} days without events |
| `month_summary` (plural, spoken) | {month}, {n} evenemang | {month}, {n} events |
| `calendar_save` | Spara i kalender | Save to calendar |
| `calendar_open` | Visa i kalender | View in calendar |
| `calendar_saved` (spoken) | Sparad i kalendern | Saved in calendar |
| `calendar_denied_title` | Appen har inte tillgång till din kalender. | The app has no access to your calendar. |
| `calendar_denied_text` | Du kan ändra det i telefonens inställningar. | You can change this in your phone's settings. |
| `open_settings` | Öppna inställningar | Open settings |
| `share` | Dela | Share |
| `share_title` | Dela dagen | Share the day |
| `share_card` | Dela kortet | Share the card |
| `share_text` | Kortet görs av appen. Välj bara vem som ska få det. | The app makes the card. Just choose who gets it. |
| `copy_text` (spoken) | Kopiera som text | Copy as text |
| `close` (spoken) | Stäng | Close |
| `back` (spoken) | Tillbaka | Back |
| `loading_events` (spoken) | Hämtar evenemang | Loading events |
| `loading_more` | Hämtar fler dagar | Loading more days |
| `loading_year` | Hämtar {year} | Loading {year} |
| `list_end` | Inga fler evenemang just nu | No more events right now |
| `error_events` | Det gick inte att hämta evenemangen | Could not load the events |
| `error_more` | Det gick inte att hämta fler dagar | Could not load more days |
| `error_year` | Det gick inte att hämta {year} | Could not load {year} |
| `error_hint` | Kontrollera att telefonen är ansluten till internet. | Check that your phone is connected to the internet. |
| `retry` | Försök igen | Try again |
| `offline_title` | Ingen anslutning. | No connection. |
| `offline_text` | Du ser det som hämtades senast. | You are seeing what was last loaded. |
| `year_today` | Idag, {date} | Today, {date} |
| `year_previous` (spoken) | Förra året | Previous year |
| `year_next` (spoken) | Nästa år | Next year |
| `filter_group` (spoken) | Filtrera på kategori | Filter by category |
| `month_empty` | Inget inlagt i {month} än. | Nothing added in {month} yet. |
| `month_empty_filter` | Inget i den kategorin i {month}. | Nothing in that category in {month}. |
| `settings` | Inställningar | Settings |
| `appearance` | Utseende | Appearance |
| `theme_system` | System | System |
| `theme_light` | Ljust | Light |
| `theme_dark` | Mörkt | Dark |
| `theme_system_text` | Appen byter mellan ljust och mörkt när telefonen gör det. | The app switches between light and dark when your phone does. |
| `theme_light_text` | Appen är alltid ljus. | The app is always light. |
| `theme_dark_text` | Appen är alltid mörk. | The app is always dark. |
| `language` | Språk | Language |
| `language_system` | Som telefonen | Same as phone |
| `language_events` | Evenemangens texter är alltid på svenska. | Event texts are always in Swedish. |
| `settings_stored` | Dina val sparas på den här telefonen. | Your choices are saved on this phone. |
| `cat_music`, `cat_music_plural` | Musik, Musik | Music, Music |
| `cat_sport`, `cat_sport_plural` | Sport, Sport | Sports, Sports |
| `cat_entertainment`, `cat_entertainment_plural` | Nöje, Nöje | Entertainment, Entertainment |
| `cat_theme_day`, `cat_theme_day_plural` | Temadag, Temadagar | Theme day, Theme days |
| `cat_anniversary`, `cat_anniversary_plural` | Årsdag, Årsdagar | Anniversary, Anniversaries |
| `cat_other_plural` | Övrigt | Other |
| `range_within` | {start}–{end} {month} | {start}–{end} {month} |
| `range_across` | {start} {startMonth}–{end} {endMonth} | {start} {startMonth}–{end} {endMonth} |
| `range_long_within` | {start} till {end} {month} | {start} to {end} {month} |
| `range_long_across` | {start} {startMonth} till {end} {endMonth} | {start} {startMonth} to {end} {endMonth} |
| `month_short_1` to `month_short_12` | jan, feb, mar, apr, maj, jun, jul, aug, sep, okt, nov, dec | Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec |
| `weekday_short_0` to `weekday_short_6` | mån, tis, ons, tor, fre, lör, sön | Mon, Tue, Wed, Thu, Fri, Sat, Sun |
| `calendar_failed` | Det gick inte att spara i kalendern. | Couldn't save to the calendar. |
| `calendar_open_failed` | Det gick inte att öppna kalendern. | Couldn't open the calendar. |
| `card_date` | {date} {year} | {date} {year} |
| `copied` | Kopierat | Copied |
| `share_failed` | Det gick inte att dela kortet. | Couldn't share the card. |
| `editors` | För redaktörer | For editors |
| `sign_in_reason` | Logga in för att lägga till och ändra evenemang. | Sign in to add and change events. |
| `sign_in` | Logga in | Sign in |
| `sign_out` | Logga ut | Sign out |
| `signed_in_as` | Inloggad som {name} | Signed in as {name} |
| `sign_in_text` | För dig som lägger till och ändrar evenemang. Du behöver inte logga in för att använda appen. | For people who add and change events. You don't need to sign in to use the app. |
| `email` | E-post | Email |
| `password` | Lösenord | Password |
| `sign_in_failed` | Det gick inte att logga in. | Couldn't sign in. |
| `sign_in_wrong` | Kontrollera e-post och lösenord. | Check your email and password. |
| `try_later` | Vänta en stund och försök igen. | Wait a while and try again. |
| `event_add` (spoken) | Lägg till evenemang | Add event |
| `event_new` | Nytt evenemang | New event |
| `event_edit` | Redigera | Edit |
| `event_delete` | Radera | Delete |
| `field_name` | Namn | Name |
| `name_missing` | Skriv ett namn först. | Enter a name first. |
| `field_description` | Beskrivning | Description |
| `field_start` | Startar | Starts |
| `field_end` | Slutar | Ends |
| `field_category` | Kategori | Category |
| `event_preview` | Så syns det i listan | How it looks in the list |
| `add` | Lägg till | Add |
| `save_changes` | Spara ändringar | Save changes |
| `save_failed` | Det gick inte att spara. | Couldn't save. |
| `text_kept` | Det du har skrivit finns kvar. | What you have written is still here. |
| `signed_out_title` | Du är inte inloggad längre. | You're no longer signed in. |
| `signed_out_text` | Logga in igen för att fortsätta. | Sign in again to continue. |
| `event_gone` | Evenemanget finns inte längre. | The event no longer exists. |
| `event_gone_text` | Någon annan har raderat det. | Someone else has deleted it. |
| `delete_question` | Radera {name}? | Delete {name}? |
| `delete_text` | Evenemanget försvinner för alla som använder appen. Det går inte att ångra. | The event disappears for everyone who uses the app. This can't be undone. |
| `cancel` | Avbryt | Cancel |
| `delete_failed` | Det gick inte att radera. | Couldn't delete. |
| `event_deleted` (spoken) | Evenemanget är raderat. | The event has been deleted. |

The rows from `range_within` down were added in phases 3, 5 and 7, and approved by Jesse on 31 December 2026.

---

## 13. Decisions and open questions

**Decided**

- The app keeps the last fetched list and every fetched year on the phone (9)
- The saved list shows at once while new data is fetched (9.1)
- The app updates at midnight (9.3)
- Loading and offline for Året (9.4)
- The API gets an endpoint for a whole year, and tells the app which years have events (10.2)
- Saved events open in the calendar app, and can be saved again if removed there (5.6)
- A message shows when the app has no access to the calendar (5.6)
- Several events on the next date each get a block (5.3)
- Året opens on the current year (6.1)
- The card pattern is chosen from the event's `id` (7)
- Six categories, set by the admin of the API source (10.1)
- The app works with and without categories (10.1)
- The app is built for several languages, with Swedish first (12)
- It follows the phone's language, with a choice in Inställningar (8.2, 12.4)
- English is used when the phone's language is missing (12.4)
- The language setting is hidden while the app has only one language (8.2)
- Event texts are always in Swedish (12.4)
- A new category needs an app update. Until then it shows as Övrigt (10.1)

**Open questions:** none.

---

## 14. Checklist before release

The ticked lines were checked on 31 December 2026 in a browser copy of the app with set dates and events, and by the automatic tests. "With only one language" was checked by a test only.

The same day Jesse went through the app on an Android phone in Expo Go and reported that it works as expected, as a whole and not line by line. The two lines about saving are ticked from that. The lines still open also need an iPhone, where they work differently.

- [x] A one-day event today shows "Idag", with no bar and no "Dag 1 av 1"
- [x] The last day of a longer event shows "Sista dagen"
- [x] "om 0 dagar" and "om 1 dagar" never appear
- [x] An event across two months shows as "28 apr–3 maj", and in both months in Året
- [x] An event across New Year appears in both years
- [x] Two events on the same date each get a row
- [x] Opening a row never moves the row that was tapped
- [x] A saved event still shows as saved after a restart
- [ ] "Visa i kalender" opens the right event or day in the calendar app (Android done, iPhone left)
- [x] With no categories from the API: all green, no category names, no filters
- [x] When categories appear in the API, colours, names and filters show without an app update
- [x] Offline, the saved list appears with correct "Idag" and "Om … dagar"
- [x] Every "Försök igen" works
- [x] An event without a category, among others that have one, is green and shows no category name
- [x] No visible or spoken text is hardcoded
- [x] Changing the phone's language changes all interface texts and dates, but not event texts
- [x] With only one language in the app, the language setting is not shown
- [x] A language picked in Inställningar wins over the phone's language, also after a restart
- [x] A phone in a language the app lacks gets English, or Swedish until English exists
- [x] A category the app doesn't know shows as Övrigt
- [x] All screens work with texts 40 % longer, such as with a test language
- [x] Plurals are right for 1, 2 and 5 days in every language
- [x] A year that was never fetched shows the error offline, and the arrows still work
- [x] The calendar message shows only after trying to save without access
- [x] All screens work in light and dark mode
- [ ] All screens work with the largest text size (Android done, iPhone left)
- [ ] Kommande and Året can be used fully with a screen reader (Android done, iPhone left)

---

## About the sample data

Metallica's date, the end date of Gävlebocken, and all of Jazzveckan and Filmfestival are made up. Don't use the mock's content in the app.
