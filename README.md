# ScheduleAI App Shell

This folder is the first migration step away from the single-file prototype.

## What it includes

- A clean `src/` structure with separate state, service, UI, and styles modules
- A real free/pro product split in the app shell
- Mock auth state with persistence
- A simple scenario state for the Pro optimizer direction
- A dependency-free local Node dev server for normal `npm run dev` usage

## Local development

```bash
npm run dev
```

Then open `http://localhost:5173`.

Useful checks:

```bash
npm run check
```

## Why this exists

The prototype in `scheduleai_student_redesign.html` proved the UX and optimizer concept, but it is too large to keep extending safely as one file. This shell gives us a maintainable place to migrate features one slice at a time.

## Recommended migration order

1. Move upload + file workspace handling into `src/services/`
2. Port `.ics` parsing and normalization into dedicated modules
3. Port optimizer input building and solver logic into `src/services/optimizer/`
4. Rebuild the calendar and Pro compare UI as reusable components
5. Replace mock auth with real backend auth
6. Add plan/paywall logic after the gated Pro flow is stable

## Notes

- This version is static and dependency-free on purpose.
- If you want the next step to be React/Vite, we can do that once you want package installation and a proper dev server.
