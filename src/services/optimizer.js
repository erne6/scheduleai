function parseClockToMinutes(value) {
  const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function normalizeClock(value, fallbackMinute = '00') {
  const match = String(value || '').trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!match) return '';

  let hour = Number(match[1]);
  const minute = match[2] || fallbackMinute;
  const meridiem = match[3];

  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;
  if (hour > 23 || Number(minute) > 59) return '';

  return `${String(hour).padStart(2, '0')}:${minute}`;
}

function normalizeTimePhrase(value, fallbackMinute = '00') {
  const normalized = String(value || '').trim().toLowerCase();
  if (!normalized) return '';
  if (normalized === 'noon') return '12:00';
  if (normalized === 'midnight') return '00:00';
  return normalizeClock(normalized, fallbackMinute);
}

function getDayIndexFromDateString(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const day = date.getDay();
  return (day + 6) % 7;
}

function buildConflictLookup(conflictPairs) {
  const lookup = {};
  (conflictPairs || []).forEach((pair) => {
    if (!lookup[pair.leftOptionId]) lookup[pair.leftOptionId] = {};
    if (!lookup[pair.rightOptionId]) lookup[pair.rightOptionId] = {};
    lookup[pair.leftOptionId][pair.rightOptionId] = true;
    lookup[pair.rightOptionId][pair.leftOptionId] = true;
  });
  return lookup;
}

function buildDateTime(date, time) {
  return `${date}T${time}:00`;
}

