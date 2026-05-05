import { createAppState } from './state/app-state.js';
import { loadSession, saveSession } from './services/session-storage.js';
import { buildCourseReview, buildDetectedCourseGroups, buildOptimizerInputFromFiles } from './services/ics-parser.js';
import { applyHardBlocksToModel, buildHardBlocksFromScenario, buildPreferencesFromScenario, solveOptimizer } from './services/optimizer.js';
import { renderAppShell } from './ui/app-shell.js';

const restoredSession = loadSession();
const state = createAppState(restoredSession);

function rerender() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = renderAppShell(state);
  bindEvents();
  saveSession(state.serialize());
}

function refreshReviewedCourses() {
  const detectedCourses = buildDetectedCourseGroups(
    state.scenario.uploadedFiles,
    state.scenario.fileReviewOverrides
  );
  state.setUploadedFiles(
    state.scenario.uploadedFiles,
    detectedCourses,
    buildCourseReview(state.scenario.uploadedFiles, state.scenario.fileReviewOverrides)
  );
}

function bindEvents() {
  const authButtons = document.querySelectorAll('#auth-primary-btn');
  const logoutButton = document.getElementById('auth-logout-btn');
  const modeButtons = document.querySelectorAll('[data-mode]');
  const preferenceInput = document.getElementById('nl-preferences');
  const uploadInput = document.getElementById('ics-upload-input');
  const removeButtons = document.querySelectorAll('.file-remove-btn');
  const runOptimizerButton = document.getElementById('run-optimizer-btn');
  const addBlockButton = document.getElementById('add-block-btn');
  const blockedInputs = document.querySelectorAll('.blocked-input');
  const blockedRemoveButtons = document.querySelectorAll('.blocked-remove-btn');
  const reviewIncludeInputs = document.querySelectorAll('.course-review-include');
  const reviewGroupInputs = document.querySelectorAll('.course-review-group');
  const reviewResetButtons = document.querySelectorAll('.course-review-reset');

  modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.setMode(button.getAttribute('data-mode'));
      rerender();
    });
  });

  authButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (state.auth.isLoggedIn) {
        state.openAuth(false);
      } else {
        state.openAuth(true);
      }
      rerender();
    });
  });

  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      state.logout();
      rerender();
    });
  }

  if (preferenceInput) {
    preferenceInput.addEventListener('change', (event) => {
      state.setPreferenceText(event.target.value);
      rerender();
    });
  }

  if (uploadInput) {
    uploadInput.addEventListener('change', async (event) => {
      const files = Array.from(event.target.files || []);
      if (!files.length) return;

      const uploadedFiles = await Promise.all(files.map(readFileAsWorkspaceEntry));
      const mergedFiles = [...state.scenario.uploadedFiles, ...uploadedFiles];
      const detectedCourses = buildDetectedCourseGroups(mergedFiles, state.scenario.fileReviewOverrides);
      state.setUploadedFiles(
        mergedFiles,
        detectedCourses,
        buildCourseReview(mergedFiles, state.scenario.fileReviewOverrides)
      );
      rerender();
    });
  }

  removeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.removeUploadedFile(button.getAttribute('data-file-id'));
      refreshReviewedCourses();
      rerender();
    });
  });

  if (runOptimizerButton) {
    runOptimizerButton.addEventListener('click', () => {
      if (!state.scenario.uploadedFiles.length) {
        state.setOptimizerResult({
          feasible: false,
          reason: 'Upload one or more .ics schedule options before running the optimizer.',
          solutions: [],
          metadata: { exploredStates: 0, feasibleCount: 0 }
        });
        rerender();
        return;
      }

      let model = buildOptimizerInputFromFiles(
        state.scenario.uploadedFiles,
        state.scenario.fileReviewOverrides
      );
      model.preferences = buildPreferencesFromScenario(state.scenario);
      model = applyHardBlocksToModel(model, buildHardBlocksFromScenario(state.scenario));
      state.setOptimizerResult(solveOptimizer(model, 3));
      rerender();
    });
  }

  if (addBlockButton) {
    addBlockButton.addEventListener('click', () => {
      state.addBlockedTime();
      rerender();
    });
  }

  blockedInputs.forEach((input) => {
    input.addEventListener('change', (event) => {
      const blockId = event.target.getAttribute('data-block-id');
      const field = event.target.getAttribute('data-block-field');
      state.updateBlockedTime(blockId, { [field]: event.target.value });
      rerender();
    });
  });

  blockedRemoveButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.removeBlockedTime(button.getAttribute('data-block-id'));
      rerender();
    });
  });

  reviewIncludeInputs.forEach((input) => {
    input.addEventListener('change', (event) => {
      const fileId = event.target.getAttribute('data-file-id');
      state.updateFileReviewOverride(fileId, { included: !!event.target.checked });
      refreshReviewedCourses();
      rerender();
    });
  });

  reviewGroupInputs.forEach((input) => {
    input.addEventListener('change', (event) => {
      const fileId = event.target.getAttribute('data-file-id');
      state.updateFileReviewOverride(fileId, { overrideCourseName: event.target.value.trim() });
      refreshReviewedCourses();
      rerender();
    });
  });

  reviewResetButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const fileId = button.getAttribute('data-file-id');
      state.updateFileReviewOverride(fileId, { included: true, overrideCourseName: '' });
      refreshReviewedCourses();
      rerender();
    });
  });

  const authForm = document.getElementById('auth-form');
  if (authForm) {
    authForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(authForm);
      state.login({
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim()
      });
      rerender();
    });
  }

  const authCancel = document.getElementById('auth-cancel-btn');
  if (authCancel) {
    authCancel.addEventListener('click', () => {
      state.closeAuth();
      rerender();
    });
  }
}

function readFileAsWorkspaceEntry(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      resolve({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        content: String(event.target?.result || '')
      });
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

rerender();
