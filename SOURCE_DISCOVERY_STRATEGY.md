# ScheduleAI Source Discovery Strategy

## Concept

Source Discovery is a future ScheduleAI feature that lets a student describe their university, semester, study context, and intended courses, then helps find the official course options and calendar files automatically.

The important product principle is that ScheduleAI should not search the open internet freely and guess. It should use curated, university-specific source playbooks. Each playbook tells the app where to go, what official pages are allowed, how to search, what data to extract, and what must be verified before importing anything into the timetable.

This keeps the feature useful without sacrificing trust.

## Example Student Input

A student might write:

> I study at WU Wien. I am in my third year. I need summer semester courses for Marketing, Finance, Business Law, and Data Analysis. I prefer English groups where possible.

ScheduleAI should understand:

- University: WU Wien
- Country scope: Austria
- Semester: summer semester
- Study stage: third year
- Desired courses: Marketing, Finance, Business Law, Data Analysis
- Preference: English groups if available
- Goal: find official course options, not optimize yet

The app would then select the WU Wien source playbook, search only official WU sources, collect possible course options, and show a review screen before importing anything.

## Austria-First Rollout

The first version should focus only on Austria. This makes the problem smaller and safer because the app can learn a limited number of official university systems instead of trying to support every school globally.

Possible first supported universities:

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

This list should not mean all ten are supported immediately. The better rollout is one university at a time, with WU Wien as a likely first integration because the product idea is already being discussed around WU-style course options and LV numbers.

## University Source Playbooks

Each supported university should have a source playbook. A playbook is a structured instruction file, not a loose AI prompt.

Each playbook should define:

- Official university name
- Accepted aliases, such as "WU", "WU Wien", "Vienna University of Economics"
- Official domains allowed for course discovery
- Course catalog URL
- Timetable/search URL
- Whether `.ics` export is available
- Whether login is required
- How to search by course name
- How to search by course code or LV number
- How to identify semester
- How to identify language of instruction
- How to identify course group, section, seminar, lab, lecture, or option
- How to identify dates, times, locations, and instructors
- How to find or generate calendar downloads
- Known naming quirks
- Known false-match risks
- Required verification fields
- Last checked date
- Integration status: experimental, active, degraded, or disabled

The app should refuse unsupported discovery if no playbook exists for the selected university.

## Guardrails

The discovery agent should follow strict rules:

- Use only approved official university domains.
- Do not use random search results as import sources.
- Do not invent course codes, LV numbers, dates, or `.ics` links.
- Do not import a result unless the course name or code clearly matches the user request.
- Do not choose between ambiguous matches without user review.
- Show source links for every discovered option.
- Show confidence level for every match.
- Show what data was extracted and what data is missing.
- Keep manual `.ics` upload available as the fallback.
- Respect university terms, robots rules, and login boundaries.

The agent should behave like a careful research assistant, not a web scraper guessing its way through the internet.

## Possible User Inputs

The input should be flexible because students will describe their situation in different ways.

Examples:

> I study WU, third year, summer semester. I need Marketing, Finance, and Business Law.

> Find WU summer semester options for LV 1234, LV 5678, and LV 9012.

> I am at University of Vienna, psychology bachelor, second semester. I need the required courses for next semester.

> I want English-taught options at WU for International Business and Data Analysis.

> I work Wednesdays after 15:00, so find course options that might fit around that.

> I only know the course names, not the LV numbers.

> I have these module names from my study plan. Find possible course groups for the coming semester.

Supported input fields should include:

- University
- Degree program
- Study year or semester number
- Academic term, such as summer semester or winter semester
- Course names
- Course codes
- LV numbers
- Module names
- Language preference
- Campus/location preference
- Instructor preference
- Avoided days
- Blocked times
- Preferred free days
- Preference for fewer campus days
- Preference for later starts or earlier finishes

Not every input needs to be solved by source discovery. Some inputs, such as blocked times and free-day preferences, belong to optimization after course options are found.

## Discovery Flow

The ideal future flow:

