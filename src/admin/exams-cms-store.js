/* ==========================================================================
   EXAMS CMS STORE — Quản lý Đề thi & Đáp án khóa bố cục trong Admin
   - Cho phép Admin thêm đề mới, sửa đề có sẵn, ẩn/hiện đề gốc, khôi phục gốc.
   - Tự khóa theme (yellow/green/blue) và nhãn chuẩn theo cấp học, chặn HTML/Script.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.ExamsStore = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var STORAGE_KEY = 'cc_exams_cms_v1';
  var DISALLOWED_MARKUP_RE = /<\s*\/?\s*(script|style|iframe|object|embed|link|meta|svg|div|span|img|form)\b/i;

  var LEVEL_META = {
    'tieu-hoc': { levelLabel: 'Tiểu học', theme: 'yellow', prefix: 'TH' },
    thcs: { levelLabel: 'Cấp 2 (THCS)', theme: 'green', prefix: 'THCS' },
    thpt: { levelLabel: 'Cấp 3 (THPT)', theme: 'blue', prefix: 'THPT' }
  };

  var CATEGORY_META = {
    'chuyen-cap': 'Thi chuyển cấp',
    'hoc-ky': 'Đề học kỳ',
    'luyen-tap': 'Đề luyện tập'
  };

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function emptyState() {
    return { overrides: {}, added: [], hiddenIds: [] };
  }

  function loadState(customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) return emptyState();
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      var parsed = JSON.parse(raw);
      return {
        overrides: parsed && parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {},
        added: Array.isArray(parsed && parsed.added) ? parsed.added : [],
        hiddenIds: Array.isArray(parsed && parsed.hiddenIds) ? parsed.hiddenIds : []
      };
    } catch (_) {
      return emptyState();
    }
  }

  function persistState(state, customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) return { ok: false, error: 'Trình duyệt không hỗ trợ lưu trữ cục bộ.' };
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
      return { ok: true };
    } catch (_) {
      return { ok: false, error: 'Bộ nhớ trình duyệt đã đầy, không thể lưu đề thi.' };
    }
  }

  function parseLines(raw) {
    if (Array.isArray(raw)) {
      return raw.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    }
    return String(raw || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map(function (line) { return line.trim(); })
      .filter(Boolean);
  }

  function validateExamInput(raw) {
    var errors = {};
    var level = String((raw && raw.level) || '').trim();
    var category = String((raw && raw.category) || '').trim();
    var title = String((raw && raw.title) || '').trim();
    var gradeTag = String((raw && raw.gradeTag) || '').trim();
    var summary = String((raw && raw.summary) || '').trim();
    var duration = String((raw && raw.duration) || '').trim();
    var year = String((raw && raw.year) || '2025 – 2026').trim();
    var structure = String((raw && raw.structure) || '2 phần (Đọc hiểu + Viết)').trim();
    var questions = parseLines(raw && raw.sampleQuestions);
    var answers = parseLines(raw && raw.answerGuide);

    if (!LEVEL_META[level]) errors.level = 'Vui lòng chọn cấp học hợp lệ.';
    if (!CATEGORY_META[category]) errors.category = 'Vui lòng chọn phân loại đề hợp lệ.';
    if (title.length < 5 || title.length > 180 || DISALLOWED_MARKUP_RE.test(title)) {
      errors.title = 'Tiêu đề đề thi cần từ 5–180 ký tự và không chứa mã HTML/Script.';
    }
    if (gradeTag.length < 2 || gradeTag.length > 40 || DISALLOWED_MARKUP_RE.test(gradeTag)) {
      errors.gradeTag = 'Vui lòng nhập lớp áp dụng (VD: Lớp 5 lên 6, Lớp 9).';
    }
    if (summary.length < 10 || summary.length > 360 || DISALLOWED_MARKUP_RE.test(summary)) {
      errors.summary = 'Mô tả ngắn cần từ 10–360 ký tự và không chứa mã HTML/Script.';
    }
    if (!duration || duration.length > 40 || DISALLOWED_MARKUP_RE.test(duration)) {
      errors.duration = 'Vui lòng nhập thời gian làm bài (VD: 60 phút).';
    }
    if (questions.length === 0 || questions.some(function (q) { return DISALLOWED_MARKUP_RE.test(q); })) {
      errors.sampleQuestions = 'Vui lòng nhập ít nhất 1 phần nội dung đề thi (không chứa mã HTML/Script).';
    }
    if (answers.length === 0 || answers.some(function (a) { return DISALLOWED_MARKUP_RE.test(a); })) {
      errors.answerGuide = 'Vui lòng nhập ít nhất 1 mục hướng dẫn đáp án (không chứa mã HTML/Script).';
    }

    if (Object.keys(errors).length > 0) {
      return { valid: false, errors: errors };
    }

    var lMeta = LEVEL_META[level];
    return {
      valid: true,
      value: {
        level: level,
        levelLabel: lMeta.levelLabel,
        theme: lMeta.theme,
        category: category,
        categoryLabel: CATEGORY_META[category],
        gradeTag: gradeTag,
        title: title,
        summary: summary,
        duration: duration,
        year: year.slice(0, 30) || '2025 – 2026',
        structure: structure.slice(0, 80) || '2 phần',
        sampleQuestions: questions,
        answerGuide: answers
      }
    };
  }

  function saveExam(rawInput, isNewCustom, customStorage) {
    var check = validateExamInput(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }

    var state = loadState(customStorage);
    var data = check.value;

    if (isNewCustom) {
      var prefix = LEVEL_META[data.level].prefix;
      var newId = prefix + '-M' + String(Date.now()).slice(-3);
      var newExam = Object.assign({ id: newId, isCustom: true }, data);
      state.added.unshift(newExam);
      var p1 = persistState(state, customStorage);
      return p1.ok ? { ok: true, exam: newExam } : { ok: false, errors: { _global: p1.error } };
    }

    var targetId = String((rawInput && rawInput.id) || '').trim();
    if (!targetId) {
      return { ok: false, errors: { _global: 'Thiếu mã đề thi cần cập nhật.' } };
    }

    /* Check if editing a custom exam */
    var customIdx = -1;
    for (var i = 0; i < state.added.length; i++) {
      if (state.added[i].id === targetId) {
        customIdx = i;
        break;
      }
    }

    if (customIdx !== -1) {
      state.added[customIdx] = Object.assign({ id: targetId, isCustom: true }, data);
    } else {
      state.overrides[targetId] = Object.assign({ id: targetId }, data);
    }

    var p2 = persistState(state, customStorage);
    return p2.ok ? { ok: true, exam: Object.assign({ id: targetId }, data) } : { ok: false, errors: { _global: p2.error } };
  }

  function toggleHideExam(id, customStorage) {
    var state = loadState(customStorage);
    var idx = state.hiddenIds.indexOf(id);
    var isHiddenNow;
    if (idx === -1) {
      state.hiddenIds.push(id);
      isHiddenNow = true;
    } else {
      state.hiddenIds.splice(idx, 1);
      isHiddenNow = false;
    }
    var p = persistState(state, customStorage);
    return { ok: p.ok, hidden: isHiddenNow };
  }

  function deleteCustomExam(id, customStorage) {
    var state = loadState(customStorage);
    state.added = state.added.filter(function (x) { return x.id !== id; });
    return persistState(state, customStorage);
  }

  function resetDefaultExam(id, customStorage) {
    var state = loadState(customStorage);
    delete state.overrides[id];
    state.hiddenIds = state.hiddenIds.filter(function (x) { return x !== id; });
    return persistState(state, customStorage);
  }

  function resetAllExams(customStorage) {
    return persistState(emptyState(), customStorage);
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    LEVEL_META: LEVEL_META,
    CATEGORY_META: CATEGORY_META,
    loadState: loadState,
    validateExamInput: validateExamInput,
    saveExam: saveExam,
    toggleHideExam: toggleHideExam,
    deleteCustomExam: deleteCustomExam,
    resetDefaultExam: resetDefaultExam,
    resetAllExams: resetAllExams
  };
});

