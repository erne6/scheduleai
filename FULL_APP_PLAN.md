# ScheduleAI Full App Plan

## Full App Description

ScheduleAI is a student scheduling app that helps students turn messy course information into a clear, trusted, optimized weekly schedule. The product starts with a simple but important problem: students often have many possible course options, group variants, labs, seminars, and timetable files, but no reliable way to see what fits together before registration. They may download calendar files from their university, compare screenshots, copy times into spreadsheets, and manually check whether classes overlap with work, commuting, or personal constraints.

ScheduleAI is designed to make that process easier and safer. The app imports real schedule data, shows exactly what it understood, highlights conflicts, lets students correct mistakes, and then ranks the best possible schedules based on their real preferences.

The core product promise is:

> ScheduleAI helps students trust their course schedule before they commit to it.

This trust-first positioning matters. Students should never feel that an AI tool secretly guessed their timetable. They should see what was imported, what was detected, what might be wrong, what options are included, what overlaps exist, and why one schedule is ranked above another.

## Current App

The current app has two main modes: Free and Pro.

### Free Mode

Free Mode is the public, low-friction entry point. It lets students upload `.ics` calendar files and immediately see a visual weekly timetable.

Free Mode currently supports:

- Uploading one or more `.ics` files
- Parsing imported calendar events
- Displaying classes as visual time blocks
- Showing a weekly timetable
- Highlighting overlaps visually
- Summarizing overlaps in plain language
- Showing repeated sessions and date ranges
- Showing uploaded files and detected course groups

Free Mode is not just a demo. It is the trust-building surface. Before a student pays, logs in, or runs optimization, they need to know that ScheduleAI can read their timetable correctly.

### Pro Mode

Pro Mode is for schedule optimization. It is designed for students who have many possible course variants and need help choosing the best combination.

Pro currently supports:

- `.ics` file upload inside Pro
- Natural-language preferences
- Manual blocked times
- Course grouping review
- Include/exclude controls for options
- Manual renaming of detected course groups
- Reviewed timetable preview
- Ranked optimizer results
- Comparison cards
- Plain-language explanations of hard rules, preference fit, and tradeoffs

The current Pro workflow:

1. Student uploads possible course options.
2. ScheduleAI detects courses and options.
3. Student reviews grouping.
4. Student includes or excludes options.
5. Student adds preferences and blocked times.
6. Student previews the reviewed timetable.
7. Student runs the optimizer.
8. ScheduleAI returns ranked schedules with explanations.

The most important part of Pro is not the optimization algorithm alone. It is the reviewed input layer before optimization. If the app groups files incorrectly or silently skips events, the optimizer cannot be trusted. That is why the review workspace is central.

## Product Philosophy

ScheduleAI should be built around five principles:

1. Trust before automation.
   The app should always show what it found and why.

2. Review before optimization.
   Students should be able to correct course grouping and included options before results are generated.

3. Explain results.
   Results should not say only "best score." They should explain campus days, starts, finishes, gaps, conflicts, and tradeoffs.

4. Start narrow.
   The app should first become excellent at course schedule import, review, and optimization before expanding into assignments, degree planning, or general productivity.

5. Keep the student in control.
   Automatic discovery, AI parsing, and optimization should all require visible confirmation before they affect the schedule.

## Full Future App Vision

The full future version of ScheduleAI has four major layers:

1. Import and Review
2. Optimization
3. Saved Planning Workspace
4. Official Source Discovery

Together, these make ScheduleAI more than a timetable viewer. It becomes a trusted schedule planning workspace.

## Layer 1: Import And Review

This is the foundation.

Students can upload `.ics` files manually. ScheduleAI parses them, shows the result, and flags possible issues.

Future improvements should include:

- Invalid `.ics` warnings
- Skipped event diagnostics
- Timezone warnings
- Duplicate session detection
- Suspicious course grouping warnings
- Raw event preview
- Source file preview
- Better handling of messy course names
- Better handling of LV numbers and group IDs
- Import confidence indicators
- Clear difference between "uploaded file", "course", "option", and "session"

Example trust message:

> We found 14 sessions in this file, grouped it under Corporate Finance, detected LV 1234, and found no import warnings.

Example warning:

> This file was uploaded, but no valid sessions were found. It will not be used for optimization unless corrected.

## Layer 2: Optimization

Optimization chooses one option per detected course while respecting hard constraints and ranking schedules by preferences.

Current and future optimization inputs:

