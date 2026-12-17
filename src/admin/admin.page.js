/* ==========================================================================
   ADMIN PAGE CONTROLLER — Điều khiển đăng nhập & biên tập nội dung khóa bố cục
   ========================================================================== */
(function () {
  'use strict';

  var CMS = window.SiteCMS || {};
  var Schema = CMS.Schema;
  var Store = CMS.Store;
  var Auth = CMS.Auth;
  var Leads = window.SiteLeads;
  var ExamsAPI = window.ExamsAPI;
  var ExamsStore = CMS.ExamsStore;
  var AdminPanels = CMS.AdminPanels || {};

  if (!Schema || !Store || !Auth) return;

  var state = {
    activeView: 'cms', // 'cms' | 'leads' | 'exams'
    activePageId: 'global',
    activeTeacherId: '1',
    leadStatusFilter: 'all', // 'all' | 'new' | 'contacted'
    examLevelFilter: 'all', // 'all' | 'tieu-hoc' | 'thcs' | 'thpt'
    examSearchQuery: '',
    searchQuery: '',
    typeFilter: 'all', // 'all' | 'text' | 'image' | 'modified'
    expandedSections: {}, // key: pageScope + '::' + secName -> boolean
    savedOverrides: {},
    draftValues: {}, // Only holds edited unsaved inputs for active session
    fieldErrors: {},
    galleryTargetKey: null
  };

  /* DOM refs */
  var loginView = document.getElementById('adminLoginView');
  var dashboardView = document.getElementById('adminDashboardView');
  var loginForm = document.getElementById('adminLoginForm');
  var loginUserInput = document.getElementById('adminUsername');
  var loginPassInput = document.getElementById('adminPassword');
  var togglePassBtn = document.getElementById('toggleLoginPassBtn');
  var loginErrorBox = document.getElementById('adminLoginError');

  var pageListEl = document.getElementById('adminPageList');
  var leadsNavBtn = document.getElementById('adminLeadsNavBtn');
  var leadsBadgeEl = document.getElementById('adminLeadsBadge');
  var leadsViewEl = document.getElementById('adminLeadsView');
  var examsNavBtn = document.getElementById('adminExamsNavBtn');
  var examsBadgeEl = document.getElementById('adminExamsBadge');
  var examsViewEl = document.getElementById('adminExamsView');
  var examModal = document.getElementById('adminExamModal');
  var examModalTitle = document.getElementById('examModalTitle');
  var examForm = document.getElementById('adminExamForm');
  var examAlert = document.getElementById('adminExamAlert');
  var pageHeaderEl = document.querySelector('.adm-page-header');
  var policyBannerEl = document.querySelector('.adm-policy-banner');
  var mobilePageSelect = document.getElementById('adminMobilePageSelect');
  var totalEditedCountEl = document.getElementById('adminTotalEditedCount');
  var totalSlotsCountEl = document.getElementById('adminTotalSlotsCount');

  var pageTitleEl = document.getElementById('adminPageTitle');
  var pageDescEl = document.getElementById('adminPageDesc');
  var previewPageLink = document.getElementById('adminPreviewPageLink');
  var resetPageBtn = document.getElementById('adminResetPageBtn');
  var resetAllBtn = document.getElementById('adminResetAllBtn');

  var slotSearchInput = document.getElementById('adminSlotSearch');
  var teacherPickerEl = document.getElementById('adminTeacherPicker');
  var filterPills = document.querySelectorAll('[data-filter-type]');
  var toggleAllSectionsBtn = document.getElementById('adminToggleAllSectionsBtn');
  var editorContainer = document.getElementById('adminEditorContainer');

  var saveBarEl = document.getElementById('adminSaveBar');
  var saveStatusEl = document.getElementById('adminSaveStatus');
  var saveBtn = document.getElementById('adminSaveBtn');
  var discardBtn = document.getElementById('adminDiscardBtn');

  var logoutBtn = document.getElementById('adminLogoutBtn');
  var openBackupBtn = document.getElementById('adminOpenBackupBtn');
  var openPassBtn = document.getElementById('adminOpenPassBtn');

  /* Modals */
  var galleryModal = document.getElementById('adminGalleryModal');
  var galleryGrid = document.getElementById('adminGalleryGrid');
  var backupModal = document.getElementById('adminBackupModal');
  var exportJsonBtn = document.getElementById('adminExportJsonBtn');
  var importJsonInput = document.getElementById('adminImportJsonInput');
  var backupAlert = document.getElementById('adminBackupAlert');

  var passModal = document.getElementById('adminPassModal');
  var passForm = document.getElementById('adminPassForm');
  var passAlert = document.getElementById('adminPassAlert');

  var toastEl = document.getElementById('adminToast');
  var toastTimer = null;

  /* ========================================================================
     HELPERS
     ======================================================================== */
  function showToast(message, isError) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = 'adm-toast' + (isError ? ' is-error' : '');
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3400);
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function getEffectiveValue(slot) {
    if (Object.prototype.hasOwnProperty.call(state.draftValues, slot.key)) {
      return state.draftValues[slot.key];
    }
    if (Object.prototype.hasOwnProperty.call(state.savedOverrides, slot.key)) {
      return state.savedOverrides[slot.key];
    }
    return slot.defaultValue;
  }

  function hasUnsavedChanges() {
    var keys = Object.keys(state.draftValues);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var slot = Schema.getSlot(k);
      if (!slot) continue;
      var savedVal = Object.prototype.hasOwnProperty.call(state.savedOverrides, k)
        ? state.savedOverrides[k]
        : slot.defaultValue;
      if (state.draftValues[k] !== savedVal) return true;
    }
    return false;
  }

  function countUnsaved() {
    var keys = Object.keys(state.draftValues);
    var count = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var slot = Schema.getSlot(k);
      if (!slot) continue;
      var savedVal = Object.prototype.hasOwnProperty.call(state.savedOverrides, k)
        ? state.savedOverrides[k]
        : slot.defaultValue;
      if (state.draftValues[k] !== savedVal) count++;
    }
    return count;
  }

  function compressImageFile(file, callback) {
    var allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (allowed.indexOf(file.type) === -1) {
      callback('Chỉ hỗ trợ ảnh định dạng PNG, JPG hoặc WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      callback('Tệp ảnh gốc quá lớn (> 10MB). Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }

    var reader = new FileReader();
    reader.onerror = function () {
      callback('Không thể đọc tệp ảnh từ máy.');
    };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () {
        callback('Tệp tải lên không phải hình ảnh hợp lệ.');
      };
      img.onload = function () {
        var maxW = 1280;
        var maxH = 1280;
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        var ratio = Math.min(1, maxW / w, maxH / h);
        var outW = Math.max(1, Math.round(w * ratio));
        var outH = Math.max(1, Math.round(h * ratio));

        var canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, outW, outH);

        /* Giữ PNG cho logo/ảnh nhỏ có nền trong suốt, nén JPEG 0.82 cho ảnh lớn */
        var dataUrl;
        if (file.type === 'image/png' && outW <= 560 && outH <= 560) {
          dataUrl = canvas.toDataURL('image/png');
        } else {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }

        if (dataUrl.length > 1400000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        callback(null, dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ========================================================================
     VIEW SWITCHING (AUTH GATE)
     ======================================================================== */
  function renderAuthGate() {
    if (Auth.isAuthenticated()) {
      loginView.hidden = true;
      dashboardView.hidden = false;
      state.savedOverrides = Store.loadAll();
      renderDashboard();
    } else {
      dashboardView.hidden = true;
      loginView.hidden = false;
      state.draftValues = {};
      state.fieldErrors = {};
      if (loginPassInput) loginPassInput.value = '';
      if (loginUserInput) loginUserInput.focus();
    }
  }

  /* ========================================================================
     RENDER DASHBOARD
     ======================================================================== */
  function renderSidebar() {
    pageListEl.innerHTML = '';
    mobilePageSelect.innerHTML = '';

    var totalModified = Object.keys(state.savedOverrides).length;
    totalEditedCountEl.textContent = String(totalModified);
    totalSlotsCountEl.textContent = String(Schema.SLOTS.length);

    if (leadsNavBtn && leadsBadgeEl && Leads) {
      var newLeads = Leads.countNewLeads();
      var totalLeads = Leads.listLeads().length;
      leadsNavBtn.classList.toggle('is-active', state.activeView === 'leads');
      leadsBadgeEl.textContent = newLeads > 0 ? newLeads + ' mới' : String(totalLeads);
      leadsBadgeEl.className = 'adm-page-count' + (newLeads > 0 ? ' has-edits' : '');
    }

    if (examsNavBtn && examsBadgeEl && ExamsAPI) {
      var countsRes = ExamsAPI.getLevelCounts();
      var liveExamCount = countsRes && countsRes.status === 'ok' ? countsRes.data.all : 18;
      examsNavBtn.classList.toggle('is-active', state.activeView === 'exams');
      examsBadgeEl.textContent = String(liveExamCount);
    }

    var leadsOpt = document.createElement('option');
    leadsOpt.value = '__leads__';
    leadsOpt.textContent = 'Hộp thư Đăng ký tư vấn' + (Leads ? ' (' + Leads.listLeads().length + ')' : '');
    if (state.activeView === 'leads') leadsOpt.selected = true;
    mobilePageSelect.appendChild(leadsOpt);

    var examsOpt = document.createElement('option');
    examsOpt.value = '__exams__';
    examsOpt.textContent = 'Quản lý Kho Đề thi & Đáp án';
    if (state.activeView === 'exams') examsOpt.selected = true;
    mobilePageSelect.appendChild(examsOpt);

    for (var i = 0; i < Schema.PAGES.length; i++) {
      var page = Schema.PAGES[i];
      var modified = Store.countModifiedForPage(page.id, state.savedOverrides);
      var total = Schema.getSlotsByPage(page.id).length;

      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      var isActiveCms = state.activeView === 'cms' && page.id === state.activePageId;
      btn.className = 'adm-page-btn' + (isActiveCms ? ' is-active' : '');
      btn.setAttribute('data-page-id', page.id);
      if (isActiveCms) {
        btn.setAttribute('aria-current', 'page');
      }

      var labelSpan = document.createElement('span');
      labelSpan.textContent = page.label;

      var countSpan = document.createElement('span');
      countSpan.className = 'adm-page-count' + (modified > 0 ? ' has-edits' : '');
      countSpan.textContent = modified > 0 ? modified + '/' + total : String(total);
      countSpan.title = modified > 0 ? modified + ' mục đã chỉnh sửa' : total + ' mục cố định';

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);
      btn.addEventListener('click', (function (pid) {
        return function () {
          switchPage(pid);
        };
      })(page.id));

      li.appendChild(btn);
      pageListEl.appendChild(li);

      /* Mobile select option */
      var opt = document.createElement('option');
      opt.value = page.id;
      opt.textContent = page.label + (modified > 0 ? ' (' + modified + ' đã sửa)' : '');
      if (state.activeView === 'cms' && page.id === state.activePageId) opt.selected = true;
      mobilePageSelect.appendChild(opt);
    }
  }

  function switchPage(pageId) {
    if (pageId === '__leads__') {
      state.activeView = 'leads';
      renderDashboard();
      return;
    }
    if (pageId === '__exams__') {
      state.activeView = 'exams';
      renderDashboard();
      return;
    }
    state.activeView = 'cms';
    state.activePageId = pageId;
    state.searchQuery = '';
    if (slotSearchInput) slotSearchInput.value = '';
    renderDashboard();
  }

  function updateSaveBar() {
    var unsaved = countUnsaved();
    if (unsaved > 0) {
      saveBarEl.hidden = false;
      saveStatusEl.textContent = 'Bạn có ' + unsaved + ' mục chưa lưu. Nhấn "Lưu thay đổi" để áp dụng ngay ra trang web.';
    } else {
      saveBarEl.hidden = true;
    }
  }

  function formatCounter(len, limit) {
    return len + ' / ' + limit;
  }

  function applyCounterTone(el, len, limit) {
    el.classList.remove('is-warn', 'is-over');
    if (len > limit) el.classList.add('is-over');
    else if (len >= Math.floor(limit * 0.85)) el.classList.add('is-warn');
  }

  function buildTextSlotEditor(slot, value, uiRefs) {
    var wrap = document.createElement('div');
    var inputEl =
      slot.type === 'textarea'
        ? document.createElement('textarea')
        : document.createElement('input');

    if (slot.type === 'textarea') {
      inputEl.className = 'adm-textarea' + (state.fieldErrors[slot.key] ? ' is-invalid' : '');
      inputEl.rows = value.length > 180 ? 4 : 3;
    } else {
      inputEl.type = slot.type === 'url' ? 'url' : 'text';
      inputEl.className = 'adm-input' + (state.fieldErrors[slot.key] ? ' is-invalid' : '');
      if (slot.type === 'url') {
        inputEl.placeholder = 'https://...';
      }
    }

    inputEl.id = 'slot_' + slot.key.replace(/[^a-z0-9]/gi, '_');
    inputEl.value = value;
    inputEl.maxLength = (slot.maxLength || 300) + 20;

    var limit = slot.maxLength || 300;
    if (uiRefs && uiRefs.counterEl) {
      uiRefs.counterEl.textContent = formatCounter(value.length, limit);
      applyCounterTone(uiRefs.counterEl, value.length, limit);
    }

    var errEl = document.createElement('p');
    errEl.className = 'adm-slot-error';
    errEl.hidden = !state.fieldErrors[slot.key];
    errEl.textContent = state.fieldErrors[slot.key] || '';

    inputEl.addEventListener('input', function () {
      var next = inputEl.value;
      state.draftValues[slot.key] = next;
      if (uiRefs && uiRefs.counterEl) {
        uiRefs.counterEl.textContent = formatCounter(next.length, limit);
        applyCounterTone(uiRefs.counterEl, next.length, limit);
      }

      var check = Store.validateSlotValue(slot.key, next);
      if (!check.valid) {
        state.fieldErrors[slot.key] = check.error;
        inputEl.classList.add('is-invalid');
        errEl.textContent = check.error;
        errEl.hidden = false;
      } else {
        delete state.fieldErrors[slot.key];
        inputEl.classList.remove('is-invalid');
        errEl.hidden = true;
      }
      if (uiRefs && typeof uiRefs.syncRowState === 'function') {
        uiRefs.syncRowState(next);
      }
      updateSaveBar();
    });

    wrap.appendChild(inputEl);
    wrap.appendChild(errEl);

    if (slot.hint) {
      var hintP = document.createElement('p');
      hintP.className = 'adm-slot-hint';
      hintP.textContent = slot.hint;
      wrap.appendChild(hintP);
    }

    return wrap;
  }

  function describeImageSource(val, defaultVal) {
    if (!val) return 'Chưa có ảnh';
    if (val === defaultVal) return 'Đang dùng ảnh gốc mặc định';
    if (val.indexOf('data:image/') === 0) return 'Ảnh đã tải lên từ máy (đã tự tối ưu dung lượng)';
    if (val.indexOf('https://') === 0) return 'Ảnh từ liên kết ngoài (HTTPS)';
    return 'Ảnh từ thư mục kho cv/';
  }

  function buildImageSlotEditor(slot, value, uiRefs) {
    var box = document.createElement('div');
    box.className = 'adm-img-editor';

    /* Preview */
    var previewBox = document.createElement('div');
    previewBox.className = 'adm-img-preview-box';

    var imgEl = document.createElement('img');
    imgEl.alt = slot.label;
    imgEl.src = value;

    var imgErr = document.createElement('span');
    imgErr.className = 'adm-img-preview-err';
    imgErr.textContent = 'Không tải được ảnh xem trước';
    imgErr.hidden = true;

    imgEl.addEventListener('error', function () {
      imgEl.hidden = true;
      imgErr.hidden = false;
    });
    imgEl.addEventListener('load', function () {
      imgEl.hidden = false;
      imgErr.hidden = true;
    });

    previewBox.appendChild(imgEl);
    previewBox.appendChild(imgErr);

    /* Controls */
    var controls = document.createElement('div');
    controls.className = 'adm-img-controls';

    var captionEl = document.createElement('p');
    captionEl.className = 'adm-img-source-caption';
    captionEl.textContent = describeImageSource(value, slot.defaultValue);

    var urlWrap = document.createElement('div');
    urlWrap.className = 'adm-img-url-wrap';
    urlWrap.hidden = !state.fieldErrors[slot.key];

    var pathInput = document.createElement('input');
    pathInput.type = 'text';
    pathInput.id = 'slot_' + slot.key.replace(/[^a-z0-9]/gi, '_');
    pathInput.className = 'adm-input' + (state.fieldErrors[slot.key] ? ' is-invalid' : '');
    pathInput.value = value.indexOf('data:image/') === 0 ? '[Ảnh đã tải lên từ máy]' : value;
    pathInput.placeholder = 'Dán link ảnh https://... hoặc đường dẫn cv/...';
    pathInput.setAttribute('aria-label', 'Đường dẫn ảnh cho ' + slot.label);
    urlWrap.appendChild(pathInput);

    var errEl = document.createElement('p');
    errEl.className = 'adm-slot-error';
    errEl.hidden = !state.fieldErrors[slot.key];
    errEl.textContent = state.fieldErrors[slot.key] || '';

    function applyNewImage(nextVal, displayText) {
      state.draftValues[slot.key] = nextVal;
      var check = Store.validateSlotValue(slot.key, nextVal);
      if (!check.valid) {
        state.fieldErrors[slot.key] = check.error;
        pathInput.classList.add('is-invalid');
        errEl.textContent = check.error;
        errEl.hidden = false;
        urlWrap.hidden = false;
      } else {
        delete state.fieldErrors[slot.key];
        pathInput.classList.remove('is-invalid');
        errEl.hidden = true;
        imgEl.hidden = false;
        imgErr.hidden = true;
        imgEl.src = check.value;
      }
      if (typeof displayText === 'string') {
        pathInput.value = displayText;
      }
      captionEl.textContent = describeImageSource(nextVal, slot.defaultValue);
      if (uiRefs && typeof uiRefs.syncRowState === 'function') {
        uiRefs.syncRowState(nextVal);
      }
      updateSaveBar();
    }

    pathInput.addEventListener('input', function () {
      if (pathInput.value === '[Ảnh đã tải lên từ máy]') return;
      applyNewImage(pathInput.value.trim());
    });

    var btnRow = document.createElement('div');
    btnRow.className = 'adm-img-actions';

    /* Upload from computer */
    var uploadLabel = document.createElement('label');
    uploadLabel.className = 'adm-btn adm-btn-secondary adm-btn-sm adm-file-label';
    uploadLabel.textContent = 'Tải ảnh từ máy';
    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/png,image/jpeg,image/webp';
    fileInput.setAttribute('aria-label', 'Tải ảnh từ máy cho ' + slot.label);
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      compressImageFile(file, function (err, dataUrl) {
        fileInput.value = '';
        if (err) {
          state.fieldErrors[slot.key] = err;
          errEl.textContent = err;
          errEl.hidden = false;
          showToast(err, true);
          return;
        }
        applyNewImage(dataUrl, '[Ảnh đã tải lên: ' + file.name + ']');
        showToast('Đã nạp và tối ưu ảnh "' + file.name + '". Hãy bấm Lưu thay đổi.');
      });
    });
    uploadLabel.appendChild(fileInput);

    /* Choose from cv/ gallery */
    var galleryBtn = document.createElement('button');
    galleryBtn.type = 'button';
    galleryBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
    galleryBtn.textContent = 'Chọn từ kho có sẵn';
    galleryBtn.addEventListener('click', function () {
      openGalleryModal(slot.key);
    });

    /* Toggle raw URL / path input (hidden by default to reduce clutter) */
    var toggleUrlBtn = document.createElement('button');
    toggleUrlBtn.type = 'button';
    toggleUrlBtn.className = 'adm-btn-link';
    toggleUrlBtn.textContent = urlWrap.hidden ? 'Nhập link ảnh' : 'Ẩn link ảnh';
    toggleUrlBtn.setAttribute('aria-expanded', urlWrap.hidden ? 'false' : 'true');
    toggleUrlBtn.addEventListener('click', function () {
      urlWrap.hidden = !urlWrap.hidden;
      toggleUrlBtn.textContent = urlWrap.hidden ? 'Nhập link ảnh' : 'Ẩn link ảnh';
      toggleUrlBtn.setAttribute('aria-expanded', urlWrap.hidden ? 'false' : 'true');
      if (!urlWrap.hidden) pathInput.focus();
    });

    btnRow.append(uploadLabel, galleryBtn, toggleUrlBtn);

    controls.append(captionEl, btnRow, urlWrap, errEl);
    if (slot.hint) {
      var hintEl = document.createElement('p');
      hintEl.className = 'adm-slot-hint';
      hintEl.textContent = slot.hint;
      controls.appendChild(hintEl);
    }

    box.appendChild(previewBox);
    box.appendChild(controls);
    return box;
  }

  function renderTeacherPicker() {
    if (!teacherPickerEl) return;
    if (state.activePageId !== 'chi-tiet-giao-vien') {
      teacherPickerEl.hidden = true;
      teacherPickerEl.innerHTML = '';
      return;
    }

    teacherPickerEl.hidden = false;
    teacherPickerEl.innerHTML = '';

    var title = document.createElement('p');
    title.className = 'adm-teacher-picker-title';
    title.textContent = 'Chọn giảng viên cần chỉnh sửa hồ sơ chi tiết (tự động đồng bộ toàn website):';
    teacherPickerEl.appendChild(title);

    var chips = document.createElement('div');
    chips.className = 'adm-teacher-chips';

    var metaList = Schema.TEACHERS_META || [];
    for (var i = 0; i < metaList.length; i++) {
      var meta = metaList[i];
      var nameSlot = Schema.getSlot('teacher.' + meta.id + '.name');
      var liveName = nameSlot ? getEffectiveValue(nameSlot) : meta.defaultName;

      var tSlots = Schema.getSlotsByTeacher(meta.id);
      var editedCnt = 0;
      for (var s = 0; s < tSlots.length; s++) {
        if (Object.prototype.hasOwnProperty.call(state.savedOverrides, tSlots[s].key)) {
          editedCnt++;
        }
      }

      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'adm-teacher-chip' + (state.activeTeacherId === meta.id ? ' is-active' : '');
      chip.textContent = 'GV #' + meta.id + ' · ' + liveName;

      if (editedCnt > 0) {
        var b = document.createElement('span');
        b.className = 'adm-teacher-chip-badge';
        b.textContent = String(editedCnt);
        chip.appendChild(b);
      }

      chip.addEventListener('click', (function (tid) {
        return function () {
          state.activeTeacherId = tid;
          renderEditor();
        };
      })(meta.id));

      chips.appendChild(chip);
    }

    /* Khung chung trang chi tiết */
    var commonSlots = Schema.getSlotsByTeacher('common');
    var commonEdited = 0;
    for (var c = 0; c < commonSlots.length; c++) {
      if (Object.prototype.hasOwnProperty.call(state.savedOverrides, commonSlots[c].key)) {
        commonEdited++;
      }
    }
    var commonChip = document.createElement('button');
    commonChip.type = 'button';
    commonChip.className = 'adm-teacher-chip' + (state.activeTeacherId === 'common' ? ' is-active' : '');
    commonChip.textContent = 'Khung chung trang chi tiết';
    if (commonEdited > 0) {
      var cb = document.createElement('span');
      cb.className = 'adm-teacher-chip-badge';
      cb.textContent = String(commonEdited);
      commonChip.appendChild(cb);
    }
    commonChip.addEventListener('click', function () {
      state.activeTeacherId = 'common';
      renderEditor();
    });
    chips.appendChild(commonChip);

    teacherPickerEl.appendChild(chips);
  }

  function renderEditor() {
    var page = Schema.getPage(state.activePageId);
    if (!page) return;

    pageTitleEl.textContent = page.label;
    pageDescEl.textContent = page.description;

    renderTeacherPicker();

    var allSlots;
    if (page.id === 'chi-tiet-giao-vien') {
      allSlots = Schema.getSlotsByTeacher(state.activeTeacherId);
      if (state.activeTeacherId === 'common') {
        previewPageLink.href = 'chi-tiet-giao-vien.html?id=1';
        previewPageLink.textContent = 'Mở trang xem trực tiếp ↗';
        resetPageBtn.textContent = 'Khôi phục khung chung';
      } else {
        previewPageLink.href = 'chi-tiet-giao-vien.html?id=' + state.activeTeacherId;
        previewPageLink.textContent = 'Mở trang GV #' + state.activeTeacherId + ' trực tiếp ↗';
        resetPageBtn.textContent = 'Khôi phục GV #' + state.activeTeacherId;
      }
    } else {
      allSlots = Schema.getSlotsByPage(page.id);
      previewPageLink.href = page.file;
      previewPageLink.textContent = 'Mở trang xem trực tiếp ↗';
      resetPageBtn.textContent = 'Khôi phục trang này';
    }
    var q = normalizeText(state.searchQuery.trim());
    var filtered = [];

    for (var i = 0; i < allSlots.length; i++) {
      var s = allSlots[i];
      if (state.typeFilter === 'image' && s.type !== 'image') continue;
      if (state.typeFilter === 'text' && s.type === 'image') continue;
      if (state.typeFilter === 'modified' && getEffectiveValue(s) === s.defaultValue) continue;
      if (q) {
        var hay = normalizeText(s.label + ' ' + s.section + ' ' + s.key);
        if (hay.indexOf(q) === -1) continue;
      }
      filtered.push(s);
    }

    editorContainer.textContent = '';

    if (filtered.length === 0) {
      if (toggleAllSectionsBtn) toggleAllSectionsBtn.hidden = true;
      var empty = document.createElement('div');
      empty.className = 'adm-empty';
      var emptyMsg = document.createElement('p');
      emptyMsg.style.cssText = 'margin:0 0 12px;font-weight:700;color:#0d3b66;';
      emptyMsg.textContent =
        state.typeFilter === 'modified'
          ? 'Trang này chưa có mục nào được chỉnh sửa so với mặc định.'
          : 'Không tìm thấy trường nội dung phù hợp.';
      empty.appendChild(emptyMsg);
      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
      clearBtn.textContent = 'Xem tất cả mục';
      clearBtn.addEventListener('click', function () {
        state.searchQuery = '';
        state.typeFilter = 'all';
        slotSearchInput.value = '';
        syncFilterPills();
        renderEditor();
      });
      empty.appendChild(clearBtn);
      editorContainer.appendChild(empty);
      return;
    }

    /* Group slots by section in declared order */
    var sections = [];
    var sectionMap = {};
    for (var j = 0; j < filtered.length; j++) {
      var slot = filtered[j];
      if (!sectionMap[slot.section]) {
        sectionMap[slot.section] = [];
        sections.push(slot.section);
      }
      sectionMap[slot.section].push(slot);
    }

    var pageScope = page.id === 'chi-tiet-giao-vien' ? page.id + ':' + state.activeTeacherId : page.id;
    var forceExpandAll = Boolean(q || state.typeFilter === 'modified' || sections.length <= 2);
    var openCount = 0;

    function createChevronSvg() {
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '14');
      svg.setAttribute('height', '14');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2.4');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      var poly = document.createElementNS(svgNS, 'polyline');
      poly.setAttribute('points', '6 9 12 15 18 9');
      svg.appendChild(poly);
      return svg;
    }

    function syncToggleAllLabel() {
      if (!toggleAllSectionsBtn) return;
      toggleAllSectionsBtn.hidden = sections.length <= 1;
      var anyCollapsed = editorContainer.querySelector('.adm-section-card.is-collapsed') !== null;
      toggleAllSectionsBtn.textContent = anyCollapsed ? 'Mở tất cả' : 'Thu gọn';
    }

    for (var secIdx = 0; secIdx < sections.length; secIdx++) {
      var secName = sections[secIdx];
      var secSlots = sectionMap[secName];
      var secStateKey = pageScope + '::' + secName;

      var secEditedCount = 0;
      var secHasDraftOrErr = false;
      for (var m = 0; m < secSlots.length; m++) {
        var ms = secSlots[m];
        if (getEffectiveValue(ms) !== ms.defaultValue) secEditedCount++;
        if (
          Object.prototype.hasOwnProperty.call(state.draftValues, ms.key) ||
          Boolean(state.fieldErrors[ms.key])
        ) {
          secHasDraftOrErr = true;
        }
      }

      var isExpanded;
      if (forceExpandAll || secHasDraftOrErr) {
        isExpanded = true;
      } else if (Object.prototype.hasOwnProperty.call(state.expandedSections, secStateKey)) {
        isExpanded = state.expandedSections[secStateKey];
      } else {
        isExpanded = secIdx === 0;
      }
      if (isExpanded) openCount++;

      var card = document.createElement('section');
      card.className = 'adm-section-card' + (isExpanded ? '' : ' is-collapsed');
      card.dataset.secKey = secStateKey;

      var listId = 'admSecList_' + secIdx;
      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'adm-section-head';
      head.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      head.setAttribute('aria-controls', listId);

      var headLeft = document.createElement('span');
      headLeft.className = 'adm-section-head-left';
      var chev = document.createElement('span');
      chev.className = 'adm-section-chevron';
      chev.appendChild(createChevronSvg());
      var h3 = document.createElement('span');
      h3.className = 'adm-section-name';
      h3.textContent = secName;
      headLeft.append(chev, h3);

      var headRight = document.createElement('span');
      headRight.className = 'adm-section-head-right';
      if (secEditedCount > 0) {
        var edBadge = document.createElement('span');
        edBadge.className = 'adm-section-edited-pill';
        edBadge.textContent = secEditedCount + ' đã sửa';
        headRight.appendChild(edBadge);
      }
      var cnt = document.createElement('span');
      cnt.className = 'adm-page-count';
      cnt.textContent = secSlots.length + ' mục';
      headRight.appendChild(cnt);

      head.append(headLeft, headRight);

      var list = document.createElement('div');
      list.id = listId;
      list.className = 'adm-slot-list';
      list.hidden = !isExpanded;

      head.addEventListener(
        'click',
        (function (cEl, hEl, lEl, keyRef) {
          return function () {
            var willOpen = lEl.hidden;
            lEl.hidden = !willOpen;
            cEl.classList.toggle('is-collapsed', !willOpen);
            hEl.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            state.expandedSections[keyRef] = willOpen;
            syncToggleAllLabel();
          };
        })(card, head, list, secStateKey)
      );

      for (var k = 0; k < secSlots.length; k++) {
        (function (item) {
          var currentVal = getEffectiveValue(item);
          var isModified = currentVal !== item.defaultValue;
          var savedVal = Object.prototype.hasOwnProperty.call(state.savedOverrides, item.key)
            ? state.savedOverrides[item.key]
            : item.defaultValue;
          var isDraft = Object.prototype.hasOwnProperty.call(state.draftValues, item.key) && currentVal !== savedVal;

          var slotCard = document.createElement('div');
          slotCard.className =
            'adm-slot-item' + (isDraft ? ' is-draft' : isModified ? ' is-modified' : '');

          var top = document.createElement('div');
          top.className = 'adm-slot-top';

          var meta = document.createElement('div');
          meta.className = 'adm-slot-meta';

          var label = document.createElement('label');
          label.className = 'adm-slot-label';
          label.htmlFor = 'slot_' + item.key.replace(/[^a-z0-9]/gi, '_');
          label.textContent = item.label;

          var statusTag = document.createElement('span');
          statusTag.className = isDraft ? 'adm-tag adm-tag-draft' : 'adm-tag adm-tag-edited';
          statusTag.textContent = isDraft ? 'Chưa lưu' : 'Đã sửa';
          statusTag.hidden = !isDraft && !isModified;

          meta.append(label, statusTag);

          var topRight = document.createElement('div');
          topRight.className = 'adm-slot-top-right';

          var counterEl = null;
          if (item.type !== 'image') {
            counterEl = document.createElement('span');
            counterEl.className = 'adm-slot-counter';
            topRight.appendChild(counterEl);
          }

          var resetBtn = document.createElement('button');
          resetBtn.type = 'button';
          resetBtn.className = 'adm-slot-reset-btn';
          resetBtn.textContent = 'Hoàn tác';
          resetBtn.title = 'Khôi phục mục này về nội dung mặc định';
          resetBtn.hidden = !isModified;
          resetBtn.addEventListener('click', function () {
            delete state.fieldErrors[item.key];
            state.draftValues[item.key] = item.defaultValue;
            renderEditor();
            updateSaveBar();
            showToast('Đã đặt "' + item.label + '" về mặc định. Nhấn Lưu thay đổi để xác nhận.');
          });
          topRight.appendChild(resetBtn);

          top.append(meta, topRight);
          slotCard.appendChild(top);

          var uiRefs = {
            counterEl: counterEl,
            syncRowState: function (nextVal) {
              var nextModified = nextVal !== item.defaultValue;
              var nextDraft = nextVal !== savedVal;
              slotCard.classList.toggle('is-draft', nextDraft);
              slotCard.classList.toggle('is-modified', !nextDraft && nextModified);
              statusTag.className = nextDraft ? 'adm-tag adm-tag-draft' : 'adm-tag adm-tag-edited';
              statusTag.textContent = nextDraft ? 'Chưa lưu' : 'Đã sửa';
              statusTag.hidden = !nextDraft && !nextModified;
              resetBtn.hidden = !nextModified;
            }
          };

          if (item.type === 'image') {
            slotCard.appendChild(buildImageSlotEditor(item, currentVal, uiRefs));
          } else {
            slotCard.appendChild(buildTextSlotEditor(item, currentVal, uiRefs));
          }

          list.appendChild(slotCard);
        })(secSlots[k]);
      }

      card.append(head, list);
      editorContainer.appendChild(card);
    }

    syncToggleAllLabel();
  }

  function syncFilterPills() {
    for (var i = 0; i < filterPills.length; i++) {
      var pill = filterPills[i];
      var active = pill.getAttribute('data-filter-type') === state.typeFilter;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  var modalsCtrl = null;
  var examsPanel = null;

  function openGalleryModal(slotKey) {
    if (modalsCtrl) modalsCtrl.openGalleryModal(slotKey);
  }

  function closeAllModals() {
    if (modalsCtrl) modalsCtrl.closeAllModals();
  }

  function renderLeadsInbox() {
    if (typeof AdminPanels.renderLeadsInbox !== 'function') return;
    AdminPanels.renderLeadsInbox({
      leadsViewEl: leadsViewEl,
      Leads: Leads,
      state: state,
      renderDashboard: renderDashboard,
      showToast: showToast
    });
  }

  function renderExamsManager() {
    if (examsPanel) examsPanel.render();
  }

  function renderDashboard() {
    renderSidebar();
    var isLeads = state.activeView === 'leads';
    var isExams = state.activeView === 'exams';
    var isCms = state.activeView === 'cms';

    if (pageHeaderEl) pageHeaderEl.hidden = !isCms;
    if (policyBannerEl) policyBannerEl.hidden = true;
    if (editorContainer) editorContainer.hidden = !isCms;
    if (leadsViewEl) leadsViewEl.hidden = !isLeads;
    if (examsViewEl) examsViewEl.hidden = !isExams;

    if (isLeads) {
      saveBarEl.hidden = true;
      renderLeadsInbox();
    } else if (isExams) {
      saveBarEl.hidden = true;
      renderExamsManager();
    } else {
      syncFilterPills();
      renderEditor();
      updateSaveBar();
    }
  }

  /* Initialize extracted panel & modal controllers */
  if (typeof AdminPanels.createModalsController === 'function') {
    modalsCtrl = AdminPanels.createModalsController({
      Schema: Schema,
      Store: Store,
      Auth: Auth,
      state: state,
      galleryModal: galleryModal,
      galleryGrid: galleryGrid,
      backupModal: backupModal,
      openBackupBtn: openBackupBtn,
      exportJsonBtn: exportJsonBtn,
      importJsonInput: importJsonInput,
      backupAlert: backupAlert,
      passModal: passModal,
      openPassBtn: openPassBtn,
      passForm: passForm,
      passAlert: passAlert,
      examModal: examModal,
      renderEditor: renderEditor,
      renderDashboard: renderDashboard,
      updateSaveBar: updateSaveBar,
      showToast: showToast
    });
  }

  if (typeof AdminPanels.createExamsPanel === 'function') {
    examsPanel = AdminPanels.createExamsPanel({
      examsViewEl: examsViewEl,
      examModal: examModal,
      examModalTitle: examModalTitle,
      examForm: examForm,
      examAlert: examAlert,
      ExamsAPI: ExamsAPI,
      ExamsStore: ExamsStore,
      state: state,
      normalizeText: normalizeText,
      closeAllModals: closeAllModals,
      renderDashboard: renderDashboard,
      showToast: showToast
    });
  }

  /* ========================================================================
     EVENTS
     ======================================================================== */
  if (togglePassBtn && loginPassInput) {
    togglePassBtn.addEventListener('click', function () {
      var isHidden = loginPassInput.type === 'password';
      loginPassInput.type = isHidden ? 'text' : 'password';
      togglePassBtn.textContent = isHidden ? 'Ẩn' : 'Hiện';
      togglePassBtn.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      loginErrorBox.hidden = true;
      var result = Auth.login(loginUserInput.value, loginPassInput.value);
      if (!result.ok) {
        loginErrorBox.textContent = result.error;
        loginErrorBox.hidden = false;
        return;
      }
      loginPassInput.value = '';
      renderAuthGate();
      showToast('Đăng nhập quản trị thành công.');
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      if (hasUnsavedChanges() && !window.confirm('Bạn có thay đổi chưa lưu. Vẫn muốn đăng xuất?')) {
        return;
      }
      Auth.logout();
      renderAuthGate();
      showToast('Đã đăng xuất khỏi cổng quản trị.');
    });
  }

  if (leadsNavBtn) {
    leadsNavBtn.addEventListener('click', function () {
      switchPage('__leads__');
    });
  }

  if (examsNavBtn) {
    examsNavBtn.addEventListener('click', function () {
      switchPage('__exams__');
    });
  }

  if (mobilePageSelect) {
    mobilePageSelect.addEventListener('change', function () {
      switchPage(mobilePageSelect.value);
    });
  }

  if (slotSearchInput) {
    slotSearchInput.addEventListener('input', function () {
      state.searchQuery = slotSearchInput.value;
      renderEditor();
    });
  }

  for (var p = 0; p < filterPills.length; p++) {
    filterPills[p].addEventListener('click', function () {
      state.typeFilter = this.getAttribute('data-filter-type') || 'all';
      syncFilterPills();
      renderEditor();
    });
  }

  if (toggleAllSectionsBtn) {
    toggleAllSectionsBtn.addEventListener('click', function () {
      var cards = editorContainer.querySelectorAll('.adm-section-card');
      if (!cards.length) return;
      var shouldOpen = editorContainer.querySelector('.adm-section-card.is-collapsed') !== null;
      for (var c = 0; c < cards.length; c++) {
        var cEl = cards[c];
        var key = cEl.dataset.secKey;
        var hEl = cEl.querySelector('.adm-section-head');
        var lEl = cEl.querySelector('.adm-slot-list');
        cEl.classList.toggle('is-collapsed', !shouldOpen);
        if (lEl) lEl.hidden = !shouldOpen;
        if (hEl) hEl.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
        if (key) state.expandedSections[key] = shouldOpen;
      }
      toggleAllSectionsBtn.textContent = shouldOpen ? 'Thu gọn' : 'Mở tất cả';
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var res = Store.saveBatch(state.draftValues);
      if (!res.ok) {
        state.fieldErrors = res.errors || {};
        renderEditor();
        var msg =
          (res.errors && res.errors._global) ||
          'Một số mục chưa hợp lệ (kiểm tra dòng báo đỏ bên dưới).';
        showToast(msg, true);
        return;
      }
      state.savedOverrides = res.overrides;
      state.draftValues = {};
      state.fieldErrors = {};
      renderDashboard();
      showToast('Đã lưu ' + res.savedCount + ' thay đổi. Mở hoặc tải lại trang web để xem ngay!');
    });
  }

  if (discardBtn) {
    discardBtn.addEventListener('click', function () {
      state.draftValues = {};
      state.fieldErrors = {};
      renderDashboard();
      showToast('Đã hủy các chỉnh sửa chưa lưu.');
    });
  }

  if (resetPageBtn) {
    resetPageBtn.addEventListener('click', function () {
      var page = Schema.getPage(state.activePageId);
      if (!page) return;

      if (page.id === 'chi-tiet-giao-vien') {
        var targetLabel =
          state.activeTeacherId === 'common'
            ? 'khung chung trang Chi tiết giáo viên'
            : 'hồ sơ Giáo viên #' + state.activeTeacherId;
        if (!window.confirm('Khôi phục toàn bộ chữ và ảnh của ' + targetLabel + ' về mặc định ban đầu?')) {
          return;
        }
        var targetSlots = Schema.getSlotsByTeacher(state.activeTeacherId);
        for (var t = 0; t < targetSlots.length; t++) {
          Store.resetSlot(targetSlots[t].key);
          delete state.draftValues[targetSlots[t].key];
          delete state.fieldErrors[targetSlots[t].key];
        }
        state.savedOverrides = Store.loadAll();
        renderDashboard();
        showToast('Đã khôi phục mặc định cho ' + targetLabel + '.');
        return;
      }

      if (!window.confirm('Khôi phục toàn bộ chữ và ảnh của mục "' + page.label + '" về mặc định ban đầu?')) {
        return;
      }
      Store.resetPage(page.id);
      var pageSlots = Schema.getSlotsByPage(page.id);
      for (var i = 0; i < pageSlots.length; i++) {
        delete state.draftValues[pageSlots[i].key];
        delete state.fieldErrors[pageSlots[i].key];
      }
      state.savedOverrides = Store.loadAll();
      renderDashboard();
      showToast('Đã khôi phục mặc định cho mục "' + page.label + '".');
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', function () {
      if (!window.confirm('Khôi phục TOÀN BỘ nội dung và ảnh của tất cả 13 trang về mặc định?')) {
        return;
      }
      Store.resetAll();
      state.savedOverrides = {};
      state.draftValues = {};
      state.fieldErrors = {};
      renderDashboard();
      showToast('Đã khôi phục toàn bộ website về nội dung mặc định.');
    });
  }

  window.addEventListener('beforeunload', function (ev) {
    if (Auth.isAuthenticated() && hasUnsavedChanges()) {
      ev.preventDefault();
      ev.returnValue = '';
    }
  });

  /* Boot */
  renderAuthGate();
})();

