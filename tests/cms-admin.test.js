'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const Schema = require('../src/admin/cms-schema.js');
const Store = require('../src/admin/cms-store.js');
const Auth = require('../src/admin/admin-auth.js');
const TeacherAPI = require('../src/teacher-detail/teachers-api.js');

function createMockStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    }
  };
}

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  PASS:', name);
  } catch (err) {
    console.error('  FAIL:', name);
    console.error('   ', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

console.log('Running CMS Admin & Security Test Suite...');

/* 1. SHA-256 parity with Node crypto */
test('pure-JS sha256 matches Node crypto across ASCII and Vietnamese UTF-8', () => {
  const vectors = [
    '',
    'abc',
    'cc_admin_salt_v1:admin:CanhCam@2026',
    'Ngôn ngữ và EQ — Cánh Cam Books 2026'
  ];
  for (const v of vectors) {
    const expected = crypto.createHash('sha256').update(v, 'utf8').digest('hex');
    assert.strictEqual(Auth.sha256(v), expected);
  }
});

/* 2. Admin Auth gate, lockout & session tamper checks */
test('unauthenticated by default and rejects wrong credentials', () => {
  const ss = createMockStorage();
  const ls = createMockStorage();
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls }), false);

  const bad = Auth.login('admin', 'wrongpass', { sessionStorage: ss, localStorage: ls, now: 1000 });
  assert.strictEqual(bad.ok, false);
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls, now: 1000 }), false);
});

test('locks out for 30 seconds after 5 consecutive failed attempts', () => {
  const ss = createMockStorage();
  const ls = createMockStorage();
  const opts = { sessionStorage: ss, localStorage: ls, now: 10000 };

  for (let i = 0; i < 4; i++) {
    const r = Auth.login('admin', 'bad' + i, opts);
    assert.strictEqual(r.ok, false);
    assert.ok(!r.locked);
  }
  const fifth = Auth.login('admin', 'bad5', opts);
  assert.strictEqual(fifth.ok, false);
  assert.strictEqual(fifth.locked, true);

  /* Even valid password is blocked during lockout */
  const blocked = Auth.login('admin', 'CanhCam@2026', { sessionStorage: ss, localStorage: ls, now: 20000 });
  assert.strictEqual(blocked.ok, false);
  assert.strictEqual(blocked.locked, true);

  /* After 30s passes, valid login succeeds */
  const unlocked = Auth.login('admin', 'CanhCam@2026', { sessionStorage: ss, localStorage: ls, now: 41000 });
  assert.strictEqual(unlocked.ok, true);
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls, now: 41000 }), true);
});

test('detects forged sessionStorage token and expired session', () => {
  const ss = createMockStorage();
  const ls = createMockStorage();

  /* Forged session */
  ss.setItem('cc_admin_session_v1', JSON.stringify({
    username: 'admin',
    loggedInAt: 1000,
    expiresAt: 99999999,
    sig: 'forged_sig'
  }));
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls, now: 2000 }), false);

  /* Real login -> expires after 4h */
  const ok = Auth.login('admin', 'CanhCam@2026', { sessionStorage: ss, localStorage: ls, now: 1000 });
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls, now: 1000 + 3 * 3600 * 1000 }), true);
  assert.strictEqual(Auth.isAuthenticated({ sessionStorage: ss, localStorage: ls, now: 1000 + 5 * 3600 * 1000 }), false);
});

test('authenticated admin can change password and old password stops working', () => {
  const ss = createMockStorage();
  const ls = createMockStorage();
  const opts = { sessionStorage: ss, localStorage: ls, now: 5000 };

  Auth.login('admin', 'CanhCam@2026', opts);
  const weak = Auth.changePassword('CanhCam@2026', 'short', 'short', opts);
  assert.strictEqual(weak.ok, false);

  const changed = Auth.changePassword('CanhCam@2026', 'NewPass2027!', 'NewPass2027!', opts);
  assert.strictEqual(changed.ok, true);
  assert.strictEqual(Auth.isAuthenticated(opts), true);

  Auth.logout(opts);
  assert.strictEqual(Auth.login('admin', 'CanhCam@2026', opts).ok, false);
  assert.strictEqual(Auth.login('admin', 'NewPass2027!', opts).ok, true);
});

