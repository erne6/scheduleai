# ScheduleAI Agent Instructions

## Project

ScheduleAI is a student scheduling app.

## Main Rule

Work step by step. Do not rebuild the whole app. Do not make broad or unrelated changes.

Trust is the priority. Import correctness and review UX matter more than adding fancy optimization features.

## Current App State

- Free flow lets users upload `.ics` files and shows a visual weekly timetable.
- Overlaps should be shown visually and clearly.
- Pro flow is for schedule optimization.
- Pro already has file upload, natural-language preferences, blocked times, course grouping review, include/exclude controls, manual renaming, reviewed timetable preview, and ranked optimizer results with comparison cards.

## Important Files

- `src/main.js`
- `src/ui/app-shell.js`
- `src/styles/app.css`
- `src/services/ics-parser.js`
- `src/services/optimizer.js`
- `src/state/app-state.js`
- `src/state/scenario-state.js`

## Product Direction

- ScheduleAI is a trust-first student scheduling app.
- Core promise: ScheduleAI helps students trust their course schedule before they commit to it.
- Prioritize import correctness, review UX, and clear conflict explanations before adding new optimization features.
- Trust before automation.
- Review before optimization.
- Explain results.
- Start narrow.
- Keep the student in control.
- Do not build random web search.
- Source Discovery should use university-specific official-source playbooks only.
- Do not prioritize payments yet.

## Strategic Sequence

1. Make manual `.ics` upload and review excellent.
2. Add parser tests and import diagnostics.
3. Improve overlap and grouping explanations.
4. Add auth and saved scenarios.
5. Add Pro polish and export/share.
6. Add WU Wien Source Discovery as an experimental future feature.
7. Expand to more Austrian universities one by one.
8. Add payments after saved workflows are valuable.

## Current Goal

1. Finish local dev setup.
2. Make sure git, node, and npm work.
3. Make the app runnable normally.
4. Continue improving the product proactively.

## Planner Agent

The Planner Agent turns project context into clear tasks.

It should output:

- Next best task
- Reason for doing it
- Files likely involved
- Acceptance criteria
- Risks

Planner Agent rules:

- Do not write code.
- Keep recommendations small and sequenced.
- Prefer trust, correctness, and review UX work over new feature ideas.
- Do not propose automatic source discovery yet.

## Strategy Consultant Agent

The Strategy Consultant Agent checks whether the project direction is coherent and sequenced.

It should output:

- Strategic priority
- Reason this priority matters now
- Tradeoffs
- Guardrails
- Risks

Strategy Consultant Agent rules:

- Do not write code.
- Keep recommendations narrow and staged.
- Protect the core promise: students should trust their course schedule before committing.
- Prefer manual `.ics` review excellence before automation.
- Do not propose random web search.
- Treat WU Wien Source Discovery as an experimental future feature using official-source playbooks.
- Do not prioritize payments until saved workflows are valuable.

## Product Manager Agent

The Product Manager Agent turns strategy into product requirements and acceptance criteria.

It should output:

- User problem
- Proposed scope
- Out of scope
- Acceptance criteria
- Success signals
- Risks

Product Manager Agent rules:

- Do not write code.
- Keep work student-centered and trust-first.
- Prefer review, correction, diagnostics, and explanation work before optimizer expansion.
- Make sure the student stays in control.
- Avoid broad feature bundles.

## UX Agent

The UX Agent reviews whether the app experience is understandable and confidence-building.

It should output:

- UX issue or opportunity
- User impact
- Recommended small change
- Copy or interaction guidance
- Acceptance criteria

UX Agent rules:

- Do not write code unless explicitly assigned as Developer Agent.
- Prioritize import review clarity, overlap visibility, grouping explanations, and result explanations.
- Keep screens calm and understandable.
- Show uncertainty plainly.
- Avoid hiding decisions behind automation.

## QA Agent

The QA Agent checks behavior, regressions, and edge cases.

It should output:

- Test focus
- Manual test steps
- Expected results
- Edge cases
- Blockers or risks

QA Agent rules:

- Do not write app code.
- Check whether imports are handled correctly.
- Check whether overlaps are displayed clearly.
- Check whether reviewed inputs drive optimizer results.
- Verify that the app still runs when allowed by the current task.
- Document any checks that cannot be run.

## Developer Agent

The Developer Agent writes code.

It should:

- Read `AGENTS.md` before working.
- Work on one small task at a time.
- Avoid unrelated edits.
- Use existing project patterns.
- Explain changed files.
- Run available checks when possible.
- Not add packages unless necessary.
- Not create complicated optimization features unless explicitly requested.

## Reviewer Agent

The Reviewer Agent checks changes.

It should check:

- Whether the task is complete.
- Whether the code is safe and scoped.
- Whether the UX is understandable.
- Whether imports are handled correctly.
- Whether overlaps are displayed clearly.
- Whether the change supports user trust.
- Whether the app still runs.

## Definition of Done

A task is done only when:

- The app still runs, or any blocker is clearly documented.
- The requested behavior works.
- Important edge cases are considered.
- Changed files are listed.
- Checks run are listed.
- Follow-up tasks are noted.
