'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ExamsAPI = require('../src/exam-bank/exams-api.js');
const ExamsStore = require('../src/admin/exams-cms-store.js');

function createMockStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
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

console.log('Running Enhancements & Exam CMS Test Suite...');

test('ExamsStore rejects HTML/script injection and invalid fields', () => {
  const ls = createMockStorage();
  const bad = ExamsStore.saveExam({
    title: '<script>alert(1)</script> Đề thi',
    level: 'tieu-hoc',
    category: 'chuyen-cap',
    gradeTag: 'Lớp 5',
    duration: '45 phút',
    summary: 'Mô tả hợp lệ dài hơn mười ký tự',
    sampleQuestions: 'Câu 1: Đọc hiểu',
    answerGuide: 'Đáp án 1'
  }, true, ls);
  assert.strictEqual(bad.ok, false);
  assert.ok(bad.errors.title);

  const badLevel = ExamsStore.saveExam({
    title: 'Đề kiểm tra hợp lệ lớp 5',
    level: 'dai-hoc',
    category: 'chuyen-cap',
    gradeTag: 'Lớp 5',
    duration: '45 phút',
    summary: 'Mô tả hợp lệ dài hơn mười ký tự',
    sampleQuestions: 'Câu 1',
    answerGuide: 'Đáp án 1'
  }, true, ls);
  assert.strictEqual(badLevel.ok, false);
  assert.ok(badLevel.errors.level);
});

test('ExamsStore add, edit default, hide/unhide and reset integrate live with ExamsAPI', () => {
  const ls = createMockStorage();

  /* 1. Add custom exam */
  const added = ExamsStore.saveExam({
    title: 'Đề luyện thi thử lớp 5 lên 6 đặc biệt (Đề mới 2026)',
    level: 'tieu-hoc',
    category: 'chuyen-cap',
    gradeTag: 'Lớp 5 lên 6',
    duration: '50 phút',
    year: '2026',
    structure: '2 phần',
    summary: 'Bộ đề mới biên soạn bám sát cấu trúc tuyển sinh lớp 6 năm 2026.',
    sampleQuestions: 'Phần I: Đọc hiểu văn bản mới.\nPhần II: Viết đoạn văn cảm thụ.',
    answerGuide: 'Phần I: Trả lời đủ 4 ý.\nPhần II: Đúng bố cục và giàu hình ảnh.'
  }, true, ls);
  assert.strictEqual(added.ok, true);
  assert.strictEqual(added.exam.theme, 'yellow'); // Locked theme by level!

  const counts1 = ExamsAPI.getLevelCounts({ storage: ls });
  assert.strictEqual(counts1.data.all, 19);
  assert.strictEqual(counts1.data['tieu-hoc'], 7);

  /* 2. Edit default exam TH-01 */
  const edited = ExamsStore.saveExam({
    id: 'TH-01',
    title: 'Đề ôn thi lớp 5 lên 6 — Phiên bản cập nhật 2026',
    level: 'tieu-hoc',
    category: 'chuyen-cap',
    gradeTag: 'Lớp 5 lên 6',
    duration: '45 phút',
    summary: 'Nội dung đã được quản trị viên cập nhật từ trang Admin.',
    sampleQuestions: 'Câu 1 mới',
    answerGuide: 'Hướng dẫn chấm mới'
  }, false, ls);
  assert.strictEqual(edited.ok, true);
  assert.strictEqual(ExamsAPI.getExam('TH-01', { storage: ls }).data.title, 'Đề ôn thi lớp 5 lên 6 — Phiên bản cập nhật 2026');

  /* 3. Hide default exam TH-02 */
  const h = ExamsStore.toggleHideExam('TH-02', ls);
  assert.strictEqual(h.hidden, true);
  assert.strictEqual(ExamsAPI.getExam('TH-02', { storage: ls }).status, 'error');
  assert.strictEqual(ExamsAPI.getLevelCounts({ storage: ls }).data.all, 18);

  /* 4. Reset all restores exact 18 defaults */
  ExamsStore.resetAllExams(ls);
  assert.strictEqual(ExamsAPI.getLevelCounts({ storage: ls }).data.all, 18);
  assert.strictEqual(ExamsAPI.getExam('TH-02', { storage: ls }).status, 'ok');
});

test('All new UI enhancements (prefill, schedule table, FAQ, pathway, 404, enhancements script) are wired cleanly', () => {
  const rootDir = path.resolve(__dirname, '..');

  /* Schedule table & filter */
  const lkg = fs.readFileSync(path.join(rootDir, 'lich-khai-giang.html'), 'utf8');
  assert.ok(lkg.includes('id="scheduleLevelFilter"'));
  assert.strictEqual((lkg.match(/<tr data-level="/g) || []).length, 9);

  /* Lien he: contact form + consultation info + map */
  const lh = fs.readFileSync(path.join(rootDir, 'lien-he.html'), 'utf8');
  assert.ok(lh.includes('id="consultForm"'));
  assert.ok(lh.includes('id="ban-do"'));

  /* Chuong trinh hoc: 4 pillars + 3 level sections (Tieu hoc, THCS, THPT) */
  const cth = fs.readFileSync(path.join(rootDir, 'chuong-trinh-hoc.html'), 'utf8');
  assert.strictEqual((cth.match(/class="pillar-card /g) || []).length, 4);
  assert.ok(cth.includes('id="tieu-hoc"'));
  assert.ok(cth.includes('id="thcs"'));
  assert.ok(cth.includes('id="thpt"'));

  /* Prefill ?khoa= on course pages */
  for (const f of ['tieu-hoc.html', 'thcs.html', 'thpt.html', 'luyen-thi.html', 'lich-khai-giang.html']) {
    const html = fs.readFileSync(path.join(rootDir, f), 'utf8');
    assert.ok(html.includes('lien-he.html?khoa='), `${f} should have ?khoa= prefill links`);
  }

  /* 404.html & site-enhancements.js on all public pages */
  const p404 = fs.readFileSync(path.join(rootDir, '404.html'), 'utf8');
  assert.ok(p404.includes('noindex, follow'));
  assert.strictEqual((p404.match(/<h1\b/gi) || []).length, 1);
  assert.strictEqual(/admin\.html/i.test(p404), false);

  const allPublic = [
    'index.html', 'gioi-thieu.html', 'doi-ngu-giao-vien.html', 'chi-tiet-giao-vien.html',
    'chuong-trinh-hoc.html', 'tieu-hoc.html', 'thcs.html', 'thpt.html',
    'luyen-thi.html', 'lich-khai-giang.html', 'goc-hoc-tap.html', 'de-thi.html', 'lien-he.html', '404.html'
  ];
  for (const f of allPublic) {
    const h = fs.readFileSync(path.join(rootDir, f), 'utf8');
    assert.ok(h.includes('assets/js/site-enhancements.js'), `${f} missing site-enhancements.js`);
  }
});

if (process.exitCode) {
  console.error('SOME TESTS FAILED');
} else {
  console.log(`ALL PASSED (${passed} tests)`);
}