/* 3. Strict Locked-Layout Content Store validation */
test('rejects unknown keys and HTML/CSS/Script injection in text slots', () => {
  assert.strictEqual(Store.validateSlotValue('unknown.css_override', 'body{background:red}').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.schedule_title', '<script>alert(1)</script>').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.schedule_title', '<style>body{display:none}</style>').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.schedule_title', '<div class="hack">abc</div>').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.schedule_title', '   ').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.schedule_title', 'A'.repeat(200)).valid, false);

  const valid = Store.validateSlotValue('home.schedule_title', 'Lịch khai giảng tháng 9/2026');
  assert.strictEqual(valid.valid, true);
  assert.strictEqual(valid.value, 'Lịch khai giảng tháng 9/2026');
});

test('image validation allows safe cv/, https://, raster data URLs and blocks unsafe schemes', () => {
  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'cv/goc-cha-me.png').valid, true);
  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'https://example.com/banner.webp').valid, true);
  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==').valid, true);

  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'javascript:alert(1)').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'data:image/svg+xml;base64,PHN2Zz4=').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.hero_img', '../secret.png').valid, false);
  assert.strictEqual(Store.validateSlotValue('home.hero_img', 'http://insecure.example/a.png').valid, false);
});

test('saveBatch, resetSlot, resetPage and JSON export/import roundtrip work cleanly', () => {
  const ls = createMockStorage();
  const res = Store.saveBatch({
    'home.schedule_title': 'Lịch khai giảng mùa Thu 2026',
    'home.hero_img': 'cv/goc-cha-me.png',
    'global.header_cta': 'Đăng ký tư vấn' // same as default -> not stored
  }, ls);
  assert.strictEqual(res.ok, true);

  const loaded = Store.loadAll(ls);
  assert.strictEqual(loaded['home.schedule_title'], 'Lịch khai giảng mùa Thu 2026');
  assert.strictEqual(loaded['home.hero_img'], 'cv/goc-cha-me.png');
  assert.strictEqual(Object.prototype.hasOwnProperty.call(loaded, 'global.header_cta'), false);

  const exported = JSON.stringify(Store.exportPayload(ls));
  Store.resetAll(ls);
  assert.deepStrictEqual(Store.loadAll(ls), {});

  /* Inject an invalid key into backup JSON and ensure importer strips it */
  const parsed = JSON.parse(exported);
  parsed.overrides['evil.style'] = 'body{color:red}';
  const imp = Store.importPayload(JSON.stringify(parsed), ls);
  assert.strictEqual(imp.ok, true);
  assert.strictEqual(imp.importedCount, 2);
  assert.deepStrictEqual(imp.rejectedKeys, ['evil.style']);
  assert.strictEqual(Store.loadAll(ls)['home.schedule_title'], 'Lịch khai giảng mùa Thu 2026');
});

/* 4. Hidden Admin Page & HTML Binding Integrity */
test('admin.html has noindex meta and zero public pages link to admin.html', () => {
  const rootDir = path.resolve(__dirname, '..');
  const adminHtml = fs.readFileSync(path.join(rootDir, 'admin.html'), 'utf8');
  assert.ok(adminHtml.includes('noindex, nofollow'), 'admin.html must have noindex, nofollow');

  const publicFiles = [
    'index.html', 'gioi-thieu.html', 'doi-ngu-giao-vien.html', 'chi-tiet-giao-vien.html',
    'chuong-trinh-hoc.html', 'tieu-hoc.html', 'thcs.html', 'thpt.html',
    'luyen-thi.html', 'lich-khai-giang.html', 'goc-hoc-tap.html', 'de-thi.html', 'lien-he.html'
  ];

  for (const f of publicFiles) {
    const content = fs.readFileSync(path.join(rootDir, f), 'utf8');
    assert.strictEqual(/admin\.html/i.test(content), false, `Public page ${f} must NOT link to admin.html`);
    assert.ok(content.includes('assets/js/cms-apply.js'), `Public page ${f} must include cms-apply.js`);
  }

  /* Every non-dynamic schema slot must exist in its target HTML page */
  for (const slot of Schema.SLOTS) {
    if (slot.key.startsWith('teacher.') || slot.key === 'global.intro_video_url') continue;
    const page = Schema.getPage(slot.page);
    const cleanFile = page.file.split('?')[0];
    const html = fs.readFileSync(path.join(rootDir, cleanFile), 'utf8');
    const attrName = slot.type === 'url' ? 'data-cms-href' : 'data-cms';
    assert.ok(html.includes(`${attrName}="${slot.key}"`), `Missing ${attrName}="${slot.key}" in ${cleanFile}`);
  }

  /* Unified teacher.<id>.photo/name/role/summary must be bound on all 9 cards in doi-ngu-giao-vien.html and 5 cards in index & gioi-thieu */
  const dirHtml = fs.readFileSync(path.join(rootDir, 'doi-ngu-giao-vien.html'), 'utf8');
  for (let id = 1; id <= 9; id++) {
    for (const field of ['photo', 'name', 'role', 'summary']) {
      assert.ok(dirHtml.includes(`data-cms="teacher.${id}.${field}"`), `Missing teacher.${id}.${field} in doi-ngu-giao-vien.html`);
    }
  }
  for (const f of ['index.html', 'gioi-thieu.html']) {
    const h = fs.readFileSync(path.join(rootDir, f), 'utf8');
    for (let id = 1; id <= 5; id++) {
      for (const field of ['photo', 'name', 'role', 'summary']) {
        assert.ok(h.includes(`data-cms="teacher.${id}.${field}"`), `Missing teacher.${id}.${field} in ${f}`);
      }
    }
  }
});

