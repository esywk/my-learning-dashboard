# Activity #2 — My Learning Dashboard: build notes and test log

Student: Jason · Roll No: 243190832 · Vue 3 + Fluent UI Web Components + Vue Router 4

## 1. How this was built

The screen is a single SFC, `src/components/MyLearningDashboard.vue`, built up in the order the
assignment prescribes. Everything else is the routing baseline.

| File | Role |
| --- | --- |
| `src/components/MyLearningDashboard.vue` | The dashboard: greeting, banner, tab strip, course cards, per-card menu, toast, responsive rule |
| `src/components/PageHeader.vue` | CourseHub header (brand, Explore / My Learning / Register / Degrees, search) — the header visible in the reference screen inside the assignment |
| `src/components/fluent-card.js` | Local card surface (see "Deviations" — 3.x no longer ships `fluent-card`) |
| `src/components/Registration.vue` | Minimal `/register` screen so the router baseline has both routes |
| `src/router/index.js` | `/` → dashboard, `/my-learning` → dashboard, `/register` → registration |
| `src/main.js` | Vue app, router, Fluent theme (`setTheme(webLightTheme)`), web-components registration |
| `tests/verify.mjs` | Headless Chrome checks that produce `tests/report.json` |
| `scripts/shoot.mjs` | Headless Chrome screenshots for `screenshots/` |

