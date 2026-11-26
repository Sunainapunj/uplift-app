# What the jury demo simulates, and what production needs

The demo runs entirely in the browser. This page lists every simulated piece and what would replace it.

| Area | In the demo | Needed for production |
|---|---|---|
| Sign-in | Forms check format only. `signInDemo(role)` stores `{ role, name, demo: true }` in localStorage. No password is stored or sent. | A real identity provider (OIDC), server sessions, MFA option, and a password reset by email. |
| Authorisation | Client-side role guard (`RoleGuard`). Not a security boundary. | Server-side authorisation on every API call. Mentor and partner endpoints must return only shared fields. |
| Data | `src/data/store.ts` keeps one JSON document in localStorage (`uplift-demo-db`). | Swap `store.ts` and `api.ts` for API clients. Screens only call `api.ts`, so no screen should need rebuilding. |
| Privacy filtering | `src/data/privacy.ts` (`toPartnerView`, `toPartnerApplicationView`, `mentorVisibleFromRequest`), covered by tests. | Enforce the same projections on the server. Store self-identification and private notes encrypted and in a separate table, and never expose them through a mentor or partner API. |
| Recommendations | `src/data/recommend.ts`: a deterministic, explainable match on interests, strengths, skills and goals only. | Can be kept as-is, or replaced by a service with the same input contract (`RecommendationSignals`) and per-item reasons. |
| Messaging and notifications | Notifications are local records, clearly marked "(simulated)". | A notification service (in-app and email) with user preferences. |
| Scheduling | Proposed times and confirmations change local state. "Join session" is disabled. | A calendar integration and a video, voice or text session provider. |
| AI assistant | A placeholder drawer, as in Figma; it replies with a fixed demo message. | A permission-scoped assistant that drafts only. Nothing is sent or changed without the user's confirmation. |
| Applications | Stored locally; partner status changes notify the mentee. | An ATS-style backend with audit trail and data-retention rules. |
| Analytics | None. | Privacy-preserving, consented analytics only. |