test('replacing a teacher in CMS updates full detail profile in TeacherAPI (getTeacher & listTeachers)', () => {
  const ls = createMockStorage();
  const saveRes = Store.saveBatch({
    'teacher.1.name': 'ThS. Lê Minh Tuấn',
    'teacher.1.role': 'Giáo viên Ngôn ngữ & Tư duy sáng tạo Tiểu học',
    'teacher.1.photo': 'cv/75e2a39460101986f460e5b0f5d18eba77b5cf62.png',
    'teacher.1.expYears': '12+ năm',
    'teacher.1.quote': '“Mỗi câu chuyện hay mở ra một thế giới mới cho trẻ.”',
    'teacher.1.bioParagraphs': 'Đoạn tiểu sử 1 của thầy Tuấn.\nĐoạn tiểu sử 2 của thầy Tuấn.',
    'teacher.1.timeline': '2022 – Nay | Giảng viên chính | CLB Ngôn ngữ & EQ\n2017 – 2022 | Giáo viên Tiểu học | Trường liên cấp Hà Nội',
    'teacher.1.achievements': 'Tác giả 3 đầu sách đọc hiểu.\nHướng dẫn 200 học sinh đạt giải.',
    'teacher.1.tags': 'Đọc hiểu, Viết sáng tạo, Tư duy EQ',
    'teacher.1.courses': 'Đọc hiểu nền tảng lớp 1–3 | Tiểu học\nViết văn sáng tạo lớp 4–5 | Tiểu học'
  }, ls);

  assert.strictEqual(saveRes.ok, true);

  const detail = TeacherAPI.getTeacher('1', { storage: ls });
  assert.strictEqual(detail.status, 'ok');
  assert.strictEqual(detail.data.name, 'ThS. Lê Minh Tuấn');
  assert.strictEqual(detail.data.role, 'Giáo viên Ngôn ngữ & Tư duy sáng tạo Tiểu học');
  assert.strictEqual(detail.data.photo, 'cv/75e2a39460101986f460e5b0f5d18eba77b5cf62.png');
  assert.strictEqual(detail.data.expYears, '12+ năm');
  assert.deepStrictEqual(detail.data.bioParagraphs, [
    'Đoạn tiểu sử 1 của thầy Tuấn.',
    'Đoạn tiểu sử 2 của thầy Tuấn.'
  ]);
  assert.strictEqual(detail.data.timeline.length, 2);
  assert.strictEqual(detail.data.timeline[0].year, '2022 – Nay');
  assert.strictEqual(detail.data.timeline[0].title, 'Giảng viên chính');
  assert.strictEqual(detail.data.timeline[0].desc, 'CLB Ngôn ngữ & EQ');
  assert.strictEqual(detail.data.achievements.length, 2);
  assert.deepStrictEqual(detail.data.tags, ['Đọc hiểu', 'Viết sáng tạo', 'Tư duy EQ']);
  assert.strictEqual(detail.data.courses[0].title, 'Đọc hiểu nền tảng lớp 1–3');
  assert.strictEqual(detail.data.courses[0].href, 'tieu-hoc.html'); // layout/links stay locked!

  /* Also reflected in listTeachers (for "Đội ngũ giáo viên khác") */
  const list = TeacherAPI.listTeachers({ level: 'ALL', page: 1, pageSize: 9, storage: ls });
  assert.strictEqual(list.status, 'ok');
  const t1 = list.data.items.find((x) => x.id === '1');
  assert.strictEqual(t1.name, 'ThS. Lê Minh Tuấn');
});

if (process.exitCode) {
  console.error('SOME TESTS FAILED');
} else {
  console.log(`ALL PASSED (${passed} tests)`);
}