function expandRecurringHardBlock(block, semesterStart, semesterEnd) {
  if (!semesterStart || !semesterEnd) return [];
  const expanded = [];
  const cursor = new Date(`${semesterStart}T00:00:00`);
  const end = new Date(`${semesterEnd}T00:00:00`);

  while (cursor <= end) {
    const dayIndex = (cursor.getDay() + 6) % 7;
    if (dayIndex === Number(block.dayOfWeek)) {
      const date = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      expanded.push({
        id: `${block.id}-${date}`,
        start: buildDateTime(date, block.startTime),
        end: buildDateTime(date, block.endTime)
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return expanded;
}

function expandHardBlocks(hardBlocks, semesterStart, semesterEnd) {
  let expanded = [];
  (hardBlocks || []).forEach((block) => {
    if (block.type === 'recurring') {
      expanded = expanded.concat(expandRecurringHardBlock(block, semesterStart, semesterEnd));
    }
  });
  return expanded;
}

function sessionOverlapsHardBlock(session, block) {
  return session.startDateTime < block.end && block.start < session.endDateTime;
}

function findBlockedOptionIds(options, expandedHardBlocks) {
  const blocked = {};
  options.forEach((option) => {
    const violates = option.sessions.some((session) =>
      expandedHardBlocks.some((block) => sessionOverlapsHardBlock(session, block))
    );
    if (violates) blocked[option.id] = true;
  });
  return Object.keys(blocked);
}

function buildOptionPenalty(option, preferences) {
  const avoidBeforeMin = parseClockToMinutes(preferences.avoidBefore);
  const avoidAfterMin = parseClockToMinutes(preferences.avoidAfter);
  const avoidDays = {};
  const preferFreeDays = {};

  (preferences.avoidDays || []).forEach((dayIndex) => { avoidDays[dayIndex] = true; });
  (preferences.preferFreeDays || []).forEach((dayIndex) => { preferFreeDays[dayIndex] = true; });

  return option.sessions.reduce((total, session) => {
    const startMin = parseClockToMinutes(session.start);
    const endMin = parseClockToMinutes(session.end);
    const dayIndex = getDayIndexFromDateString(session.date);

    if (avoidBeforeMin !== null && startMin !== null && startMin < avoidBeforeMin) {
      total += Math.ceil((avoidBeforeMin - startMin) / 30) * 12;
    }
    if (avoidAfterMin !== null && endMin !== null && endMin > avoidAfterMin) {
      total += Math.ceil((endMin - avoidAfterMin) / 30) * 12;
    }
    if (avoidDays[dayIndex]) total += 40;
    if (preferFreeDays[dayIndex]) total += 55;
    return total;
  }, 0);
}

function scoreSelectedSchedule(model, selectedOptions, selectedOptionIds, basePenaltyTotal) {
  const eventsByDate = {};
  let totalGapMinutes = 0;
  let earliestStart = null;
  let latestEnd = null;

  selectedOptions.forEach((option) => {
    option.sessions.forEach((session) => {
      if (!eventsByDate[session.date]) eventsByDate[session.date] = [];
      eventsByDate[session.date].push(session);
      if (earliestStart === null || parseClockToMinutes(session.start) < earliestStart) {
        earliestStart = parseClockToMinutes(session.start);
      }
      if (latestEnd === null || parseClockToMinutes(session.end) > latestEnd) {
        latestEnd = parseClockToMinutes(session.end);
      }
    });
  });

  Object.keys(eventsByDate).forEach((dateKey) => {
    const sessions = eventsByDate[dateKey].slice().sort((a, b) => a.startDateTime.localeCompare(b.startDateTime));
    for (let index = 1; index < sessions.length; index += 1) {
      const gap = parseClockToMinutes(sessions[index].start) - parseClockToMinutes(sessions[index - 1].end);
      if (gap > 0) totalGapMinutes += gap;
    }
  });

  const totalCampusDays = Object.keys(eventsByDate).length;
  let layoutPenalty = 0;
  if (model.preferences.minimizeCampusDays) layoutPenalty += totalCampusDays * 8;
  if (model.preferences.preferCompactDays) layoutPenalty += Math.round(totalGapMinutes / 20);

  return {
    selectedOptionIds: selectedOptionIds.slice(),
    selectedOptions: selectedOptions.slice(),
    totalScore: basePenaltyTotal + layoutPenalty,
    basePenalty: basePenaltyTotal,
    layoutPenalty,
    summary: {
      totalCampusDays,
      totalGapMinutes,
      earliestStart: earliestStart === null ? null : `${String(Math.floor(earliestStart / 60)).padStart(2, '0')}:${String(earliestStart % 60).padStart(2, '0')}`,
      latestEnd: latestEnd === null ? null : `${String(Math.floor(latestEnd / 60)).padStart(2, '0')}:${String(latestEnd % 60).padStart(2, '0')}`
    }
  };
}

function formatDayName(dayIndex) {
  return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][dayIndex] || 'Unknown day';
}

function getDayIndexFromName(dayName) {
  const normalized = String(dayName || '').toLowerCase().replace(/[^a-z]/g, '');
  const aliases = {
    monday: 0,
    mondays: 0,
    mon: 0,
    tuesday: 1,
    tuesdays: 1,
    tue: 1,
    tues: 1,
    wednesday: 2,
    wednesdays: 2,
    wed: 2,
    weds: 2,
    thursday: 3,
    thursdays: 3,
    thu: 3,
    thur: 3,
    thurs: 3,
    friday: 4,
    fridays: 4,
    fri: 4,
    saturday: 5,
    saturdays: 5,
    sat: 5,
    sunday: 6,
    sundays: 6,
    sun: 6
  };

  return Object.prototype.hasOwnProperty.call(aliases, normalized) ? aliases[normalized] : -1;
}

function addUniqueDay(dayIndexes, dayIndex) {
  if (dayIndex >= 0 && !dayIndexes.includes(dayIndex)) dayIndexes.push(dayIndex);
}

function extractDayIndexesFromText(text) {
  const dayIndexes = [];
  const normalized = String(text || '').toLowerCase();
  if (!normalized) return dayIndexes;

  if (/\bweekdays\b/.test(normalized)) {
    [0, 1, 2, 3, 4].forEach((dayIndex) => addUniqueDay(dayIndexes, dayIndex));
  }
  if (/\bweekends\b/.test(normalized)) {
    [5, 6].forEach((dayIndex) => addUniqueDay(dayIndexes, dayIndex));
  }

  const dayPattern = /\b(mon(?:day)?s?|tue(?:s|sday)?s?|wed(?:nesday)?s?|thu(?:r|rs|rsday)?s?|fri(?:day)?s?|sat(?:urday)?s?|sun(?:day)?s?)\b/g;
  let match = dayPattern.exec(normalized);
  while (match) {
    addUniqueDay(dayIndexes, getDayIndexFromName(match[1]));
    match = dayPattern.exec(normalized);
  }

  return dayIndexes.sort((left, right) => left - right);
}

function collectPreferenceDays(text, patterns) {
  const collected = [];

  patterns.forEach((pattern) => {
    const regex = new RegExp(pattern, 'g');
    let match = regex.exec(text);
    while (match) {
      extractDayIndexesFromText(match[1]).forEach((dayIndex) => addUniqueDay(collected, dayIndex));
      match = regex.exec(text);
    }
  });

  return collected.sort((left, right) => left - right);
}

function formatDayList(dayIndexes) {
  if (!dayIndexes || !dayIndexes.length) return '';
  return dayIndexes.map((dayIndex) => formatDayName(dayIndex)).join(', ');
}

function summarizeHardBlocks(hardBlocks) {
  return (hardBlocks || [])
    .map((block) => `${formatDayName(block.dayOfWeek)} ${block.startTime}-${block.endTime}`);
}

function collectUsedDayIndexes(selectedOptions) {
  const usedDays = {};
  selectedOptions.forEach((option) => {
    option.sessions.forEach((session) => {
      usedDays[getDayIndexFromDateString(session.date)] = true;
    });
  });
  return Object.keys(usedDays).map(Number);
}

function buildSolutionExplanations(model, solution) {
  const hardRules = [];
  const preferenceMatches = [];
  const tradeoffs = [];
  const usedDays = collectUsedDayIndexes(solution.selectedOptions);
  const usedDaysLookup = {};

  usedDays.forEach((dayIndex) => {
    usedDaysLookup[dayIndex] = true;
  });

  hardRules.push('No timetable overlaps between the selected course options.');

  if ((model.hardBlocks || []).length) {
    const blockedSummary = summarizeHardBlocks(model.hardBlocks).slice(0, 3).join(', ');
    hardRules.push(
      blockedSummary
        ? `Blocked commitments were respected, including ${blockedSummary}.`
        : 'Blocked commitments were respected.'
    );
  }

  if (model.preferences.avoidBefore) {
    if (!solution.summary.earliestStart || solution.summary.earliestStart >= model.preferences.avoidBefore) {
      preferenceMatches.push(`No class starts before ${model.preferences.avoidBefore}.`);
    } else {
      tradeoffs.push(`At least one class still starts before ${model.preferences.avoidBefore}.`);
    }
  }

  if (model.preferences.avoidAfter) {
    if (!solution.summary.latestEnd || solution.summary.latestEnd <= model.preferences.avoidAfter) {
      preferenceMatches.push(`No class ends after ${model.preferences.avoidAfter}.`);
    } else {
      tradeoffs.push(`At least one class still ends after ${model.preferences.avoidAfter}.`);
    }
  }

  if ((model.preferences.avoidDays || []).length) {
    const violatedAvoidDays = model.preferences.avoidDays.filter((dayIndex) => usedDaysLookup[dayIndex]);
    if (!violatedAvoidDays.length) {
      preferenceMatches.push(`Classes avoid ${formatDayList(model.preferences.avoidDays)}.`);
    } else {
      tradeoffs.push(`Classes still use ${formatDayList(violatedAvoidDays)}.`);
    }
  }

  if ((model.preferences.preferFreeDays || []).length) {
    const keptFree = model.preferences.preferFreeDays.filter((dayIndex) => !usedDaysLookup[dayIndex]);
    const usedPreferred = model.preferences.preferFreeDays.filter((dayIndex) => usedDaysLookup[dayIndex]);

    if (keptFree.length) {
      preferenceMatches.push(`Kept ${formatDayList(keptFree)} free.`);
    }
    if (usedPreferred.length) {
      tradeoffs.push(`${formatDayList(usedPreferred)} could not stay completely free.`);
    }
  }

  if (model.preferences.minimizeCampusDays) {
    preferenceMatches.push(`This option uses ${solution.summary.totalCampusDays} campus day${solution.summary.totalCampusDays === 1 ? '' : 's'}.`);
  }

  if (model.preferences.preferCompactDays) {
    if (solution.summary.totalGapMinutes === 0) {
      preferenceMatches.push('Classes are fully compact with no idle gaps between sessions.');
    } else {
      preferenceMatches.push(`Total idle time between classes is ${solution.summary.totalGapMinutes} minutes.`);
    }
  }

  if (!preferenceMatches.length) {
    preferenceMatches.push('This result is ranked mainly by conflict-free feasibility because no extra soft preferences were detected.');
  }

  if (!tradeoffs.length && solution.basePenalty === 0) {
    tradeoffs.push('No soft-preference penalties were needed for this schedule.');
  }

  return {
    hardRules,
    preferenceMatches,
    tradeoffs
  };
}

export function solveOptimizer(model, limit = 5) {
  if (!model || !Array.isArray(model.courses) || !model.courses.length) {
    return {
      feasible: false,
      reason: 'Upload one or more .ics schedule options before running the optimizer.',
      solutions: [],
      metadata: { exploredStates: 0, feasibleCount: 0 }
    };
  }

  const blockedMap = {};
  const optionPenaltyMap = {};
  const conflictLookup = buildConflictLookup(model.conflictPairs);
  const maxResults = limit;
  const solutions = [];
  const selectedOptionIds = [];
  const selectedOptions = [];
  let exploredStates = 0;
  let feasibleCount = 0;

  const courseChoices = model.courses.map((course) => {
    const viableOptions = course.options.filter((option) => !(model.blockedOptionIds || []).includes(option.id));
    viableOptions.forEach((option) => {
      optionPenaltyMap[option.id] = buildOptionPenalty(option, model.preferences || {});
    });
    return {
      id: course.id,
      name: course.name,
      options: viableOptions
    };
  });

  (model.blockedOptionIds || []).forEach((optionId) => {
    blockedMap[optionId] = true;
  });

  if (!courseChoices.length) {
    return {
      feasible: false,
      reason: 'No reviewed course options are currently included for optimization.',
      solutions: [],
      metadata: { exploredStates: 0, feasibleCount: 0 }
    };
  }

  const impossibleCourse = courseChoices.find((course) => course.options.length === 0);
  if (impossibleCourse) {
    return {
      feasible: false,
      reason: `No selectable option remains for "${impossibleCourse.name}" after applying the current constraints.`,
      solutions: [],
      metadata: { exploredStates: 0, feasibleCount: 0 }
    };
  }

  courseChoices.sort((left, right) => {
    if (left.options.length !== right.options.length) return left.options.length - right.options.length;
    return left.name.localeCompare(right.name);
  });

  const minRemainingPenalty = new Array(courseChoices.length + 1);
  minRemainingPenalty[courseChoices.length] = 0;
  for (let index = courseChoices.length - 1; index >= 0; index -= 1) {
    const penalties = courseChoices[index].options.map((option) => optionPenaltyMap[option.id]);
    minRemainingPenalty[index] = (penalties.length ? Math.min(...penalties) : 0) + minRemainingPenalty[index + 1];
  }

  function pushSolution(solution) {
    const enrichedSolution = {
      ...solution,
      explanation: buildSolutionExplanations(model, solution)
    };
    solutions.push(enrichedSolution);
    solutions.sort((left, right) => {
      if (left.totalScore !== right.totalScore) return left.totalScore - right.totalScore;
      return left.selectedOptionIds.join('|').localeCompare(right.selectedOptionIds.join('|'));
    });
    if (solutions.length > maxResults) solutions.length = maxResults;
  }

  function currentWorstScore() {
    return solutions.length < maxResults ? Infinity : solutions[solutions.length - 1].totalScore;
  }

  function backtrack(index, runningBasePenalty) {
    exploredStates += 1;
    if (index === courseChoices.length) {
      feasibleCount += 1;
      pushSolution(scoreSelectedSchedule(model, selectedOptions, selectedOptionIds, runningBasePenalty));
      return;
    }

    if (runningBasePenalty + minRemainingPenalty[index] > currentWorstScore()) return;

    const course = courseChoices[index];
    const orderedOptions = course.options.slice().sort((left, right) => optionPenaltyMap[left.id] - optionPenaltyMap[right.id]);

    orderedOptions.forEach((option) => {
      if (blockedMap[option.id]) return;
      const conflicts = conflictLookup[option.id] || {};
      const hasConflict = selectedOptionIds.some((selectedId) => !!conflicts[selectedId]);
      if (hasConflict) return;

      selectedOptionIds.push(option.id);
      selectedOptions.push(option);
      backtrack(index + 1, runningBasePenalty + optionPenaltyMap[option.id]);
      selectedOptions.pop();
      selectedOptionIds.pop();
    });
  }

  backtrack(0, 0);

  return {
    feasible: solutions.length > 0,
    reason: solutions.length ? '' : 'No conflict-free schedule could be found for the uploaded options and current constraints.',
    solutions,
    metadata: {
      exploredStates,
      feasibleCount,
      returnedSolutionCount: solutions.length,
      blockedOptionCount: (model.blockedOptionIds || []).length,
      conflictPairCount: (model.conflictPairs || []).length
    }
  };
}

export function buildPreferencesFromScenario(scenario) {
  const text = String(scenario.preferenceText || '').toLowerCase();
  const preferences = {
    avoidBefore: '',
    avoidAfter: '',
    avoidDays: [],
    preferFreeDays: [],
    minimizeCampusDays: /minimi[sz]e campus days|less campus days|fewer campus days/.test(text),
    preferCompactDays: /compact|fewer gaps|less gaps|back to back/.test(text)
  };

  const beforeMatch = text.match(/(?:before|earlier than|until)\s+(noon|midnight|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/);
  if (beforeMatch) preferences.avoidBefore = normalizeTimePhrase(beforeMatch[1]);

  const morningMatch = text.match(/(?:no|avoid|do not want|don't want).*morning.*(?:until|before)\s+(noon|midnight|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/);
  if (morningMatch) preferences.avoidBefore = normalizeTimePhrase(morningMatch[1]);

  const afterMatch = text.match(/(?:after|later than)\s+(noon|midnight|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/);
  if (afterMatch) preferences.avoidAfter = normalizeTimePhrase(afterMatch[1]);

  preferences.avoidDays = collectPreferenceDays(text, [
    '(?:avoid|do not want|don\'t want|no school on|not go to school on|no classes on|do not want to go to school on|don\'t want to go to school on)\\s+([a-z\\s\\/,&-]+?)(?=[,.]|\\bif\\b|\\bbut\\b|$)',
    '(?:avoid|skip)\\s+classes\\s+on\\s+([a-z\\s\\/,&-]+?)(?=[,.]|\\bif\\b|\\bbut\\b|$)',
    '(?:not on|except)\\s+([a-z\\s\\/,&-]+?)(?=[,.]|\\bif\\b|\\bbut\\b|$)'
  ]);
  preferences.preferFreeDays = collectPreferenceDays(text, [
    '(?:keep|leave|have)\\s+([a-z\\s\\/,&-]+?)\\s+free',
    'free\\s+on\\s+([a-z\\s\\/,&-]+?)(?=[,.]|\\bif\\b|\\bbut\\b|$)',
    '([a-z\\s\\/,&-]+?)\\s+free'
  ]);

  return preferences;
}

function buildTextHardBlocks(preferenceText) {
  const text = String(preferenceText || '').toLowerCase();
  const hardBlocks = [];
  const dayPattern = '([a-z\\s\\/,&-]*(?:mon(?:day)?s?|tue(?:s|sday)?s?|wed(?:nesday)?s?|thu(?:r|rs|rsday)?s?|fri(?:day)?s?|sat(?:urday)?s?|sun(?:day)?s?|weekdays|weekends)[a-z\\s\\/,&-]*)';
  const timePattern = '(noon|midnight|\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)?)';
  const blockPatterns = [
    new RegExp(`(?:work|job|blocked|busy).*?${dayPattern}.*?(?:from|after)\\s+${timePattern}(?:\\s*(?:to|-|until)\\s*${timePattern})?`, 'g'),
    new RegExp(`${dayPattern}.*?(?:work|job|blocked|busy).*?(?:from|after)\\s+${timePattern}(?:\\s*(?:to|-|until)\\s*${timePattern})?`, 'g'),
    new RegExp(`(?:work|job|blocked|busy).*?(?:from|after)\\s+${timePattern}(?:\\s*(?:to|-|until)\\s*${timePattern})?.*?${dayPattern}`, 'g')
  ];

  blockPatterns.forEach((pattern, patternIndex) => {
    let match = pattern.exec(text);

    while (match) {
      const dayValue = patternIndex === 2 ? match[3] : match[1];
      const startValue = patternIndex === 2 ? match[1] : match[2];
      const endValue = patternIndex === 2 ? match[2] : match[3];
      const dayIndexes = extractDayIndexesFromText(dayValue);
      const startTime = normalizeTimePhrase(startValue);
      const endTime = normalizeTimePhrase(endValue || '23:59', '59');

      dayIndexes.forEach((dayOfWeek) => {
        if (dayOfWeek < 0 || !startTime || !endTime || startTime >= endTime) return;
        const blockId = `text-block-${dayOfWeek}-${startTime}-${endTime}`;
        const alreadyExists = hardBlocks.some((block) => block.id === blockId);
        if (!alreadyExists) {
          hardBlocks.push({
            id: blockId,
            type: 'recurring',
            dayOfWeek,
            startTime,
            endTime
          });
        }
      });

      match = pattern.exec(text);
    }
  });

  return hardBlocks;
}

export function buildHardBlocksFromScenario(scenario) {
  const manualBlocks = (scenario.blockedTimes || [])
    .filter((block) => block.day !== '' && block.start && block.end && block.start < block.end)
    .map((block) => ({
      id: block.id,
      type: 'recurring',
      dayOfWeek: Number(block.day),
      startTime: block.start,
      endTime: block.end
    }));

  return manualBlocks.concat(buildTextHardBlocks(scenario.preferenceText));
}

export function describeScenarioRules(scenario) {
  const preferences = buildPreferencesFromScenario(scenario);
  const hardBlocks = buildHardBlocksFromScenario(scenario);
  const hardRules = [];
  const softRules = [];

  hardRules.push('Choose exactly one option per detected course.');
  hardRules.push('Never select options that overlap each other.');

  hardBlocks.forEach((block) => {
    hardRules.push(`Keep ${formatDayName(block.dayOfWeek)} ${block.startTime}-${block.endTime} unavailable.`);
  });

  if (preferences.avoidBefore) softRules.push(`Prefer no classes before ${preferences.avoidBefore}.`);
  if (preferences.avoidAfter) softRules.push(`Prefer no classes after ${preferences.avoidAfter}.`);
  if (preferences.avoidDays.length) softRules.push(`Prefer avoiding ${formatDayList(preferences.avoidDays)}.`);
  if (preferences.preferFreeDays.length) softRules.push(`Try to keep ${formatDayList(preferences.preferFreeDays)} free.`);
  if (preferences.minimizeCampusDays) softRules.push('Prefer fewer campus days.');
  if (preferences.preferCompactDays) softRules.push('Prefer compact days with fewer gaps.');

  if (!softRules.length) {
    softRules.push('No soft preferences detected yet. The optimizer will rank by feasibility first.');
  }

  return {
    hardRules,
    softRules,
    preferenceCount: softRules.length,
    hardBlockCount: hardBlocks.length
  };
}

export function applyHardBlocksToModel(model, hardBlocks) {
  const expandedHardBlocks = expandHardBlocks(
    hardBlocks,
    model.metadata ? model.metadata.semesterStart : null,
    model.metadata ? model.metadata.semesterEnd : null
  );
  const blockedOptionIds = findBlockedOptionIds(model.options || [], expandedHardBlocks);

  return {
    ...model,
    hardBlocks,
    expandedHardBlocks,
    blockedOptionIds,
    metadata: {
      ...(model.metadata || {}),
      blockedOptionCount: blockedOptionIds.length
    }
  };
}
