/* ==========================================================================
   LEADS STORE — Lưu trữ & quản lý danh sách khách hàng đăng ký tư vấn
   - Kiểm tra hợp lệ họ tên, SĐT Việt Nam và email tùy chọn.
   - Chống CSV Formula Injection khi xuất Excel/CSV.
   - Dùng chung cho index.html, lien-he.html, chi-tiet-giao-vien.html và admin.html.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.SiteLeads = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var STORAGE_KEY = 'cc_consult_leads_v1';
  var MAX_LEADS = 300;
  var DISALLOWED_TAG_RE = /<\s*\/?\s*(script|style|iframe|object|embed)\b/i;

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function normalizePhone(raw) {
    return String(raw || '').replace(/[\s.\-()]/g, '');
  }

  function validateLead(raw) {
    var errors = {};
    var fullName = String((raw && raw.fullName) || '').trim();
    var phoneRaw = String((raw && raw.phone) || '').trim();
    var phone = normalizePhone(phoneRaw);
    var email = String((raw && raw.email) || '').trim();
    var gradeLevel = String((raw && raw.gradeLevel) || '').trim();
    var note = String((raw && raw.note) || '').trim();
    var source = String((raw && raw.source) || 'Website').trim();

    if (fullName.length < 2 || fullName.length > 100 || DISALLOWED_TAG_RE.test(fullName)) {
      errors.fullName = 'Vui lòng nhập họ và tên hợp lệ (2–100 ký tự).';
    }
    if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
      errors.phone = 'Số điện thoại không hợp lệ (gồm 10–11 số, bắt đầu bằng 0 hoặc +84).';
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.email = 'Địa chỉ email chưa đúng định dạng.';
    }
    if (note.length > 500 || DISALLOWED_TAG_RE.test(note)) {
      errors.note = 'Nội dung lời nhắn không hợp lệ hoặc vượt quá 500 ký tự.';
    }

    if (Object.keys(errors).length > 0) {
      return { valid: false, errors: errors };
    }

    return {
      valid: true,
      value: {
        fullName: fullName,
        phone: phone,
        email: email,
        gradeLevel: gradeLevel.slice(0, 80),
        note: note,
        source: source.slice(0, 60)
      }
    };
  }

  function listLeads(customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) return [];
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveList(list, customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_LEADS)));
      return true;
    } catch (_) {
      return false;
    }
  }

  function addLead(rawInput, customStorage) {
    var check = validateLead(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }

    var now = Date.now();
    var suffix = String(now).slice(-4);
    var lead = {
      id: 'lead_' + now + '_' + Math.floor(Math.random() * 1000),
      code: (rawInput && rawInput.code) || 'CC-' + suffix,
      fullName: check.value.fullName,
      phone: check.value.phone,
      email: check.value.email,
      gradeLevel: check.value.gradeLevel,
      note: check.value.note,
      source: check.value.source,
      status: 'new',
      createdAt: new Date(now).toISOString()
    };

    var list = listLeads(customStorage);
    list.unshift(lead);
    var saved = saveList(list, customStorage);

    return { ok: saved, lead: lead, errors: {} };
  }

  function toggleLeadStatus(id, customStorage) {
    var list = listLeads(customStorage);
    var updated = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list[i].status = list[i].status === 'contacted' ? 'new' : 'contacted';
        updated = list[i];
        break;
      }
    }
    if (!updated) return { ok: false };
    saveList(list, customStorage);
    return { ok: true, lead: updated };
  }

  function deleteLead(id, customStorage) {
    var list = listLeads(customStorage);
    var next = list.filter(function (item) {
      return item.id !== id;
    });
    saveList(next, customStorage);
    return { ok: true, remaining: next.length };
  }

  function clearAllLeads(customStorage) {
    saveList([], customStorage);
    return { ok: true };
  }

  function countNewLeads(customStorage) {
    var list = listLeads(customStorage);
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].status !== 'contacted') count++;
    }
    return count;
  }

  function csvEscape(val) {
    var s = String(val == null ? '' : val).replace(/\r\n/g, ' ').replace(/\n/g, ' ');
    /* Neutralize CSV formula injection (=, +, -, @, tab, cr) */
    if (/^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    if (/[",]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function exportCsv(customStorage) {
    var list = listLeads(customStorage);
    var headers = ['Mã', 'Họ và tên', 'Số điện thoại', 'Email', 'Cấp học', 'Nội dung', 'Nguồn trang', 'Trạng thái', 'Thời gian'];
    var rows = [headers.map(csvEscape).join(',')];

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      rows.push(
        [
          item.code || '',
          item.fullName || '',
          item.phone || '',
          item.email || '',
          item.gradeLevel || '',
          item.note || '',
          item.source || '',
          item.status === 'contacted' ? 'Đã liên hệ' : 'Chưa liên hệ',
          item.createdAt || ''
        ]
          .map(csvEscape)
          .join(',')
      );
    }

    return '\uFEFF' + rows.join('\r\n');
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    normalizePhone: normalizePhone,
    validateLead: validateLead,
    listLeads: listLeads,
    addLead: addLead,
    toggleLeadStatus: toggleLeadStatus,
    deleteLead: deleteLead,
    clearAllLeads: clearAllLeads,
    countNewLeads: countNewLeads,
    exportCsv: exportCsv
  };
});