1. Student enters university, semester, and courses.
2. ScheduleAI identifies the matching university playbook.
3. ScheduleAI confirms the source scope, for example "Searching official WU Wien course sources only."
4. The app searches approved official pages.
5. The app finds candidate courses and course options.
6. The app shows a discovery review screen.
7. Student confirms, rejects, or edits matches.
8. ScheduleAI imports selected options as calendar data.
9. Existing review workspace checks grouping, sessions, overlaps, and import issues.
10. Student runs the optimizer.

Discovery should feed into the existing trust workflow, not replace it.

## Discovery Review Screen

Before importing anything, the app should show:

- Requested course
- Matched official course name
- Course code or LV number
- Semester
- Course type
- Group or section
- Language
- Instructor
- Dates and times
- Location
- Calendar download status
- Source URL
- Confidence level
- Warning messages

Example:

| Requested | Found | LV | Semester | Time | Source | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Finance | Corporate Finance | 1234 | Summer 2027 | Tue 10:00-12:00 | Official WU course catalog | High |
| Finance | International Finance Seminar | 8841 | Summer 2027 | Wed 14:00-16:00 | Official WU course catalog | Medium |

If confidence is medium or low, ScheduleAI should ask the student to confirm. It should not silently import.

## Strategy Consultant Comment

This feature can become a strong differentiator, but only if implemented with source discipline. The product should avoid the phrase "AI finds your courses anywhere" and instead position the feature as "official source discovery."

The market already has tools that help students manually build schedules and institutional tools that connect deeply to registration systems. ScheduleAI's opportunity is to sit between those worlds: easier than enterprise planning, more trustworthy than a generic AI search.

The app should start with a single university integration and prove that the discovery-to-review-to-optimization loop works. A bad automatic import would damage trust quickly. A careful source playbook, visible evidence, and student confirmation would make the feature feel reliable.

The best strategic sequence is:

1. Perfect manual `.ics` import and review.
2. Add auth and saved scenarios.
3. Add WU Wien source discovery as an experimental feature.
4. Add diagnostics and monitoring for discovery failures.
5. Expand to more Austrian universities one by one.

This should not be treated as "training an AI" in the vague sense. It should be treated as building school-specific playbooks, tests, and verification rules. The AI can help navigate and interpret pages, but the guardrails and allowed sources should be deterministic.

## Data Model Idea

A future playbook could look like this:

```json
{
  "id": "wu-wien",
  "displayName": "WU Wien",
  "country": "Austria",
  "aliases": ["WU", "WU Wien", "Vienna University of Economics"],
  "officialDomains": ["wu.ac.at"],
  "courseCatalogUrl": "https://example-official-wu-course-catalog-url",
  "calendarExport": {
    "supported": true,
    "requiresLogin": false,
    "format": "ics"
  },
  "searchStrategies": [
    "courseCode",
    "lvNumber",
    "courseName"
  ],
  "requiredVerificationFields": [
    "courseName",
    "semester",
    "lvNumber",
    "sessionTimes",
    "sourceUrl"
  ],
  "status": "experimental",
  "lastChecked": "2026-05-05"
}
```

The real URLs should only be added after they are verified.

## Risk Register

Main risks:

- University websites change structure.
- Some sources require login.
- Course names may not match student wording.
- Same course may have multiple similar groups.
- Some `.ics` links may be hidden, temporary, or session-specific.
- Terms of use may restrict automated downloading.
- Timezones and semester naming may create subtle errors.
- Students may trust automatic results too quickly.

Mitigations:

- Use official source allowlists.
- Store last-checked metadata.
- Add automated integration tests where possible.
- Require review before import.
- Show source links and confidence.
- Keep manual upload fallback.
- Disable a university integration if source quality degrades.

## MVP Scope

The first Source Discovery MVP should not support every Austrian university. It should support one university, one semester, and a small number of course lookup paths.

Recommended MVP:

- WU Wien only
- Official sources only
- Student enters course names or LV numbers
- App finds candidate options
- App shows source-backed review
- Student selects options
- App imports selected options into the existing ScheduleAI review workspace

The MVP is successful if students can find the right official course options faster than manual searching, while still feeling in control of every imported result.