- Course options
- Overlap rules
- Blocked times
- Work shifts
- Commute windows
- Avoid early mornings
- Avoid late classes
- Prefer free days
- Prefer compact days
- Prefer fewer campus days
- Language preference
- Instructor preference
- Campus/location preference
- Exam avoidance or exam visibility

Optimization should continue to show:

- Why a schedule is feasible
- Why it ranked first
- What tradeoffs remain
- Which constraints were respected
- Which preferences could not be fully satisfied

Future result improvements:

- Stronger side-by-side comparison
- "Why not this option?" explanations
- Ability to pin or lock a course option
- Ability to exclude a bad result and rerun
- Export recommended schedule
- Share schedule link or image

## Layer 3: Saved Planning Workspace

The app should eventually support accounts and saved scenarios.

This should happen before payments because students need continuity. Schedule planning is not a one-session activity. Students will return, change courses, compare backups, and adjust around registration.

Future saved workspace features:

- User accounts
- Saved scenarios
- Scenario duplication
- Multiple schedule plans
- Favorite schedules
- Backup schedules
- Notes per scenario
- Last import status
- Restore uploaded files or imported options
- Cross-device access

Example scenarios:

- "Summer semester main plan"
- "Backup if Finance group is full"
- "No Wednesday plan"
- "Work-friendly plan"

## Layer 4: Official Source Discovery

Official Source Discovery is a future feature where students can describe their university, semester, study stage, and courses, and ScheduleAI helps find official course options and calendar files automatically.

Example input:

> I study at WU Wien. I am in my third year. I need summer semester courses for Marketing, Finance, Business Law, and Data Analysis. I prefer English groups where possible.

ScheduleAI would understand:

- University: WU Wien
- Semester: summer semester
- Study stage: third year
- Courses: Marketing, Finance, Business Law, Data Analysis
- Preference: English groups where possible

The app would then use a curated WU Wien source playbook. It would search only approved official WU sources, find possible course options, show source-backed results, and ask the student to confirm before import.

This feature should not be built as open-ended internet search. It should be built with university-specific playbooks.

## Austria-First Source Discovery Plan

The first version of Source Discovery should focus on Austria only.

Possible supported universities over time:

- WU Wien
- University of Vienna
- TU Wien
- Medical University of Vienna
- University of Graz
- TU Graz
- University of Innsbruck
- University of Salzburg
- JKU Linz
- University of Klagenfurt

The app should not support all at once. It should start with one university, likely WU Wien, then expand one by one after each source is verified.

## University Source Playbooks

Each university should have a structured source playbook.

Each playbook should define:

- Official university name
- Accepted aliases
- Official allowed domains
- Course catalog URL
- Timetable/search URL
- Whether `.ics` export exists
- Whether login is required
- How to search by course name
- How to search by course code
- How to search by LV number
- How to detect semester
- How to detect language
- How to detect group, section, seminar, lab, or lecture
- How to identify dates, times, locations, and instructors
- How to find or download `.ics` files
- Known naming quirks
- Known false-match risks
- Required verification fields
- Last checked date
- Integration status

The AI should follow these playbooks. It should not invent sources or download from random websites.

## Source Discovery Guardrails

The app should enforce:

- Official source allowlists only
- No random internet results as import sources
- No invented course codes or LV numbers
- No silent imports
- No ambiguous match selection without review
- Source URL shown for every discovered option
- Confidence level for every match
- Manual upload fallback always available
- Respect for login boundaries and university terms

The safest positioning is:

> ScheduleAI finds course options from official university sources and shows its work before importing.

Not:

> AI magically finds your whole schedule online.

## Possible User Inputs For The Full App

Students should be able to provide:

- University
- Country
- Degree program
- Study year
- Semester number
- Academic term
- Course names
- Course codes
- LV numbers
- Module names
- Language preference
- Campus preference
- Instructor preference
- Avoided days
- Blocked times
- Work shifts
- Commute constraints
- Preferred free days
- Preferred start time
- Preferred latest end time
- Preference for fewer campus days
- Preference for compact days
- Must-have course options
- Excluded course options

Some inputs are used for discovery. Some are used for optimization. The UI should make that clear.

Discovery inputs:

- University
- Semester
- Course names
- Course codes
- LV numbers
- Language
- Campus

Optimization inputs:

- Blocked times
- Work shifts
- Free-day preferences
- Start/end preferences
- Compactness
- Fewer campus days

