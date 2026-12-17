/**
 * ExamBankPage — Orchestrator connecting ExamsAPI, ExamBankStore & UI components.
 * Single-page mode: renders all matching exams in one unified list with live filtering.
 */
(function (globalScope) {
  'use strict';

  const LEVEL_META = {
    all: { title: 'ĐỀ THI VÀ ĐÁP ÁN', breadcrumb: 'ĐỀ THI VÀ ĐÁP ÁN' },
    'tieu-hoc': { title: 'ĐỀ THI VÀ ĐÁP ÁN — TIỂU HỌC', breadcrumb: 'ĐỀ THI TIỂU HỌC' },
    thcs: { title: 'ĐỀ THI VÀ ĐÁP ÁN — CẤP 2 (THCS)', breadcrumb: 'ĐỀ THI CẤP 2 (THCS)' },
    thpt: { title: 'ĐỀ THI VÀ ĐÁP ÁN — CẤP 3 (THPT)', breadcrumb: 'ĐỀ THI CẤP 3 (THPT)' }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('examBankRoot');
    const api = globalScope.ExamsAPI;
    const ns = globalScope.ExamBank;
    if (!root || !api || !ns) return;

    const toastEl = document.getElementById('toastMessage');
    let toastTimer = null;
    const showToast = (msg) => {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
    };

    const downloadExam = (exam) => {
      const text = api.buildExamDownloadText(exam);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exam.id}-de-thi-va-dap-an.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Đã tải xuống đề thi & đáp án ${exam.id}`);
    };

    const store = ns.createStore({ examsAPI: api });

    const pageTitleEl = document.getElementById('exPageTitle');
    const breadcrumbEl = document.getElementById('exBreadcrumbCurrent');

    const modal = ns.createExamDetailModal({
      modalEl: document.getElementById('examDetailModal'),
      closeBtn: document.getElementById('exModalCloseBtn'),
      levelBadgeEl: document.getElementById('exModalLevelBadge'),
      codeEl: document.getElementById('exModalCode'),
      gradeTagEl: document.getElementById('exModalGradeTag'),
      titleEl: document.getElementById('exModalTitle'),
      metaEl: document.getElementById('exModalMeta'),
      summaryEl: document.getElementById('exModalSummary'),
      questionsEl: document.getElementById('exModalQuestions'),
      answersEl: document.getElementById('exModalAnswers'),
      toggleAnswerBtn: document.getElementById('exToggleAnswerBtn'),
      answerBoxEl: document.getElementById('exModalAnswerBox'),
      downloadBtn: document.getElementById('exModalDownloadBtn'),
      printBtn: document.getElementById('exModalPrintBtn'),
      onDownload: downloadExam
    });

    const sidebar = ns.createExamFilterSidebar({
      levelTabsEl: document.getElementById('exLevelTabs'),
      categoryGroupEl: document.getElementById('exCategoryGroup'),
      resetBtn: document.getElementById('exResetFiltersBtn'),
      onLevelChange: (level) => store.setFilter({ level }),
      onCategoryChange: (category) => store.setFilter({ category }),
      onReset: () => store.reset()
    });

    const toolbar = ns.createExamSearchToolbar({
      formEl: document.getElementById('exFilterForm'),
      inputEl: document.getElementById('exSearchInput'),
      statusTextEl: document.getElementById('exStatusText'),
      onQueryChange: (query) => store.setFilter({ query })
    });

    const list = ns.createExamList({
      surfaceEl: document.getElementById('exListSurface'),
      listEl: document.getElementById('exCardsGrid'),
      emptyStateEl: document.getElementById('exEmptyState'),
      emptyResetBtn: document.getElementById('exEmptyResetBtn'),
      onView: (exam, triggerEl) => modal.open(exam, triggerEl),
      onDownload: downloadExam,
      onReset: () => store.reset()
    });

    const countsRes = api.getLevelCounts();
    if (countsRes.status === 'ok') {
      sidebar.setLevelCounts(countsRes.data);
    }

    function render(state, meta) {
      const levelMeta = LEVEL_META[state.level] || LEVEL_META.all;
      if (pageTitleEl) pageTitleEl.textContent = levelMeta.title;
      if (breadcrumbEl) breadcrumbEl.textContent = levelMeta.breadcrumb;
      document.title = `${levelMeta.title} — Ngôn ngữ và EQ | Cánh Cam Books`;

      sidebar.render({
        level: state.level,
        category: state.category,
        hasActiveFilters: store.hasActiveFilters()
      });

      if (!meta || meta.reason === 'reset') {
        toolbar.syncInput(state.query);
      }

      const res = api.listExams({
        level: state.level,
        category: state.category,
        query: state.query,
        page: 1,
        pageSize: 'all'
      });

      if (res.status === 'error') {
        showToast(res.error.message);
        return;
      }

      const { items, pagination } = res.data;
      toolbar.render(pagination.totalItems);
      list.render(items);
    }

    store.subscribe(render);
    render(store.getState(), { reason: 'init' });
  });
})(typeof window !== 'undefined' ? window : globalThis);
