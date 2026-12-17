'use strict';

const assert = require('assert');
const ExamsAPI = require('../src/exam-bank/exams-api.js');

// 1. Level normalization & aliases
assert.strictEqual(ExamsAPI.normalizeLevel('tieu-hoc'), 'tieu-hoc');
assert.strictEqual(ExamsAPI.normalizeLevel('cap-2'), 'thcs');
assert.strictEqual(ExamsAPI.normalizeLevel('cap-3'), 'thpt');
assert.strictEqual(ExamsAPI.normalizeLevel(''), 'all');
assert.strictEqual(ExamsAPI.normalizeLevel('unknown'), 'all');

// 2. Category normalization
assert.strictEqual(ExamsAPI.normalizeCategory('chuyen-cap'), 'chuyen-cap');
assert.strictEqual(ExamsAPI.normalizeCategory('hoc-ky'), 'hoc-ky');
assert.strictEqual(ExamsAPI.normalizeCategory('invalid'), 'all');

// 3. Counts
const countsRes = ExamsAPI.getLevelCounts();
assert.strictEqual(countsRes.status, 'ok');
assert.strictEqual(countsRes.data.all, 18);
assert.strictEqual(countsRes.data['tieu-hoc'], 6);
assert.strictEqual(countsRes.data.thcs, 6);
assert.strictEqual(countsRes.data.thpt, 6);

// 4. Single exam retrieval & error semantics
assert.strictEqual(ExamsAPI.getExam('TH-01').status, 'ok');
assert.strictEqual(ExamsAPI.getExam('').httpStatus, 400);
assert.strictEqual(ExamsAPI.getExam('').error.code, 'INVALID_EXAM_ID');
assert.strictEqual(ExamsAPI.getExam('UNKNOWN-99').httpStatus, 404);
assert.strictEqual(ExamsAPI.getExam('UNKNOWN-99').error.code, 'EXAM_NOT_FOUND');

// 5. Combined filtering + accent-insensitive search + single-page ('all') & pagination
const allSinglePage = ExamsAPI.listExams({ level: 'all', category: 'all', page: 1, pageSize: 'all' });
assert.strictEqual(allSinglePage.status, 'ok');
assert.strictEqual(allSinglePage.data.items.length, 18);
assert.strictEqual(allSinglePage.data.pagination.totalPages, 1);

const allP1 = ExamsAPI.listExams({ level: 'all', category: 'all', page: 1, pageSize: 4 });
assert.strictEqual(allP1.status, 'ok');
assert.strictEqual(allP1.data.items.length, 4);
assert.strictEqual(allP1.data.pagination.totalItems, 18);
assert.strictEqual(allP1.data.pagination.totalPages, 5);
assert.strictEqual(allP1.data.pagination.from, 1);
assert.strictEqual(allP1.data.pagination.to, 4);

const thcsChuyenCap = ExamsAPI.listExams({ level: 'cap-2', category: 'chuyen-cap', page: 1, pageSize: 'all' });
assert.strictEqual(thcsChuyenCap.status, 'ok');
assert.strictEqual(thcsChuyenCap.data.items.length, 2);
assert.ok(thcsChuyenCap.data.items.every((e) => e.level === 'thcs' && e.category === 'chuyen-cap'));

const searchNoAccent = ExamsAPI.listExams({ query: 'lop 10', page: 1, pageSize: 'all' });
assert.strictEqual(searchNoAccent.status, 'ok');
assert.ok(searchNoAccent.data.items.length >= 2);

const emptySearch = ExamsAPI.listExams({ query: 'khong-ton-tai-xyz', page: 1, pageSize: 'all' });
assert.strictEqual(emptySearch.data.items.length, 0);
assert.strictEqual(emptySearch.data.pagination.from, 0);
assert.strictEqual(emptySearch.data.pagination.to, 0);

// 6. Boundary validation errors
assert.strictEqual(ExamsAPI.listExams({ category: 'bad-cat' }).httpStatus, 400);
assert.strictEqual(ExamsAPI.listExams({ page: 0 }).httpStatus, 400);
assert.strictEqual(ExamsAPI.listExams({ pageSize: 999 }).httpStatus, 400);

// 7. Download text generation
const dlText = ExamsAPI.buildExamDownloadText(allP1.data.items[0]);
assert.ok(dlText.includes('NỘI DUNG ĐỀ THI THAM KHẢO'));
assert.ok(dlText.includes('ĐÁP ÁN & HƯỚNG DẪN CHẤM CHI TIẾT'));

console.log('exams-api.test.js: ALL PASSED');

