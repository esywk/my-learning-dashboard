# My Learning dashboard — Activity #2

Vue 3 (`<script setup>`) + Vue Router 4 + Fluent UI Web Components, built with Vite.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the built bundle on :4173
```

Routes: `/` and `/my-learning` render the dashboard, `/register` renders the registration screen.

The dashboard lives in `src/components/MyLearningDashboard.vue`; the test log, task map and
screenshot index are in `notes.md`. `tests/verify.mjs` and `scripts/shoot.mjs` drive a local Chrome
through `puppeteer-core` (no bundled browser needed).
