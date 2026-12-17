/**
 * TeacherDetailPage — Renders teacher profile, accessible tabs,
 * general consultation form, and other-teachers directory.
 */
document.addEventListener('DOMContentLoaded', () => {
  const showToast = (msg) => {
    if (typeof window.showSiteToast === 'function') {
      window.showSiteToast(msg);
    }
  };

  /* 8. Teacher Detail Page — Consumes Contract-First TeacherAPI */
  const teacherDetailRoot = document.getElementById('teacherDetailRoot');
  const teacherAPI = window.TeacherAPI;
  if (teacherDetailRoot && teacherAPI) {
    const errorStateEl = document.getElementById('tdErrorState');
    const profileContentEl = document.getElementById('tdProfileContent');

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    const createSvgIcon = (type) => {
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      if (type === 'check') {
        svg.setAttribute('class', 'td-check-icon');
        svg.setAttribute('viewBox', '0 0 20 20');
        svg.setAttribute('fill', 'currentColor');
        svg.setAttribute('aria-hidden', 'true');
        const circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('cx', '10');
        circle.setAttribute('cy', '10');
        circle.setAttribute('r', '9');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M6.2 10.3l2.5 2.5 5.2-5.4');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#fff');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svg.append(circle, path);
      } else {
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', '5');
        line.setAttribute('y1', '12');
        line.setAttribute('x2', '19');
        line.setAttribute('y2', '12');
        const poly = document.createElementNS(svgNS, 'polyline');
        poly.setAttribute('points', '13 6 19 12 13 18');
        svg.append(line, poly);
      }
      return svg;
    };

    const params = new URLSearchParams(window.location.search);
    const teacherRes = teacherAPI.getTeacher(params.get('id'));

    if (teacherRes.status === 'error') {
      document.title = 'Không tìm thấy giáo viên — Ngôn ngữ và EQ';
      setText('tdBreadcrumbName', 'KHÔNG TÌM THẤY');
      setText('tdErrorCode', `${teacherRes.httpStatus} · ${teacherRes.error.code}`);
      setText('tdErrorMessage', teacherRes.error.message);
      if (errorStateEl) errorStateEl.hidden = false;
      if (profileContentEl) profileContentEl.hidden = true;
      return;
    }

    const teacher = teacherRes.data;
    if (errorStateEl) errorStateEl.hidden = true;
    if (profileContentEl) profileContentEl.hidden = false;

    document.title = `${teacher.name} — Đội ngũ giáo viên | Ngôn ngữ và EQ`;
    setText('tdBreadcrumbName', teacher.name.toUpperCase());
    setText('tdName', teacher.name);
    setText('tdRole', teacher.role);
    setText('tdExpYears', teacher.expYears);
    setText('tdStudentCount', teacher.studentCount);
    setText('tdLevelShort', teacher.levelShort);
    setText('tdQuote', teacher.quote);
    setText('tdSummary', teacher.summary);
    setText('tdDegree', teacher.degree);
    setText('tdSpecialtyMain', teacher.specialtyMain);
    setText('tdGrades', teacher.grades);
    setText('tdStyle', teacher.style);

    const photoEl = document.getElementById('tdPhoto');
    if (photoEl) {
      photoEl.src = teacher.photo;
      photoEl.alt = teacher.name;
    }

    /* Render Bio Paragraphs safely via DOM */
    const bioEl = document.getElementById('tdBioFull');
    if (bioEl) {
      bioEl.textContent = '';
      teacher.bioParagraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        bioEl.appendChild(p);
      });
    }

    /* Render Specialty Tags */
    const tagsEl = document.getElementById('tdTags');
    if (tagsEl) {
      tagsEl.textContent = '';
      teacher.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'td-tag';
        span.textContent = tag;
        tagsEl.appendChild(span);
      });
    }

    /* Render Timeline */
    const timelineEl = document.getElementById('tdTimeline');
    if (timelineEl) {
      timelineEl.textContent = '';
      teacher.timeline.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'td-timeline-item';

        const year = document.createElement('span');
        year.className = 'td-timeline-year';
        year.textContent = item.year;

        const content = document.createElement('div');
        content.className = 'td-timeline-content';

        const title = document.createElement('h3');
        title.className = 'td-timeline-title';
        title.textContent = item.title;

        const desc = document.createElement('p');
        desc.className = 'td-timeline-desc';
        desc.textContent = item.desc;

        content.append(title, desc);
        li.append(year, content);
        timelineEl.appendChild(li);
      });
    }

    /* Render Achievements */
    const achEl = document.getElementById('tdAchievements');
    if (achEl) {
      achEl.textContent = '';
      teacher.achievements.forEach((item) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = item;
        li.append(createSvgIcon('check'), span);
        achEl.appendChild(li);
      });
    }

    /* Render Courses Taught */
    const coursesEl = document.getElementById('tdCourses');
    if (coursesEl) {
      coursesEl.textContent = '';
      teacher.courses.forEach((course) => {
        const link = document.createElement('a');
        link.href = course.href;
        link.className = `td-course-item theme-${course.theme}`;

        const badge = document.createElement('span');
        badge.className = 'td-course-badge';
        badge.textContent = course.badge;

        const title = document.createElement('span');
        title.className = 'td-course-title';
        title.textContent = course.title;

        const arrow = document.createElement('span');
        arrow.className = 'td-course-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';

        link.append(badge, title, arrow);
        coursesEl.appendChild(link);
      });
    }

    /* WAI-ARIA APG Accessible Profile Tabs (all | overview | timeline | highlights) */
    const tabList = document.getElementById('tdTabList');
    const tabs = tabList ? Array.from(tabList.querySelectorAll('.td-tab')) : [];
    const panels = Array.from(document.querySelectorAll('[data-td-panel]'));
    const applyTab = (tabName, shouldFocus) => {
      const validTabs = new Set(['all', 'overview', 'timeline', 'highlights']);
      const activeTab = validTabs.has(tabName) ? tabName : 'all';
      tabs.forEach((btn) => {
        const isActive = btn.dataset.tdTab === activeTab;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive && shouldFocus) btn.focus();
      });
      panels.forEach((panel) => {
        const shouldShow = activeTab === 'all' || panel.dataset.tdPanel === activeTab;
        panel.hidden = !shouldShow;
      });
    };

    if (tabList && tabs.length > 0) {
      applyTab(params.get('tab') || 'all', false);
      tabList.addEventListener('click', (e) => {
        const btn = e.target.closest('.td-tab');
        if (!btn) return;
        applyTab(btn.dataset.tdTab || 'all', false);
      });
      tabList.addEventListener('keydown', (e) => {
        const currentIndex = tabs.indexOf(document.activeElement);
        if (currentIndex === -1) return;
        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex !== null) {
          e.preventDefault();
          applyTab(tabs[nextIndex].dataset.tdTab || 'all', true);
        }
      });
    }

    /* Jump to inline consultation form & focus name input */
    const jumpConsultBtn = document.getElementById('tdJumpConsultBtn');
    const nameInput = document.getElementById('tdInputName');
    if (jumpConsultBtn) {
      jumpConsultBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('tdConsultSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => nameInput?.focus({ preventScroll: true }), 380);
      });
    }

    /* General Detailed Consultation Form with Boundary Validation & Idempotency */
    const teacherConsultForm = document.getElementById('teacherConsultForm');
    const successAlert = document.getElementById('tdConsultSuccess');
    const successTextEl = document.getElementById('tdConsultSuccessText');
    const errorAlert = document.getElementById('tdConsultError');
    const errorTextEl = document.getElementById('tdConsultErrorText');

    if (teacherConsultForm) {
      const clearFieldErrors = () => {
        teacherConsultForm.querySelectorAll('.td-field-error').forEach((el) => {
          el.textContent = '';
        });
        teacherConsultForm.querySelectorAll('.is-invalid').forEach((el) => {
          el.classList.remove('is-invalid');
          el.removeAttribute('aria-invalid');
        });
        if (errorAlert) errorAlert.hidden = true;
      };

      teacherConsultForm.addEventListener('input', (e) => {
        const field = e.target;
        if (!field || !field.name) return;
        field.classList.remove('is-invalid');
        field.removeAttribute('aria-invalid');
        const errSpan = teacherConsultForm.querySelector(`[data-error-for="${field.name}"]`);
        if (errSpan) errSpan.textContent = '';
        if (errorAlert) errorAlert.hidden = true;
      });

      teacherConsultForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFieldErrors();
        if (successAlert) successAlert.hidden = true;

        const formData = new FormData(teacherConsultForm);
        const input = {
          fullName: String(formData.get('fullName') || ''),
          phone: String(formData.get('phone') || ''),
          gradeLevel: String(formData.get('gradeLevel') || ''),
          note: String(formData.get('note') || '')
        };

        const idempotencyKey = teacherAPI.buildConsultationIdempotencyKey(input);
        const result = teacherAPI.submitConsultation(input, idempotencyKey);

        if (result.status === 'error') {
          if (result.error.code === 'VALIDATION_ERROR' && result.error.details) {
            Object.entries(result.error.details).forEach(([fieldName, msg]) => {
              const errSpan = teacherConsultForm.querySelector(`[data-error-for="${fieldName}"]`);
              const inputEl = teacherConsultForm.querySelector(`[name="${fieldName}"]`);
              if (errSpan) errSpan.textContent = `Lỗi: ${String(msg)}`;
              if (inputEl) {
                inputEl.classList.add('is-invalid');
                inputEl.setAttribute('aria-invalid', 'true');
              }
            });
            const firstInvalid = teacherConsultForm.querySelector('.is-invalid');
            firstInvalid?.focus();
          }
          if (errorAlert && errorTextEl) {
            errorTextEl.textContent = result.error.message;
            errorAlert.hidden = false;
          }
          return;
        }

        const { requestCode, isReplayed } = result.data;
        if (!isReplayed && window.SiteLeads && typeof window.SiteLeads.addLead === 'function') {
          window.SiteLeads.addLead({
            code: requestCode,
            fullName: input.fullName,
            phone: input.phone,
            gradeLevel: input.gradeLevel,
            note: input.note,
            source: `Chi tiết giáo viên (${teacher.name})`
          });
        }
        if (successAlert && successTextEl) {
          successTextEl.textContent = isReplayed
            ? `Yêu cầu tư vấn của bạn đã được ghi nhận trước đó (Mã yêu cầu: ${requestCode}). Tư vấn viên CLB Ngôn ngữ & EQ sẽ sớm liên hệ với quý phụ huynh.`
            : `Đăng ký nhận tư vấn thành công! Mã yêu cầu của bạn là ${requestCode}. Tư vấn viên CLB Ngôn ngữ & EQ sẽ liên hệ giải đáp chi tiết trong vòng 24 giờ.`;
          successAlert.hidden = false;
        }
        showToast(isReplayed ? `Yêu cầu đã tồn tại — Mã ${requestCode}` : `Đã gửi yêu cầu tư vấn — Mã ${requestCode}`);
      });
    }

    /* Filterable & Paginated Other Teachers List */
    const othersGrid = document.getElementById('tdOthersGrid');
    const filterPills = document.getElementById('tdFilterPills');
    const paginationEl = document.getElementById('tdPagination');
    const prevPageBtn = document.getElementById('tdPrevPageBtn');
    const nextPageBtn = document.getElementById('tdNextPageBtn');
    const pageInfoEl = document.getElementById('tdPageInfo');

    const listState = {
      level: 'ALL',
      page: 1,
      pageSize: 4
    };

    const renderOtherTeachers = () => {
      if (!othersGrid) return;
      const listRes = teacherAPI.listTeachers({
        excludeId: teacher.id,
        level: listState.level,
        page: listState.page,
        pageSize: listState.pageSize
      });

      if (listRes.status === 'error') {
        othersGrid.textContent = listRes.error.message;
        return;
      }

      const { items, pagination } = listRes.data;
      listState.page = pagination.page;
      othersGrid.textContent = '';

      if (items.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'td-others-empty';
        empty.textContent = 'Hiện chưa có giáo viên khác thuộc cấp học này.';
        othersGrid.appendChild(empty);
      } else {
        items.forEach((t) => {
          const card = document.createElement('article');
          card.className = 'teacher-card';

          const photoWrap = document.createElement('div');
          photoWrap.className = 'teacher-photo';
          const img = document.createElement('img');
          img.src = t.photo;
          img.alt = t.name;
          photoWrap.appendChild(img);

          const body = document.createElement('div');
          body.className = 'teacher-body';

          const h3 = document.createElement('h3');
          h3.className = 'teacher-name';
          h3.textContent = t.name;

          const role = document.createElement('p');
          role.className = 'teacher-role';
          role.textContent = t.role;

          const bio = document.createElement('p');
          bio.className = 'teacher-bio';
          bio.textContent = t.summary;

          const link = document.createElement('a');
          link.href = `chi-tiet-giao-vien.html?id=${encodeURIComponent(t.id)}`;
          link.className = 'study-link-sky';
          link.append('Xem chi tiết ', createSvgIcon('arrow'));

          body.append(h3, role, bio, link);
          card.append(photoWrap, body);
          othersGrid.appendChild(card);
        });
      }

      if (pageInfoEl) {
        pageInfoEl.textContent = `Trang ${pagination.page} / ${pagination.totalPages} (${pagination.totalItems} giáo viên)`;
      }
      if (prevPageBtn) prevPageBtn.disabled = pagination.page <= 1;
      if (nextPageBtn) nextPageBtn.disabled = pagination.page >= pagination.totalPages;
      if (paginationEl) paginationEl.hidden = pagination.totalItems === 0;
    };

    filterPills?.addEventListener('click', (e) => {
      const btn = e.target.closest('.td-filter-pill');
      if (!btn) return;
      listState.level = btn.dataset.level || 'ALL';
      listState.page = 1;
      filterPills.querySelectorAll('.td-filter-pill').forEach((p) => {
        const isSelected = p === btn;
        p.classList.toggle('active', isSelected);
        p.setAttribute('aria-pressed', String(isSelected));
      });
      renderOtherTeachers();
    });

    prevPageBtn?.addEventListener('click', () => {
      if (listState.page > 1) {
        listState.page -= 1;
        renderOtherTeachers();
      }
    });

    nextPageBtn?.addEventListener('click', () => {
      listState.page += 1;
      renderOtherTeachers();
    });

    renderOtherTeachers();
  }
});
