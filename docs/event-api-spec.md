# event-api: what the API sends and accepts

What version 2 of Evenemangskalendern can rely on from `event-api`, and what the API keeps for version 1.

"Must" and "never" have no exceptions without Jesse's approval.

---

## 1. Decisions

Decided by Jesse on 29 December 2026.

| Question | Decision |
|---|---|
| Where events come from | Only from signed-in editors in the app. There is no import |
| Days that return every year | Each year is its own event with its own `id`. The API has no repeat rules |
| Past events | Kept. Nothing deletes an event because it has ended |
| Övrigt | The same as no category: an empty value |
| Categories for existing events | Claude suggests a list. Nothing is saved until Jesse has approved it |
| Whose "today" | The phone's. The API uses Swedish time when no date is sent |
| Who may edit | Editors may add, change and delete every event. Everyone else only reads |
| Reading | Open, without a token, with a rate limit |
| Editors' sign-in | Ends after 180 days without use, or when they sign out |

## 2. Where it is

The updated API is on staging, `https://evenemangskalendern-api-staging.azurewebsites.net`, with GraphQL at `/graphql` and sign-in at `/login`. Staging has its own database with test data.

## 3. Version 1 must keep working

Version 1 stays on people's phones after version 2 is released. Never remove, rename or change the type of anything in today's schema.

Version 1 sends exactly these calls, with the values written into the query text:

```graphql
{ getUpcomingEvents(startIndex: 0, endIndex: 25) { id name description startDate endDate } }

mutation { createEvent(input: {name: "…", description: "…", startDate: "…", endDate: "…"}) { id name description startDate endDate } }

mutation { updateEvent(id: "…", input: {name: "…", description: "…", startDate: "…", endDate: "…"}) { id name description startDate endDate } }

mutation { deleteEvent(id: "…") }
```

It also sends `POST /login` with `{"email", "password"}`, and stores the whole answer: `name`, `email`, `role`, `token`.

| It depends on | Because |
|---|---|
| `startDate` and `endDate` in the form `2026-12-29T21:16:54.000Z` | It sorts them as text and turns them into dates itself |
| A one-day event has **exactly the same** text in both | Otherwise it is shown as a range |
| `description` is not `null` | Editing an event without one crashes version 1. Return `""` instead of `null` |
| A page past the end is an empty list, not an error | That is how it knows to stop |
| Dates such as `Tue Dec 29 2026 22:16:54 GMT+0100` are accepted | That is what it sends when saving |
| Failed sign-in is not a 2xx answer | It shows its error from that |

Three things change for version 1 users, all on purpose: a one-day event stays in the list all day, edits show up sooner, and an end day before the start day is refused.

## 4. Data

### 4.1 Event

| Field | GraphQL type | Rule |
|---|---|---|
| `id` | `ID!` | As today: a 24-character text that is never reused |
| `name` | `String!` | Not empty and not only spaces |
| `description` | `String` | Never returned as `null` |
| `startDate`, `endDate` | `Date` | Kept for version 1 only. Worked out from the days, see 4.3 |
| `startDay`, `endDay` | `String!` | New, `YYYY-MM-DD`. Both are included. `endDay` is never before `startDay` |
| `category` | `Category` | New. May be `null` |

`startDay` and `endDay` are stored as text, and are the only fields the API filters and sorts by. A day has no time and no time zone.

### 4.2 Category

```graphql
enum Category { musik sport noje temadag arsdag }
```

- `null` means Övrigt. There is no `ovrigt` key.
- The API never picks a category itself, and never sends a display name.
- Events nobody has sorted can't be told apart from events that belong in Övrigt.
- A new category is a new key here plus an app update. Until a phone has the update, the app shows it as Övrigt.

### 4.3 Dates in and out

`startDate` and `endDate` in the input accept these forms, both written into the query and sent as variables:

| Form | Sent by | Saved as `startDay` or `endDay` |
|---|---|---|
| `2027-03-14` | Version 2 | That day |
| `Sun Mar 14 2027 00:30:00 GMT+0100`, with or without a time zone name after it | Version 1 | The day **as written**: 14 March |
| `2027-03-13T23:30:00.000Z` | Nothing known, but accepted today | The day in `Europe/Stockholm`: 14 March |

- Read the day from the text. Going through `new Date()` first loses it.
- Refuse anything else, and days that don't exist such as `2027-02-30`, with `BAD_USER_INPUT`.
- When saving, also save `startDate` and `endDate` as 12:00 UTC on the same days. Version 1 then shows the right day in every time zone from UTC−12 to UTC+11, and one-day events get equal texts.

## 5. GraphQL

```graphql
scalar Date
enum Category { musik sport noje temadag arsdag }

type Event {
  id: ID!
  name: String!
  description: String
  startDate: Date
  endDate: Date
  startDay: String!      # new
  endDay: String!        # new
  category: Category     # new
}

input EventInput {
  name: String!
  description: String
  startDate: Date
  endDate: Date
  category: Category     # new
}

type Query {
  getUpcomingEvents(startIndex: Int, endIndex: Int, today: String): [Event]   # today is new
  getEventsByYear(year: Int!): [Event!]!                                      # new
  getEventYears: [Int!]!                                                      # new
}

type Mutation {
  createEvent(input: EventInput): Event
  updateEvent(id: String, input: EventInput): Event
  deleteEvent(id: String): Int
}
```

