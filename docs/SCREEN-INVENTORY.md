# Screen-to-route inventory

Source: Figma file **`neurodivergent`** (key `nnhrRVyR8xnL9qi91dPilo`). The primary source is the page **Final Frames** (`380:2`). The onboarding and profile designs come from page **05a — Candidate Portal · Profile Discovery** (`21:6`), because Final Frames has only a placeholder for them (`508:6459`).

Each implemented screen below lists its route and the Figma node it was built from. Final Frames holds roughly 700 frames, and most of them are state variants: for example, every request step for each of 8 mentors, crossed with each share option. The app implements each such family **once** and drives the variants from data. The state column shows which variants are covered.

Status key: **Done** = renders and its required interactions work in local demo state. **Partial** = see the note.

## Entry and authentication — section `03` (384:187) and `07` (384:191)

| Figma frame | Node | Route | Status / variants covered |
|---|---|---|---|
| E1/D1 Choose your account (desktop), A1 (mobile) | 593:41861 · 426:175 · 390:476 | `/auth` | Done. Adds a "Jury demo access" panel (see Deviations) |
| D3/A3 Mentee — Log in | 426:253 · 390:541 | `/auth/mentee/login` | Done. Validation, error summary, show/hide password |
| D5/A5 Industry Partner — Log in | 426:318 · 390:605 | `/auth/partner/login` | Done |
| D7/A7 Mentor — Log in | 426:382 · 390:668 | `/auth/mentor/login` | Done |
| D2/A2 Mentee — Create your account | 426:221 · 390:508 | `/auth/mentee/signup` | Done. Consent checkbox, 12-character rule, then goes to onboarding |
| D4/A4 Industry Partner — Register your organisation | 426:286 · 390:573 | `/auth/partner/signup` | Done. Adds an organisation field |
| D6/A6 Mentor — Join as a mentor | 426:350 · 390:635 | `/auth/mentor/signup` | Done |
| D8–D10 / A8–A10 Password recovery | 426:415 · 426:441 · 426:467 | `/auth/:role/forgot` | Done |
| D13–D15 / A13–A15 Reset link sent | 426:529 · 426:553 · 426:577 | `/auth/:role/reset-sent` | Done. States plainly that no email was sent |
| D11/A11 Terms (sample placeholder) | 426:493 | `/legal/terms` | Done |
| D12/A12 Privacy (sample placeholder) | 426:511 | `/legal/privacy` | Done |

## Mentee portal — section `04` (384:188) and page `05a` (21:6)

| Figma frame | Node | Route | Status / variants covered |
|---|---|---|---|
| O1 Onboarding entry (desktop) | 133:255 | `/mentee/onboarding` | Done. Step status per step |
| O2 Personal introduction | 133:310 | `/mentee/onboarding/intro` | Done |
| O3 Career journey | 133:398 | `/mentee/onboarding/journey` | Done. Adds topic interests and an optional goal field |
| O4 Strengths | 133:486 | `/mentee/onboarding/strengths` | Done. Chips plus "Add your own" |
| O5 Skills | 133:557 | `/mentee/onboarding/skills` | Done |
| O6 Working preferences | 133:623 | `/mentee/onboarding/working` | Done. Adds an optional, private self-identification section (see Deviations) |
| O7 Review and privacy defaults | 133:683 | `/mentee/onboarding/review` | Done |
| O9 Welcome to your portal | 133:778 | `/mentee/onboarding/welcome` | Done |
| O8 How would you like to meet mentors | 133:741 | — | Not implemented. Covered by Discover mentors and the request flow |
| Mentee Home — Desktop / Mobile | 464:688 · 465:904 | `/mentee` | Done. Guided activities ("Recognise your strengths", "Discover a new career field") open working dialogs |
| PR1 Profile overview | 136:1041 | `/mentee/profile` | Done. Editable; changes persist |
| Career interests and goals (placeholder) | 508:6459 | `/mentee/profile#goals` | Replaced by the real profile editor |
| Mentors Overview (+ no-mentor state) | 479:1338 · 479:1477 | `/mentee/mentors` | Done. Empty state when there is no primary mentor |
| Discover Mentors (+ filtered, language, search "case study", broad) | 480:1510 · 480:1898 · 492:* · 493:* · 509:* | `/mentee/mentors/discover` | Done. Search, 8 filter groups, sort, a limited-profile "broad" state and a no-results state |
| Filter sheet (overlay) — Mobile | 483:2690 · 493:6078… | `/mentee/mentors/discover` (Filters button under 1100px) | Done as a modal dialog |
| Mentor Profile — 8 mentors | 482:1965 · 491:2759…491:3509 | `/mentee/mentors/profile/:mentorId` | Done for all 8 sample mentors |
| Request mentorship 1–4 of 4 (all message/share variants, all mentors) | 513:8059–8197 · 536:* · 537:* · 548:* · 550:* | `/mentee/mentors/profile/:mentorId/request` | Done. One flow covers every variant: own words, assistant draft, each share option |
| Request sent (all variants) | 513:8243 · 536:11763 · 548:181xx | same route, final state | Done |
| Error overlay — request could not be sent | 548:19072 | same route | Done. Shown when the browser is offline |
| Requests — list (+ after withdrawal, empty) | 513:8266 · 536:12692 · 513:8567 | `/mentee/mentors/requests` | Done |
| Request details — pending / withdrawn / declined / accepted | 513:8289 · 513:8313 · 513:8336 · 513:8359 | `/mentee/mentors/requests/:id` | Done. Includes a labelled "Demo control" to simulate the mentor's reply |
| Withdraw request? (overlay) | 513:8312 | same route | Done |
| My mentors (+ after ending, empty) | 513:8382 · 513:8452 · 536:12851 | `/mentee/mentors/my` | Done |
| Manage mentor — primary / specialist | 513:8428 · 513:8405 | `/mentee/mentors/my/:mentorId` | Done |
| End mentorship? (overlay) | 513:8451 | same route | Done |
| Sessions — upcoming / history (+ empty) | 513:8475 · 513:8521 · 513:8590 · 513:8613 | `/mentee/mentors/sessions` | Done |
| Session details — upcoming / past | 513:8498 · 513:8544 | `/mentee/mentors/sessions/:id` | Done. Adds "Ask to move the time" and "Cancel session" |
| Error — sessions could not load | 513:8636 | — | Not implemented (local data cannot fail to load) |
| Explore — Opportunities (recommendations) | 572:37909 | `/mentee/explore` | Done. Search, filters, sort, three transparent groups |
| Explore — Limited profile, broad discovery | 573:38084 | `/mentee/explore` | Done. Shown automatically when the profile has fewer than 2 signals |
| Explore — Learning pathways | 573:38242 | `/mentee/explore/learning` | Done. Add to learning, save |
| Opportunity details (+ saved) | 573:39629 · 573:39744 | `/mentee/explore/:oppId` | Done |
| Why am I seeing this? (overlay) | 573:39794 | dialog on Explore, Home and details | Done |
| — (no frame) Apply / express interest | — | `/mentee/explore/:oppId/apply` | **Added**. Required by the brief; built from existing form components |
| Growth — Overview (+ empty) | 575:38923 · 575:41585 | `/mentee/growth` | Done |
| Growth — Mentorship progress and learning | 575:40937 | `/mentee/growth/mentorship` | Done. Log progress, pause, remove |
| Growth — Saved (+ empty) | 575:41182 · 575:41399 | `/mentee/growth/saved` | Done |
| Application details — under review / interview scheduled | 575:40482 · 575:40708 | `/mentee/growth/applications/:id` | Done. Choose interview time, withdraw |
| Mentee AI assistant — overlay | 466:1519 · 466:1547 | "Ask the assistant" on every screen | Done as a labelled placeholder (as in Figma). No AI service |

