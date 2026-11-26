# UPLIFT — application (jury demonstration)

UPLIFT is a role-based web application for neuroinclusive careers, learning and mentorship. It has three portals:
**Mentee**, **Mentor** and **Industry Partner**. This repository is the **application only**. The public UPLIFT website is a
separate product with its own URL, and this app does not depend on it.

The app opens directly on sign-in / demo access. Every person, organisation and opportunity in it is fictional and
labelled "(sample)". Every action is stored only in the visitor's browser.

> **Design source:** Figma file `neurodivergent` (key `nnhrRVyR8xnL9qi91dPilo`), page *Final Frames*, plus the onboarding
> designs on page *05a*. Tokens, icons, illustrations and the logo were exported from that file. See
> [docs/SCREEN-INVENTORY.md](docs/SCREEN-INVENTORY.md) for the screen → route → Figma-node map.

## For the jury

1. Open the application: **https://sunainapunj.github.io/uplift-app/**
2. Under **Jury demo access**, choose **Continue as Mentee**, **Continue as Mentor** or **Continue as Industry Partner**.
3. To switch role: account menu (top right) → **Switch demo role**.
4. To start over: **Reset demo data** in the yellow strip at the top of every page.

No installation, account or password is needed. Sign-in is a demonstration: forms are checked for format only and nothing is sent.

### Things worth trying

- **Mentee:** Discover mentors → filter by language → open a profile → Request mentorship (try "Ask the assistant for a draft") → choose what to share → send → withdraw it, or use the labelled demo control to simulate a reply.
- **Mentee:** Explore → "Why am I seeing this?" → save a role → Apply, choosing exactly what to share → track it in Growth.
- **Industry Partner:** Opportunities → Content Strategist → Applicants → Alex → Update status → Invite to interview. Then switch to the Mentee demo: Alex has a notification and can pick a time.
- **Mentor:** Review Alex's request → Accept → Schedule a session → confirm, reschedule or complete it.
- **Any role:** Settings → text size, line spacing, link underlines, reduced motion.

## Run locally

Prerequisites: Node.js 20 or later, and npm.

```bash
npm install
```

```bash
npm run dev
```

The dev server starts at http://localhost:5173.

### Quality checks

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm test
```

### Production build

```bash
npm run build
```

```bash
npm run preview
```

`npm run build` writes static files to `dist/`. `npm run preview` serves that build locally.

## Deploy (GitHub Pages)

The app is hosted on GitHub Pages from this repository. `.github/workflows/deploy-pages.yml` runs on every push to
`main`: it installs dependencies, runs lint and tests, builds with `BASE_PATH=/<repository-name>/`, copies
`index.html` to `404.html` (so direct links and refreshes on nested routes work), and publishes `dist/`.

One-time set-up, already done for the jury repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

To build locally for the Pages path:

```bash
BASE_PATH=/uplift-app/ npm run build
```

No environment variables, API keys or paid services are required.

## How it is built

- React 18 + TypeScript + Vite, React Router 6. Fonts are self-hosted (Plus Jakarta Sans for headings, Inter for body text).
- `src/styles/tokens.css`: design tokens taken from the Figma variables (forest `#244b50`, lime `#a8cf45`, powder `#83b7e8`, mustard `#f4d95c`, pink `#ea79ac`, sage `#a9c5b0`, cream `#f7f5ee`, plus radii, spacing and type).
- `src/components/Icon.tsx`: generated from the Figma icon SVGs (paths unchanged, colour set to `currentColor`).
- `public/figma/`: logo, illustrations and auth shapes exported from Figma. Large PNGs are resized to 1200px wide for the web.
- `design-ref/`: reference screenshots and exported Figma code used while building. Not shipped.

### Data model and persistence

- `src/data/types.ts`: the data model (mentee profile, mentors, requests, relationships, sessions, opportunities, applications, candidates, learning, mentor plans and tasks, notifications, preferences).
- `src/data/seed.ts`: fictional seed data. Dates are relative to the first load, so "in 2 days" stays true.
- `src/data/store.ts`: one JSON document in `localStorage["uplift-demo-db"]`, plus the demo session in `localStorage["uplift-demo-session"]`. It syncs across tabs.
- `src/data/api.ts`: the **only** write path. Replace it with real API calls later; screens do not touch storage.
- `src/data/privacy.ts`: projections for what mentors and partners may see.
- `src/data/recommend.ts`: transparent recommendations that use only interests, strengths, skills and goals.
- Sign out clears only the session. **Reset demo data** restores the seed for all roles.

See [docs/PRODUCTION-INTEGRATION.md](docs/PRODUCTION-INTEGRATION.md) for what each simulated piece becomes in production.

## Privacy rules built into the demo

- Neurodivergence self-identification is optional (ADHD, autism, both, unsure, prefer not to say), private, never used for recommendations, and never shown to mentors or partners.
- Mentors see only the fields a mentee ticked for them. Partners see only display name, skills, interests and goals, plus what a candidate includes in an application.
- Candidate discovery is alphabetical and never ranks, filters or labels by disability.

## Reports

- [docs/SCREEN-INVENTORY.md](docs/SCREEN-INVENTORY.md): screen-to-route inventory with Figma node IDs.
- [docs/QA-REPORT.md](docs/QA-REPORT.md): what passed, what was fixed, what is open, deviations from Figma.
