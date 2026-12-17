/**
 * ExamDetailModal — Accessible dialog for exam preview, expandable answer key & download.
 * Manages local UI state only (isOpen, activeExam, isAnswerExpanded, focus restoration).
 */
(function (globalScope) {
  'use strict';

  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function createExamDetailModal(config) {
    const {
      modalEl,
      closeBtn,
      levelBadgeEl,
      codeEl,
      gradeTagEl,
      titleEl,
      metaEl,
      summaryEl,
      questionsEl,
      answersEl,
      toggleAnswerBtn,
      answerBoxEl,
      downloadBtn,
      printBtn,
      onDownload,
      onPrint
    } = config;

    let activeExam = null;
    let lastTriggerEl = null;

    function isOpen() {
      return Boolean(modalEl && !modalEl.hidden);
    }

    function setAnswerExpanded(expanded) {
      if (answerBoxEl) answerBoxEl.hidden = !expanded;
      toggleAnswerBtn?.setAttribute('aria-expanded', String(expanded));
    }

    function close() {
      if (!isOpen()) return;
      modalEl.hidden = true;
      document.body.style.overflow = '';
      document.body.classList.remove('has-open-modal');
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
      activeExam = null;
      lastTriggerEl = null;
    }

    function open(exam, triggerEl) {
      if (!modalEl || !exam) return;
      activeExam = exam;
      lastTriggerEl = triggerEl || document.activeElement;

      if (levelBadgeEl) {
        levelBadgeEl.textContent = exam.levelLabel;
        levelBadgeEl.className = `ex-badge theme-${exam.theme}`;
      }
      if (codeEl) codeEl.textContent = exam.id;
      if (gradeTagEl) gradeTagEl.textContent = exam.gradeTag;
      if (titleEl) titleEl.textContent = exam.title;
      if (metaEl) {
        metaEl.textContent = `${exam.categoryLabel} · Thời gian: ${exam.duration} · Cấu trúc: ${exam.structure} · Năm học ${exam.year}`;
      }
      if (summaryEl) summaryEl.textContent = exam.summary;

      if (questionsEl) {
        questionsEl.textContent = '';
        exam.sampleQuestions.forEach((q) => {
          const li = document.createElement('li');
          li.textContent = q;
          questionsEl.appendChild(li);
        });
      }

      if (answersEl) {
        answersEl.textContent = '';
        exam.answerGuide.forEach((a) => {
          const li = document.createElement('li');
          li.textContent = a;
          answersEl.appendChild(li);
        });
      }

      setAnswerExpanded(false);
      modalEl.hidden = false;
      document.body.style.overflow = 'hidden';
      document.body.classList.add('has-open-modal');
      closeBtn?.focus();
    }

    closeBtn?.addEventListener('click', close);

    modalEl?.addEventListener('click', (e) => {
      if (e.target === modalEl) close();
    });

    toggleAnswerBtn?.addEventListener('click', () => {
      const expanded = toggleAnswerBtn.getAttribute('aria-expanded') === 'true';
      setAnswerExpanded(!expanded);
    });

    downloadBtn?.addEventListener('click', () => {
      if (activeExam && onDownload) onDownload(activeExam);
    });

    printBtn?.addEventListener('click', () => {
      if (!activeExam) return;
      if (onPrint) {
        onPrint(activeExam);
        return;
      }
      document.body.classList.add('printing-exam');
      const cleanup = () => document.body.classList.remove('printing-exam');
      window.addEventListener('afterprint', cleanup, { once: true });
      window.print();
      setTimeout(cleanup, 1200);
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(modalEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    return Object.freeze({ open, close, isOpen });
  }

  globalScope.ExamBank = globalScope.ExamBank || {};
  globalScope.ExamBank.createExamDetailModal = createExamDetailModal;
})(typeof window !== 'undefined' ? window : globalThis);