## Mentor workspace — section `05` (384:189)

| Figma frame | Node | Route | Status |
|---|---|---|---|
| Mentor Home | 585:40073 | `/mentor` | Done |
| Mentor Mentees | 585:41365 | `/mentor/mentees` | Done |
| Mentor Request details (+ decline overlay) | 585:41576 · 585:42996 | `/mentor/requests/:id` | Done. Accept / decline, reflected in the Mentee portal for Alex |
| Mentor Mentee overview | 585:41813 | `/mentor/mentees/:id` | Done |
| Mentor Schedule session | 585:42059 | `/mentor/mentees/:id/schedule` | Done |
| — (no frame) Session management | — | `/mentor/sessions/:id` | **Added**: confirm time (demo control), reschedule, complete with notes |
| Mentor Learning plan and task | 585:42295 | `/mentor/mentees/:id/plan` | Done |
| Mentor Feedback | 585:42543 | `/mentor/mentees/:id/feedback` | Done |
| Mentor Teaching and Development | 585:42766 | `/mentor/teaching` | Done |
| — (no frame) Profile and availability | — | `/mentor/profile` | **Added**. Required by the brief |

## Industry Partner portal — section `06` (384:190)

| Figma frame | Node | Route | Status |
|---|---|---|---|
| Partner Home | 591:41065 | `/partner` | Done |
| Partner Opportunities | 591:42623 | `/partner/opportunities` | Done. Filter by status |
| Partner Create or edit opportunity | 591:42881 | `/partner/opportunities/new`, `/:id/edit` | Done. Validation, live preview, publish or draft |
| Partner Opportunity details | 591:43141 | `/partner/opportunities/:id` | Done. Publish / close / reopen |
| Partner Applicants (+ empty) | 591:43395 · 591:44544 | `/partner/opportunities/:id/applicants` | Done |
| Partner Applicant details (+ status updated) | 591:43665 · 591:44261 | `/partner/applicants/:appId` | Done |
| Partner Status update | 591:43996 | `/partner/applicants/:appId/status` | Done. Offers interview times; reaches Alex's tracker |
| — (no frame) Candidate discovery | — | `/partner/talent` | **Added** under the Figma nav item "Talent & Connections" |
| — (no frame) Inclusive hiring guidance | — | `/partner/guidance` | **Added**. Expands the "Inclusive hiring reminders" card |
| — (no frame) Organisation profile | — | `/partner/profile` | **Added** |

## Shared

| Purpose | Route |
|---|---|
| Settings and accessibility (text size, line spacing, link underlines, reduced motion, reset demo, sign out) | `/:role/settings` |
| Privacy and sharing (role-specific; mentee controls) | `/:role/privacy` |
| Not found | any unknown route |

## Figma sections not implemented in the application

- **01 — Splash Screen and Animation** (384:185). Not built. The application opens straight to sign-in, which the brief asks for.
- **02 — Website Homepage** (384:186). Belongs to the separate public website, so it is deliberately excluded.
- **ARCHIVE — superseded placeholders** (553:37793). Excluded, as labelled in Figma.
- Tablet-specific onboarding frames (133:234). Covered by fluid layouts rather than a separate design.