Review inputs:

- Rename detected course group
- Include/exclude option
- Confirm discovered course
- Correct ambiguous match

## Source Discovery Review Example

Before importing discovered data, ScheduleAI should show something like:

| Requested | Found | LV | Semester | Time | Source | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Finance | Corporate Finance | 1234 | Summer semester | Tue 10:00-12:00 | Official WU catalog | High |
| Finance | International Finance Seminar | 8841 | Summer semester | Wed 14:00-16:00 | Official WU catalog | Medium |

The student can then select which discovered options should be imported.

If confidence is medium or low, ScheduleAI should ask for confirmation.

## Monetization Plan

Payments should come after trust and saved scenarios.

Possible free tier:

- Manual `.ics` upload
- Visual weekly timetable
- Overlap detection
- Basic import review

Possible Pro tier:

- Optimization
- Natural-language preferences
- Saved scenarios
- Multiple scenario comparisons
- Export/share
- Official source discovery
- Backup schedule generation

Possible future institutional tier:

- University-specific integration
- Admin analytics
- Advising workflows
- Course demand insights

The student Pro tier should be simple. Students will pay only if the app saves real stress during registration.

## Market Context

The market has three major categories.

Consumer student planners, such as Coursicle, focus on visual schedules, backup schedules, assignments, LMS sync, reminders, seat alerts, professor reviews, and mobile usefulness.

Institutional planning platforms, such as Stellic and Civitas Learning, focus on degree progress, advising, academic pathways, registration workflows, and student success analytics.

Newer AI student planners focus on syllabus imports, workload analysis, and automatically planning study time.

ScheduleAI should not compete broadly with all of these at once. Its strongest initial position is:

> A trustworthy schedule-option reviewer and optimizer for students using real university calendar data.

This is narrower, clearer, and easier to make excellent.

## Strategy Consultant Comment

ScheduleAI has a strong product opportunity, but it must stay disciplined. The danger is trying to become a general student planner too early. The app should first own the narrow but painful moment before registration: "I have many possible course options and I need to know what actually works."

The highest-value work is not adding more AI features. The highest-value work is making the import-review-optimization loop feel reliable. If students trust the imported data, they will trust the optimizer. If they do not trust the imported data, the rest of the product collapses.

The future Source Discovery feature can become a real differentiator, especially with an Austria-first strategy. But it should be implemented as curated official-source playbooks, not random web search. The AI should help navigate known official sources, extract data, and explain uncertainty. It should not guess.

Recommended strategic sequence:

1. Make manual `.ics` upload and review excellent.
2. Add parser tests and import diagnostics.
3. Improve overlap and grouping explanations.
4. Add auth and saved scenarios.
5. Add Pro polish and export/share.
6. Add WU Wien Source Discovery as an experimental feature.
7. Expand to more Austrian universities one by one.
8. Add payments after saved workflows are valuable.

This keeps the company focused on trust, which is the most important product asset.

## MVP Roadmap

### Phase 1: Current Foundation

- Static app shell
- Free upload and timetable
- Pro upload and optimizer
- Course review
- Overlap summaries
- Import issue visibility

### Phase 2: Trust Improvements

- Parser tests
- Sample `.ics` fixtures
- Invalid file diagnostics
- Timezone handling
- Duplicate detection
- Better review warnings
- Better grouping confidence

### Phase 3: User Accounts And Saved Work

- Auth
- Saved scenarios
- Scenario duplication
- Restore uploaded/reviewed options
- Compare saved plans

### Phase 4: Pro Value

- Better result comparison
- Pin required options
- Exclude result and rerun
- Export schedule
- Share schedule
- Better explanation of ranking

### Phase 5: Austria Source Discovery

- WU Wien source playbook
- Official source allowlist
- Course search by name and LV number
- Discovery review screen
- Import confirmed discovered options
- Failure diagnostics

### Phase 6: Expansion

- Add more Austrian universities
- Monitor integration health
- Add integration tests
- Explore institutional partnerships

## Final Positioning

ScheduleAI is a trust-first schedule planner for students. It imports real course calendars, shows conflicts clearly, lets students review and correct the data, then ranks the best schedule options around their life.

Future Source Discovery will make the app even easier: students will be able to say where they study and what courses they need, and ScheduleAI will use verified university-specific playbooks to find official options for review.

The long-term product should feel like a careful academic scheduling assistant: fast, useful, transparent, and never pretending to know more than it can verify.
