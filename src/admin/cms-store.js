/* ==========================================================================
   CMS STORE — Kiểm tra ranh giới dữ liệu & Lưu trữ khóa bố cục
   - Chỉ nhận key nằm trong Schema whitelist.
   - Từ chối thẻ HTML/CSS/Script cho text, chỉ cho phép URL ảnh an toàn.
   - Không bao giờ lưu hay áp dụng CSS/layout.
   ========================================================================== */
(function (root, factory) {
  var schema =
    typeof module === 'object' && module.exports
      ? require('./cms-schema.js')
      : root.SiteCMS && root.SiteCMS.Schema;
  var api = factory(schema);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.Store = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (Schema) {
  'use strict';

  var STORAGE_KEY = 'cc_cms_overrides_v1';
  var MAX_IMAGE_DATA_URL_LENGTH = 1500000; // ~1.1MB binary image max per slot

  var SAFE_LOCAL_IMG_RE = /^cv\/[a-zA-Z0-9._\-\s()]+\.(png|jpe?g|webp|gif)$/i;
  var SAFE_HTTPS_IMG_RE = /^https:\/\/[^\s"'<>]+$/i;
  var SAFE_DATA_IMG_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i;
  var DISALLOWED_MARKUP_RE = /<\s*\/?\s*(script|style|iframe|object|embed|link|meta|svg|div|section|span|img|a|form|input|body|html)\b/i;

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function isSafeImageSource(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed.indexOf('..') !== -1 || trimmed.indexOf('\\') !== -1) return false;
    if (SAFE_LOCAL_IMG_RE.test(trimmed)) return true;
    if (SAFE_HTTPS_IMG_RE.test(trimmed)) return true;
    if (SAFE_DATA_IMG_RE.test(trimmed) && trimmed.length <= MAX_IMAGE_DATA_URL_LENGTH) {
      return true;
    }
    return false;
  }

  function validateSlotValue(key, rawValue) {
    var slot = Schema.getSlot(key);
    if (!slot) {
      return {
        valid: false,
        error: 'Khóa nội dung không nằm trong danh sách cố định được phép chỉnh sửa.'
      };
    }

    if (typeof rawValue !== 'string') {
      return { valid: false, error: 'Giá trị phải là chuỗi văn bản hợp lệ.' };
    }

    var value = rawValue.replace(/\r\n/g, '\n').trim();

    if (slot.type === 'url') {
      if (!value) {
        if (slot.optional) return { valid: true, value: '' };
        return { valid: false, error: 'Vui lòng nhập đường dẫn hợp lệ bắt đầu bằng https://.' };
      }
      if (!SAFE_HTTPS_IMG_RE.test(value)) {
        return {
          valid: false,
          error: 'Liên kết không hợp lệ. Chỉ chấp nhận đường dẫn an toàn bắt đầu bằng https://.'
        };
      }
      if (value.length > 300) {
        return { valid: false, error: 'Liên kết quá dài (tối đa 300 ký tự).' };
      }
      return { valid: true, value: value };
    }

    if (slot.type === 'image') {
      if (!value) {
        return { valid: false, error: 'Vui lòng chọn ảnh hoặc nhập đường dẫn ảnh hợp lệ.' };
      }
      if (/^data:image\/svg/i.test(value)) {
        return {
          valid: false,
          error: 'Không hỗ trợ ảnh SVG dạng dữ liệu (chỉ nhận PNG, JPG hoặc WebP).'
        };
      }
      if (/^data:image\/(png|jpeg|webp);base64,/i.test(value) && value.length > MAX_IMAGE_DATA_URL_LENGTH) {
        return {
          valid: false,
          error: 'Dung lượng ảnh sau nén vẫn quá lớn (> 1.1 MB). Vui lòng chọn ảnh nhẹ hơn.'
        };
      }
      if (!isSafeImageSource(value)) {
        return {
          valid: false,
          error: 'Đường dẫn ảnh không hợp lệ. Chỉ chấp nhận ảnh trong thư mục cv/, liên kết https:// hoặc ảnh tải lên (PNG/JPG/WebP).'
        };
      }
      return { valid: true, value: value };
    }

    /* Text or Textarea slot */
    if (!value) {
      return { valid: false, error: 'Nội dung không được để trống.' };
    }

    if (DISALLOWED_MARKUP_RE.test(value)) {
      return {
        valid: false,
        error: 'Không cho phép chèn mã HTML/CSS/Script để đảm bảo bố cục trang web luôn cố định.'
      };
    }

    var cleanText = slot.type === 'text' ? value.replace(/\s+/g, ' ') : value;
    var limit = typeof slot.maxLength === 'number' ? slot.maxLength : 300;
    if (cleanText.length > limit) {
      return {
        valid: false,
        error: 'Nội dung vượt quá giới hạn ' + limit + ' ký tự (' + cleanText.length + '/' + limit + ').'
      };
    }

    return { valid: true, value: cleanText };
  }

  function loadAll(customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) return {};
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

      var clean = {};
      var keys = Object.keys(parsed);
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var check = validateSlotValue(key, parsed[key]);
        if (check.valid) {
          clean[key] = check.value;
        }
      }
      return clean;
    } catch (_) {
      return {};
    }
  }

  function persistMap(map, customStorage) {
    var storage = resolveStorage(customStorage);
    if (!storage) {
      return { ok: false, quotaError: false, error: 'Trình duyệt không hỗ trợ lưu trữ cục bộ.' };
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(map));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        quotaError: true,
        error: 'Bộ nhớ trình duyệt đã đầy (localStorage quota). Hãy giảm bớt ảnh tải lên hoặc xuất bản sao lưu JSON.'
      };
    }
  }

  function saveBatch(updates, customStorage) {
    var current = loadAll(customStorage);
    var errors = {};
    var keys = Object.keys(updates || {});

    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var slot = Schema.getSlot(key);
      if (!slot) {
        errors[key] = 'Trường dữ liệu không hợp lệ.';
        continue;
      }

      var raw = updates[key];
      var check = validateSlotValue(key, raw);
      if (!check.valid) {
        errors[key] = check.error;
        continue;
      }

      /* Nếu trùng giá trị mặc định thì xóa khỏi override để giữ storage nhẹ */
      if (check.value === slot.defaultValue) {
        delete current[key];
      } else {
        current[key] = check.value;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors: errors, savedCount: 0 };
    }

    var persisted = persistMap(current, customStorage);
    if (!persisted.ok) {
      return {
        ok: false,
        errors: { _global: persisted.error },
        quotaError: persisted.quotaError,
        savedCount: 0
      };
    }

    return { ok: true, errors: {}, savedCount: keys.length, overrides: current };
  }

  function resetSlot(key, customStorage) {
    if (!Schema.getSlot(key)) return { ok: false, error: 'Khóa không hợp lệ.' };
    var current = loadAll(customStorage);
    delete current[key];
    return persistMap(current, customStorage);
  }

  function resetPage(pageId, customStorage) {
    var slots = Schema.getSlotsByPage(pageId);
    var current = loadAll(customStorage);
    for (var i = 0; i < slots.length; i++) {
      delete current[slots[i].key];
    }
    return persistMap(current, customStorage);
  }

  function resetAll(customStorage) {
    return persistMap({}, customStorage);
  }

  function exportPayload(customStorage) {
    return {
      schemaVersion: 1,
      mode: 'content-only-locked-layout',
      exportedAt: new Date().toISOString(),
      overrides: loadAll(customStorage)
    };
  }

  function importPayload(jsonText, customStorage) {
    var parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (_) {
      return { ok: false, error: 'Tệp JSON không đúng định dạng.' };
    }

    var map = parsed && parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : parsed;
    if (!map || typeof map !== 'object' || Array.isArray(map)) {
      return { ok: false, error: 'Cấu trúc tệp sao lưu không hợp lệ.' };
    }

    var validated = {};
    var rejected = [];
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var check = validateSlotValue(k, map[k]);
      if (check.valid) {
        var slot = Schema.getSlot(k);
        if (check.value !== slot.defaultValue) {
          validated[k] = check.value;
        }
      } else {
        rejected.push(k);
      }
    }

    var persisted = persistMap(validated, customStorage);
    if (!persisted.ok) {
      return { ok: false, error: persisted.error };
    }

    return {
      ok: true,
      importedCount: Object.keys(validated).length,
      rejectedKeys: rejected
    };
  }

  function countModifiedForPage(pageId, overrides) {
    var slots = Schema.getSlotsByPage(pageId);
    var count = 0;
    for (var i = 0; i < slots.length; i++) {
      if (Object.prototype.hasOwnProperty.call(overrides, slots[i].key)) {
        count++;
      }
    }
    return count;
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    isSafeImageSource: isSafeImageSource,
    validateSlotValue: validateSlotValue,
    loadAll: loadAll,
    saveBatch: saveBatch,
    resetSlot: resetSlot,
    resetPage: resetPage,
    resetAll: resetAll,
    exportPayload: exportPayload,
    importPayload: importPayload,
    countModifiedForPage: countModifiedForPage
  };
});

