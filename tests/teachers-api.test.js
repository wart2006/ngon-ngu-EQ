'use strict';

const assert = require('assert');
const TeacherAPI = require('../src/teacher-detail/teachers-api.js');

// 1. Get teacher by valid & invalid IDs
assert.strictEqual(TeacherAPI.getTeacher('1').status, 'ok');
assert.strictEqual(TeacherAPI.getTeacher('').data.id, '1');
assert.strictEqual(TeacherAPI.getTeacher('999').httpStatus, 404);
assert.strictEqual(TeacherAPI.getTeacher('999').error.code, 'TEACHER_NOT_FOUND');
assert.strictEqual(TeacherAPI.getTeacher('abc').httpStatus, 400);
assert.strictEqual(TeacherAPI.getTeacher('abc').error.code, 'INVALID_TEACHER_ID');

// 2. List teachers with filtering & pagination
const listRes = TeacherAPI.listTeachers({ excludeId: '1', level: 'ALL', page: 1, pageSize: 4 });
assert.strictEqual(listRes.status, 'ok');
assert.strictEqual(listRes.data.items.length, 4);
assert.strictEqual(listRes.data.pagination.totalItems, 8);
assert.strictEqual(listRes.data.pagination.totalPages, 2);

// 3. General detailed consultation validation & idempotency
const invalid = TeacherAPI.submitConsultation({ fullName: 'A', phone: '123', gradeLevel: '' });
assert.strictEqual(invalid.httpStatus, 422);
assert.strictEqual(invalid.error.code, 'VALIDATION_ERROR');

const validInput = {
  fullName: 'Nguyễn Minh Khôi',
  phone: '0912345678',
  gradeLevel: 'THCS',
  note: 'Tư vấn lộ trình học'
};
const key = TeacherAPI.buildConsultationIdempotencyKey(validInput);
const r1 = TeacherAPI.submitConsultation(validInput, key);
assert.strictEqual(r1.status, 'ok');
assert.strictEqual(r1.data.isReplayed, false);

const r2 = TeacherAPI.submitConsultation(validInput, key);
assert.strictEqual(r2.status, 'ok');
assert.strictEqual(r2.data.isReplayed, true);
assert.strictEqual(r2.data.requestCode, r1.data.requestCode);

const conflict = TeacherAPI.submitConsultation({ ...validInput, fullName: 'Người Khác' }, key);
assert.strictEqual(conflict.httpStatus, 422);
assert.strictEqual(conflict.error.code, 'IDEMPOTENCY_KEY_REUSED');

console.log('teachers-api.test.js: ALL PASSED');

