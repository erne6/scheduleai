import { createAuthState } from './auth-state.js';
import { createScenarioState } from './scenario-state.js';

export function createAppState(saved = {}) {
  const state = {
    mode: saved.mode || 'free',
    auth: createAuthState(saved.auth),
    scenario: createScenarioState(saved.scenario),
    authDialogOpen: false,
    setMode(nextMode) {
      state.mode = nextMode === 'pro' ? 'pro' : 'free';
    },
    openAuth(open) {
      state.authDialogOpen = !!open;
    },
    closeAuth() {
      state.authDialogOpen = false;
    },
    login(user) {
      state.auth.login(user);
      state.authDialogOpen = false;
    },
    logout() {
      state.auth.logout();
      state.mode = 'free';
      state.authDialogOpen = false;
    },
    setPreferenceText(value) {
      state.scenario.preferenceText = value;
    },
    setScenarioCount(key, value) {
      state.scenario[key] = Number.isFinite(value) ? Math.max(0, value) : 0;
    },
    addBlockedTime() {
      state.scenario.blockedTimes.push({
        id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        day: '',
        start: '15:00',
        end: '23:00'
      });
    },
    updateBlockedTime(blockId, patch) {
      state.scenario.blockedTimes = state.scenario.blockedTimes.map((block) =>
        block.id === blockId ? { ...block, ...patch } : block
      );
    },
    removeBlockedTime(blockId) {
      if (state.scenario.blockedTimes.length <= 1) {
        state.scenario.blockedTimes = state.scenario.blockedTimes.map((block) =>
          block.id === blockId ? { ...block, day: '', start: '15:00', end: '23:00' } : block
        );
        return;
      }
      state.scenario.blockedTimes = state.scenario.blockedTimes.filter((block) => block.id !== blockId);
    },
    syncFileReviewOverrides(files) {
      const nextOverrides = {};

      (files || []).forEach((file) => {
        const current = state.scenario.fileReviewOverrides[file.id] || {};
        nextOverrides[file.id] = {
          included: current.included !== false,
          overrideCourseName: current.overrideCourseName || ''
        };
      });

      state.scenario.fileReviewOverrides = nextOverrides;
    },
    updateFileReviewOverride(fileId, patch) {
      const current = state.scenario.fileReviewOverrides[fileId] || {
        included: true,
        overrideCourseName: ''
      };

      state.scenario.fileReviewOverrides = {
        ...state.scenario.fileReviewOverrides,
        [fileId]: {
          ...current,
          ...patch
        }
      };
      state.scenario.optimizerResult = null;
    },
    setUploadedFiles(files, detectedCourses, courseReview) {
      state.scenario.uploadedFiles = files;
      state.syncFileReviewOverrides(files);
      state.scenario.detectedCourses = detectedCourses;
      state.scenario.courseReview = courseReview || null;
      state.scenario.optimizerResult = null;
      state.scenario.optionCount = files.length;
      state.scenario.courseCount = detectedCourses.length;
    },
    removeUploadedFile(fileId) {
      state.scenario.uploadedFiles = state.scenario.uploadedFiles.filter((file) => file.id !== fileId);
      delete state.scenario.fileReviewOverrides[fileId];
    },
    setOptimizerResult(result) {
      state.scenario.optimizerResult = result;
    },
    serialize() {
      return {
        mode: state.mode,
        auth: state.auth.serialize(),
        scenario: state.scenario.serialize()
      };
    }
  };

  return state;
}
