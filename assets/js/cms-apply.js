/* ==========================================================================
   CMS APPLY — Bộ áp dụng nội dung đã lưu (Khóa cứng bố cục & giao diện)
   - Chỉ đọc dữ liệu từ localStorage (cc_cms_overrides_v1).
   - Chỉ thay thế textContent cho phần tử chữ, src an toàn cho <img>,
     và href https:// an toàn cho liên kết [data-cms-href].
   - Tuyệt đối không dùng innerHTML, không thay đổi class/style/bố cục.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'cc_cms_overrides_v1';
  var SAFE_LOCAL_IMG_RE = /^cv\/[a-zA-Z0-9._\-\s()]+\.(png|jpe?g|webp|gif)$/i;
  var SAFE_HTTPS_URL_RE = /^https:\/\/[^\s"'<>]+$/i;
  var SAFE_DATA_IMG_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i;

  function isSafeImage(src) {
    if (typeof src !== 'string') return false;
    var trimmed = src.trim();
    if (!trimmed || trimmed.indexOf('..') !== -1 || trimmed.indexOf('\\') !== -1) {
      return false;
    }
    return (
      SAFE_LOCAL_IMG_RE.test(trimmed) ||
      SAFE_HTTPS_URL_RE.test(trimmed) ||
      SAFE_DATA_IMG_RE.test(trimmed)
    );
  }

  function readOverrides() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function applyOverrides() {
    var overrides = readOverrides();

    var nodes = document.querySelectorAll('[data-cms]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-cms');
      if (!key || !Object.prototype.hasOwnProperty.call(overrides, key)) {
        continue;
      }

      var val = overrides[key];
      if (typeof val !== 'string' || !val.trim()) continue;

      if (el.tagName === 'IMG') {
        if (isSafeImage(val)) {
          el.setAttribute('src', val.trim());
        }
      } else {
        el.textContent = val;
      }
    }

    /* Liên kết an toàn (Fanpage, YouTube, Messenger, Zalo) */
    var linkNodes = document.querySelectorAll('[data-cms-href]');
    for (var j = 0; j < linkNodes.length; j++) {
      var a = linkNodes[j];
      var lkey = a.getAttribute('data-cms-href');
      if (!lkey || !Object.prototype.hasOwnProperty.call(overrides, lkey)) continue;
      var url = overrides[lkey];
      if (typeof url === 'string' && SAFE_HTTPS_URL_RE.test(url.trim())) {
        a.setAttribute('href', url.trim());
      }
    }
  }

  window.getSiteCmsOverride = function (key) {
    var map = readOverrides();
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : '';
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyOverrides);
  } else {
    applyOverrides();
  }

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY) {
      applyOverrides();
    }
  });
})();
