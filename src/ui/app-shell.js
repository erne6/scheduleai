import { buildOptimizerInputFromFiles } from '../services/ics-parser.js';
import { describeScenarioRules } from '../services/optimizer.js';

export function renderAppShell(state) {
  const isPro = state.mode === 'pro';
  const proLocked = isPro && !state.auth.isLoggedIn;
  const files = state.scenario.uploadedFiles || [];
  const review = state.scenario.courseReview || {};
  const importWarnings = (review.invalidFileCount || 0) + (review.reviewIssueCount || 0);
  const timetable = buildWeeklyTimetableModel(files);
  const reviewStatus = importWarnings
    ? `${importWarnings} item${importWarnings === 1 ? '' : 's'} need review`
    : files.length
      ? 'Ready for schedule review'
      : 'No calendar imported yet';

  return `
    <div class="shell">
      <header class="topbar">
        <div class="brand-block">
          <div class="brand">Schedule<span>AI</span></div>
          <span>${escapeHtml(reviewStatus)}</span>
        </div>
        <nav class="topbar-nav" aria-label="Workspace sections">
          <a href="#review">Review</a>
          <a href="#optimize">Optimize</a>
        </nav>
        <div class="topbar-actions">
          ${state.auth.isLoggedIn
            ? `<div class="user-badge">${escapeHtml(state.auth.email || state.auth.name)}</div>
               <button class="ghost-btn" id="auth-logout-btn" type="button">Log out</button>`
            : `<button class="ghost-btn" id="auth-primary-btn" type="button">Sign up / Log in</button>`}
        </div>
      </header>

      <main class="layout" id="workspace">
        <section class="hero-card" aria-label="ScheduleAI overview">
          <div class="hero-copy">
            <div class="section-kicker">${isPro ? 'Pro workspace' : 'Free workspace'}</div>
            <h1>${isPro ? 'Optimize a reviewed schedule' : 'Review your imported schedule'}</h1>
            <p>
              ${isPro
                ? 'Confirm course groups, constraints, and included options before comparing optimized results.'
                : 'Import real course calendars, check what was detected, and keep overlaps visible before relying on the schedule.'}
            </p>
            <div class="hero-actions">
              <button class="${!isPro ? 'primary-btn' : 'ghost-btn'}" data-mode="free" type="button">Free review</button>
              <button class="${isPro ? 'primary-btn' : 'ghost-btn'}" data-mode="pro" type="button">Pro optimizer</button>
            </div>
          </div>
          <div class="hero-status-panel">
            <div class="status-card primary">
              <span class="metric-label">Files</span>
              <strong>${files.length}</strong>
              <small>${files.length ? 'Imported for review' : 'Upload .ics files first'}</small>
            </div>
            <div class="status-card">
              <span class="metric-label">Sessions</span>
              <strong>${timetable.totalSessions}</strong>
              <small>Parsed calendar sessions</small>
            </div>
            <div class="status-card ${timetable.overlapCount ? 'attention' : ''}">
              <span class="metric-label">Overlaps</span>
              <strong>${timetable.overlapCount}</strong>
              <small>${timetable.overlapCount ? 'Needs visual review' : 'No detected overlaps'}</small>
            </div>
            <div class="status-card ${importWarnings ? 'attention' : ''}">
              <span class="metric-label">Review</span>
              <strong>${importWarnings}</strong>
              <small>${importWarnings ? 'Import items need attention' : 'No obvious import issues'}</small>
            </div>
          </div>
        </section>

        <section class="mode-card" id="review">
          <div class="mode-switch" id="optimize">
            <button class="${!isPro ? 'mode-btn active' : 'mode-btn'}" data-mode="free" type="button">
              <span>Free</span>
              Import & review
            </button>
            <button class="${isPro ? 'mode-btn active' : 'mode-btn'}" data-mode="pro" type="button">
              <span>Pro</span>
              Optimize reviewed options
            </button>
          </div>
          <div class="mode-panel">
            ${renderModePanel(state, proLocked)}
          </div>
        </section>
      </main>

      ${state.authDialogOpen ? renderAuthDialog() : ''}
    </div>
  `;
}

