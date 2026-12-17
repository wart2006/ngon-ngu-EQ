'use strict';

const assert = require('assert');
const ExamsAPI = require('../src/exam-bank/exams-api.js');
const { createStore } = require('../src/exam-bank/exam-bank.store.js');

// 1. Initializes from URL query string (aliases + single-page filters)
const s1 = createStore({
  examsAPI: ExamsAPI,
  initialSearch: '?cap=cap-2&loai=chuyen-cap&q=lop+10',
  syncUrl: false
});
assert.deepStrictEqual(s1.getState(), {
  level: 'thcs',
  category: 'chuyen-cap',
  query: 'lop 10'
});
assert.strictEqual(s1.hasActiveFilters(), true);

// 2. Updating filter notifies subscribers
let notified = 0;
const unsub = s1.subscribe((snapshot, meta) => {
  notified += 1;
  assert.strictEqual(snapshot.level, 'tieu-hoc');
  assert.strictEqual(meta.reason, 'filter');
});
s1.setFilter({ level: 'tieu-hoc' });
assert.strictEqual(notified, 1);
assert.strictEqual(s1.getState().level, 'tieu-hoc');
unsub();

// 3. Reset clears all filters back to default single-page all-exams view
s1.reset();
assert.deepStrictEqual(s1.getState(), {
  level: 'all',
  category: 'all',
  query: ''
});
assert.strictEqual(s1.hasActiveFilters(), false);

console.log('exam-bank-store.test.js: ALL PASSED');
