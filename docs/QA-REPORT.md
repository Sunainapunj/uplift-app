# QA and accessibility report

Date: 26 November 2026 · Build: local (`npm run build`) · Deployed with GitHub Pages (see README).

## How it was tested

- **Automated:** `npm run typecheck`, `npm run lint` and `npm test` (Vitest + Testing Library, 15 tests in 4 files). The production build was also run.
- **In the browser:** the Vite dev server in Chromium, at 1440×900 (the Figma desktop frame) and 393×852 (the Figma mobile frame).
- **Against Figma:** screens were compared by eye with screenshots exported from the Figma file (stored in `design-ref/shots/`).

## Passed

| Area | Check | Result |
|---|---|---|
| Build | TypeScript strict compile, ESLint, production build | Pass |
| Tests | Privacy: partner views never contain self-identification or private notes; mentor views show only ticked fields | Pass |
| Tests | Recommendations use only interests, strengths, skills and goals; extra fields such as diagnosis are ignored; limited profiles get broad discovery only; drafts are never recommended | Pass |
| Tests | Sign-out keeps demo data; Reset restores the seed; passwords are never stored; a partner status change reaches the mentee | Pass |
| Tests | App opens on the account chooser; the three demo buttons work; role guard; accessible log-in errors | Pass |
| Routing | Direct load of nested routes on the production preview (`vite preview`) returns the app | Pass |
| Routing | Refresh on a nested route keeps the session and the data | Pass |
| Mentee flow | Demo entry → Home → Discover mentors (Language = Hindi filter, "case study" search) → profile → 4-step request with assistant draft and share choices → sent → request details → refresh keeps it | Pass |
| Mentee flow | Sign-up validation (4 errors announced, focus moves to the summary) → onboarding → skip → continue | Pass |
| Partner flow | Applicants list → applicant details → Update status to interview → Alex gets a notification and interview times | Pass |
| Partner privacy | Applicants, applicant details and Talent pages contain no diagnosis text, even though the fictional seed data has some on purpose | Pass |
| Mentor flow | Review request → decline dialog → keep reviewing → accept → schedule → confirm time → reschedule/complete | Pass |
| Responsive | 46 portal routes (23 Mentee, 11 Mentor, 12 Partner) at 393px wide: no horizontal overflow | Pass (after one fix) |
| Keyboard | Skip link, visible focus rings (charcoal on light backgrounds, lime on dark), dialogs trap focus and close with Esc, focus moves to the page heading on navigation | Pass (spot-checked) |

## Issues found during QA and fixed

1. Mentors Overview overflowed at 393px because of an inline grid width. Fixed by adding responsive grid classes.
2. Copy in the request flow guessed a mentor's pronoun from their name. It now uses the mentor's name.
3. Sessions a mentor scheduled for Alex did not appear in the Mentee portal. The mentor-side record is now linked to the demo mentee. Accept and decline now update Alex's pending request as well.
4. The browser tab title went stale on the auth and onboarding pages. The title now follows the page heading on every route.
5. The auth illustration drifted as the form column grew. The art column is now sticky.

## Not verified / open items

- **Screen reader:** not tested with VoiceOver or NVDA. Landmarks, labels, `aria-live` announcements and dialog semantics were implemented, but they have not been heard end to end.
- **Contrast:** colour pairs are taken from the Figma contrast audit (437:324). The new colours I added (the error red `#a3262f`, and `#ffb4b9` for errors on the dark forest panel) were not measured with a tool.
- **Browsers:** tested in Chromium only. Not tested in Safari, Firefox or on real phones and tablets.
- **Tablet (768px):** the layouts are fluid; the 1100px and 900px breakpoints were spot-checked but not audited per screen.
- **Deployed URL:** not tested. No deployment has been made.

## Not implemented

- Splash screen and animation (Figma section 01).
- Onboarding O8 "How would you like to meet mentors".
- The "sessions could not load" error state. Local data has no load failure; this is listed for the production backend.
- Real messaging, real email, real scheduling, the AI assistant conversation and real authentication. These are all simulated or shown as placeholders, and labelled in the UI.

## Deviations from the Figma source (with reasons)

| Deviation | Why |
|---|---|
| A "Jury demo access" panel with Continue as Mentee / Mentor / Industry Partner, and a jump link at the top of Choose your account | The brief requires demo access without an account. Built from the existing dark-panel button styles. |
| A demo notice strip at the top of every portal page, plus "Reset demo data" | The brief requires a clear demo notice and reset. |
| An optional, private self-identification section (ADHD, autism, both, unsure, prefer not to say) and private notes in onboarding step 5 and Profile; the O2 copy changes from "We never ask for a diagnosis or ID" to "We never require…" | The brief requires optional self-identification. It is collapsed by default, never used for recommendations, and filtered out of every mentor and partner view. |
| Added screens: Apply, Mentor session management, Mentor profile, Partner talent discovery, inclusive hiring guidance, organisation profile | Required by the brief; no Figma frame exists. Composed only from existing components. |
| Six icons drawn in the same 24px, 2px round-stroke style: close, chevron-left, plus, menu, logout, settings | Not in the exported icon set. |
| The active sidebar item uses the cream "tab" from the frames rather than the powder fill in the component description | The frames and the description disagree; the frames were followed. |
| "Demo control" boxes to simulate the other party's reply | Lets the jury see both outcomes. Each is labelled "not part of the product". |
| Saved state on the bookmark button is a filled forest button | Figma shows no saved state on the card; the state is also given in the accessible name. |