function renderModePanel(state, proLocked) {
  if (state.mode === 'free') {
    return `
      <div class="free-grid">
        <div class="metric">
          <span class="metric-label">Free workspace</span>
          <strong>Import & Review</strong>
          <p>Check what came in before using any automation.</p>
        </div>
        <div class="metric">
          <span class="metric-label">Trust check</span>
          <strong>Overlaps stay visible</strong>
          <p>Conflicts are shown in the summary and on the week board.</p>
        </div>
        <div class="upload-card full">
          <div class="section-kicker">Upload workspace</div>
          <h3>Import course calendars</h3>
          <p>Upload the official <code>.ics</code> files you already have. ScheduleAI will show files, sessions, detected groups, warnings, and overlaps before you make decisions.</p>
          <div class="upload-actions">
            <label class="primary-btn upload-btn">
              <input id="ics-upload-input" type="file" accept=".ics,text/calendar" multiple hidden>
              Upload iCal files
            </label>
          </div>
          ${renderUploadedFiles(state)}
          ${renderImportSummary(state)}
          ${renderDetectedCourses(state)}
          ${renderWeeklyTimetable(state)}
        </div>
        <div class="note-card">
          <div class="section-kicker">Why this matters</div>
          <p>The free workspace is the trust layer. If an import or grouping looks wrong here, the optimized result would not be reliable yet.</p>
        </div>
      </div>
    `;
  }

  if (proLocked) {
    return `
      <div class="locked-card">
        <div class="section-kicker">Pro locked</div>
        <h3>Review first, optimize second</h3>
        <p>Pro ranks schedule combinations after the imported options have been checked. Create a prototype account to open the optimizer workspace.</p>
        <button class="primary-btn" id="auth-primary-btn" type="button">Unlock Pro</button>
      </div>
    `;
  }

  return `
    <div class="pro-grid">
      <div class="metric">
        <span class="metric-label">Detected courses</span>
        <strong>${state.scenario.courseCount}</strong>
      </div>
      <div class="metric">
        <span class="metric-label">Uploaded options</span>
        <strong>${state.scenario.optionCount}</strong>
      </div>
      <div class="upload-card full">
        <div class="section-kicker">Scenario input</div>
        <h3>Upload options, then verify the reviewed set</h3>
        <p>Bring all class variants into Pro. The optimizer should only run after the included options and course grouping match what you expect.</p>
        <div class="upload-actions">
          <label class="primary-btn upload-btn">
            <input id="ics-upload-input" type="file" accept=".ics,text/calendar" multiple hidden>
            Add iCal files
          </label>
        </div>
        ${renderUploadedFiles(state)}
        ${renderImportSummary(state)}
      </div>
      <div class="field-card full">
        <label for="nl-preferences">Natural-language preferences</label>
        <p class="field-hint">Example: "No classes before 10. I work Wednesday from 3pm. Keep Monday free if possible."</p>
        <textarea id="nl-preferences" class="text-area">${escapeHtml(state.scenario.preferenceText)}</textarea>
      </div>
      <div class="review-card full">
        <div class="section-kicker">Hard constraints</div>
        <h2>Blocked times</h2>
        <p>These are weekly commitments the optimizer must never overlap.</p>
        <div class="blocked-list">
          ${(state.scenario.blockedTimes || []).map((block) => `
            <div class="blocked-row">
              <select class="text-input blocked-input" data-block-id="${escapeHtml(block.id)}" data-block-field="day">
                <option value="" ${block.day === '' ? 'selected' : ''}>No block</option>
                <option value="0" ${String(block.day) === '0' ? 'selected' : ''}>Monday</option>
                <option value="1" ${String(block.day) === '1' ? 'selected' : ''}>Tuesday</option>
                <option value="2" ${String(block.day) === '2' ? 'selected' : ''}>Wednesday</option>
                <option value="3" ${String(block.day) === '3' ? 'selected' : ''}>Thursday</option>
                <option value="4" ${String(block.day) === '4' ? 'selected' : ''}>Friday</option>
                <option value="5" ${String(block.day) === '5' ? 'selected' : ''}>Saturday</option>
                <option value="6" ${String(block.day) === '6' ? 'selected' : ''}>Sunday</option>
              </select>
              <input class="text-input blocked-input" data-block-id="${escapeHtml(block.id)}" data-block-field="start" type="time" value="${escapeHtml(block.start)}">
              <input class="text-input blocked-input" data-block-id="${escapeHtml(block.id)}" data-block-field="end" type="time" value="${escapeHtml(block.end)}">
              <button class="ghost-btn blocked-remove-btn" data-block-id="${escapeHtml(block.id)}" type="button">Remove</button>
            </div>
          `).join('')}
        </div>
        <div class="upload-actions">
          <button class="ghost-btn" id="add-block-btn" type="button">Add blocked time</button>
        </div>
      </div>
      <div class="summary-card full">
        <div class="section-kicker">Optimization setup</div>
        <p>
          ScheduleAI ranks combinations from the reviewed options below. Confirm the import, grouping, included options, and blocked times before running optimization.
        </p>
        ${renderRulePreview(state)}
        <div class="upload-actions">
          <button class="primary-btn" id="run-optimizer-btn" type="button">Run optimizer</button>
        </div>
      </div>
      ${renderProReviewPanel(state)}
      ${renderReviewedTimetable(state)}
      ${renderOptimizerResults(state)}
    </div>
  `;
}

function renderRulePreview(state) {
  const rules = describeScenarioRules(state.scenario);

  return `
    <div class="rule-preview">
      <div class="rule-column">
        <div class="explanation-title">Hard rules</div>
        ${rules.hardRules.map((rule) => `<div class="rule-chip hard">${escapeHtml(rule)}</div>`).join('')}
      </div>
      <div class="rule-column">
        <div class="explanation-title">Soft preferences</div>
        ${rules.softRules.map((rule) => `<div class="rule-chip soft">${escapeHtml(rule)}</div>`).join('')}
      </div>
    </div>
  `;
}

function renderUploadedFiles(state) {
  const files = state.scenario.uploadedFiles || [];
  if (!files.length) {
    return '<div class="empty-state">No files uploaded yet.</div>';
  }

  return `
    <div class="file-stack">
      ${files.map((file) => `
        <div class="file-row">
          <div>
            <strong>${escapeHtml(file.name)}</strong>
            <span>${formatKilobytes(file.size)}</span>
          </div>
          <button class="ghost-btn file-remove-btn" data-file-id="${escapeHtml(file.id)}" type="button">Remove</button>
        </div>
      `).join('')}
    </div>
  `;
}

function renderImportSummary(state) {
  const files = state.scenario.uploadedFiles || [];
  if (!files.length) return '';

  const timetable = buildWeeklyTimetableModel(files);
  const review = state.scenario.courseReview || {};
  const warningCount = (review.invalidFileCount || 0) + (review.reviewIssueCount || 0);
  const dateRange = formatImportDateRange(timetable.earliestDate, timetable.latestDate);

  return `
    <div class="import-summary">
      <div class="import-summary-head">
        <div>
          <div class="section-kicker">Import summary</div>
          <h4>Check what ScheduleAI found</h4>
        </div>
        <div class="import-trust-message ${warningCount ? 'attention' : ''}">
          ${warningCount
            ? `${warningCount} import warning${warningCount === 1 ? '' : 's'} to review`
            : 'No obvious import issues found.'}
        </div>
      </div>
      <div class="import-summary-grid">
        <div class="import-summary-item">
          <span class="metric-label">Files</span>
          <strong>${files.length}</strong>
        </div>
        <div class="import-summary-item">
          <span class="metric-label">Sessions</span>
          <strong>${timetable.totalSessions}</strong>
        </div>
        <div class="import-summary-item">
          <span class="metric-label">Groups</span>
          <strong>${(state.scenario.detectedCourses || []).length}</strong>
        </div>
        <div class="import-summary-item ${timetable.overlapCount ? 'attention' : ''}">
          <span class="metric-label">Overlaps</span>
          <strong>${timetable.overlapCount}</strong>
        </div>
        <div class="import-summary-item wide">
          <span class="metric-label">Date range</span>
          <strong>${escapeHtml(dateRange)}</strong>
        </div>
      </div>
    </div>
  `;
}

