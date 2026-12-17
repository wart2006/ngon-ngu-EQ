/* ==========================================================================
   ADMIN EXAMS PANEL — Quản lý Kho Đề thi & Đáp án (CRUD + ẩn/hiện + khôi phục)
   Tách riêng khỏi admin.page.js để giữ mỗi module dưới ngưỡng bảo trì khỏe.
   ========================================================================== */
(function (root) {
  'use strict';

  function createExamsPanel(ctx) {
    var examsViewEl = ctx.examsViewEl;
    var examModal = ctx.examModal;
    var examModalTitle = ctx.examModalTitle;
    var examForm = ctx.examForm;
    var examAlert = ctx.examAlert;
    var ExamsAPI = ctx.ExamsAPI;
    var ExamsStore = ctx.ExamsStore;
    var state = ctx.state;
    var normalizeText = ctx.normalizeText;
    var closeAllModals = ctx.closeAllModals;
    var renderDashboard = ctx.renderDashboard;
    var showToast = ctx.showToast;

    function openExamModal(exam, isNew) {
      if (!examModal || !examForm) return;
      examAlert.hidden = true;
      document.getElementById('admExamIsNew').value = isNew ? '1' : '0';
      document.getElementById('admExamId').value = isNew ? '' : exam.id;
      examModalTitle.textContent = isNew ? 'Thêm Đề thi & Đáp án mới' : 'Chỉnh sửa Đề thi (' + exam.id + ')';

      document.getElementById('admExamTitle').value = isNew ? '' : exam.title || '';
      document.getElementById('admExamLevel').value = isNew ? 'tieu-hoc' : exam.level || 'tieu-hoc';
      document.getElementById('admExamCategory').value = isNew ? 'luyen-tap' : exam.category || 'luyen-tap';
      document.getElementById('admExamGrade').value = isNew ? '' : exam.gradeTag || '';
      document.getElementById('admExamDuration').value = isNew ? '60 phút' : exam.duration || '';
      document.getElementById('admExamYear').value = isNew ? '2025 – 2026' : exam.year || '2025 – 2026';
      document.getElementById('admExamStructure').value = isNew ? '2 phần (Đọc hiểu + Viết)' : exam.structure || '';
      document.getElementById('admExamSummary').value = isNew ? '' : exam.summary || '';
      document.getElementById('admExamQuestions').value = isNew ? '' : (exam.sampleQuestions || []).join('\n');
      document.getElementById('admExamAnswers').value = isNew ? '' : (exam.answerGuide || []).join('\n');

      examModal.hidden = false;
    }

    function render() {
      if (!examsViewEl || !ExamsAPI || !ExamsStore) return;
      examsViewEl.textContent = '';

      var cmsState = ExamsStore.loadState();
      var defaults = ExamsAPI.getDefaultExams();
      var hiddenSet = {};
      cmsState.hiddenIds.forEach(function (id) {
        hiddenSet[id] = true;
      });

      var combined = [];
      cmsState.added.forEach(function (item) {
        combined.push(Object.assign({}, item, { _isCustom: true, _isHidden: false, _isEdited: false }));
      });
      defaults.forEach(function (item) {
        var ov = cmsState.overrides[item.id];
        combined.push(
          Object.assign({}, item, ov || {}, {
            id: item.id,
            _isCustom: false,
            _isHidden: !!hiddenSet[item.id],
            _isEdited: !!ov
          })
        );
      });

      var q = normalizeText(state.examSearchQuery);
      var filtered = combined.filter(function (ex) {
        if (state.examLevelFilter !== 'all' && ex.level !== state.examLevelFilter) return false;
        if (q) {
          var hay = normalizeText(ex.id + ' ' + ex.title + ' ' + ex.gradeTag + ' ' + ex.categoryLabel);
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      /* Header Card */
      var header = document.createElement('div');
      header.className = 'adm-page-header';
      header.style.marginBottom = '16px';

      var topRow = document.createElement('div');
      topRow.className = 'adm-page-header-top';

      var titleWrap = document.createElement('div');
      var h1 = document.createElement('h1');
      h1.className = 'adm-page-heading';
      h1.textContent = 'Quản lý Kho Đề thi & Đáp án';
      var desc = document.createElement('p');
      desc.className = 'adm-page-desc';
      desc.textContent =
        'Thêm đề mới, chỉnh sửa câu hỏi/đáp án hoặc ẩn đề trên trang de-thi.html (giao diện và bộ lọc giữ cố định).';
      titleWrap.append(h1, desc);

      var actions = document.createElement('div');
      actions.className = 'adm-page-actions';

      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'adm-btn adm-btn-primary adm-btn-sm';
      addBtn.textContent = '+ Thêm đề thi mới';
      addBtn.addEventListener('click', function () {
        openExamModal(null, true);
      });

      var previewLink = document.createElement('a');
      previewLink.href = 'de-thi.html';
      previewLink.target = '_blank';
      previewLink.rel = 'noopener';
      previewLink.className = 'adm-btn adm-btn-secondary adm-btn-sm';
      previewLink.textContent = 'Mở Kho đề thi ↗';

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'adm-btn adm-btn-danger-ghost adm-btn-sm';
      resetBtn.textContent = 'Khôi phục 18 đề gốc';
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Khôi phục toàn bộ kho đề thi về 18 đề mặc định ban đầu?')) return;
        ExamsStore.resetAllExams();
        renderDashboard();
        showToast('Đã khôi phục kho đề thi về mặc định.');
      });

      actions.append(addBtn, previewLink, resetBtn);
      topRow.append(titleWrap, actions);
      header.appendChild(topRow);

      /* Toolbar */
      var toolbar = document.createElement('div');
      toolbar.className = 'adm-toolbar';

      var searchBox = document.createElement('div');
      searchBox.className = 'adm-search-box';
      var searchIn = document.createElement('input');
      searchIn.type = 'search';
      searchIn.className = 'adm-input';
      searchIn.placeholder = 'Tìm theo mã đề, tên đề, lớp...';
      searchIn.value = state.examSearchQuery;
      searchIn.addEventListener('input', function () {
        state.examSearchQuery = searchIn.value;
        render();
      });
      searchBox.appendChild(searchIn);

      var pills = document.createElement('div');
      pills.className = 'adm-filter-pills';
      [
        { id: 'all', label: 'Tất cả (' + combined.length + ')' },
        { id: 'tieu-hoc', label: 'Tiểu học' },
        { id: 'thcs', label: 'THCS' },
        { id: 'thpt', label: 'THPT' }
      ].forEach(function (f) {
        var pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.className = 'adm-pill' + (state.examLevelFilter === f.id ? ' is-active' : '');
        pBtn.textContent = f.label;
        pBtn.addEventListener('click', function () {
          state.examLevelFilter = f.id;
          render();
        });
        pills.appendChild(pBtn);
      });

      toolbar.append(searchBox, pills);
      header.appendChild(toolbar);
      examsViewEl.appendChild(header);

      if (filtered.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'adm-empty';
        empty.textContent = 'Không tìm thấy đề thi nào phù hợp với bộ lọc.';
        examsViewEl.appendChild(empty);
        return;
      }

      var listWrap = document.createElement('div');
      listWrap.className = 'adm-leads-list';

      filtered.forEach(function (ex) {
        var card = document.createElement('article');
        card.className = 'adm-lead-card' + (ex._isHidden ? '' : ' is-new');
        if (ex._isHidden) card.style.opacity = '0.68';

        var top = document.createElement('div');
        top.className = 'adm-lead-top';

        var left = document.createElement('div');
        left.style.display = 'flex';
        left.style.alignItems = 'center';
        left.style.gap = '8px';
        left.style.flexWrap = 'wrap';

        var codeEl = document.createElement('span');
        codeEl.className = 'adm-page-count';
        codeEl.textContent = ex.id;

        var titleEl = document.createElement('h3');
        titleEl.className = 'adm-lead-name';
        titleEl.textContent = ex.title;

        left.append(codeEl, titleEl);

        if (ex._isCustom) {
          var newTag = document.createElement('span');
          newTag.className = 'adm-tag adm-tag-edited';
          newTag.textContent = 'Đề mới thêm';
          left.appendChild(newTag);
        } else if (ex._isEdited) {
          var edTag = document.createElement('span');
          edTag.className = 'adm-tag adm-tag-url';
          edTag.textContent = 'Đã chỉnh sửa';
          left.appendChild(edTag);
        }
        if (ex._isHidden) {
          var hidTag = document.createElement('span');
          hidTag.className = 'adm-status-pill is-new';
          hidTag.textContent = 'Đang ẩn';
          left.appendChild(hidTag);
        }

        var cardActs = document.createElement('div');
        cardActs.className = 'adm-lead-actions';

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
        editBtn.textContent = 'Chỉnh sửa';
        editBtn.addEventListener('click', function () {
          openExamModal(ex, false);
        });
        cardActs.appendChild(editBtn);

        if (ex._isCustom) {
          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'adm-btn adm-btn-danger-ghost adm-btn-sm';
          delBtn.textContent = 'Xóa đề';
          delBtn.addEventListener('click', function () {
            if (!window.confirm('Xóa vĩnh viễn đề thi "' + ex.title + '"?')) return;
            ExamsStore.deleteCustomExam(ex.id);
            renderDashboard();
            showToast('Đã xóa đề thi.');
          });
          cardActs.appendChild(delBtn);
        } else {
          var hideBtn = document.createElement('button');
          hideBtn.type = 'button';
          hideBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
          hideBtn.textContent = ex._isHidden ? 'Hiện lại' : 'Ẩn đề';
          hideBtn.addEventListener('click', function () {
            var r = ExamsStore.toggleHideExam(ex.id);
            renderDashboard();
            showToast(r.hidden ? 'Đã ẩn đề ' + ex.id + ' khỏi trang công khai.' : 'Đã hiển thị lại đề ' + ex.id + '.');
          });
          cardActs.appendChild(hideBtn);

          if (ex._isEdited) {
            var rstBtn = document.createElement('button');
            rstBtn.type = 'button';
            rstBtn.className = 'adm-btn adm-btn-danger-ghost adm-btn-sm';
            rstBtn.textContent = 'Về gốc';
            rstBtn.addEventListener('click', function () {
              ExamsStore.resetDefaultExam(ex.id);
              renderDashboard();
              showToast('Đã khôi phục nội dung gốc cho đề ' + ex.id + '.');
            });
            cardActs.appendChild(rstBtn);
          }
        }

        top.append(left, cardActs);

        var meta = document.createElement('div');
        meta.className = 'adm-lead-meta';
        [
          'Cấp: ' + ex.levelLabel + ' (' + ex.gradeTag + ')',
          'Phân loại: ' + ex.categoryLabel,
          'Thời gian: ' + ex.duration,
          (ex.sampleQuestions || []).length + ' phần đề · ' + (ex.answerGuide || []).length + ' mục đáp án'
        ].forEach(function (t) {
          var s = document.createElement('span');
          s.textContent = t;
          meta.appendChild(s);
        });

        card.append(top, meta);
        listWrap.appendChild(card);
      });

      examsViewEl.appendChild(listWrap);
    }

    if (examForm && ExamsStore) {
      examForm.addEventListener('submit', function (e) {
        e.preventDefault();
        examAlert.hidden = true;
        var isNew = document.getElementById('admExamIsNew').value === '1';
        var payload = {
          id: document.getElementById('admExamId').value,
          title: document.getElementById('admExamTitle').value,
          level: document.getElementById('admExamLevel').value,
          category: document.getElementById('admExamCategory').value,
          gradeTag: document.getElementById('admExamGrade').value,
          duration: document.getElementById('admExamDuration').value,
          year: document.getElementById('admExamYear').value,
          structure: document.getElementById('admExamStructure').value,
          summary: document.getElementById('admExamSummary').value,
          sampleQuestions: document.getElementById('admExamQuestions').value,
          answerGuide: document.getElementById('admExamAnswers').value
        };
        var res = ExamsStore.saveExam(payload, isNew);
        if (!res.ok) {
          var firstErr = Object.values(res.errors || {})[0] || 'Vui lòng kiểm tra lại thông tin đề thi.';
          examAlert.textContent = firstErr;
          examAlert.hidden = false;
          return;
        }
        closeAllModals();
        renderDashboard();
        showToast(isNew ? 'Đã thêm đề thi mới (' + res.exam.id + ').' : 'Đã cập nhật đề thi (' + res.exam.id + ').');
      });
    }

    return { render: render, openExamModal: openExamModal };
  }

  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.AdminPanels = root.SiteCMS.AdminPanels || {};
  root.SiteCMS.AdminPanels.createExamsPanel = createExamsPanel;
})(typeof window !== 'undefined' ? window : globalThis);
