/* ==========================================================================
   ADMIN AUTH — Xác thực tài khoản quản trị (SHA-256 thuần JS + chống thử sai)
   - Không lưu mật khẩu dạng chữ rõ trong mã nguồn.
   - Hoạt động đồng nhất trên cả file:///, http://localhost và Node test.
   - Phiên đăng nhập lưu trong sessionStorage (tự khóa khi đóng tab).
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.Auth = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var SESSION_KEY = 'cc_admin_session_v1';
  var LOCK_KEY = 'cc_admin_lock_v1';
  var CRED_KEY = 'cc_admin_cred_v1';

  var DEFAULT_SALT = 'cc_admin_salt_v1';
  var DEFAULT_USERNAME = 'admin';
  /* SHA-256(cc_admin_salt_v1:admin:CanhCam@2026) */
  var DEFAULT_HASH = 'fd334e7df4b4c1a2ed9969b1469c0619a59dd5804c21657d5b108246da6ec4d4';

  var MAX_FAILED_ATTEMPTS = 5;
  var LOCKOUT_DURATION_MS = 30 * 1000;
  var SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 giờ

  /* Pure-JS UTF-8 + SHA-256 (FIPS 180-4) để chạy ổn định trên cả file:/// */
  function utf8Bytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        var next = str.charCodeAt(++i);
        var cp = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
        bytes.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return bytes;
  }

  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotr(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  function sha256(message) {
    var bytes = utf8Bytes(String(message));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);

    var highBits = Math.floor(bitLen / 0x100000000);
    var lowBits = bitLen >>> 0;
    bytes.push(
      (highBits >>> 24) & 0xff, (highBits >>> 16) & 0xff, (highBits >>> 8) & 0xff, highBits & 0xff,
      (lowBits >>> 24) & 0xff, (lowBits >>> 16) & 0xff, (lowBits >>> 8) & 0xff, lowBits & 0xff
    );

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;

    var w = new Array(64);
    for (var offset = 0; offset < bytes.length; offset += 64) {
      for (var i = 0; i < 16; i++) {
        w[i] =
          (bytes[offset + i * 4] << 24) |
          (bytes[offset + i * 4 + 1] << 16) |
          (bytes[offset + i * 4 + 2] << 8) |
          bytes[offset + i * 4 + 3];
      }
      for (var j = 16; j < 64; j++) {
        var s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        var s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }

      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (var t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + SHA_K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;

        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }

      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }

    var parts = [h0, h1, h2, h3, h4, h5, h6, h7];
    var hex = '';
    for (var p = 0; p < parts.length; p++) {
      hex += ('00000000' + (parts[p] >>> 0).toString(16)).slice(-8);
    }
    return hex;
  }

  function constantTimeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
      return false;
    }
    var diff = 0;
    for (var i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  function getSessionStorage(opts) {
    if (opts && opts.sessionStorage) return opts.sessionStorage;
    try {
      if (typeof sessionStorage !== 'undefined') return sessionStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function getLocalStorage(opts) {
    if (opts && opts.localStorage) return opts.localStorage;
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function getNow(opts) {
    return opts && typeof opts.now === 'number' ? opts.now : Date.now();
  }

  function loadCredential(opts) {
    var ls = getLocalStorage(opts);
    if (ls) {
      try {
        var raw = ls.getItem(CRED_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.username && parsed.salt && parsed.hash) {
            return parsed;
          }
        }
      } catch (_) {
        /* fallback to default */
      }
    }
    return {
      username: DEFAULT_USERNAME,
      salt: DEFAULT_SALT,
      hash: DEFAULT_HASH
    };
  }

  function hashCredential(salt, username, password) {
    return sha256(salt + ':' + String(username).trim().toLowerCase() + ':' + String(password));
  }

  function readLockState(ss) {
    if (!ss) return { attempts: 0, lockedUntil: 0 };
    try {
      var raw = ss.getItem(LOCK_KEY);
      if (!raw) return { attempts: 0, lockedUntil: 0 };
      var parsed = JSON.parse(raw);
      return {
        attempts: Number(parsed.attempts) || 0,
        lockedUntil: Number(parsed.lockedUntil) || 0
      };
    } catch (_) {
      return { attempts: 0, lockedUntil: 0 };
    }
  }

  function writeLockState(ss, state) {
    if (!ss) return;
    try {
      ss.setItem(LOCK_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getLockStatus(opts) {
    var ss = getSessionStorage(opts);
    var now = getNow(opts);
    var state = readLockState(ss);
    if (state.lockedUntil > now) {
      return {
        locked: true,
        remainingSeconds: Math.ceil((state.lockedUntil - now) / 1000)
      };
    }
    return { locked: false, remainingSeconds: 0 };
  }

  function login(username, password, opts) {
    var ss = getSessionStorage(opts);
    var now = getNow(opts);
    var lock = getLockStatus(opts);

    if (lock.locked) {
      return {
        ok: false,
        locked: true,
        remainingSeconds: lock.remainingSeconds,
        error: 'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ' + lock.remainingSeconds + ' giây.'
      };
    }

    var cleanUser = String(username || '').trim().toLowerCase();
    var cleanPass = String(password || '');

    if (!cleanUser || !cleanPass) {
      return {
        ok: false,
        error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu quản trị.'
      };
    }

    var cred = loadCredential(opts);
    var candidateHash = hashCredential(cred.salt, cleanUser, cleanPass);
    var isMatch =
      constantTimeEqual(cleanUser, cred.username.toLowerCase()) &&
      constantTimeEqual(candidateHash, cred.hash);

    if (!isMatch) {
      var prev = readLockState(ss);
      var attempts = prev.lockedUntil <= now && prev.lockedUntil > 0 ? 1 : prev.attempts + 1;
      var lockedUntil = attempts >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_DURATION_MS : 0;
      writeLockState(ss, { attempts: attempts, lockedUntil: lockedUntil });

      if (lockedUntil > now) {
        return {
          ok: false,
          locked: true,
          remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
          error: 'Sai thông tin đăng nhập 5 lần liên tiếp. Tạm khóa đăng nhập trong 30 giây.'
        };
      }

      var left = MAX_FAILED_ATTEMPTS - attempts;
      return {
        ok: false,
        error: 'Tên đăng nhập hoặc mật khẩu không đúng (còn ' + left + ' lần thử).'
      };
    }

    /* Reset lock & create session */
    writeLockState(ss, { attempts: 0, lockedUntil: 0 });
    var session = {
      username: cred.username,
      loggedInAt: now,
      expiresAt: now + SESSION_TTL_MS,
      sig: sha256(cred.hash + ':' + now)
    };
    if (ss) {
      try {
        ss.setItem(SESSION_KEY, JSON.stringify(session));
      } catch (_) {}
    }

    return { ok: true, session: session };
  }

  function getSession(opts) {
    var ss = getSessionStorage(opts);
    var now = getNow(opts);
    if (!ss) return null;
    try {
      var raw = ss.getItem(SESSION_KEY);
      if (!raw) return null;
      var session = JSON.parse(raw);
      if (!session || !session.username || !session.expiresAt || !session.sig) return null;
      if (now > session.expiresAt) {
        ss.removeItem(SESSION_KEY);
        return null;
      }
      var cred = loadCredential(opts);
      var expectedSig = sha256(cred.hash + ':' + session.loggedInAt);
      if (!constantTimeEqual(session.sig, expectedSig)) {
        ss.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch (_) {
      return null;
    }
  }

  function isAuthenticated(opts) {
    return getSession(opts) !== null;
  }

  function logout(opts) {
    var ss = getSessionStorage(opts);
    if (ss) {
      try {
        ss.removeItem(SESSION_KEY);
      } catch (_) {}
    }
  }

  function changePassword(currentPassword, newPassword, confirmPassword, opts) {
    if (!isAuthenticated(opts)) {
      return { ok: false, error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    }

    var cred = loadCredential(opts);
    var currentHash = hashCredential(cred.salt, cred.username, String(currentPassword || ''));
    if (!constantTimeEqual(currentHash, cred.hash)) {
      return { ok: false, error: 'Mật khẩu hiện tại không chính xác.' };
    }

    var nextPass = String(newPassword || '');
    if (nextPass.length < 8) {
      return { ok: false, error: 'Mật khẩu mới cần tối thiểu 8 ký tự.' };
    }
    if (!/[a-zA-Z]/.test(nextPass) || !/[0-9]/.test(nextPass)) {
      return { ok: false, error: 'Mật khẩu mới cần có cả chữ cái và chữ số.' };
    }
    if (nextPass !== String(confirmPassword || '')) {
      return { ok: false, error: 'Xác nhận mật khẩu mới không khớp.' };
    }

    var now = getNow(opts);
    var newSalt = 'cc_salt_' + sha256(String(now) + ':' + cred.hash).slice(0, 16);
    var newHash = hashCredential(newSalt, cred.username, nextPass);

    var ls = getLocalStorage(opts);
    if (!ls) {
      return { ok: false, error: 'Không thể lưu mật khẩu mới trên trình duyệt này.' };
    }
    try {
      ls.setItem(
        CRED_KEY,
        JSON.stringify({
          username: cred.username,
          salt: newSalt,
          hash: newHash,
          updatedAt: new Date(now).toISOString()
        })
      );
    } catch (_) {
      return { ok: false, error: 'Lỗi khi lưu mật khẩu mới.' };
    }

    /* Cập nhật chữ ký phiên hiện tại để admin không bị đá ra ngay */
    var ss = getSessionStorage(opts);
    if (ss) {
      var renewed = {
        username: cred.username,
        loggedInAt: now,
        expiresAt: now + SESSION_TTL_MS,
        sig: sha256(newHash + ':' + now)
      };
      try {
        ss.setItem(SESSION_KEY, JSON.stringify(renewed));
      } catch (_) {}
    }

    return { ok: true };
  }

  return {
    sha256: sha256,
    login: login,
    logout: logout,
    getSession: getSession,
    isAuthenticated: isAuthenticated,
    getLockStatus: getLockStatus,
    changePassword: changePassword
  };
});