### 5.1 getUpcomingEvents

- Returns events where `endDay` is on or after `today`. Ongoing events are included, and an event stays through its whole last day.
- `today` is `YYYY-MM-DD` from the phone. Without it, use the current day in `Europe/Stockholm`, never the server's own time zone. Refuse other forms with `BAD_USER_INPUT`.
- Work out the list for each call. Never save a list that has already been filtered by day.
- Order: `startDay`, then `id`.
- `startIndex` and `endIndex` work as today: `endIndex` is not included, and `0` or nothing means to the end.

### 5.2 getEventsByYear

- Returns every event that touches the year, in one answer without pages: `startDay` on or before 31 December **and** `endDay` on or after 1 January.
- Past events are included. Same order as the list.
- A year without events is an empty list, not an error.

### 5.3 getEventYears

- Returns every year touched by at least one event, lowest first, without repeats: `[2025, 2026, 2027]`.
- An event from 29 November 2026 to 2 January 2027 counts in both years.
- Years without events are left out. The app lets its arrows pass through them, from the first year to the last.

### 5.4 createEvent and updateEvent

What a field left out of `updateEvent` means:

| Field | Left out | `null` |
|---|---|---|
| `category` | **Unchanged** | Removed |
| `description` | Unchanged | Emptied |
| `startDate`, `endDate` | Unchanged | Refused |

- "Category unchanged" protects categories from version 1, which never sends the field. The code must tell "left out" and `null` apart.
- In `createEvent`, no category means `null`, no description means `""`, no `endDate` means the same day as `startDate`, and `startDate` is required.
- Refuse an empty name, a missing `input` or `id`, a malformed `id`, and an end day before the start day.
- Both return the saved event with every field, so the app can update its lists without fetching again.
- `updateEvent` returns `null` when the event no longer exists, as today.
- If two editors change the same event, the last save wins.

### 5.5 deleteEvent

Deletes for good. Returns `1` when an event was deleted and `0` when it was already gone, as today. The app treats both as deleted.

### 5.6 Cache

- An edit must be visible to everyone within 60 seconds, whichever server instance answers.
- An editor must see their own change at once. Requests with a valid editor's token therefore skip the cache. Otherwise a deleted event could come back when the app refreshes.

## 6. Access

### 6.1 Who may do what

| Caller | Read | Add, change, delete |
|---|---|---|
| No token, or one that is ended or unknown | Yes | No |
| Role 0 | Yes | No |
| Role 1 or 2 | Yes | Yes, every event |

- The app shows editing when `role` is 1 or higher. The API still checks every change.

### 6.2 Sign-in

- `POST /login` takes `{"email", "password"}` and answers with `name`, `email`, `role` and `token`, as for version 1. `token` is new for each sign-in.
- A sign-in ends after 180 days without use.
- New: `POST /logout` with the token in `Authorization` ends that sign-in. It answers 204, also when the token is unknown.

### 6.3 Rate limits

Reading and signing in have limits. Over a limit, the API answers HTTP 429 with `Retry-After`.

## 7. Errors

GraphQL errors answer HTTP 200 as today, except a query or value that doesn't fit the schema, such as an unknown category, which answers HTTP 400. Both come with a fixed code in `errors[0].extensions.code`. The app chooses its own text from the code, and never shows the API's message.

| Code | When |
|---|---|
| `UNAUTHENTICATED` | A change without a valid token |
| `UNAUTHORIZED` | A change by someone with role 0 |
| `BAD_USER_INPUT` | Wrong date, empty name, unknown category, malformed `id` |
| `INTERNAL_SERVER_ERROR` | Anything unexpected, always with the same general message |

- `/login` answers HTTP 400 for wrong details, with the same text for a wrong email and a wrong password.

## 8. Test events on staging

Staging has 64 events, and 55 of them are upcoming on 31 December 2026, which makes three pages. 52 were added for the app:

| To test | Look at |
|---|---|
| Three events on the same day, during a longer one | 7 July 2027 |
| Overlapping events in different categories | 15 May and 6 November 2027 |
| A long event across months | Fotbollsturneringen, 10 June to 11 July 2027 |
| An event across New Year | Vinteruppehållet, 20 December 2027 to 7 January 2028 |
| A month without events | August 2027 |
| A year without events, between others | 2029 |
| A leap day | 29 February 2028 |
| A very long name | Teaterveckan, 15 March 2027 |
| No description | Pannkaksdagen, 20 February 2027 |
| A long description | Semmeltävlingen, 9 February 2027 |

## 9. Not included

Repeating events, imports, an admin page, creating accounts, clock times, places, translated event texts, undoing a delete, and a history of changes.
