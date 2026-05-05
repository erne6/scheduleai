export function createScenarioState(saved = {}) {
  const scenario = {
    courseCount: saved.courseCount || 8,
    optionCount: saved.optionCount || 50,
    preferenceText: saved.preferenceText || 'No classes before 10. I work Wednesday from 3pm. Keep Monday free if possible.',
    blockedTimes: Array.isArray(saved.blockedTimes) && saved.blockedTimes.length
      ? saved.blockedTimes
      : [
          { id: 'block-1', day: '', start: '15:00', end: '23:00' },
          { id: 'block-2', day: '', start: '15:00', end: '23:00' }
        ],
    uploadedFiles: Array.isArray(saved.uploadedFiles) ? saved.uploadedFiles : [],
    detectedCourses: Array.isArray(saved.detectedCourses) ? saved.detectedCourses : [],
    courseReview: saved.courseReview || null,
    fileReviewOverrides: saved.fileReviewOverrides && typeof saved.fileReviewOverrides === 'object'
      ? saved.fileReviewOverrides
      : {},
    optimizerResult: saved.optimizerResult || null,
    serialize() {
      return {
        courseCount: scenario.courseCount,
        optionCount: scenario.optionCount,
        preferenceText: scenario.preferenceText,
        blockedTimes: scenario.blockedTimes,
        uploadedFiles: scenario.uploadedFiles,
        detectedCourses: scenario.detectedCourses,
        courseReview: scenario.courseReview,
        fileReviewOverrides: scenario.fileReviewOverrides,
        optimizerResult: scenario.optimizerResult
      };
    }
  };

  return scenario;
}