Run it with `npm install` then `npm run dev` (http://localhost:5173).
`npm run build && npm run preview` reproduces the exact build the screenshots were taken from.

## 2. Task map

| Task | What the code does | Where |
| --- | --- | --- |
| 1 — Page shell and greeting | `div.app-root > PageHeader + main.page`, `fluent-avatar` (initials `J`, brand colour, `aria-label="Signed in as Jason"`) then `fluent-text` block/bold heading; the banner is a `fluent-message-bar` with `slot="icon"`, an inline `Set your goal` button and a `slot="dismiss"` icon-only button. Heading copy is derived from the local clock instead of hard-coded | template lines 1–60 |
| 2 — Data-driven tab strip | `tabs` array + `activeTab` ref (`'in-progress'`), `v-for` `fluent-tab` with `:id="tab.id"`, `:activeid="activeTab"`, `@change="onTabChange"` reads `event.target.activeid`; `activeTabLabel` and `tabMessage` are computed so the empty state never re-runs the lookup | template 72–86, script 98–140 |
| 3 — One card, laid out with a grid | `fluent-card > div.card-grid` with `1.35fr 0.95fr auto`; provider mark is four CSS squares (no image); meta line, `fluent-progress-bar`, activity panel with title + meta row | template 88–190, styles 900+ |
| 4 — Data-driven list | `courses` holds every repeated field from Table 2 (`id, provider, title, percent, estimated, activityTitle, activityKind, activityMeta`); `v-for` + `:key`, `:aria-label="\`${course.title} course\`"`, percentage only reaches the bar through `:value` | script 101–150 |
| 5 — Actions and overflow menu | `Resume` primary → `resume(course)`; icon-only subtle trigger with `aria-haspopup="menu"` and `:aria-expanded`; `menuOpenId` ref makes only one panel open; `role="menu"` / `role="menuitem"`; Escape closes the panel | template 196–244, script 168–188 |
| 6 — Toast feedback | One `toast` ref, module-scope `toastTimer`, `clearTimeout` before each new message, 2200 ms expiry, `role="status"` outside the card | template 268–271, script 158–166 |
| 7 — Styling and narrow windows | `@media (max-width: 900px)`: single-column grid, `min-width: 0` on the activity panel, left-aligned actions | styles 1030+ |

`activityKind` is not decoration: the activity row swaps a document glyph for a play glyph when the
value is `video`, which is what Table 2 says the field is read by.

## 3. Deviations from the printed reference (and why)

1. **`fluent-card` is a local element.** `@fluentui/web-components` 3.x dropped `fluent-card`, so
   `src/components/fluent-card.js` registers a small element that keeps the reference's token
   contract (`--card-border-radius`, `--card-elevation`, `--card-border`). The template markup is
   still `fluent-card`, and no internal markup of a Fluent component is edited from the page.
2. **`fluent-tablist` API is v3.** `:activeid` is bound and `@change` still reads
   `event.target.activeid`, exactly as the task says; the tablist assigns `id` to each tab itself.
3. **File name.** The router snippet imports `LearnerDashboard.vue` while Task 4 and Appendix A
   build `MyLearningDashboard.vue`. One file is used, `MyLearningDashboard.vue`, and the router
   imports it.
4. **Type scale.** The reference sets 28 px for both the course title and the activity title, which
   flattens the hierarchy the assignment asks for ("a heading that follows the type ramp"). The
   build uses 24 / 21 / 16 px so the greeting, course title and activity title stay distinct.
5. **Dismiss is wired.** The reference renders a dismiss button that does nothing; here it hides the
   banner (`bannerVisible`), so the control is not dead.
6. **Page header follows the screenshot, not the task list.** Section 11 of the assignment embeds a
   screenshot of the finished screen with the CourseHub header, and the project tree in the same
   section lists `PageHeader.vue`. Task 1 never mentions the header, so it is built as its own
   component (`PageHeader.vue`), and its search box raises the dashboard toast
   (`Searching: <keyword>`) the way the appendix script's `handleSearch` intends.
7. **Section 7 of the document is missing.** Tasks 1 and 7 both refer to "the matrix in Section 7",
   but the supplied file jumps from Section 5 to Section 11. The matrix below is therefore written
   from the learning objectives and the Task 7 steps.

## 4. Test matrix

Environment: Chrome 143 headless (real GPU-less raster), Windows 11, viewport 1440 × 1000 and
480 × 1000. Executed by `tests/verify.mjs`; raw output in `tests/report.json` (23 checks, 23 pass).

| # | Check | Expected | Observed | Result |
| --- | --- | --- | --- | --- |
| T1 | Cards come from the data array | 4 cards | 4 cards | pass |
| T2 | Three-column grid inside the card | 3 columns | 3 columns (462.5 / 325.5 / 146 px) | pass |
| T3 | Progress value comes from the model | `value=62`, fill ≈ 62 % | `value=62`, fill 0.62 | pass |
| T4 | One tab per tab entry | 3 tabs, `activeid=in-progress` | 3 tabs, `activeid=in-progress` | pass |
| T5 | Repeated triggers have distinct names | 4 unique labels | 4 labels, unique | pass |
| T6 | Opening one menu closes the previous | 1 panel, first `aria-expanded=false` | 1 panel, `false,true,false,false` | pass |
| T7 | Panel is a real menu | `role=menu`, 2 items | Share / Remove from list | pass |
| T8 | Tab switch clears an open menu | 0 panels | 0 panels | pass |
| T9 | Saved tab has its own empty state | Heading + copy, no cards | "Saved" + copy, 0 cards | pass |
| T10 | Second message reuses the single toast | 1 toast with the new text | 1 toast, "Resume: UI Accessibility Design" | pass |
| T11 | Timer restarts for the new message | still visible 1.6 s after the second click | visible | pass |
| T12 | Toast expires on its own | gone 2.5 s after the last message | gone | pass |
| T13 | Keyboard opens the menu | 1 panel on Enter | 1 panel | pass |
| T14 | Escape closes the menu | 0 panels | 0 panels | pass |
| T15 | Grid collapses below 900 px | 1 column | 1 column | pass |
| T16 | Activity panel may shrink | `min-width: 0px` | `min-width: 0px` | pass |
| T17 | Actions stay left-aligned | `flex-start` | `flow-start` (Chrome serialisation of the same value) | pass |
| T18 | Toast fits a 480 px window | inside viewport | inside | pass |
| T19 | `/my-learning` route | dashboard | 4 cards | pass |
| T20 | `/register` route | registration screen | registration screen | pass |
| T21 | No runtime exceptions | 0 errors | 0 errors | pass |
| T22 | Header search reports through the toast | "Searching: vue" | "Searching: vue" | pass |
| T23 | Banner dismiss hides the recommendation | banner removed | banner removed | pass |

### Rows that had to be fixed

| Row | Symptom first seen | Hypothesis | Fix |
| --- | --- | --- | --- |
| Overflow trigger (T5 / T6 / T13) | The `…` button rendered as an empty 32 px slot; the panel appeared to hang off the card edge because its anchor had no visible width | `icon-only` caps the host at `max-width: 32px`; the SVG sat in `slot="start"` and flex-shrunk to `width: 0` | `.more-btn svg { flex: 0 0 auto; width: 20px; height: 20px; }` and a 32 × 32 host |
| Escape (T14) | Panel stayed open when Escape was pressed | No key handler existed; `role="menu"` alone does not provide dismissal | `@keydown.esc="menuOpenId = null"` on the menu wrapper |
| T17 assertion | Reported `flow-start` | Not a CSS bug — Chrome serialises `flex-start` as `flow-start` in `justify-content` | Assertion accepts both spellings |

## 5. Screenshots

| File | What it shows |
| --- | --- |
| `screenshots/01-dashboard-wide.png` | 1440 px: header, greeting, banner, tab strip, four three-column cards |
| `screenshots/02-overflow-menu-toast.png` | One overflow menu open on the second card while a toast from the first card is visible — the two states do not touch each other |
| `screenshots/03-empty-state-saved.png` | Saved tab: heading and copy from the computed label, no cards, toast already expired |
| `screenshots/04-narrow-480.png` | 480 px: single-column cards, activity panel shrunk, actions left-aligned |

## 6. Open items

- **Shared project URL.** Published as a public GitHub repository:
  https://github.com/esywk/my-learning-dashboard — clone it, `npm install`, `npm run dev`.
  A live build of the same commit is deployed by `.github/workflows/deploy-pages.yml` to
  https://esywk.github.io/my-learning-dashboard/ (verified HTTP 200; `vite.config.js` uses
  `base: './'` so the Pages copy resolves its assets).
  (StackBlitz import was tried but its WebSocket channel is unreachable from this network, so the
  GitHub repository plus Pages build is the shared link.)
- **Saved / Completed tabs are empty by design** (the supplied reference has no data for them).
  Their copy lives in `tabMessage`, so wiring real data later means replacing the empty state, not
  the tab logic.
