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

  function normalizeVN(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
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

    /* Mobile Submenu Accordion (<= 960px) */
    navMenu.querySelectorAll('.nav-item.has-dropdown').forEach((item) => {
      const submenu = item.querySelector('.nav-submenu');
      const mainLink = item.querySelector(':scope > .nav-link');
      if (!submenu || !mainLink || item.querySelector('.nav-submenu-toggle')) return;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'nav-submenu-toggle';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', `Mở menu con ${mainLink.textContent.trim()}`);
      toggleBtn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';

      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !item.classList.contains('is-submenu-open');
        navMenu.querySelectorAll('.nav-item.has-dropdown.is-submenu-open').forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-submenu-open');
            other.querySelector('.nav-submenu-toggle')?.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.toggle('is-submenu-open', willOpen);
        toggleBtn.setAttribute('aria-expanded', String(willOpen));
      });

      item.insertBefore(toggleBtn, submenu);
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

  /* 2. Real Site-Wide Search with Live Dropdown (Accent-Insensitive) */
  const topSearchForm = document.getElementById('topSearchForm');
  const topSearchInput = document.getElementById('topSearchInput');
  if (topSearchForm && topSearchInput) {
    const readCms = (key, fallback) => {
      if (typeof window.getSiteCmsOverride === 'function') {
        const val = window.getSiteCmsOverride(key);
        if (val) return val;
      }
      return fallback;
    };

    const buildSearchIndex = () => [
      { type: 'Trang', title: 'Trang chủ — Ngôn ngữ và EQ', desc: 'Tổng quan chương trình, lịch khai giảng & hoạt động', href: 'index.html', keywords: 'trang chu canh cam eq ngon ngu' },
      { type: 'Trang', title: 'Giới thiệu về CLB Ngôn ngữ & EQ', desc: 'Triết lý giáo dục Nhân văn - Thân thiện - Hiện đại', href: 'gioi-thieu.html', keywords: 've chung toi gioi thieu ban sac triet ly' },
      { type: 'Trang', title: 'Đội ngũ giáo viên', desc: '9 thầy cô giàu kinh nghiệm từ Tiểu học đến THPT', href: 'doi-ngu-giao-vien.html', keywords: 'giao vien thay co giang vien' },
      { type: 'Khóa học', title: 'Tổng quan Chương trình học', desc: 'Lộ trình toàn diện từ Tiểu học, THCS đến THPT', href: 'chuong-trinh-hoc.html', keywords: 'chuong trinh hoc khoa hoc lo trinh' },
      { type: 'Khóa học', title: 'Chương trình Tiểu học (Lớp 1 – 5)', desc: 'Đọc hiểu, viết sáng tạo & ôn thi lớp 5 lên 6', href: 'tieu-hoc.html', keywords: 'tieu hoc lop 1 lop 2 lop 3 lop 4 lop 5 len 6 tieng viet' },
      { type: 'Khóa học', title: 'Chương trình THCS (Lớp 6 – 9)', desc: 'Ngữ văn nền tảng, nghị luận xã hội & luyện thi vào 10', href: 'thcs.html', keywords: 'thcs cap 2 lop 6 lop 7 lop 8 lop 9 vao 10 ngu van' },
      { type: 'Khóa học', title: 'Chương trình THPT (Lớp 10 – 12)', desc: 'Ngữ văn học thuật, THPT Quốc gia & Đánh giá năng lực', href: 'thpt.html', keywords: 'thpt cap 3 lop 10 lop 11 lop 12 dai hoc hsa v-act' },
      { type: 'Luyện thi', title: 'Chinh phục mọi kỳ thi', desc: 'Luyện thi chuyển cấp 5 lên 6, vào 10 & THPT Quốc gia', href: 'luyen-thi.html', keywords: 'luyen thi on thi chuyen cap cap toc' },
      { type: 'Lịch học', title: 'Lịch khai giảng khóa học mới', desc: 'Lịch khai giảng các lớp Tiểu học, THCS và THPT', href: 'lich-khai-giang.html', keywords: 'lich khai giang lich hoc khai giang moi' },
      { type: 'Tài liệu', title: 'Góc học tập & Chia sẻ kiến thức', desc: 'Video bài giảng, bài viết hữu ích và Góc cha mẹ', href: 'goc-hoc-tap.html', keywords: 'goc hoc tap video tai lieu goc cha me bai viet' },
      { type: 'Đề thi', title: 'Kho Đề thi và Đáp án (Tất cả cấp)', desc: '18 bộ đề kiểm tra, thi chuyển cấp kèm đáp án chi tiết', href: 'de-thi.html', keywords: 'de thi dap an tai de luyen de' },
      { type: 'Đề thi', title: 'Đề thi & Đáp án Tiểu học', desc: 'Đề ôn thi lớp 5 lên 6 & kiểm tra Tiếng Việt Tiểu học', href: 'de-thi.html?cap=tieu-hoc', keywords: 'de thi tieu hoc lop 5 len 6' },
      { type: 'Đề thi', title: 'Đề thi & Đáp án Cấp 2 (THCS)', desc: 'Đề luyện thi Ngữ văn vào lớp 10 & học kỳ THCS', href: 'de-thi.html?cap=thcs', keywords: 'de thi thcs cap 2 vao 10' },
      { type: 'Đề thi', title: 'Đề thi & Đáp án Cấp 3 (THPT)', desc: 'Đề thi thử Tốt nghiệp THPT & Đánh giá năng lực', href: 'de-thi.html?cap=thpt', keywords: 'de thi thpt cap 3 tot nghiep quoc gia' },
      { type: 'Liên hệ', title: 'Đăng ký tư vấn & Bản đồ trung tâm', desc: 'Hotline 0812 034 714 — Tư vấn lộ trình học tập miễn phí', href: 'lien-he.html', keywords: 'lien he dang ky tu van hotline dia chi ban do' },
      /* 9 Teachers (live-synced with CMS name/role overrides) */
      { type: 'Giáo viên', title: readCms('teacher.1.name', 'ThS. Nguyễn Minh Anh'), desc: readCms('teacher.1.role', 'Giáo viên Ngôn ngữ & Đọc hiểu Tiểu học'), href: 'chi-tiet-giao-vien.html?id=1', keywords: 'giao vien tieu hoc' },
      { type: 'Giáo viên', title: readCms('teacher.2.name', 'ThS. Trần Thu Hà'), desc: readCms('teacher.2.role', 'Giáo viên Ngữ văn & Tư duy phản biện THCS'), href: 'chi-tiet-giao-vien.html?id=2', keywords: 'giao vien thcs vao 10' },
      { type: 'Giáo viên', title: readCms('teacher.3.name', 'ThS. Phạm Quốc Bảo'), desc: readCms('teacher.3.role', 'Giáo viên Kỹ năng thuyết trình & EQ'), href: 'chi-tiet-giao-vien.html?id=3', keywords: 'giao vien thuyet trinh eq' },
      { type: 'Giáo viên', title: readCms('teacher.4.name', 'PGS.TS. Lê Hoàng Nam'), desc: readCms('teacher.4.role', 'Cố vấn chuyên môn & Luyện thi THPT Quốc gia'), href: 'chi-tiet-giao-vien.html?id=4', keywords: 'giao vien thpt co van' },
      { type: 'Giáo viên', title: readCms('teacher.5.name', 'TS. Diệu Lan Phương'), desc: readCms('teacher.5.role', 'Chủ nhiệm CLB Ngôn ngữ & EQ'), href: 'chi-tiet-giao-vien.html?id=5', keywords: 'chu nhiem clb giao vien' },
      { type: 'Giáo viên', title: readCms('teacher.6.name', 'Cô Đỗ Khánh Linh'), desc: readCms('teacher.6.role', 'Giáo viên Tiếng Việt & Viết sáng tạo Tiểu học'), href: 'chi-tiet-giao-vien.html?id=6', keywords: 'giao vien tieu hoc viet sang tao' },
      { type: 'Giáo viên', title: readCms('teacher.7.name', 'ThS. Vũ Phương Thảo'), desc: readCms('teacher.7.role', 'Giáo viên Luyện thi chuyển cấp lớp 5 lên 6'), href: 'chi-tiet-giao-vien.html?id=7', keywords: 'giao vien chuyen cap' },
      { type: 'Giáo viên', title: readCms('teacher.8.name', 'Cô Bùi Ngọc Diệp'), desc: readCms('teacher.8.role', 'Chuyên viên Tâm lý giáo dục & EQ'), href: 'chi-tiet-giao-vien.html?id=8', keywords: 'tam ly giao duc eq' },
      { type: 'Giáo viên', title: readCms('teacher.9.name', 'TS. Nguyễn Đức Quang'), desc: readCms('teacher.9.role', 'Chuyên gia Bồi dưỡng Học sinh giỏi Ngữ văn'), href: 'chi-tiet-giao-vien.html?id=9', keywords: 'hoc sinh gioi ngu van' }
    ];

    const dropdown = document.createElement('div');
    dropdown.className = 'top-search-results';
    dropdown.setAttribute('role', 'listbox');
    dropdown.setAttribute('aria-label', 'Kết quả tìm kiếm');
    dropdown.hidden = true;
    topSearchForm.appendChild(dropdown);

    let activeIdx = -1;
    let currentMatches = [];

    const closeDropdown = () => {
      dropdown.hidden = true;
      activeIdx = -1;
    };

    const renderMatches = (query) => {
      const q = normalizeVN(query);
      if (!q) {
        closeDropdown();
        return;
      }
      const items = buildSearchIndex();
      currentMatches = items
        .filter((it) => normalizeVN(`${it.title} ${it.desc} ${it.type} ${it.keywords}`).includes(q))
        .slice(0, 6);

      dropdown.textContent = '';
      activeIdx = -1;

      if (currentMatches.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'top-search-empty';
        empty.textContent = `Không tìm thấy kết quả cho "${query.trim()}". Thử tìm: Tiểu học, lớp 10, đề thi, giáo viên...`;
        dropdown.appendChild(empty);
      } else {
        currentMatches.forEach((item, idx) => {
          const link = document.createElement('a');
          link.href = item.href;
          link.className = 'top-search-item';
          link.setAttribute('role', 'option');
          link.dataset.idx = String(idx);

          const badge = document.createElement('span');
          badge.className = 'top-search-badge';
          badge.textContent = item.type;

          const body = document.createElement('span');
          body.className = 'top-search-item-body';

          const title = document.createElement('strong');
          title.className = 'top-search-item-title';
          title.textContent = item.title;

          const desc = document.createElement('span');
          desc.className = 'top-search-item-desc';
          desc.textContent = item.desc;

          body.append(title, desc);
          link.append(badge, body);
          dropdown.appendChild(link);
        });
      }
      dropdown.hidden = false;
    };

    const highlightItem = (nextIdx) => {
      const links = dropdown.querySelectorAll('.top-search-item');
      if (!links.length) return;
      activeIdx = ((nextIdx % links.length) + links.length) % links.length;
      links.forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
    };

    topSearchInput.addEventListener('input', () => renderMatches(topSearchInput.value));
    topSearchInput.addEventListener('focus', () => {
      if (topSearchInput.value.trim()) renderMatches(topSearchInput.value);
    });
    topSearchInput.addEventListener('keydown', (e) => {
      if (dropdown.hidden) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightItem(activeIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightItem(activeIdx - 1);
      } else if (e.key === 'Escape') {
        closeDropdown();
      }
    });

    topSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = topSearchInput.value.trim();
      if (!q) {
        showToast('Vui lòng nhập từ khóa cần tìm kiếm.');
        topSearchInput.focus();
        return;
      }
      renderMatches(q);
      if (activeIdx >= 0 && currentMatches[activeIdx]) {
        window.location.href = currentMatches[activeIdx].href;
      } else if (currentMatches.length === 1) {
        window.location.href = currentMatches[0].href;
      }
    });

    document.addEventListener('click', (e) => {
      if (!topSearchForm.contains(e.target)) closeDropdown();
    });
  }

  /* 3. Course Search Box Filter (Homepage — Real Grade + Subject Matcher) */
  const courseFilterForm = document.getElementById('courseFilterForm');
  const filterGrade = document.getElementById('filterGrade');
  const filterSubject = document.getElementById('filterSubject');
  if (courseFilterForm) {
    const COURSE_RECOMMENDATIONS = {
      'tieuhoc:nguvan': {
        title: 'Nền tảng Ngôn ngữ & Đọc hiểu Tiểu học (Lớp 1 – 5)',
        desc: 'Mở rộng vốn từ, cảm thụ Tiếng Việt và rèn viết đoạn văn giàu hình ảnh không phụ thuộc văn mẫu.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'tieuhoc',
        programHref: 'tieu-hoc.html',
        programLabel: 'Xem chương trình Tiểu học',
        courseQuery: 'Nền tảng Ngôn ngữ & Đọc hiểu Tiểu học'
      },
      'tieuhoc:eq': {
        title: 'Kỹ năng Giao tiếp, Thuyết trình & EQ Tiểu học',
        desc: 'Thực hành cầm micro, kể chuyện sáng tạo và gọi tên cảm xúc tự tin trước tập thể.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'tieuhoc',
        programHref: 'tieu-hoc.html',
        programLabel: 'Xem lộ trình EQ Tiểu học',
        courseQuery: 'Kỹ năng Giao tiếp & EQ Tiểu học'
      },
      'tieuhoc:luyenthi': {
        title: 'Ôn thi chuyển cấp Tiếng Việt lớp 5 lên lớp 6 CLC',
        desc: 'Hệ thống trọng tâm đọc hiểu, luyện từ và câu, luyện đề sát cấu trúc tuyển sinh lớp 6.',
        sectionId: 'chinh-phuc-ky-thi',
        grade: 'tieuhoc',
        programHref: 'luyen-thi.html',
        programLabel: 'Xem lộ trình Luyện thi',
        courseQuery: 'Ôn thi chuyển cấp lớp 5 lên lớp 6'
      },
      'thcs:nguvan': {
        title: 'Ngữ văn Tư duy & Đọc hiểu ngữ liệu mới THCS (Lớp 6 – 9)',
        desc: 'Làm chủ kỹ năng đọc hiểu ngoài SGK, tư duy nghị luận xã hội và phân tích văn bản sâu sắc.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'thcs',
        programHref: 'thcs.html',
        programLabel: 'Xem chương trình THCS',
        courseQuery: 'Ngữ văn Tư duy THCS'
      },
      'thcs:eq': {
        title: 'Tranh biện, Thuyết trình & Cân bằng cảm xúc EQ tuổi teen',
        desc: 'Rèn bản lĩnh lập luận văn minh và kỹ năng quản trị cảm xúc, áp lực học đường cho học sinh cấp 2.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'thcs',
        programHref: 'thcs.html',
        programLabel: 'Xem lộ trình EQ THCS',
        courseQuery: 'Kỹ năng Tranh biện & EQ THCS'
      },
      'thcs:luyenthi': {
        title: 'Luyện thi Ngữ văn vào lớp 10 (Công lập top đầu & Trường Chuyên)',
        desc: 'Tối ưu kỹ thuật viết Nghị luận xã hội – Nghị luận văn học, luyện đề thực chiến mục tiêu 8.5–9.25+.',
        sectionId: 'chinh-phuc-ky-thi',
        grade: 'thcs',
        programHref: 'luyen-thi.html',
        programLabel: 'Xem lộ trình thi vào 10',
        courseQuery: 'Luyện thi Ngữ văn vào lớp 10'
      },
      'thpt:nguvan': {
        title: 'Ngữ văn Chuyên sâu & Tư duy Học thuật THPT (Lớp 10 – 12)',
        desc: 'Nâng tầm chiều sâu lập luận, tư duy phản biện đa chiều và kỹ năng viết học thuật chuẩn mực.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'thpt',
        programHref: 'thpt.html',
        programLabel: 'Xem chương trình THPT',
        courseQuery: 'Ngữ văn Chuyên sâu THPT'
      },
      'thpt:eq': {
        title: 'Trí tuệ cảm xúc EQ, Quản trị áp lực & Định hướng THPT',
        desc: 'Giữ vững tâm lý phòng thi, giao tiếp học thuật tự tin và đồng hành định hướng mục tiêu đại học.',
        sectionId: 'chuong-trinh-hoc',
        grade: 'thpt',
        programHref: 'thpt.html',
        programLabel: 'Xem lộ trình EQ THPT',
        courseQuery: 'Quản trị cảm xúc & EQ THPT'
      },
      'thpt:luyenthi': {
        title: 'Luyện thi Tốt nghiệp THPT Quốc gia & Đánh giá năng lực (HSA / V-ACT)',
        desc: 'Tổng ôn trọn bộ chuyên đề trọng tâm, chiến thuật lập ý nhanh và tối ưu điểm 9+ cùng PGS.TS & Thạc sĩ.',
        sectionId: 'chinh-phuc-ky-thi',
        grade: 'thpt',
        programHref: 'luyen-thi.html',
        programLabel: 'Xem lộ trình thi THPT',
        courseQuery: 'Luyện thi Tốt nghiệp THPT & Đánh giá năng lực'
      }
    };

    const resolveRecommendation = (grade, subject) => {
      if (grade && subject && COURSE_RECOMMENDATIONS[`${grade}:${subject}`]) {
        return COURSE_RECOMMENDATIONS[`${grade}:${subject}`];
      }
      if (subject === 'luyenthi') {
        return {
          title: 'Hệ thống Luyện thi chuyển cấp (Lớp 5 lên 6, vào lớp 10 & THPT Quốc gia)',
          desc: 'Lộ trình ôn thi bài bản kết hợp kho đề thi thử có đáp án và chấm chữa chi tiết 1-1.',
          sectionId: 'chinh-phuc-ky-thi',
          grade: '',
          programHref: 'luyen-thi.html',
          programLabel: 'Xem tất cả lớp Luyện thi',
          courseQuery: 'Luyện thi chuyển cấp'
        };
      }
      if (subject === 'eq') {
        return {
          title: 'Chương trình Kỹ năng Giao tiếp, Thuyết trình & Trí tuệ cảm xúc (EQ)',
          desc: 'Tích hợp thực hành sân khấu, nhận diện cảm xúc và tư duy phản biện cho cả 3 cấp học.',
          sectionId: 'chuong-trinh-hoc',
          grade: '',
          programHref: 'chuong-trinh-hoc.html',
          programLabel: 'Khám phá lộ trình EQ',
          courseQuery: 'Kỹ năng giao tiếp & EQ'
        };
      }
      if (subject === 'nguvan') {
        return {
          title: 'Chương trình Ngữ văn Tư duy & Đọc hiểu toàn diện (Tiểu học – THCS – THPT)',
          desc: 'Xây dựng nền tảng đọc hiểu ngữ liệu mới, tư duy viết sáng tạo và lập luận mạch lạc.',
          sectionId: 'chuong-trinh-hoc',
          grade: '',
          programHref: 'chuong-trinh-hoc.html',
          programLabel: 'Xem tổng quan chương trình',
          courseQuery: 'Ngữ văn & Đọc hiểu'
        };
      }
      if (grade && COURSE_RECOMMENDATIONS[`${grade}:nguvan`]) {
        return COURSE_RECOMMENDATIONS[`${grade}:nguvan`];
      }
      return {
        title: 'Tổng quan lộ trình Ngôn ngữ & EQ (Tiểu học – THCS – THPT)',
        desc: 'Chọn cấp học hoặc mục tiêu cụ thể, hoặc khám phá công cụ gợi ý lộ trình 3 bước của CLB.',
        sectionId: 'chuong-trinh-hoc',
        grade: '',
        programHref: 'chuong-trinh-hoc.html',
        programLabel: 'Mở lộ trình 3 bước',
        courseQuery: 'Tư vấn chọn khóa học phù hợp'
      };
    };

    const resultBox = document.createElement('div');
    resultBox.id = 'courseFilterResult';
    resultBox.className = 'course-filter-result';
    resultBox.setAttribute('role', 'status');
    resultBox.setAttribute('aria-live', 'polite');
    resultBox.hidden = true;
    courseFilterForm.appendChild(resultBox);

    const clearHighlights = () => {
      document.querySelectorAll('#chuong-trinh-hoc .course-card, #chinh-phuc-ky-thi .course-card').forEach((card) => {
        card.classList.remove('highlighted');
      });
    };

    courseFilterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const grade = filterGrade?.value || '';
      const subject = filterSubject?.value || '';
      const rec = resolveRecommendation(grade, subject);

      clearHighlights();

      const targetSection = document.getElementById(rec.sectionId) || document.getElementById('chuong-trinh-hoc');
      if (targetSection) {
        const selector = rec.grade ? `.course-card[data-grade="${rec.grade}"]` : '.course-card';
        const matchedCards = targetSection.querySelectorAll(selector);
        matchedCards.forEach((card) => {
          card.classList.add('highlighted');
          setTimeout(() => card.classList.remove('highlighted'), 3600);
        });
      }

      /* Render actionable recommendation banner safely via DOM */
      resultBox.textContent = '';
      const info = document.createElement('div');
      info.className = 'course-filter-result-info';

      const eyebrow = document.createElement('p');
      eyebrow.className = 'course-filter-result-eyebrow';
      eyebrow.textContent = 'Gợi ý phù hợp với lựa chọn của bạn';

      const title = document.createElement('p');
      title.className = 'course-filter-result-title';
      title.textContent = rec.title;

      const desc = document.createElement('p');
      desc.className = 'course-filter-result-desc';
      desc.textContent = rec.desc;

      info.append(eyebrow, title, desc);

      const actions = document.createElement('div');
      actions.className = 'course-filter-result-actions';

      const progLink = document.createElement('a');
      progLink.href = rec.programHref;
      progLink.className = 'course-filter-cta';
      progLink.textContent = rec.programLabel;

      const consultLink = document.createElement('a');
      consultLink.href = `lien-he.html?khoa=${encodeURIComponent(rec.courseQuery)}`;
      consultLink.className = 'course-filter-cta secondary';
      consultLink.textContent = 'Đăng ký tư vấn';

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'course-filter-reset';
      resetBtn.textContent = 'Đặt lại';
      resetBtn.addEventListener('click', () => {
        if (filterGrade) filterGrade.value = '';
        if (filterSubject) filterSubject.value = '';
        clearHighlights();
        resultBox.hidden = true;
      });

      actions.append(progLink, consultLink, resetBtn);
      resultBox.append(info, actions);
      resultBox.hidden = false;

      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const gradeText = grade ? filterGrade.options[filterGrade.selectedIndex].text : 'Tất cả lớp học';
      const subjectText = subject ? filterSubject.options[filterSubject.selectedIndex].text : 'Tất cả môn học';
      showToast(`Đã lọc: ${gradeText} — ${subjectText}`);
    });
  }

  /* 4. Carousel Left / Right Rotation (Desktop) & Smooth Scroll (Mobile) */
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
      if (first) track.appendChild(first);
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
      if (last) track.insertBefore(last, track.firstElementChild);
    });
  });

  /* 5. Upgraded Video Modal (Supports YouTube Embed from CMS + Rich Lesson Preview) */
  const videoModal = document.getElementById('videoModal');
  const openVideoBtn = document.getElementById('openVideoModal');
  const openVideoTriggers = Array.from(document.querySelectorAll('.js-open-video'));
  if (openVideoBtn) openVideoTriggers.push(openVideoBtn);
  const closeVideoBtn = document.getElementById('closeVideoModal');

  const extractYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return null;
    const m = url.trim().match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  };

  if (videoModal && openVideoTriggers.length > 0) {
    const FOCUSABLE_SELECTOR =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
    let lastTrigger = null;
    const videoBox = videoModal.querySelector('.video-modal-box') || videoModal.querySelector('.modal-body');
    const originalImg = videoBox ? videoBox.querySelector('img') : null;
    const videoInfoBar = document.createElement('div');
    videoInfoBar.className = 'video-modal-info';
    videoInfoBar.innerHTML =
      '<div class="video-modal-meta">' +
        '<span class="video-modal-pill">Bài giảng mẫu · CLB Ngôn ngữ &amp; EQ</span>' +
        '<h3 class="video-modal-title">Hành trình nuôi dưỡng Ngôn ngữ, Tư duy và Trí tuệ Cảm xúc</h3>' +
        '<p class="video-modal-desc">Phương pháp tương tác giúp học sinh chủ động đọc hiểu, diễn đạt mạch lạc và tự tin tỏa sáng.</p>' +
      '</div>' +
      '<a href="lien-he.html" class="video-modal-cta">Đăng ký học thử miễn phí</a>';

    let embedWrap = null;

    if (videoBox) {
      videoBox.appendChild(videoInfoBar);
    }

    const openModal = (trigger) => {
      lastTrigger = trigger;
      const customUrl = typeof window.getSiteCmsOverride === 'function' ? window.getSiteCmsOverride('global.intro_video_url') : '';
      const ytId = extractYouTubeId(customUrl);

      if (embedWrap) {
        embedWrap.remove();
        embedWrap = null;
      }

      if (ytId && videoBox) {
        if (originalImg) originalImg.hidden = true;
        embedWrap = document.createElement('div');
        embedWrap.className = 'video-embed-wrap';
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`;
        iframe.title = 'Video bài giảng Ngôn ngữ và EQ';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        embedWrap.appendChild(iframe);
        videoBox.insertBefore(embedWrap, videoInfoBar);
      } else if (originalImg) {
        originalImg.hidden = false;
      }

      videoModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      document.body.classList.add('has-open-modal');
      closeVideoBtn?.focus();
    };

    const closeModal = () => {
      videoModal.classList.remove('open');
      document.body.style.overflow = '';
      document.body.classList.remove('has-open-modal');
      if (embedWrap) {
        embedWrap.remove();
        embedWrap = null;
      }
      if (originalImg) originalImg.hidden = false;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    openVideoTriggers.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn));
    });
    closeVideoBtn?.addEventListener('click', closeModal);
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (!videoModal.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(videoModal.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (!focusables.length) return;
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
  }

  /* 6. Validated Consultation Form (Homepage & Contact Page) + Lead Persistence */
  const consultForm = document.getElementById('consultForm');
  if (consultForm) {
    const inlineAlert = document.createElement('div');
    inlineAlert.className = 'consult-inline-alert';
    inlineAlert.setAttribute('role', 'alert');
    inlineAlert.hidden = true;
    consultForm.insertBefore(inlineAlert, consultForm.firstChild);

    consultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      inlineAlert.hidden = true;

      const fullName = consultForm.querySelector('[name="fullname"]')?.value.trim() || '';
      const phone = consultForm.querySelector('[name="phone"]')?.value.trim() || '';
      const email = consultForm.querySelector('[name="email"]')?.value.trim() || '';
      const grade = consultForm.querySelector('[name="grade"]')?.value.trim() || '';
      const subject = consultForm.querySelector('[name="subject"]')?.value.trim() || '';
      const rawNote = consultForm.querySelector('[name="message"], [name="note"]')?.value.trim() || '';
      const combinedNote = [subject ? `Môn: ${subject}` : '', rawNote].filter(Boolean).join(' | ');
      const pageSource = window.location.pathname.toLowerCase().includes('lien-he') ? 'Liên hệ' : 'Trang chủ';

      const payload = { fullName, phone, email, gradeLevel: grade, note: combinedNote, source: pageSource };

      let saveRes;
      if (window.SiteLeads && typeof window.SiteLeads.addLead === 'function') {
        saveRes = window.SiteLeads.addLead(payload);
      } else {
        /* Fallback inline validation if leads-store.js is not loaded */
        const cleanPhone = phone.replace(/[\s.\-()]/g, '');
        if (fullName.length < 2) {
          saveRes = { ok: false, errors: { fullName: 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).' } };
        } else if (!/^(0|\+84)\d{9,10}$/.test(cleanPhone)) {
          saveRes = { ok: false, errors: { phone: 'Số điện thoại không hợp lệ (gồm 10–11 số, bắt đầu bằng 0 hoặc +84).' } };
        } else {
          saveRes = { ok: true, lead: { code: 'CC-' + String(Date.now()).slice(-4) } };
        }
      }

      if (!saveRes.ok) {
        const firstErr = Object.values(saveRes.errors || {})[0] || 'Vui lòng kiểm tra lại thông tin đăng ký.';
        inlineAlert.className = 'consult-inline-alert is-error';
        inlineAlert.textContent = firstErr;
        inlineAlert.hidden = false;
        showToast(firstErr);
        return;
      }

      const code = saveRes.lead?.code || 'CC-NEW';
      inlineAlert.className = 'consult-inline-alert is-success';
      inlineAlert.textContent = `Cảm ơn ${fullName}! Yêu cầu tư vấn (${code}) đã được ghi nhận. Chúng tôi sẽ liên hệ trong 24 giờ.`;
      inlineAlert.hidden = false;
      showToast(`Đăng ký tư vấn thành công — Mã ${code}`);
      consultForm.reset();
    });
  }

  /* 7. Small Floating Admin Portal Entry Button (Public Pages) */
  if (!document.getElementById('adminQuickBtn') && !document.getElementById('adminLoginView')) {
    const adminLink = document.createElement('a');
    adminLink.id = 'adminQuickBtn';
    adminLink.href = 'admin.html';
    adminLink.className = 'admin-quick-btn';
    adminLink.setAttribute('aria-label', 'Đăng nhập trang quản trị');
    adminLink.title = 'Quản trị viên';
    adminLink.innerHTML =
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
        '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
      '</svg>';
    document.body.appendChild(adminLink);
  }

  window.showSiteToast = showToast;
});
