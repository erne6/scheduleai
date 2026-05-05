function repairCommonMojibake(text) {
  if (!/[\u00C3\u00C2\u00E2]/.test(text) || typeof TextDecoder === 'undefined') return text;

  try {
    const bytes = Uint8Array.from(Array.from(text), (character) => character.charCodeAt(0) & 0xff);
    const repaired = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return repaired || text;
  } catch {
    return text;
  }
}

function normalizeImportedText(value) {
  const text = String(value || '').trim();
  if (!text) return '';

  return repairCommonMojibake(text)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCourseName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\b(group|gruppe|option|alt|alternative|section)\b.*$/i, '')
    .trim();
}

function stripFileExtension(name) {
  return String(name || '').replace(/\.[^.]+$/, '');
}

function pad2(number) {
  return number < 10 ? `0${number}` : String(number);
}

function formatDateParts(date) {
  return {
    date: `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`,
    time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  };
}

function parseICalDateTimeValue(rawValue) {
  const value = String(rawValue || '').trim();
  const match = value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if (!match) return null;

  const [, year, month, day, hour, minute, second = '00', utcMarker] = match;

  if (utcMarker) {
    const utcDate = new Date(Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    ));
    if (Number.isNaN(utcDate.getTime())) return null;
    return formatDateParts(utcDate);
  }

  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`
  };
}

function extractCalendarName(raw) {
  const text = String(raw || '')
    .replace(/\r\n /g, '')
    .replace(/\r\n\t/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
  const match = text.match(/^X-WR-CALNAME:(.+)$/m);
  return match ? normalizeImportedText(match[1]) : '';
}

function extractLvNumber(text) {
  const match = String(text || '').match(/LV-Nr:\s*([0-9A-Za-z-]+)/i);
  return match ? normalizeImportedText(match[1]) : '';
}

function parseCourseIdentity(calendarName, eventSummary, fallbackName) {
  const normalizedCalendar = normalizeImportedText(calendarName);
  const normalizedSummary = normalizeImportedText(eventSummary);
  const optionCode = extractLvNumber(normalizedSummary) || extractLvNumber(normalizedCalendar);
  let title = '';

  const summaryMatch = normalizedSummary.match(/^(.*?)\s*\(LV-Nr:\s*[0-9A-Za-z-]+\)/i);
  if (summaryMatch) title = normalizeImportedText(summaryMatch[1]);

  if (!title && normalizedCalendar) {
    title = normalizeImportedText(normalizedCalendar.replace(/^\s*[0-9A-Za-z-]+\s*-\s*/, ''));
  }

  if (!title) title = normalizeImportedText(stripFileExtension(fallbackName) || 'Imported course');

  return {
    courseTitle: title,
    optionCode,
    calendarName: normalizedCalendar
  };
}

function normalizeCalendarText(raw) {
  return String(raw || '')
    .replace(/\r\n /g, '')
    .replace(/\r\n\t/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
}

function parseICS(raw) {
  const text = normalizeCalendarText(raw);
  const events = [];
  const blocks = text.split('BEGIN:VEVENT');
  blocks.shift();

  blocks.forEach((block) => {
    function get(key) {
      const lines = block.split('\n');
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        if (line.indexOf(`${key}:`) === 0 || line.indexOf(`${key};`) === 0) {
          const separatorIndex = line.indexOf(':');
          return separatorIndex >= 0 ? line.substring(separatorIndex + 1).trim() : '';
        }
      }
      return '';
    }

    const rawStart = get('DTSTART');
    const rawEnd = get('DTEND');
    const summary = normalizeImportedText(get('SUMMARY').replace(/\\,/g, ',').replace(/\\;/g, ';'));
    const location = normalizeImportedText(get('LOCATION').replace(/\\,/g, ','));
    const description = normalizeImportedText(get('DESCRIPTION'));

    if (!rawStart || !summary) return;

    const parsedStart = parseICalDateTimeValue(rawStart);
    if (!parsedStart) return;

    const parsedEnd = parseICalDateTimeValue(rawEnd) || {
      date: parsedStart.date,
      time: parsedStart.time
    };

    events.push({
      summary,
      date: parsedStart.date,
      startDate: parsedStart.date,
      endDate: parsedEnd.date,
      start: parsedStart.time,
      end: parsedEnd.time,
      location,
      exam: /pr(?:u|\u00FC)f|exam|klausur/i.test(`${summary} ${description}`)
    });
  });

  return events;
}

function inferCourseIdentity(file, parsedEvents) {
  const primarySummary = parsedEvents.length ? parsedEvents[0].summary : '';
  const calendarName = extractCalendarName(file.content);
  return parseCourseIdentity(calendarName, primarySummary, file.name);
}

function normalizeReviewState(reviewState) {
  return reviewState && typeof reviewState === 'object' ? reviewState : {};
}

function buildReviewedFileEntries(files, reviewState = {}) {
  const normalizedReviewState = normalizeReviewState(reviewState);
  const entries = [];

  files.forEach((file, fileIndex) => {
    const parsedEvents = parseICS(file.content);
    if (!parsedEvents.length) return;

    const identity = inferCourseIdentity(file, parsedEvents);
    const suggestedCourseName = identity.courseTitle || normalizeImportedText(stripFileExtension(file.name));
    const review = normalizedReviewState[file.id] || {};
    const overrideCourseName = normalizeImportedText(review.overrideCourseName || '');
    const assignedCourseName = overrideCourseName || suggestedCourseName;
    const assignedCourseKey = normalizeCourseName(assignedCourseName) || `course-${fileIndex + 1}`;

    entries.push({
      fileId: file.id,
      fileName: file.name,
      fileSize: file.size,
      included: review.included !== false,
      overrideCourseName,
      suggestedCourseName,
      assignedCourseName,
      assignedCourseKey,
      optionCode: identity.optionCode || '',
      sessionCount: parsedEvents.length,
      parsedEvents,
      sourceFile: file
    });
  });

  return entries;
}

function buildImportedFileReviewSummaries(files, reviewState = {}) {
  const normalizedReviewState = normalizeReviewState(reviewState);

  return files.map((file) => {
    const parsedEvents = parseICS(file.content);
    const review = normalizedReviewState[file.id] || {};

    if (!parsedEvents.length) {
      return {
        fileId: file.id,
        fileName: file.name,
        included: false,
        suggestedCourseName: normalizeImportedText(stripFileExtension(file.name)) || 'Imported course',
        assignedCourseName: '',
        overrideCourseName: '',
        optionCode: '',
        sessionCount: 0,
        parseStatus: 'error',
        parseMessage: 'No calendar events with a valid title and start time were found.'
      };
    }

    const identity = inferCourseIdentity(file, parsedEvents);
    const suggestedCourseName = identity.courseTitle || normalizeImportedText(stripFileExtension(file.name));
    const overrideCourseName = normalizeImportedText(review.overrideCourseName || '');

    return {
      fileId: file.id,
      fileName: file.name,
      included: review.included !== false,
      suggestedCourseName,
      assignedCourseName: overrideCourseName || suggestedCourseName,
      overrideCourseName,
      optionCode: identity.optionCode || '',
      sessionCount: parsedEvents.length,
      parseStatus: 'ok',
      parseMessage: ''
    };
  });
}

function buildCourseGroupsFromEntries(entries) {
  const buckets = {};
  const order = [];

  entries.forEach((entry, entryIndex) => {
    if (!entry.included) return;
    const groupName = entry.assignedCourseName;
    const groupKey = entry.assignedCourseKey || `course-${entryIndex + 1}`;

    if (!buckets[groupKey]) {
      buckets[groupKey] = {
        id: `course-${groupKey.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || entryIndex + 1}`,
        name: groupName,
        optionCount: 0,
        totalSessions: 0,
        options: []
      };
      order.push(groupKey);
    }

    buckets[groupKey].optionCount += 1;
    buckets[groupKey].totalSessions += entry.sessionCount;
    buckets[groupKey].options.push({
      id: entry.fileId,
      fileName: entry.fileName,
      optionCode: entry.optionCode || '',
      sessionCount: entry.sessionCount,
      included: entry.included,
      overrideCourseName: entry.overrideCourseName
    });
  });

  return order.map((key) => buckets[key]);
}

export function buildDetectedCourseGroups(files, reviewState = {}) {
  return buildCourseGroupsFromEntries(buildReviewedFileEntries(files, reviewState));
}

function buildDateTime(dateStr, timeStr) {
  return `${dateStr}T${timeStr}:00`;
}

function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

function sessionsOverlap(leftSession, rightSession) {
  return intervalsOverlap(
    leftSession.startDateTime,
    leftSession.endDateTime,
    rightSession.startDateTime,
    rightSession.endDateTime
  );
}

export function buildOptimizerInputFromFiles(files, reviewState = {}) {
  const courseBuckets = {};
  const courseOrder = [];
  const options = [];
  const optionIndex = {};
  const conflictPairs = [];
  const dateBounds = [];
  const entries = buildReviewedFileEntries(files, reviewState).filter((entry) => entry.included);

  entries.forEach((entry, fileIndex) => {
    const courseName = entry.assignedCourseName;
    const courseKey = entry.assignedCourseKey || `course-${fileIndex + 1}`;

    if (!courseBuckets[courseKey]) {
      courseBuckets[courseKey] = {
        id: `course-${courseKey.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fileIndex + 1}`,
        name: courseName,
        options: []
      };
      courseOrder.push(courseKey);
    }

    const course = courseBuckets[courseKey];
    const optionId = `${course.id}-option-${course.options.length + 1}`;
    const option = {
      id: optionId,
      courseId: course.id,
      courseName: course.name,
      optionCode: entry.optionCode || '',
      label: entry.optionCode ? `LV ${entry.optionCode}` : normalizeImportedText(stripFileExtension(entry.fileName)),
      sourceFileId: entry.fileId,
      sourceFile: entry.fileName,
      sessions: entry.parsedEvents.map((event, sessionIndex) => ({
        id: `${optionId}-session-${sessionIndex + 1}`,
        summary: event.summary,
        date: event.date,
        startDate: event.startDate || event.date,
        endDate: event.endDate || event.date,
        start: event.start,
        end: event.end,
        location: event.location,
        exam: !!event.exam,
        startDateTime: buildDateTime(event.startDate || event.date, event.start),
        endDateTime: buildDateTime(event.endDate || event.date, event.end)
      }))
    };

    course.options.push(option);
    options.push(option);
    optionIndex[option.id] = option;
    option.sessions.forEach((session) => {
      dateBounds.push(session.startDateTime, session.endDateTime);
    });
  });

  for (let i = 0; i < options.length; i += 1) {
    for (let j = i + 1; j < options.length; j += 1) {
      const left = options[i];
      const right = options[j];
      if (left.courseId === right.courseId) continue;

      const hasConflict = left.sessions.some((leftSession) =>
        right.sessions.some((rightSession) => sessionsOverlap(leftSession, rightSession))
      );

      if (hasConflict) {
        conflictPairs.push({
          leftOptionId: left.id,
          rightOptionId: right.id
        });
      }
    }
  }

  dateBounds.sort();

  return {
    courses: courseOrder.map((key) => courseBuckets[key]),
    options,
    optionIndex,
    conflictPairs,
    blockedOptionIds: [],
    hardBlocks: [],
    preferences: {
      avoidBefore: '',
      avoidAfter: '',
      avoidDays: [],
      preferFreeDays: [],
      minimizeCampusDays: false,
      preferCompactDays: false
    },
    metadata: {
      semesterStart: dateBounds.length ? String(dateBounds[0]).slice(0, 10) : null,
      semesterEnd: dateBounds.length ? String(dateBounds[dateBounds.length - 1]).slice(0, 10) : null,
      uploadedFileCount: files.length,
      includedFileCount: entries.length
    }
  };
}

function tokenizeCourseName(name) {
  return normalizeCourseName(name)
    .split(' ')
    .filter((token) => token.length > 2);
}

function areCourseNamesLikelySame(leftName, rightName) {
  const leftTokens = tokenizeCourseName(leftName);
  const rightTokens = tokenizeCourseName(rightName);
  if (!leftTokens.length || !rightTokens.length) return false;

  let shared = 0;
  leftTokens.forEach((token) => {
    if (rightTokens.includes(token)) shared += 1;
  });

  const overlapRatio = shared / Math.max(leftTokens.length, rightTokens.length);
  const leftJoined = leftTokens.join(' ');
  const rightJoined = rightTokens.join(' ');

  if (leftJoined && rightJoined && (leftJoined.includes(rightJoined) || rightJoined.includes(leftJoined))) {
    return true;
  }

  return shared >= 2 && overlapRatio >= 0.8;
}

function buildReviewWarnings(group) {
  const warnings = [];
  const seenCodes = new Set();
  let duplicateCode = false;
  let missingCode = false;

  group.options.forEach((option) => {
    if (!option.optionCode) missingCode = true;
    if (option.optionCode) {
      if (seenCodes.has(option.optionCode)) duplicateCode = true;
      seenCodes.add(option.optionCode);
    }
  });

  if (group.optionCount === 1) warnings.push('Only one option detected');
  if (missingCode) warnings.push('Missing LV code');
  if (duplicateCode) warnings.push('Duplicate LV code');

  return warnings;
}

function buildSplitWarnings(groups) {
  const warningMap = {};
  groups.forEach((group) => {
    warningMap[group.id] = [];
  });

  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      const left = groups[i];
      const right = groups[j];
      if (!areCourseNamesLikelySame(left.name, right.name)) continue;
      warningMap[left.id].push(`Possibly split from ${right.name}`);
      warningMap[right.id].push(`Possibly split from ${left.name}`);
    }
  }

  return warningMap;
}

function buildCourseReviewFromGroups(groups) {
  const splitWarnings = buildSplitWarnings(groups);
  let coursesNeedingReview = 0;
  let reviewIssueCount = 0;

  const reviewedGroups = groups.map((group) => {
    const warnings = buildReviewWarnings(group).concat(splitWarnings[group.id] || []);
    if (warnings.length) {
      coursesNeedingReview += 1;
      reviewIssueCount += warnings.length;
    }
    return {
      ...group,
      warnings
    };
  });

  return {
    coursesDetected: groups.length,
    optionsFound: groups.reduce((total, group) => total + group.optionCount, 0),
    coursesNeedingReview,
    reviewIssueCount,
    groups: reviewedGroups
  };
}

export function buildCourseReview(filesOrGroups, reviewState = {}) {
  if (!Array.isArray(filesOrGroups) || !filesOrGroups.length) {
    return {
      coursesDetected: 0,
      optionsFound: 0,
      coursesNeedingReview: 0,
      reviewIssueCount: 0,
      groups: [],
      files: [],
      includedFileCount: 0,
      excludedFileCount: 0,
      invalidFileCount: 0,
      overriddenFileCount: 0
    };
  }

  if (filesOrGroups[0] && Array.isArray(filesOrGroups[0].options) && !Object.prototype.hasOwnProperty.call(filesOrGroups[0], 'content')) {
    return buildCourseReviewFromGroups(filesOrGroups);
  }

  const reviewedFiles = buildReviewedFileEntries(filesOrGroups, reviewState);
  const fileSummaries = buildImportedFileReviewSummaries(filesOrGroups, reviewState);
  const groups = buildCourseGroupsFromEntries(reviewedFiles);
  const summary = buildCourseReviewFromGroups(groups);
  const includedFileCount = reviewedFiles.filter((entry) => entry.included).length;
  const excludedFileCount = reviewedFiles.length - includedFileCount;
  const invalidFileCount = fileSummaries.filter((entry) => entry.parseStatus !== 'ok').length;
  const overriddenFileCount = reviewedFiles.filter((entry) => !!entry.overrideCourseName).length;

  return {
    ...summary,
    files: fileSummaries,
    includedFileCount,
    excludedFileCount,
    invalidFileCount,
    overriddenFileCount
  };
}