function renderDetectedCourses(state) {
  const groups = state.scenario.detectedCourses || [];
  if (!groups.length) {
    return '<div class="empty-state">Detected course groups will appear here after upload.</div>';
  }

  return `
    <div class="group-list">
      ${groups.map((group) => `
        <div class="group-card">
          <div class="section-kicker">Detected course</div>
          <h4>${escapeHtml(group.name)}</h4>
          <p>${group.optionCount} option${group.optionCount === 1 ? '' : 's'} &middot; ${group.totalSessions} sessions</p>
          <div class="group-option-list">
            ${group.options.map((option) => `
              <div class="group-option">
                <strong>${escapeHtml(option.optionCode ? `LV ${option.optionCode}` : option.fileName)}</strong>
                <span>${escapeHtml(option.fileName)} &middot; ${option.sessionCount} sessions</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderWeeklyTimetable(state) {
  return renderWeeklyTimetableCard(state.scenario.uploadedFiles || [], {
    kicker: 'Weekly timetable',
    title: 'See the uploaded sessions as a real schedule',
    emptyTitle: 'Your week board appears here',
    emptyDescription: 'Upload <code>.ics</code> files to turn imported sessions into a visual weekly schedule.',
    populatedDescription: (timetable) =>
      `${timetable.totalSessions} session${timetable.totalSessions === 1 ? '' : 's'} across ${timetable.activeDayCount} active day${timetable.activeDayCount === 1 ? '' : 's'}${timetable.overlapCount ? ` with ${timetable.overlapCount} overlap${timetable.overlapCount === 1 ? '' : 's'} to review` : ' with no detected overlaps'}.`
  });
}

function renderReviewedTimetable(state) {
  const includedFiles = getIncludedUploadedFiles(state);
  if (!includedFiles.length) {
    return `
      <div class="summary-card full">
        <div class="section-kicker">Reviewed timetable</div>
        <p>Include at least one option in the review workspace to preview the exact calendar the optimizer will evaluate.</p>
      </div>
    `;
  }

  return renderWeeklyTimetableCard(includedFiles, {
    kicker: 'Reviewed timetable',
    title: 'See exactly what the optimizer is evaluating',
    emptyTitle: 'No reviewed sessions yet',
    emptyDescription: 'Include at least one reviewed option to build the optimizer preview.',
    populatedDescription: (timetable) =>
      `${timetable.totalSessions} reviewed session${timetable.totalSessions === 1 ? '' : 's'} across ${timetable.activeDayCount} active day${timetable.activeDayCount === 1 ? '' : 's'}${timetable.overlapCount ? ` with ${timetable.overlapCount} overlap${timetable.overlapCount === 1 ? '' : 's'} still visible` : ' with no detected overlaps in the reviewed set'}.`
  });
}

function renderWeeklyTimetableCard(files, copy) {
  const timetable = buildWeeklyTimetableModel(files || []);
  if (!timetable.totalSessions) {
    return `
      <div class="weekly-board-card">
        <div class="section-kicker">${escapeHtml(copy.kicker)}</div>
        <h4>${escapeHtml(copy.emptyTitle)}</h4>
        <p>${copy.emptyDescription}</p>
      </div>
    `;
  }

  const hourRows = [];
  for (let minutes = timetable.startMinutes; minutes <= timetable.endMinutes; minutes += 60) {
    hourRows.push(minutes);
  }

  return `
    <div class="weekly-board-card">
      <div class="section-head weekly-board-head">
        <div>
          <div class="section-kicker">${escapeHtml(copy.kicker)}</div>
          <h4>${escapeHtml(copy.title)}</h4>
          <p>${copy.populatedDescription(timetable)}</p>
        </div>
        <div class="weekly-board-metrics">
          <div class="weekly-board-metric">
            <span class="metric-label">Range</span>
            <strong>${escapeHtml(formatMinutesAsTime(timetable.startMinutes))}-${escapeHtml(formatMinutesAsTime(timetable.endMinutes))}</strong>
          </div>
          <div class="weekly-board-metric">
            <span class="metric-label">Courses</span>
            <strong>${timetable.courseCount}</strong>
          </div>
          <div class="weekly-board-metric">
            <span class="metric-label">Options</span>
            <strong>${timetable.optionCount}</strong>
          </div>
        </div>
      </div>
      <div class="weekly-board-legend">
        <span class="weekly-legend-chip">Repeated classes show occurrence counts</span>
        <span class="weekly-legend-chip overlap">Side-by-side cards mean overlapping time blocks</span>
      </div>
      ${timetable.overlapSummaries.length ? `
        <div class="overlap-summary-list">
          ${timetable.overlapSummaries.map((summary) => `
            <div class="overlap-summary-item">
              <strong>${escapeHtml(summary.dayLabel)}</strong>
              <span>${escapeHtml(summary.timeLabel)} | ${escapeHtml(summary.courseLabel)}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="weekly-board-scroll">
        <div class="weekly-board-frame" style="--time-column-width: 74px; --day-column-width: 180px; --schedule-height: ${timetable.totalHeight}px;">
          <div class="weekly-time-column">
            <div class="weekly-time-spacer"></div>
            <div class="weekly-time-rail">
              ${hourRows.map((minutes) => `
                <div class="weekly-time-label" style="top:${toVerticalOffset(minutes, timetable.startMinutes, timetable.pxPerMinute)}px;">
                  ${escapeHtml(formatMinutesAsTime(minutes))}
                </div>
              `).join('')}
            </div>
          </div>
          <div class="weekly-days-grid">
            ${timetable.days.map((day) => `
              <section class="weekday-column ${day.events.length ? 'active' : 'quiet'}">
                <header class="weekday-head">
                  <strong>${escapeHtml(day.label)}</strong>
                  <span>${day.events.length ? `${day.events.length} block${day.events.length === 1 ? '' : 's'}` : 'No classes'}</span>
                </header>
                <div class="weekday-lane">
                  <div class="weekday-grid">
                    ${hourRows.map((minutes) => `
                      <div class="weekday-grid-line" style="top:${toVerticalOffset(minutes, timetable.startMinutes, timetable.pxPerMinute)}px;"></div>
                    `).join('')}
                  </div>
                  ${day.events.map((event) => `
                    <article
                      class="timetable-session ${event.exam ? 'exam' : ''} ${event.overlapSize > 1 ? 'overlap' : ''}"
                      style="top:${event.top}px;height:${event.height}px;left:${event.left}%;width:${event.width}%;--session-accent:${escapeHtml(event.accent)};--session-accent-soft:${escapeHtml(event.accentSoft)};"
                    >
                      <div class="timetable-session-time">${escapeHtml(event.start)}-${escapeHtml(event.end)}</div>
                      <strong>${escapeHtml(event.courseName)}</strong>
                      <span>${escapeHtml(event.optionLabel)}</span>
                      ${event.location ? `<span>${escapeHtml(event.location)}</span>` : ''}
                      <footer>
                        <span>${escapeHtml(event.occurrenceLabel)}</span>
                        ${event.dateRangeLabel ? `<span>${escapeHtml(event.dateRangeLabel)}</span>` : ''}
                      </footer>
                    </article>
                  `).join('')}
                </div>
              </section>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function getIncludedUploadedFiles(state) {
  const overrides = state.scenario.fileReviewOverrides || {};
  return (state.scenario.uploadedFiles || []).filter((file) => {
    const review = overrides[file.id] || {};
    return review.included !== false;
  });
}

function renderProReviewPanel(state) {
  const review = state.scenario.courseReview;
  if (!review || !review.files || !review.files.length) {
    return `
      <div class="summary-card full">
        <div class="section-kicker">Review workspace</div>
        <p>Upload <code>.ics</code> options first, then Pro will show detected courses, included options, and correction controls before optimization.</p>
      </div>
    `;
  }

  const activeGroups = review.groups ? review.groups.length : 0;

  return `
    <div class="review-card full">
      <div class="section-head">
        <div>
          <div class="section-kicker">Review workspace</div>
          <h2>Clean the import before optimization</h2>
        </div>
      </div>
      <p>
        The optimizer will only use the reviewed set below. Right now it has ${review.includedFileCount} included
        option${review.includedFileCount === 1 ? '' : 's'} across ${activeGroups} grouped
        course${activeGroups === 1 ? '' : 's'}.
      </p>
      <div class="review-summary-grid">
        <div class="review-summary-item">
          <span class="metric-label">Courses detected</span>
          <strong>${review.coursesDetected}</strong>
        </div>
        <div class="review-summary-item">
          <span class="metric-label">Included options</span>
          <strong>${review.includedFileCount}</strong>
          <small>${review.excludedFileCount ? `${review.excludedFileCount} excluded from the optimizer.` : 'Everything uploaded is currently included.'}</small>
        </div>
        <div class="review-summary-item">
          <span class="metric-label">Renamed groups</span>
          <strong>${review.overriddenFileCount}</strong>
          <small>${review.overriddenFileCount ? 'Some files were manually reassigned to a reviewed course name.' : 'No manual grouping changes yet.'}</small>
        </div>
        <div class="review-summary-item ${review.coursesNeedingReview ? 'attention' : ''}">
          <span class="metric-label">Needs review</span>
          <strong>${review.coursesNeedingReview}</strong>
          <small>${review.coursesNeedingReview ? `${review.reviewIssueCount} grouping signal${review.reviewIssueCount === 1 ? '' : 's'} to check.` : 'Grouping looks clean enough to continue.'}</small>
        </div>
        <div class="review-summary-item ${review.invalidFileCount ? 'attention' : ''}">
          <span class="metric-label">Import issues</span>
          <strong>${review.invalidFileCount || 0}</strong>
          <small>${review.invalidFileCount ? 'Some uploaded files could not be read as schedule options.' : 'Every uploaded file produced calendar sessions.'}</small>
        </div>
      </div>
      <div class="review-workspace">
        <div class="review-workspace-panel">
          <div class="section-kicker">Detected groups</div>
          <h3>How ScheduleAI grouped the options</h3>
          <div class="group-list">
            ${review.groups.length ? review.groups.map((group) => `
              <div class="group-card">
                <div class="section-kicker">Detected course</div>
                <h4>${escapeHtml(group.name)}</h4>
                <p>${group.optionCount} option${group.optionCount === 1 ? '' : 's'} &middot; ${group.totalSessions} sessions</p>
                ${group.warnings && group.warnings.length ? `
                  <div class="warning-row">
                    ${group.warnings.map((warning) => `<div class="warning-pill">${escapeHtml(warning)}</div>`).join('')}
                  </div>
                ` : ''}
                <div class="group-option-list">
                  ${group.options.map((option) => `
                    <div class="group-option">
                      <strong>${escapeHtml(option.optionCode ? `LV ${option.optionCode}` : option.fileName)}</strong>
                      <span>${escapeHtml(option.fileName)} &middot; ${option.sessionCount} sessions</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('') : '<div class="empty-state">No usable course groups were detected from the uploaded files yet.</div>'}
          </div>
        </div>
        <div class="review-workspace-panel">
          <div class="section-kicker">Imported options</div>
          <h3>Choose what the optimizer should consider</h3>
          <div class="review-file-grid">
            ${review.files.map((file) => `
              <div class="group-card review-file-card ${file.included ? '' : 'muted'} ${file.parseStatus === 'ok' ? '' : 'invalid'}">
                <div class="section-kicker">Imported option</div>
                <h4>${escapeHtml(file.fileName)}</h4>
                <p>${escapeHtml(file.optionCode ? `LV ${file.optionCode}` : 'No LV code')} &middot; ${file.sessionCount} session${file.sessionCount === 1 ? '' : 's'}</p>
                ${file.parseStatus === 'ok' ? `
                  <label class="review-checkbox">
                    <input class="course-review-include" data-file-id="${escapeHtml(file.fileId)}" type="checkbox" ${file.included ? 'checked' : ''}>
                    <span>Include this option in optimization</span>
                  </label>
                ` : `
                  <div class="import-error">
                    <strong>Import needs attention</strong>
                    <span>${escapeHtml(file.parseMessage)}</span>
                  </div>
                `}
                <div class="review-meta-row">
                  <strong>Detected course</strong>
                  <span>${escapeHtml(file.suggestedCourseName)}</span>
                </div>
                ${file.parseStatus === 'ok' ? `
                  <label class="review-input-label" for="review-group-${escapeHtml(file.fileId)}">
                    <strong>Reviewed group name</strong>
                    <span>Use this if two files belong to the same course but were split, or if one file was grouped incorrectly.</span>
                  </label>
                  <input
                    id="review-group-${escapeHtml(file.fileId)}"
                    class="text-input course-review-group"
                    data-file-id="${escapeHtml(file.fileId)}"
                    type="text"
                    value="${escapeHtml(file.overrideCourseName || '')}"
                    placeholder="${escapeHtml(file.suggestedCourseName)}"
                  >
                  <div class="review-reset-row">
                    <button class="ghost-btn course-review-reset" data-file-id="${escapeHtml(file.fileId)}" type="button">Use detected grouping</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildWeeklyTimetableModel(files) {
  const optimizerInput = buildOptimizerInputFromFiles(files || []);
  const options = optimizerInput.options || [];
  const groupedSessions = new Map();

  options.forEach((option) => {
    (option.sessions || []).forEach((session) => {
      const weekday = getMondayFirstWeekday(session.date);
      const startMinutes = toClockMinutes(session.start);
      const endMinutes = toClockMinutes(session.end);
      if (weekday === null || startMinutes === null || endMinutes === null || endMinutes <= startMinutes) return;

      const key = [
        option.id,
        weekday,
        session.start,
        session.end,
        normalizeKey(session.summary || ''),
        normalizeKey(session.location || ''),
        session.exam ? 'exam' : 'class'
      ].join('|');

      if (!groupedSessions.has(key)) {
        groupedSessions.set(key, {
          id: key,
          weekday,
          start: session.start,
          end: session.end,
          startMinutes,
          endMinutes,
          courseName: option.courseName || option.label || 'Course',
          optionLabel: option.optionCode ? `LV ${option.optionCode}` : (option.label || option.sourceFile || 'Imported option'),
          location: session.location || '',
          exam: !!session.exam,
          dates: [],
          accent: getSessionAccent(option.courseId || option.courseName || option.id),
          accentSoft: getSessionAccentSoft(option.courseId || option.courseName || option.id)
        });
      }

      groupedSessions.get(key).dates.push(session.date);
    });
  });

  const mergedEvents = Array.from(groupedSessions.values()).map((event) => {
    const dates = event.dates.slice().sort();
    return {
      ...event,
      dates,
      occurrenceCount: dates.length,
      occurrenceLabel: dates.length === 1 ? 'Single session' : `${dates.length} sessions`,
      dateRangeLabel: buildDateRangeLabel(dates)
    };
  });

  if (!mergedEvents.length) {
    return {
      totalSessions: 0,
      activeDayCount: 0,
      overlapCount: 0,
      overlapSummaries: [],
      courseCount: 0,
      optionCount: 0,
      earliestDate: '',
      latestDate: '',
      startMinutes: 8 * 60,
      endMinutes: 18 * 60,
      pxPerMinute: 1.25,
      totalHeight: (18 - 8) * 60 * 1.25,
      days: buildEmptyWeekdays()
    };
  }

  const minStart = Math.min(...mergedEvents.map((event) => event.startMinutes));
  const maxEnd = Math.max(...mergedEvents.map((event) => event.endMinutes));
  const startMinutes = Math.max(6 * 60, Math.floor(minStart / 60) * 60 - 60);
  const endMinutes = Math.min(23 * 60, Math.ceil(maxEnd / 60) * 60 + 60);
  const pxPerMinute = 1.2;
  const totalHeight = Math.max(520, (endMinutes - startMinutes) * pxPerMinute);
  const days = buildEmptyWeekdays();
  const overlapSummaries = [];

  mergedEvents.forEach((event) => {
    days[event.weekday].events.push(event);
  });

  let overlapCount = 0;
  days.forEach((day) => {
    const layout = layoutDayEvents(day.events, startMinutes, pxPerMinute, day.label);
    day.events = layout.events;
    overlapCount += layout.overlapCount;
    overlapSummaries.push(...layout.overlapSummaries);
  });

  return {
    totalSessions: mergedEvents.reduce((total, event) => total + event.occurrenceCount, 0),
    activeDayCount: days.filter((day) => day.events.length).length,
    overlapCount,
    overlapSummaries,
    courseCount: optimizerInput.courses.length,
    optionCount: options.length,
    earliestDate: mergedEvents.reduce((earliest, event) => {
      const firstDate = event.dates[0] || '';
      if (!firstDate) return earliest;
      return !earliest || firstDate < earliest ? firstDate : earliest;
    }, ''),
    latestDate: mergedEvents.reduce((latest, event) => {
      const lastDate = event.dates[event.dates.length - 1] || '';
      if (!lastDate) return latest;
      return !latest || lastDate > latest ? lastDate : latest;
    }, ''),
    startMinutes,
    endMinutes,
    pxPerMinute,
    totalHeight,
    days
  };
}

function buildEmptyWeekdays() {
  return [
    { label: 'Monday', events: [] },
    { label: 'Tuesday', events: [] },
    { label: 'Wednesday', events: [] },
    { label: 'Thursday', events: [] },
    { label: 'Friday', events: [] },
    { label: 'Saturday', events: [] },
    { label: 'Sunday', events: [] }
  ];
}

function layoutDayEvents(events, startMinutes, pxPerMinute, dayLabel) {
  if (!events.length) return { events: [], overlapCount: 0, overlapSummaries: [] };

  const sorted = events
    .map((event) => ({ ...event }))
    .sort((left, right) =>
      left.startMinutes - right.startMinutes ||
      left.endMinutes - right.endMinutes ||
      left.courseName.localeCompare(right.courseName)
    );

  const clusters = [];
  let cluster = [];
  let clusterEnd = -1;

  sorted.forEach((event) => {
    if (!cluster.length || event.startMinutes < clusterEnd) {
      cluster.push(event);
      clusterEnd = Math.max(clusterEnd, event.endMinutes);
      return;
    }

    clusters.push(cluster);
    cluster = [event];
    clusterEnd = event.endMinutes;
  });

  if (cluster.length) clusters.push(cluster);

  const laidOut = [];
  let overlapCount = 0;
  const overlapSummaries = [];

  clusters.forEach((clusterEvents) => {
    const lanes = [];
    clusterEvents.forEach((event) => {
      let assignedLane = 0;
      while (assignedLane < lanes.length && lanes[assignedLane] > event.startMinutes) {
        assignedLane += 1;
      }
      lanes[assignedLane] = event.endMinutes;
      event.laneIndex = assignedLane;
    });

    const laneCount = Math.max(1, lanes.length);
    if (laneCount > 1) {
      overlapCount += clusterEvents.length;
      overlapSummaries.push(buildOverlapSummary(clusterEvents, dayLabel));
    }

    clusterEvents.forEach((event) => {
      laidOut.push({
        ...event,
        overlapSize: laneCount,
        top: toVerticalOffset(event.startMinutes, startMinutes, pxPerMinute),
        height: Math.max(48, (event.endMinutes - event.startMinutes) * pxPerMinute),
        left: Number(((event.laneIndex / laneCount) * 100).toFixed(3)),
        width: Number((100 / laneCount).toFixed(3))
      });
    });
  });

  return { events: laidOut, overlapCount, overlapSummaries };
}

function buildOverlapSummary(clusterEvents, dayLabel) {
  const start = Math.min(...clusterEvents.map((event) => event.startMinutes));
  const end = Math.max(...clusterEvents.map((event) => event.endMinutes));
  const courses = Array.from(new Set(clusterEvents.map((event) => event.courseName)));
  const primaryCourses = courses.slice(0, 2).join(' + ');
  const moreCount = Math.max(0, courses.length - 2);

  return {
    dayLabel,
    timeLabel: `${formatMinutesAsTime(start)}-${formatMinutesAsTime(end)}`,
    courseLabel: moreCount ? `${primaryCourses} + ${moreCount} more` : primaryCourses
  };
}

function renderOptimizerResults(state) {
  const result = state.scenario.optimizerResult;
  if (!result) {
    return `
      <div class="summary-card full">
        <div class="section-kicker">Optimizer results</div>
        <p>Run the optimizer to see ranked schedules inside the new app structure.</p>
      </div>
    `;
  }

  if (!result.feasible || !result.solutions.length) {
    return `
      <div class="summary-card full">
        <div class="section-kicker">Optimizer results</div>
        <p>${escapeHtml(result.reason || 'No valid schedule found.')}</p>
      </div>
    `;
  }

  return `
    <div class="review-card full">
      <div class="section-head">
        <div>
          <div class="section-kicker">Optimizer results</div>
          <h2>Best schedule options</h2>
        </div>
      </div>
      ${renderDecisionGuide(result)}
      <div class="group-list">
        ${result.solutions.map((solution, index) => `
          <div class="group-card solution-card">
            <div class="solution-card-head">
              <div>
                <div class="section-kicker">Option ${index + 1}</div>
                <h4>${index === 0 ? 'Best match' : 'Alternative schedule'}</h4>
              </div>
              <div class="score-badge">Score ${solution.totalScore}</div>
            </div>
            ${renderSolutionHighlights(result.solutions, solution, index)}
            ${renderSolutionStats(solution)}
            ${renderMiniSchedule(solution)}
            <p>${solution.summary.totalCampusDays} campus days &middot; first class ${escapeHtml(solution.summary.earliestStart || 'None')} &middot; latest finish ${escapeHtml(solution.summary.latestEnd || 'None')}</p>
            ${renderExplanationBlock('Hard rules satisfied', solution.explanation?.hardRules, 'success-list')}
            ${renderExplanationBlock('Preference fit', solution.explanation?.preferenceMatches, 'neutral-list')}
            ${renderExplanationBlock('Tradeoffs', solution.explanation?.tradeoffs, 'tradeoff-list')}
            <div class="group-option-list">
              ${solution.selectedOptions.map((option) => `
                <div class="group-option">
                  <strong>${escapeHtml(option.courseName)}</strong>
                  <span>${escapeHtml(option.optionCode ? `LV ${option.optionCode}` : option.label)} &middot; ${escapeHtml(option.sourceFile || 'Imported option')}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderDecisionGuide(result) {
  const solutions = result.solutions || [];
  if (!solutions.length) return '';

  const best = solutions[0];

  return `
    <div class="decision-guide">
      <div class="decision-guide-head">
        <div>
          <div class="section-kicker">Decision guide</div>
          <h3>Compare tradeoffs at a glance</h3>
        </div>
        <p>${buildDecisionGuideSummary(result)}</p>
      </div>
      <div class="decision-grid">
        ${solutions.map((solution, index) => `
          <div class="decision-card ${index === 0 ? 'recommended' : ''}">
            <div class="decision-card-head">
              <strong>Option ${index + 1}</strong>
              <span>${index === 0 ? 'Recommended' : 'Alternative'}</span>
            </div>
            <div class="decision-badges">
              ${getSolutionHighlights(solutions, solution, index)
                .map((highlight) => `<div class="decision-badge">${escapeHtml(highlight)}</div>`)
                .join('')}
            </div>
            <div class="decision-metrics">
              <div class="decision-metric">
                <span>Campus days</span>
                <strong>${solution.summary.totalCampusDays}</strong>
              </div>
              <div class="decision-metric">
                <span>Starts</span>
                <strong>${escapeHtml(solution.summary.earliestStart || 'None')}</strong>
              </div>
              <div class="decision-metric">
                <span>Ends</span>
                <strong>${escapeHtml(solution.summary.latestEnd || 'None')}</strong>
              </div>
              <div class="decision-metric">
                <span>Gaps</span>
                <strong>${formatGapHours(solution.summary.totalGapMinutes || 0)}h</strong>
              </div>
            </div>
            <div class="decision-delta">
              ${index === 0 ? 'Baseline best score for the current rules.' : escapeHtml(buildDeltaSummary(solution, best))}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSolutionStats(solution) {
  return `
    <div class="solution-stats">
      <div class="solution-stat">
        <span>Campus days</span>
        <strong>${solution.summary.totalCampusDays}</strong>
      </div>
      <div class="solution-stat">
        <span>First class</span>
        <strong>${escapeHtml(solution.summary.earliestStart || 'None')}</strong>
      </div>
      <div class="solution-stat">
        <span>Latest finish</span>
        <strong>${escapeHtml(solution.summary.latestEnd || 'None')}</strong>
      </div>
      <div class="solution-stat">
        <span>Idle gaps</span>
        <strong>${Math.round((solution.summary.totalGapMinutes || 0) / 60 * 10) / 10}h</strong>
      </div>
    </div>
  `;
}

function renderSolutionHighlights(solutions, solution, index) {
  const highlights = getSolutionHighlights(solutions, solution, index);
  if (!highlights.length) return '';

  return `
    <div class="solution-highlights">
      ${highlights.map((highlight) => `<div class="solution-highlight">${escapeHtml(highlight)}</div>`).join('')}
    </div>
  `;
}

function renderMiniSchedule(solution) {
  const sessions = getSolutionSessions(solution);
  if (!sessions.length) {
    return '<div class="empty-state">No sessions to preview for this option.</div>';
  }

  const byDate = {};
  sessions.forEach((session) => {
    if (!byDate[session.date]) byDate[session.date] = [];
    byDate[session.date].push(session);
  });

  const dates = Object.keys(byDate).sort();
  const visibleDates = dates.slice(0, 6);
  const hiddenCount = Math.max(0, dates.length - visibleDates.length);

  return `
    <div class="mini-schedule">
      ${visibleDates.map((date) => `
        <div class="mini-day">
          <div class="mini-day-head">
            <strong>${escapeHtml(formatShortDate(date))}</strong>
            <span>${escapeHtml(formatWeekday(date))}</span>
          </div>
          <div class="mini-session-stack">
            ${byDate[date]
              .sort((left, right) => left.start.localeCompare(right.start))
              .map((session) => `
                <div class="mini-session ${session.exam ? 'exam' : ''}">
                  <strong>${escapeHtml(session.start)}-${escapeHtml(session.end)}</strong>
                  <span>${escapeHtml(session.courseName)}</span>
                </div>
              `).join('')}
          </div>
        </div>
      `).join('')}
      ${hiddenCount ? `<div class="mini-more">+ ${hiddenCount} more day${hiddenCount === 1 ? '' : 's'}</div>` : ''}
    </div>
  `;
}

function getSolutionSessions(solution) {
  return (solution.selectedOptions || []).flatMap((option) =>
    (option.sessions || []).map((session) => ({
      ...session,
      courseName: option.courseName || option.label || 'Course'
    }))
  );
}

function getMondayFirstWeekday(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return (date.getDay() + 6) % 7;
}

function formatShortDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return `${date.getDate()}.${date.getMonth() + 1}.`;
}

function buildDateRangeLabel(dates) {
  if (!dates || !dates.length) return '';
  if (dates.length === 1) return formatShortDate(dates[0]);
  return `${formatShortDate(dates[0])}-${formatShortDate(dates[dates.length - 1])}`;
}

function formatImportDateRange(earliestDate, latestDate) {
  if (!earliestDate || !latestDate) return 'Not available';
  if (earliestDate === latestDate) return formatShortDate(earliestDate);
  return `${formatShortDate(earliestDate)}-${formatShortDate(latestDate)}`;
}

function formatWeekday(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
}

function formatMinutesAsTime(minutes) {
  const safeMinutes = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(safeMinutes / 60);
  const remainder = safeMinutes % 60;
  return `${padClock(hours)}:${padClock(remainder)}`;
}

function padClock(value) {
  return value < 10 ? `0${value}` : String(value);
}

function toVerticalOffset(minutes, startMinutes, pxPerMinute) {
  return Math.max(0, Math.round((minutes - startMinutes) * pxPerMinute));
}

function normalizeKey(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function getSessionAccent(seed) {
  const hue = hashString(seed) % 360;
  return `hsl(${hue} 62% 46%)`;
}

function getSessionAccentSoft(seed) {
  const hue = hashString(seed) % 360;
  return `hsl(${hue} 84% 95%)`;
}

function hashString(value) {
  return Array.from(String(value || 'session')).reduce((hash, character) => {
    const next = (hash * 31) + character.charCodeAt(0);
    return next % 2147483647;
  }, 7);
}

function getSolutionHighlights(solutions, solution, index) {
  const highlights = [];
  const earliestStart = toClockMinutes(solution.summary.earliestStart);
  const latestEnd = toClockMinutes(solution.summary.latestEnd);
  const totalGapMinutes = solution.summary.totalGapMinutes || 0;
  const totalCampusDays = solution.summary.totalCampusDays;

  const earliestStarts = solutions.map((item) => toClockMinutes(item.summary.earliestStart)).filter((value) => value !== null);
  const latestEnds = solutions.map((item) => toClockMinutes(item.summary.latestEnd)).filter((value) => value !== null);
  const campusDays = solutions.map((item) => item.summary.totalCampusDays);
  const gapValues = solutions.map((item) => item.summary.totalGapMinutes || 0);

  if (index === 0) highlights.push('Best overall score');
  if (earliestStart !== null && earliestStart === Math.max(...earliestStarts)) highlights.push('Latest first class');
  if (latestEnd !== null && latestEnd === Math.min(...latestEnds)) highlights.push('Earliest finish');
  if (totalCampusDays === Math.min(...campusDays)) highlights.push('Fewest campus days');
  if (totalGapMinutes === Math.min(...gapValues)) highlights.push(totalGapMinutes === 0 ? 'No idle gaps' : 'Most compact between classes');

  if (!highlights.length) highlights.push('Balanced alternative');
  return highlights;
}

function buildDecisionGuideSummary(result) {
  const metadata = result.metadata || {};
  const details = [];

  if (metadata.feasibleCount) details.push(`${metadata.feasibleCount} feasible schedules found`);
  if (metadata.blockedOptionCount) details.push(`${metadata.blockedOptionCount} options removed by constraints`);
  if (metadata.exploredStates) details.push(`${metadata.exploredStates} scenarios checked`);

  return details.join(' | ') || 'Top schedules ranked by conflicts, timing, and layout fit.';
}

function buildDeltaSummary(solution, best) {
  const deltas = [];
  const campusDayDelta = solution.summary.totalCampusDays - best.summary.totalCampusDays;
  const gapDelta = (solution.summary.totalGapMinutes || 0) - (best.summary.totalGapMinutes || 0);
  const startDelta = diffClockMinutes(solution.summary.earliestStart, best.summary.earliestStart);
  const endDelta = diffClockMinutes(solution.summary.latestEnd, best.summary.latestEnd);

  if (campusDayDelta) {
    deltas.push(`${campusDayDelta > 0 ? '+' : ''}${campusDayDelta} campus day${Math.abs(campusDayDelta) === 1 ? '' : 's'}`);
  }
  if (gapDelta) {
    deltas.push(`${gapDelta > 0 ? '+' : '-'}${formatGapHours(Math.abs(gapDelta))}h gaps`);
  }
  if (startDelta) {
    deltas.push(startDelta > 0 ? `starts ${formatMinutes(startDelta)} later` : `starts ${formatMinutes(Math.abs(startDelta))} earlier`);
  }
  if (endDelta) {
    deltas.push(endDelta > 0 ? `ends ${formatMinutes(endDelta)} later` : `ends ${formatMinutes(Math.abs(endDelta))} earlier`);
  }

  return deltas.join(' | ') || 'Very close to the recommended option.';
}

function renderExplanationBlock(title, items, className) {
  if (!items || !items.length) return '';

  return `
    <div class="explanation-block">
      <div class="explanation-title">${escapeHtml(title)}</div>
      <div class="${escapeHtml(className)}">
        ${items.map((item) => `<div class="explanation-item">${escapeHtml(item)}</div>`).join('')}
      </div>
    </div>
  `;
}

function formatKilobytes(size) {
  return `${((size || 0) / 1024).toFixed(1)} KB`;
}

function toClockMinutes(value) {
  const match = String(value || '').match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function diffClockMinutes(left, right) {
  const leftMinutes = toClockMinutes(left);
  const rightMinutes = toClockMinutes(right);
  if (leftMinutes === null || rightMinutes === null) return 0;
  return leftMinutes - rightMinutes;
}

function formatGapHours(minutes) {
  return (Math.round((minutes / 60) * 10) / 10).toFixed(1);
}

function formatMinutes(minutes) {
  if (!minutes) return '0m';
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder}m`;
}

function renderAuthDialog() {
  return `
    <div class="dialog-backdrop">
      <div class="dialog-card">
        <div class="section-kicker">Prototype auth</div>
        <h3>Unlock ScheduleAI Pro</h3>
        <form id="auth-form" class="dialog-form">
          <label>
            Name
            <input class="text-input" type="text" name="name" placeholder="Your name">
          </label>
          <label>
            Email
            <input class="text-input" type="email" name="email" placeholder="you@student.edu" required>
          </label>
          <div class="dialog-actions">
            <button class="ghost-btn" id="auth-cancel-btn" type="button">Cancel</button>
            <button class="primary-btn" type="submit">Continue</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

