'use strict';

/**
 * UI, Architecture, Accessibility & SEO Contract Test Suite
 * Catches DOM/JS mismatches, layout drift, broken modular imports, and SEO regressions.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { syncAll: checkLayoutSync } = require('../scripts/sync-layout.js');
const { syncSeo: checkSeoSync, PUBLIC_PAGES } = require('../scripts/sync-seo.js');

const ROOT = path.resolve(__dirname, '..');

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

console.log('Running UI, Architecture & SEO Contract Test Suite...');

test('Modular CSS entrypoint imports only existing modules and preserves mobile nav fix', () => {
  const manifestPath = path.join(ROOT, 'assets', 'css', 'styles.css');
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  const imports = Array.from(manifest.matchAll(/@import\s+url\(['"]([^'"]+)['"]\);/g)).map((m) => m[1]);
  assert.ok(imports.length >= 6, `Expected at least 6 CSS modules in styles.css, found ${imports.length}`);

  let combinedCss = '';
  for (const rel of imports) {
    const abs = path.resolve(path.dirname(manifestPath), rel);
    assert.ok(fs.existsSync(abs), `Missing imported CSS module: ${rel}`);
    combinedCss += '\n' + fs.readFileSync(abs, 'utf8');
  }

  /* Mobile submenu toggle inline fix */
  assert.ok(
    /\.nav-item\.has-dropdown\s*>\s*\.nav-link\s*\{[^}]*width:\s*auto;/s.test(combinedCss),
    'Mobile .nav-item.has-dropdown > .nav-link must reset width: auto to prevent wrapping'
  );
  /* Mobile sticky bottom bar for floating contact */
  assert.ok(
    /@media\s*\(max-width:\s*768px\)\s*\{[\s\S]*?\.floating-contact-stack\s*\{[\s\S]*?flex-direction:\s*row;/,
    'Floating contact stack should adapt into a horizontal bottom bar on <= 768px'
  );
});

test('Admin page is modularized into panels and all scripts exist', () => {
  const adminHtml = fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8');
  const requiredModules = [
    'src/admin/admin-leads-panel.js',
    'src/admin/admin-exams-panel.js',
    'src/admin/admin-modals.js',
    'src/admin/admin.page.js'
  ];
  for (const mod of requiredModules) {
    assert.ok(adminHtml.includes(mod), `admin.html missing script: ${mod}`);
    assert.ok(fs.existsSync(path.join(ROOT, mod)), `Missing admin module file: ${mod}`);
  }
});

test('All 14 HTML pages stay in sync with single-source Header/Footer partials', () => {
  const res = checkLayoutSync({ check: true });
  assert.deepStrictEqual(
    res.drifted,
    [],
    `Header/Footer drift detected in: ${res.drifted.join(', ')}. Run: node scripts/sync-layout.js`
  );
});

test('Production SEO files (robots.txt, sitemap.xml, canonical, og:url, absolute og:image, JSON-LD) are valid and synced', () => {
  const seoRes = checkSeoSync({ check: true });
  assert.deepStrictEqual(
    seoRes.drifted,
    [],
    `SEO drift detected in: ${seoRes.drifted.join(', ')}. Run: node scripts/sync-seo.js`
  );

  const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /admin.html'), 'robots.txt must disallow /admin.html');
  assert.ok(/Sitemap:\s*https:\/\//i.test(robots), 'robots.txt must declare Sitemap URL');

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const p of PUBLIC_PAGES) {
    assert.ok(sitemap.includes(`<loc>https://`), 'sitemap.xml must use https URLs');
    const html = fs.readFileSync(path.join(ROOT, p.file), 'utf8');
    assert.ok(/<link\s+rel="canonical"\s+href="https:\/\//i.test(html), `${p.file} missing canonical link`);
    assert.ok(/<meta\s+property="og:url"\s+content="https:\/\//i.test(html), `${p.file} missing og:url`);
    assert.ok(/<meta\s+property="og:image"\s+content="https:\/\//i.test(html), `${p.file} og:image must be an absolute https URL`);

    const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(ldMatch, `${p.file} missing JSON-LD structured data`);
    const parsedLd = JSON.parse(ldMatch[1]);
    assert.strictEqual(parsedLd['@context'], 'https://schema.org', `${p.file} JSON-LD invalid @context`);
  }
});

test('Exam Bank modal supports Print/Save PDF with @media print styles', () => {
  const deThi = fs.readFileSync(path.join(ROOT, 'de-thi.html'), 'utf8');
  const modalJs = fs.readFileSync(path.join(ROOT, 'src/exam-bank/components/ExamDetailModal/ExamDetailModal.js'), 'utf8');
  const modalCss = fs.readFileSync(path.join(ROOT, 'src/exam-bank/components/ExamDetailModal/ExamDetailModal.css'), 'utf8');

  assert.ok(deThi.includes('id="exModalPrintBtn"'), 'de-thi.html missing Print/PDF button');
  assert.ok(modalJs.includes('window.print()'), 'ExamDetailModal.js missing window.print() handler');
  assert.ok(modalCss.includes('@media print'), 'ExamDetailModal.css missing @media print stylesheet');
});

test('Articles have stable data-article-id deep-links (?bai=) and floating contact avoids innerHTML', () => {
  for (const file of ['index.html', 'goc-hoc-tap.html']) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const totalCards = (html.match(/<article class="activity-card/g) || []).length;
    const withId = (html.match(/<article class="activity-card" data-article-id="[a-z0-9-]+"/g) || []).length;
    assert.ok(totalCards > 0 && totalCards === withId, `${file}: every activity-card must have a stable data-article-id (${withId}/${totalCards})`);
  }

  const enhJs = fs.readFileSync(path.join(ROOT, 'assets/js/site-enhancements.js'), 'utf8');
  assert.ok(enhJs.includes("url.searchParams.set('bai'"), 'site-enhancements.js must sync ?bai= deep-link');
  assert.ok(enhJs.includes("e.key === 'Tab'"), 'Article modal must trap Tab focus');
  assert.strictEqual(/wrap\.innerHTML\s*=/.test(enhJs), false, 'Floating contact widget must not inject localStorage values via innerHTML');
});

test('Video modal supports .modal-body container and traps Tab focus (WCAG)', () => {
  const mainJs = fs.readFileSync(path.join(ROOT, 'assets/js/main.js'), 'utf8');
  assert.ok(mainJs.includes("videoModal.querySelector('.modal-body')"), 'Video modal must support .modal-body selector used in index.html & goc-hoc-tap.html');
  assert.ok(mainJs.includes("e.key === 'Tab'"), 'Video modal must trap Tab focus');
  assert.ok(mainJs.includes('COURSE_RECOMMENDATIONS'), 'Homepage course filter must match both grade and subject');
});

if (process.exitCode) {
  console.error('SOME CONTRACT TESTS FAILED');
} else {
  console.log(`ALL PASSED (${passed} tests)`);
}
