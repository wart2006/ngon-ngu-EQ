document.addEventListener('DOMContentLoaded', () => {
  const toastEl = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3400);
  }

  /* 1. Mobile Navigation Toggle */
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('mainNavMenu');
  if (mobileBtn && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      mobileBtn.setAttribute('aria-expanded', 'false');
    };
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !mobileBtn.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* 2. Top Search Bar */
  const topSearchForm = document.getElementById('topSearchForm');
  const topSearchInput = document.getElementById('topSearchInput');
  if (topSearchForm && topSearchInput) {
    topSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = topSearchInput.value.trim();
      if (!q) {
        showToast('Vui lòng nhập từ khóa cần tìm kiếm.');
        return;
      }
      showToast(`Đang tìm kiếm khóa học cho: "${q}"`);
      document.getElementById('chuong-trinh-hoc')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* 3. Course Search Box Filter */
  const courseFilterForm = document.getElementById('courseFilterForm');
  const filterGrade = document.getElementById('filterGrade');
  const filterSubject = document.getElementById('filterSubject');
  if (courseFilterForm) {
    courseFilterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const grade = filterGrade?.value || '';
      const subject = filterSubject?.value || '';
      const cards = document.querySelectorAll('#chuong-trinh-hoc .course-card');

      cards.forEach((card) => card.classList.remove('highlighted'));

      if (grade) {
        const matched = document.querySelector(`#chuong-trinh-hoc .course-card[data-grade="${grade}"]`);
        if (matched) {
          matched.classList.add('highlighted');
          setTimeout(() => matched.classList.remove('highlighted'), 3000);
        }
      }

      document.getElementById('chuong-trinh-hoc')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const gradeText = grade ? filterGrade.options[filterGrade.selectedIndex].text : 'Tất cả lớp học';
      const subjectText = subject ? filterSubject.options[filterSubject.selectedIndex].text : 'Tất cả môn học';
      showToast(`Đã lọc: ${gradeText} — ${subjectText}`);
    });
  }

  /* 5. Carousel Left / Right Rotation (Desktop) & Smooth Scroll (Mobile) */
  document.querySelectorAll('.carousel-shell').forEach((shell) => {
    const track = shell.querySelector('.carousel-track');
    const prevBtn = shell.querySelector('.carousel-arrow.prev');
    const nextBtn = shell.querySelector('.carousel-arrow.next');
    if (!track || !prevBtn || !nextBtn) return;

    const isHorizontalScroll = () => {
      const style = window.getComputedStyle(track);
      return (style.overflowX === 'auto' || style.overflowX === 'scroll') && track.scrollWidth > track.clientWidth + 4;
    };

    const getScrollStep = () => {
      const card = track.firstElementChild;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 14;
      return card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.85;
    };

    nextBtn.addEventListener('click', () => {
      if (isHorizontalScroll()) {
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (track.scrollLeft >= maxScroll - 8) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
        }
        return;
      }
      const first = track.firstElementChild;
      if (first) {
        track.appendChild(first);
      }
    });

    prevBtn.addEventListener('click', () => {
      if (isHorizontalScroll()) {
        if (track.scrollLeft <= 8) {
          track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
        }
        return;
      }
      const last = track.lastElementChild;
      if (last) {
        track.insertBefore(last, track.firstElementChild);
      }
    });
  });

  /* 6. Video Modal */
  const videoModal = document.getElementById('videoModal');
  const openVideoBtn = document.getElementById('openVideoModal');
  const openVideoTriggers = Array.from(document.querySelectorAll('.js-open-video'));
  if (openVideoBtn) openVideoTriggers.push(openVideoBtn);
  const closeVideoBtn = document.getElementById('closeVideoModal');

  if (videoModal && openVideoTriggers.length > 0) {
    openVideoTriggers.forEach((btn) => {
      btn.addEventListener('click', () => videoModal.classList.add('open'));
    });
    closeVideoBtn?.addEventListener('click', () => videoModal.classList.remove('open'));
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) videoModal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') videoModal.classList.remove('open');
    });
  }

  /* 7. Consultation Form Submission */
  const consultForm = document.getElementById('consultForm');
  if (consultForm) {
    consultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = consultForm.querySelector('[name="fullname"]')?.value.trim() || 'Quý phụ huynh';
      showToast(`Cảm ơn ${name}! Yêu cầu tư vấn đã được gửi thành công.`);
      consultForm.reset();
    });
  }
});

