/**
 * ExamFilterSidebar — Sticky filter sidebar (Level tablist, Category group, Page size, Clear).
 */
(function (globalScope) {
  'use strict';

  function createExamFilterSidebar(config) {
    const {
      levelTabsEl,
      categoryGroupEl,
      pageSizeSelect,
      resetBtn,
      onLevelChange,
      onCategoryChange,
      onPageSizeChange,
      onReset
    } = config;

    const levelTabs = levelTabsEl ? Array.from(levelTabsEl.querySelectorAll('.ex-level-item')) : [];
    const categoryBtns = categoryGroupEl ? Array.from(categoryGroupEl.querySelectorAll('.ex-cat-btn')) : [];

    levelTabsEl?.addEventListener('click', (e) => {
      const tab = e.target.closest('.ex-level-item');
      if (!tab) return;
      onLevelChange && onLevelChange(tab.dataset.level || 'all');
    });

    levelTabsEl?.addEventListener('keydown', (e) => {
      const idx = levelTabs.indexOf(document.activeElement);
      if (idx === -1) return;
      let nextIdx = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % levelTabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + levelTabs.length) % levelTabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = levelTabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        const nextTab = levelTabs[nextIdx];
        onLevelChange && onLevelChange(nextTab.dataset.level || 'all');
        nextTab.focus();
      }
    });

    categoryGroupEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('.ex-cat-btn');
      if (!btn) return;
      onCategoryChange && onCategoryChange(btn.dataset.category || 'all');
    });

    pageSizeSelect?.addEventListener('change', () => {
      const size = parseInt(pageSizeSelect.value, 10) || 4;
      onPageSizeChange && onPageSizeChange(size);
    });

    resetBtn?.addEventListener('click', () => onReset && onReset());

    return Object.freeze({
      setLevelCounts(counts) {
        if (!counts || !levelTabsEl) return;
        Object.entries(counts).forEach(([lvl, count]) => {
          const badge = levelTabsEl.querySelector(`[data-count-for="${lvl}"]`);
          if (badge) badge.textContent = String(count);
        });
      },

      render(viewState) {
        const { level, category, pageSize, hasActiveFilters } = viewState;

        levelTabs.forEach((tab) => {
          const isActive = tab.dataset.level === level;
          tab.classList.toggle('active', isActive);
          tab.setAttribute('aria-selected', String(isActive));
          tab.setAttribute('tabindex', isActive ? '0' : '-1');
        });

        categoryBtns.forEach((btn) => {
          const isSelected = btn.dataset.category === category;
          btn.classList.toggle('active', isSelected);
          btn.setAttribute('aria-pressed', String(isSelected));
        });

        if (pageSizeSelect && String(pageSizeSelect.value) !== String(pageSize)) {
          pageSizeSelect.value = String(pageSize);
        }

        if (resetBtn) {
          resetBtn.hidden = !hasActiveFilters;
        }
      }
    });
  }

  globalScope.ExamBank = globalScope.ExamBank || {};
  globalScope.ExamBank.createExamFilterSidebar = createExamFilterSidebar;
})(typeof window !== 'undefined' ? window : globalThis);

