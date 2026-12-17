/**
 * ExamSearchToolbar — Search input with local debounce + single-page total count.
 */
(function (globalScope) {
  'use strict';

  function createExamSearchToolbar(config) {
    const { formEl, inputEl, statusTextEl, onQueryChange } = config;
    let debounceTimer = null;

    formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      clearTimeout(debounceTimer);
      onQueryChange && onQueryChange(inputEl ? inputEl.value : '');
    });

    inputEl?.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      const val = inputEl.value;
      debounceTimer = setTimeout(() => {
        onQueryChange && onQueryChange(val);
      }, 150);
    });

    return Object.freeze({
      syncInput(query) {
        if (inputEl && inputEl.value !== query) {
          inputEl.value = query;
        }
      },

      render(totalItems) {
        if (!statusTextEl) return;
        statusTextEl.textContent =
          totalItems === 0 ? 'Không có đề thi phù hợp' : `Hiển thị tất cả ${totalItems} đề thi`;
      }
    });
  }

  globalScope.ExamBank = globalScope.ExamBank || {};
  globalScope.ExamBank.createExamSearchToolbar = createExamSearchToolbar;
})(typeof window !== 'undefined' ? window : globalThis);
