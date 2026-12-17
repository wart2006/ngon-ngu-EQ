/**
 * ExamList — Composes ExamRowItem rows and toggles EmptyState cleanly.
 */
(function (globalScope) {
  'use strict';

  function createExamList(config) {
    const { surfaceEl, listEl, emptyStateEl, emptyResetBtn, onView, onDownload, onReset } = config;
    const renderRow = globalScope.ExamBank && globalScope.ExamBank.renderExamRowItem;

    emptyResetBtn?.addEventListener('click', () => onReset && onReset());

    return Object.freeze({
      render(items) {
        if (!listEl || !renderRow) return;
        listEl.textContent = '';

        const hasItems = Array.isArray(items) && items.length > 0;
        if (hasItems) {
          const frag = document.createDocumentFragment();
          items.forEach((exam) => {
            frag.appendChild(renderRow({ exam, onView, onDownload }));
          });
          listEl.appendChild(frag);
        }

        if (surfaceEl) surfaceEl.hidden = !hasItems;
        if (emptyStateEl) emptyStateEl.hidden = hasItems;
      }
    });
  }

  globalScope.ExamBank = globalScope.ExamBank || {};
  globalScope.ExamBank.createExamList = createExamList;
})(typeof window !== 'undefined' ? window : globalThis);

