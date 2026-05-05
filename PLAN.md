# ScheduleAI Project Plan

## Product

ScheduleAI is a trust-first student scheduling app. It imports real course calendars, shows conflicts clearly, lets students review and correct data, then ranks the best schedule options around their life.

Core promise: ScheduleAI helps students trust their course schedule before they commit to it.

## Current State

- Free flow supports `.ics` upload and renders a visual weekly timetable.
- Overlaps should be obvious in the timetable and summarized in plain language.
- Pro flow supports schedule optimization.
- Pro already includes:
  - File upload
  - Natural-language preferences
  - Blocked times
  - Course grouping review
  - Include/exclude controls
  - Manual renaming of detected course groups
  - Reviewed timetable preview
  - Ranked optimizer results with comparison cards

## Important Files

- `src/main.js`
- `src/ui/app-shell.js`
- `src/styles/app.css`
- `src/services/ics-parser.js`
- `src/services/optimizer.js`
- `src/state/app-state.js`
- `src/state/scenario-state.js`

## Product Direction

Trust is the priority.

The near-term product should make students confident that:

- Their imported calendar data is correct.
- Detected course groups make sense.
- Overlaps are visible and explained.
- Pro optimization is based on reviewed inputs.

Import correctness and review UX matter more than fancy optimization features right now.

Strategic guardrails:

- Trust before automation.
- Review before optimization.
- Explain results.
- Start narrow.
- Keep the student in control.
- Do not build random web search.
- Source Discovery should use university-specific official-source playbooks.
- Do not prioritize payments yet.

## Current Goal

1. Finish local dev setup.
2. Verify git, node, and npm.
3. Make the app runnable normally.
4. Continue improving the product proactively through small, safe tasks.

## Near-Term Plan

1. Verify the local development environment.
2. Inspect the project structure and current app flow.
3. Improve import review trust.
4. Add parser tests and import diagnostics.
5. Review and improve overlap display.
6. Improve grouping explanations.
7. Stabilize the Pro review flow before further optimizer work.

## Later Roadmap

- Auth
- Saved scenarios
- Pro polish
- Export/share
- WU Wien Source Discovery as an experimental future feature
- More Austrian universities, one by one
- Payments after saved workflows are valuable

## Not Now

- Random web search
- Generic automatic source discovery
- Large rewrites
- Complicated new optimization features
- New packages unless there is a clear need

## Working Principles

- Make small, understandable changes.
- Preserve the existing app architecture.
- Prefer clear review screens over hidden automation.
- Show uncertainty plainly when imports are ambiguous.
- Keep Free and Pro flows consistent where it improves trust.
- Run available checks after changes.
