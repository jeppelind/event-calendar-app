# CLAUDE.md

Rules for building version 2 of Evenemangskalendern, a React Native and Expo app for Android and iOS. They apply to everyone who changes this repository, human or AI. "Must" and "never" have no exceptions without Jesse's approval.

## Sources of truth

1. Jesse's latest decision.
2. `docs/design-spec.md` (the Round 4 spec) for behaviour and data.
3. `docs/event-api-spec.md` for what the API sends and accepts.
4. The "Round 4" and "Sign-in and editing (proposal)" pages of the design canvas for appearance: https://claude.ai/artifact/TMAzCJyEiujyMfL95rpiz7. Rounds 1 to 3 are history. Never build from them.

- Read the spec sections a task touches before writing code, and name them in the pull request.
- If the spec is silent or contradicts itself, ask Jesse. Never settle it silently in code. Record the answer in the spec in the same pull request.
- Never use the mock's events in the app. They may be used in tests and as sample data during development.

## Branches

- Version 2 is built on `v2`. Never commit to or merge into `master` before Jesse approves the release.
- One branch and one pull request into `v2` per phase or smaller piece.
- Never commit `.env` or a token. `.env.example` shows what `.env` holds. Everything built into the app can be read by others, so it holds no token at all. Reading the API needs none.
- This repository is public. Never describe a weakness in the app or the API in a file, a commit message or a pull request. Tell Jesse instead.
- npm is the package manager, and `package-lock.json` is the only lockfile.

## Commands

```bash
npm start            # Metro, for Expo Go
npm run start:dev    # Metro, for an installed development build
npm run android      # build and run natively (also: npm run ios)
npm run typecheck
npm run lint
npm test             # one file: npm test -- src/i18n/i18n.test.ts
npx expo-doctor@latest
```

Run `npx expo start --clear` after changing `.env`.

## Dependencies

- The app is on Expo SDK 58. It moves to SDK 59 when that is stable, before release.
- React Native and Expo are the only fixed choices. Install packages with `npx expo install` so versions match the SDK.
- Before adding a package, check that Expo or React Native doesn't already do the job. Give the reason in the pull request.
- Check the documentation for the installed SDK version, not memory. `expo-calendar` in particular has changed its API.
- `android/` and `ios/` are generated and never committed. Native settings belong in `app.json` or a config plugin.

## Code layout

| Folder | Holds | Must not |
| --- | --- | --- |
| `src/app/` | Routes only | Contain logic |
| `src/domain/` | Dates, timeline, year and category rules as pure functions | Import React, React Native, storage or translations, or read the clock |
| `src/data/` | API client, queries, storage and the stored settings | Contain interface code |
| `src/features/` | `upcoming`, `year`, `event`, `share`, `settings`, `admin` (sign-in and event editing) | Import from each other, except from `event` and `share` |
| `src/ui/`, `src/theme/`, `src/i18n/` | Shared components, colours and type, translations | |

Kommande and Året must use the same event row component.

## Dates

- An event date is a calendar day without a time or time zone. Use `startDay` and `endDay` from the API, never `startDate` and `endDate`, which are kept for version 1. Never pass a JavaScript `Date` into `src/domain/`.
- Never add or subtract milliseconds to move between days.
- "Today" is an argument to every function in `src/domain/`. One hook provides it, and it changes at midnight and when the app is reopened.
- Never store a derived text or value such as "Idag" or "Om 3 dagar". Work it out each time it is shown.
- Start and end days are both included.

## Texts and languages

- Never hardcode a text, visible or spoken. Every text has a key in every language file, and the files must have the same keys.
- Translate whole sentences with placeholders. Never join translated parts into a sentence.
- Use plural forms for every text with a count. Test 1, 2 and 5.
- The phone formats full dates and month names. Short month names, short weekdays and date ranges come from the translation files, so they look the same on every phone. This replaces spec 12.2 on that point.
- Event names and descriptions are never translated. Mark them as Swedish for screen readers where the platform allows it (React Native supports this only on iOS).
- Swedish and English ship first.

## API address

- All development uses staging: `https://evenemangskalendern-api-staging.azurewebsites.net`. GraphQL is at `/graphql` and sign-in at `/login`.
- The address comes from `EXPO_PUBLIC_ENDPOINT`: in `.env` locally, and in the build profile in `eas.json`. Never write it in the code.
- Development and preview builds use staging. Only the store build uses production, and only after Jesse has deployed the updated API there.
- Staging has its own database with test data, so adding, changing and deleting events there is safe. Never test changes against production.
- Staging has 55 upcoming test events in three pages, and events from 2025 to 2030. Section 8 of the API spec lists which ones test what.

## Data

- The app must look finished when no event has a category: all green, no category names, no filters.
- An unknown or missing category counts as Övrigt. The app never guesses a category. Only a signed-in editor sets one.
- Send values to GraphQL as variables, never by building them into the query text.
- Treat an `errors` field in a response as a failure, even when the HTTP status is 200. Read it also when the status is 400, which an unknown category gives.
- Saved lists and years never expire by age. A failed fetch must never remove or replace saved data.
- Merge pages by event `id`, because positions shift when events end or are added.
- Never change what version 1 depends on in the API.

## Appearance

- Colours, type sizes and spacing come from `src/theme/`. No hex values anywhere else, except in the theme's own tests.
- Every component must work in light and dark, following the choice in Inställningar.
- Sizes in the spec are minimums at 390 width. Never set a fixed height on something that holds text, and never turn off text scaling.
- Everything must fit at 360 width. Work out steps such as the 10 per day in Året from the available width.
- Use `start` and `end`, never `left` and `right`.
- Touch targets are at least 44 × 44.

## Behaviour that is easy to break

- Opening a row never closes another row and never moves the row that was tapped, also when new data arrives.
- Draw empty-day dots only up to the last loaded event.
- "Dag 1 av 1", "om 0 dagar" and "om 1 dagar" never appear.
- Ask for calendar access only when the user taps "Spara i kalender". Never remove or change anything in the calendar.
- A saved event that no longer exists in the calendar goes back to "Spara i kalender".
- The card pattern is chosen from the event's `id`, never from its position in a list.

## Sign-in and event editing

- These stay in version 2. The spec doesn't cover them, so build them from the canvas page "Sign-in and editing (proposal)" and the rules below.
- When signed out, show nothing of this except the way to sign in.
- Keep the sign-in in `expo-secure-store` only, under the key version 1 uses, so people stay signed in after the update. Never write it to a log or to other storage.
- Send the signed-in user's token with every request, also when reading. Otherwise the editor may get an older list back after a change.
- Show editing only when `role` is 1 or higher.
- Send dates as `YYYY-MM-DD`.
- After a change, update both Kommande and every saved year the event touches.
- A failed save shows an error and keeps what was typed. Never queue changes made offline.
- Deleting always asks first.

## Accessibility

- Every row is one button that says if it is open or closed. Every icon-only button has a spoken label.
- A month row and a run of empty days are each read as one phrase.
- Announce banners, errors and "Sparad i kalendern". Move focus into the share sheet and back again.
- Respect reduced motion.

## Out of scope

Do not add clock times, maps, check-ins, public accounts or sign-up, a web version, or tracking.

## Before a pull request is ready

1. Type check, lint and tests pass with no new exceptions. Never skip or delete a test to make them pass.
2. Every rule added to `src/domain/` has a test. Date rules include New Year, a leap day and an event across two months.
3. Changed screens are checked in light and dark, at 360 width and with the largest text size. Attach screenshots.
4. State what was not tested, such as "not run on an iPhone".
5. Tick the lines in spec section 14 that the change completes, and only after seeing them work.
