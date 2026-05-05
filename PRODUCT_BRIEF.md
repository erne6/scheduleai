# ScheduleAI Product Brief

## Long Product Description

ScheduleAI is a student scheduling app built to make course planning less stressful, more transparent, and more personal. The app starts with a simple promise: students should be able to import real calendar files, immediately understand what they contain, see where classes overlap, and then decide whether they want help choosing the best possible schedule.

The current product has two clear modes. The Free flow is the trust-building layer. It lets students upload `.ics` calendar files and turns those imports into a visual weekly timetable. Instead of treating uploaded files as abstract data, ScheduleAI shows the week as students actually experience it: classes appear as time blocks, repeated sessions are summarized, date ranges are shown, and overlaps are presented both visually and in plain language. This matters because students need confidence before optimization. If the import looks wrong, no ranking algorithm will feel credible.

The Pro flow builds on that trust. Pro is designed for students who have multiple possible course sections, labs, seminars, or timetable variants and want help selecting the combination that best fits their life. Students can upload files directly inside Pro, describe their preferences in natural language, add blocked times such as work shifts or commuting constraints, review detected course groups, include or exclude options, manually rename course groups when imported names are messy, preview the reviewed timetable, and then run an optimizer that ranks viable schedules.

The app is intentionally not trying to become a generic calendar replacement yet. Its strongest wedge is pre-registration decision support: "I have several possible schedules, I need to know which one works, and I need to trust the answer." The review workspace is therefore central to the product. It shows what ScheduleAI thinks each file means, which course group it belongs to, how many sessions were detected, whether LV codes were found, and whether the grouping needs attention. This creates an important feedback loop: the user can correct the import before optimization, and the optimizer can operate on reviewed data rather than hidden assumptions.

ScheduleAI's optimization philosophy is also practical rather than flashy. It does not simply say "AI picked this." It explains hard rules, soft preference matches, tradeoffs, campus days, first class time, latest finish, idle gaps, and conflicts avoided. The ranked result cards are meant to help a student compare real tradeoffs, not just admire a score. A good Pro result should feel like a smart advisor saying: "Here are the schedules that work, here is why the first one is best, and here is what you give up if you choose another."

The product direction should continue to prioritize correctness and review UX before adding more advanced automation. The next layer of value is saved scenarios and authentication, so students can return to plans across devices and registration cycles. Payments should come after the import, review, and optimization loop is clearly reliable. Later, ScheduleAI could explore automatic source discovery, school catalog integrations, LMS connections, and direct registration-adjacent workflows, but manual `.ics` upload remains the right current scope because it is simpler, more controllable, and easier to make trustworthy.

In plain terms, ScheduleAI is not just a pretty timetable. It is a decision-support tool for students trying to build a schedule that fits their courses, work, energy, commute, and life.

## Strategy Consultant Comment

ScheduleAI is pointed at a real pain, but the product should be careful about where it competes. The market already has strong tools for general student planning, course tracking, assignment reminders, seat alerts, and institution-wide degree planning. ScheduleAI should not try to out-Coursicle Coursicle on broad student-life utility, and it should not try to out-Stellic or out-Civitas institutional platforms before it has a proven wedge.

The best immediate positioning is narrower and sharper: ScheduleAI should become the most trustworthy schedule-option reviewer and optimizer for students who already have course/calendar data. That means the app should make import correctness visibly excellent. Every upload should answer: What did we read? What might be wrong? What course does this belong to? What did we exclude? Where are conflicts? What exact data will the optimizer use?

The biggest improvement opportunity is confidence-building. Add import diagnostics, raw-event previews, duplicate detection, timezone warnings, invalid-file warnings, and clearer "why this grouped this way" explanations. The app should feel less like a black-box optimizer and more like a careful assistant that checks its own work in front of the student.

The second improvement opportunity is workflow continuity. Students will not plan once; they will compare, leave, return, adjust, and share. Authentication and saved scenarios should therefore come before payments. A paid plan will be easier to justify once students can save multiple schedule attempts, compare registration backups, and preserve reviewed imports.

The third improvement opportunity is outcome language. Students do not buy "optimization"; they buy fewer bad mornings, fewer impossible commutes, fewer accidental overlaps, fewer days on campus, and confidence before registration. Product copy should speak in those terms.

The main risk is becoming a generic planner. The app should resist adding assignments, habit tracking, themes, chat, or broad AI planning until the scheduling loop is excellent. The narrow wedge is strong enough: import, verify, compare, optimize, explain.

## Market Check

The student scheduling market has three broad categories:

1. Consumer student planners and schedule makers.
   Tools such as Coursicle emphasize visual schedules, course planning, backup schedules, assignment/LMS syncing, reminders, seat notifications, professor reviews, and mobile convenience. This category is student-friendly and habit-oriented. It sets a high bar for ease of use and visual polish.

2. Institutional academic planning platforms.
   Tools such as Stellic and Civitas Learning focus on degree progress, advising workflows, graduation pathways, registration planning, student success analytics, and institution-wide coordination. These platforms are powerful, but they are typically sold to schools rather than directly to individual students.

3. AI/student workload planners.
   Newer tools are starting to market AI-generated weekly plans, syllabus imports, workload analysis, and automatic study scheduling. These products compete around automation and academic life management rather than narrow class-section optimization.

ScheduleAI's opportunity sits between consumer ease and institutional seriousness. It can feel lighter and more student-controlled than enterprise planning software, while being more correctness-focused and decision-oriented than a basic schedule maker.

The strongest differentiator is reviewed optimization from imported calendar files. Many tools help students draw or track a schedule. Fewer make the import-review-optimization loop explicit and explainable. ScheduleAI should lean into that distinction.

## Product Priorities

Near term:

- Make import review extremely clear, including invalid files, skipped events, duplicate sessions, timezone handling, and grouping confidence.
- Improve overlap explanations so students understand exactly which courses conflict and whether the conflict is within one option or between different options.
- Add sample `.ics` fixtures and automated parser tests so trust does not depend on manual testing.
- Make Pro results more explainable, with clearer reasons for rank order and stronger comparison language.

Next:

- Add real auth.
- Add saved scenarios.
- Add scenario duplication and backup schedules.
- Add export/share for reviewed schedules and recommended results.

Later:

- Add payments only after students can save and return to meaningful scenarios.
- Explore school/catalog integrations where feasible.
- Explore LMS or source discovery only after manual upload quality is excellent.

## Positioning Statement

ScheduleAI helps students turn messy course calendar files into a reviewed, conflict-aware weekly schedule, then ranks the best schedule options around their real constraints.

## Short Tagline Options

- Trust your schedule before registration.
- Upload your options. See the conflicts. Pick the best week.
- A schedule optimizer that shows its work.
- From messy `.ics` files to a schedule that fits your life.
