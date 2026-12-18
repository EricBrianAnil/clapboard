# Clapboard: call sheet test task write-up

Clapboard is a phone-first call sheet: the AD sets up the day, scenes and cast, and every person gets a link that opens their own day, no sign-in.

| Build | Link | What it is |
| --- | --- | --- |
| Clapboard | [clapboard-wine.vercel.app](https://clapboard-wine.vercel.app/) | The product: projects, shoot days, scenes, cast, a clean call sheet, per-person share links, print, paste-to-fill, a scene deck, calendar, notes and a plain-language Ask box |
| Base app | [clapboard-wine.vercel.app/basic](https://clapboard-wine.vercel.app/basic) | The first small build in React, Vite and TypeScript, with 19 automated tests and an AI fallback for pasted scene lists |

Everything saves in the browser. Share links carry the sheet itself, so no database or sign-in is needed.

## Brief coverage

| Brief item | Where it lives in Clapboard |
| --- | --- |
| Enter the shoot day: date, location, general call | Tap the day line, then Edit day or add a new one. Optional map link |
| Add scenes: number, short description, time | Scenes, Add scene. Also set, inside or outside, day or night, cast |
| Add cast: name, character, call time | Cast, the + button. Also a private note, and cast reused from other projects |
| Clean call sheet anyone can open on a phone, in time order | Call sheet view, sorted by time. Share sends a link that opens it on any phone |
| No sign-in, saved in the browser | Everything saves to the device; the share link carries the sheet in the URL |
| Extra: automated tests | 19 Vitest tests in the base app: parser, sorting, share link, AI fallback |
| Extra: paste a scene list and it fills the sheet | Paste a list, with a live preview of what was read and skipped. Rule-based in Clapboard; the base app adds an LLM fallback |
| Extra: share or print | A link for the whole sheet, a link per person with Confirm and Add to calendar, WhatsApp, and a print layout |

## How I worked

1. **Checked the competition.** I looked at global call sheet tools (StudioBinder, SetHero, Filmlet, Setso, myShoot) and Indian ones (SetPro, Studiovity), and noted the features worth keeping.
2. **Ideated the flow.** I mapped who touches a call sheet (the 2nd AD who builds it, the 1st AD and producer who approve it, and cast, crew and drivers who read it) and the daily loop it runs on.
3. **Tried flows in Figma** to settle the screens before writing code.
4. **Built a base** in React, Vite and TypeScript that meets the brief, with tests and a scene-list parser.
5. **Prototyped Clapboard with Claude.** I used it to grow the base into a higher-fidelity, phone-first prototype, and to write the documentation.
6. **Validated against real call sheets and use cases.** I checked the layout against freely available examples: a 1962 studio call sheet from Goldfinger and a modern filled-out example from Celtx. I then fixed what the walkthroughs exposed.

## Market research and parity

Global tools have already solved the personal, trackable call sheet over email and SMS, but Indian sets still run on WhatsApp groups. Clapboard keeps the proven parts and moves them to the channel crews already use.

| What | Seen in | In Clapboard |
| --- | --- | --- |
| Personal sheet with my call time first | StudioBinder, SetHero, Filmlet, Setso | Yes: per-person link opens "your call" first |
| Confirm in one tap | StudioBinder, SetHero | Yes: the reply reaches the AD live through a Supabase POC table |
| Map link, parking, hospital | StudioBinder, myShoot | Directions link and a map card that opens Google Maps; parking and hospital next |
| Private note per person | StudioBinder | Yes, shown only in that person's link |
| Several projects in one app | myShoot | Yes: project switcher and My days across projects |
| Delivery on WhatsApp | None found | Yes: whole sheet or per person |
| Ask in plain words | None found | Yes: "scenes today with @Nivin", plus "add scene 33 at 5:30 pm ... with @Nivin", "add cast Anya as Ferry girl at 14:00" and "new project", all rule-based |
| Script breakdown, payments, onboarding | Filmustage, Studiovity, SetPro | Skipped: different products, better integrated than rebuilt |

## Key choices and why

| Choice | Why |
| --- | --- |
| The share link carries the sheet in the URL | "Saved in the browser" and "anyone can open it on their phone" conflict, because browser storage stays on one device. Packing the sheet into the link meets both with no backend |
| A personal link per cast member | A lead actor needs one line of the sheet: their call. Their link opens on it, with Confirm, Add to calendar and their private note |
| WhatsApp as the delivery channel | It is where Indian crews already coordinate. The app stays the source of truth, so changes don't get buried in a group |
| Rule-based paste and Ask, AI only as a fallback | Most scene lists follow a pattern a parser reads instantly, for free and testably. The base app calls an LLM only for lines the parser can't read, through any OpenAI-compatible endpoint, so a self-hosted model works too |
| Bottom sheets instead of new pages | Editing keeps the day in view underneath |
| Swipe between scenes, tap to mark | Swiping only moves between scenes, so nothing is marked by accident. Tapping opens the scene, where Shot, To shoot and Push live, so changing your mind is one tap |
| Day status and moves | A day is On time, Delayed by X minutes, Wrapped or Cancelled. Moving a day logs the old date, new date and reason. The status travels into share links |
| A profile above projects | Name, role, a calendar of every shoot day across projects, and settings. It is person-level, so it sits outside the five project tabs |
| Supabase only for confirmations (POC) | The one loop that has to be live is "did my actor confirm?". One table, plain REST calls, no SDK; if it isn't configured the app runs fully in the browser. Setup is in `DEPLOY.md` and `supabase/schema.sql` |
| A four-slide intro, once | Explains the day view, scenes, personal links and Ask with small looping animations; replayable from the profile |
| Projects as a layer above days | ADs and crew often work on more than one film. My days lists every call across projects |
| 24-hour times | "6:30" and "18:30" must never be confused on a call sheet |

## How statuses change

Every status is set by a tap, or derived from other statuses; nothing changes on its own.

| Level | States | How it changes | Where it shows |
| --- | --- | --- | --- |
| Scene | To shoot, Shot, Pushed | Tap the scene card, then Shot, To shoot or Push. Reversible any time | Card pill and border, Today progress bar, scene list dot |
| Person on the day | Not arrived, Arrived (On time or Late by X min), Wrapped | Open the person, then Arrived or Wrapped; the time stamps now and can be edited. Late is arrival minus call time, over 5 min | Today "On call" ring and label, "3 of 5 on set", Cast grid |
| Shoot day | On time, Delayed by 15 to 90 min, Wrapped, Cancelled | Shoot day sheet. Moving a day to a new date asks for a reason. Every change goes into the day log | Pill next to the day, "running late" line on Today, My days, call sheet, share links |
| Project | On target, At risk | Derived: At risk when any day is delayed or cancelled, or more than one scene is pushed | Project switcher |

## Code map (Clapboard)

`public/clapboard/index.html` is one self-contained file. Its script is split into labelled sections:

1. Icons
2. Data and storage
3. Helpers, maps and share links
4. Paste parser
5. Query engine for Ask
6. Bottom sheets (scene, cast, day, project, share)
7. Screens (Today, Scenes, Cast, Calendar, My days, Call sheet, Shared view, Notes, Ask)
8. Router

The shared view is driven by the `#cs=` link, a base64-encoded JSON payload.

## AI tools and time

- **Claude:** helped with the market scan and stakeholder workflows, wrote the requirement doc, scaffolded the base app, parser, serverless function and tests, built the Clapboard prototype, and took the screenshots used to check each screen.
- **Figma:** my own flow sketches before any code.
- **Set by hand, from my own experience:** the scene swipe. It is an interaction that has helped me before, so I set it by hand: a swipe moves between scenes, and a tap opens the scene to mark it. The calendar, the Granola-style notes and the per-person sharing also came from my own project management experience.

Roughly 5 to 6 hours in total, across research, Figma flows, building with Claude and deployment. Repository: [github.com/zooperic/clapboard](https://github.com/zooperic/clapboard).

## What I cut

- **A full backend.** For this POC I used free Supabase credits to wire one table, so replies from personal links (Confirm, Can't make it) reach the AD live. Projects, scenes and cast still save in the browser, and team presence is simulated.
- **Real WhatsApp Business messages.** The app uses share links that open WhatsApp instead.
- **Parking, hospital, weather, and sunrise or sunset.** None of these appear on the sheet yet.
- **Department call times and crew lists.**
- **Multiple languages and offline mode.**
- **Tests for Clapboard.** Automated tests exist only for the base app so far.

## What I'd do next

1. Interview two ADs and one cast coordinator, and test the share and confirm loop on a real shoot day.
2. Grow the Supabase POC into the real backend: projects and days synced across devices, signed personal links, and reminders and change alerts.
3. Move delivery to the WhatsApp Business Platform, with reminder rules: two hours after publishing, at 10 pm, and 90 minutes before each call.
4. Add department calls, parking and hospital, weather, and Malayalam and other Indian languages.
5. Split Clapboard's single file into modules, and port the base app's tests to it.
