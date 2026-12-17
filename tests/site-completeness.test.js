'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const Leads = require('../src/admin/leads-store.js');
const Store = require('../src/admin/cms-store.js');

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

console.log('Running Site Completeness & Leads Test Suite...');

test('LeadsStore validates Vietnamese phone, name, email and rejects script injection', () => {
  const ls = createMockStorage();
  assert.strictEqual(Leads.addLead({ fullName: 'A', phone: '0912345678' }, ls).ok, false);
  assert.strictEqual(Leads.addLead({ fullName: 'Nguyễn An', phone: '12345' }, ls).ok, false);
  assert.strictEqual(Leads.addLead({ fullName: 'Nguyễn An', phone: '0912345678', email: 'bad-email' }, ls).ok, false);
  assert.strictEqual(Leads.addLead({ fullName: '<script>x</script>', phone: '0912345678' }, ls).ok, false);

  const ok = Leads.addLead({
    fullName: 'Phụ huynh Minh Khôi',
    phone: '0912 345 678',
    email: 'khoi@example.com',
    gradeLevel: 'Tiểu học',
    note: 'Quan tâm lớp 5 lên 6',
    source: 'Trang chủ'
  }, ls);
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(ok.lead.phone, '0912345678');
  assert.strictEqual(Leads.countNewLeads(ls), 1);

  Leads.toggleLeadStatus(ok.lead.id, ls);
  assert.strictEqual(Leads.countNewLeads(ls), 0);

  Leads.deleteLead(ok.lead.id, ls);
  assert.strictEqual(Leads.listLeads(ls).length, 0);
});

test('LeadsStore CSV export includes UTF-8 BOM and neutralizes formula injection', () => {
  const ls = createMockStorage();
  Leads.addLead({
    fullName: '=HYPERLINK("http://evil","click")',
    phone: '+84912345678',
    note: '+cmd|calc',
    source: 'Liên hệ'
  }, ls);

  const csv = Leads.exportCsv(ls);
  assert.ok(csv.startsWith('\uFEFF'), 'CSV should start with UTF-8 BOM for Excel Vietnamese support');
  assert.ok(csv.includes("'=HYPERLINK"), 'Leading = must be neutralized with single quote');
  assert.ok(csv.includes("'+cmd|calc"), 'Leading + must be neutralized with single quote');
});

test('CMS Store validates global social & optional video URLs strictly', () => {
  assert.strictEqual(Store.validateSlotValue('global.link_facebook', 'https://www.facebook.com/canhcambooks').valid, true);
  assert.strictEqual(Store.validateSlotValue('global.link_facebook', 'javascript:alert(1)').valid, false);
  assert.strictEqual(Store.validateSlotValue('global.link_facebook', 'http://facebook.com').valid, false);
  assert.strictEqual(Store.validateSlotValue('global.intro_video_url', '').valid, true);
  assert.strictEqual(Store.validateSlotValue('global.intro_video_url', 'https://youtu.be/abc12345678').valid, true);
});

test('All 13 public pages pass SEO, single H1, skip-link, fanpage, zero Lorem ipsum & preserved cv/ images', () => {
  const rootDir = path.resolve(__dirname, '..');
  const publicFiles = [
    'index.html', 'gioi-thieu.html', 'doi-ngu-giao-vien.html', 'chi-tiet-giao-vien.html',
    'chuong-trinh-hoc.html', 'tieu-hoc.html', 'thcs.html', 'thpt.html',
    'luyen-thi.html', 'lich-khai-giang.html', 'goc-hoc-tap.html', 'de-thi.html', 'lien-he.html'
  ];

  for (const f of publicFiles) {
    const html = fs.readFileSync(path.join(rootDir, f), 'utf8');
    assert.strictEqual(/lorem\s+ipsum/i.test(html), false, `${f} still contains Lorem ipsum`);
    assert.strictEqual(/0123\.456\.789|info@ngonngu&eq\.vn/i.test(html), false, `${f} still contains placeholder phone/email`);
    assert.strictEqual(/<div class="fanpage-box"[^>]*>\s*<\/div>/i.test(html), false, `${f} still has empty fanpage-box`);
    assert.ok(/<meta\s+name="description"/i.test(html), `${f} missing meta description`);
    assert.ok(/<meta\s+property="og:title"/i.test(html), `${f} missing og:title`);
    assert.ok(html.includes('class="skip-link"'), `${f} missing skip-link`);
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    assert.strictEqual(h1Count, 1, `${f} expected exactly 1 <h1>, found ${h1Count}`);
    assert.strictEqual(/admin\.html/i.test(html), false, `${f} must not expose admin.html`);
  }

  /* Verify all 31 original cv/ images remain untouched */
  const cvCount = fs.readdirSync(path.join(rootDir, 'cv')).length;
  assert.strictEqual(cvCount, 31, `Expected all 31 images in cv/ to remain untouched, found ${cvCount}`);
});

if (process.exitCode) {
  console.error('SOME TESTS FAILED');
} else {
  console.log(`ALL PASSED (${passed} tests)`);
}

