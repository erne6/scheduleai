# ScheduleAI Tasks

## Task 1: Verify Local Dev Setup

### Goal

Make sure the project can run normally on this computer.

### Steps

- Check whether Node.js is installed.
- Check whether npm is installed.
- Check whether Git is installed.
- Check whether `package.json` exists.
- Install dependencies if needed.
- Run the app locally.

### Acceptance Criteria

- `node -v` works.
- `npm -v` works.
- `git --version` works.
- `package.json` is present or its absence is documented.
- `npm install` works or the blocker is clearly identified.
- `npm run dev` works or the blocker is clearly identified.

### Risks

- Node or npm may not be installed.
- Dependencies may be missing.
- The project may not have a standard dev script yet.

## Task 2: Inspect Project Structure

### Goal

Understand the current app before changing behavior.

### Files Likely Involved

- `src/main.js`
- `src/ui/app-shell.js`
- `src/styles/app.css`
- `src/services/ics-parser.js`
- `src/services/optimizer.js`
- `src/state/app-state.js`
- `src/state/scenario-state.js`

### Steps

- Inspect the main app entry point.
- Inspect Free and Pro UI flow.
- Inspect parser, optimizer, and state modules.
- Identify risky areas before making code changes.

### Acceptance Criteria

- Important app flows are summarized.
- Key state transitions are understood.
- Risky or fragile areas are identified.
- No code changes are made during inspection.

### Risks

- Current behavior may depend on implicit DOM or state assumptions.
- Free and Pro flows may duplicate logic.

## Task 3: Improve Import Review Trust

### Goal

Make imported calendar data easier for students to verify.

### Files Likely Involved

- `src/services/ics-parser.js`
- `src/ui/app-shell.js`
- `src/main.js`
- `src/styles/app.css`
- `src/state/app-state.js`
- `src/state/scenario-state.js`

### Steps

- Review how parsed `.ics` events are displayed.
- Check how detected course groups are presented.
- Check how parser uncertainty or missing data is surfaced.
- Improve unclear labels, warnings, or review copy if needed.

### Acceptance Criteria

- Users can understand what was imported.
- Users can review course grouping before relying on optimization.
- Parser uncertainty is shown plainly where relevant.
- No unrelated optimizer behavior is changed.

### Risks

- Too much warning copy could overwhelm users.
- Review UI must stay clear in both Free and Pro contexts.

## Task 4: Review Overlap Display

### Goal

Make schedule overlaps visually and textually clear.

### Files Likely Involved

- `src/ui/app-shell.js`
- `src/styles/app.css`
- `src/main.js`
- `src/services/ics-parser.js`

### Steps

- Inspect timetable rendering.
- Inspect overlap detection and summary logic.
- Compare the visual overlap display with the plain-language summary.
- Improve display if needed.

### Acceptance Criteria

- Overlapping classes are visually obvious.
- Plain-language overlap summary matches the timetable.
- Edge cases are considered, including partial overlaps and multiple simultaneous events.
- The app still runs after changes.

### Risks

- Visual changes could make dense schedules harder to read.
- Overlap logic must match what users see.

## Task 5: Stabilize Pro Review Flow

### Goal

Make sure Pro review flow feels reliable before optimization.

### Files Likely Involved

- `src/ui/app-shell.js`
- `src/main.js`
- `src/services/optimizer.js`
- `src/state/scenario-state.js`
- `src/styles/app.css`

### Steps

- Check file upload inside Pro.
- Check course grouping review.
- Check include/exclude controls.
- Check manual renaming.
- Check reviewed timetable preview.
- Confirm optimizer results use reviewed inputs.

### Acceptance Criteria

- User can review imports before optimizing.
- Include/exclude and renaming choices are reflected in the reviewed timetable.
- Optimizer results are based on reviewed inputs.
- No hidden DOM workaround is used.
- The app still runs after changes.

### Risks

- State may become inconsistent between review and optimizer results.
- Manual renaming could desync labels if not handled carefully.

## Task 6: Strategy Review

### Goal

Confirm the next product slice supports the core promise: students trust their course schedule before committing.

### Files Likely Involved

- `AGENTS.md`
- `PLAN.md`
- `TASKS.md`
- `ROADMAP.md`

### Steps

- Review the current task list against the strategic sequence.
- Identify the smallest trust-building task that should come next.
- Check that automation, payments, and broad expansion are not being prioritized too early.
- Document tradeoffs and risks.

### Acceptance Criteria

- Next strategic priority is named.
- Reason for doing it now is clear.
- Guardrails are respected.
- No app code is changed.

### Risks

- Strategy work may become too broad.
- Future Source Discovery ideas could distract from import review quality.

## Task 7: Product Requirements Review

### Goal

Turn the next trust-building product slice into clear scope and acceptance criteria.

### Files Likely Involved

- `PLAN.md`
- `TASKS.md`
- `ROADMAP.md`

### Steps

- Define the user problem.
- Define the smallest useful scope.
- Define out-of-scope items.
- Add acceptance criteria and success signals.
- Note risks before development starts.

### Acceptance Criteria

- Requirements are small enough for one Developer Agent thread.
- Acceptance criteria are testable.
- Out-of-scope items prevent unrelated expansion.
- No app code is changed.

### Risks

- Requirements may over-bundle parser, UX, and optimizer work.
- Success signals may be vague unless tied to student trust.

## Task 8: UX Review

### Goal

Review the import, grouping, overlap, and optimizer explanation UX for clarity and student control.

### Files Likely Involved

- `src/ui/app-shell.js`
- `src/styles/app.css`
- `PLAN.md`
- `TASKS.md`

### Steps

- Review how uploaded `.ics` data is presented.
- Review whether students can correct detected course groups confidently.
- Review whether overlaps are visually obvious and explained in plain language.
- Review whether optimizer rankings explain why each option is recommended.
- Recommend small copy or interaction improvements.

### Acceptance Criteria

- UX issues are listed with user impact.
- Recommended changes are small and sequenced.
- Uncertainty and conflicts are explained plainly.
- No app code is changed during review.

### Risks

- UX recommendations could become too decorative.
- Explanation copy could become too long for repeated use.
