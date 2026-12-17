#!/usr/bin/env node
'use strict';

/**
 * Single-Source Header & Footer Sync Tool (Zero-Build Static HTML)
 *
 * Usage:
 *   node scripts/sync-layout.js          # Đồng bộ partials/header.html & partials/footer.html ra toàn bộ 14 trang
 *   node scripts/sync-layout.js --check  # Kiểm tra xem có trang nào bị lệch khỏi partials/ không (dùng cho test/CI)
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const HEADER_PARTIAL = path.join(ROOT_DIR, 'partials', 'header.html');
const FOOTER_PARTIAL = path.join(ROOT_DIR, 'partials', 'footer.html');

const PAGE_CONFIG = {
  'index.html': { nav: null, footerClass: 'site-footer' },
  'gioi-thieu.html': { nav: 'about', footerClass: 'site-footer about-footer' },
  'doi-ngu-giao-vien.html': { nav: 'about', footerClass: 'site-footer teachers-footer' },
  'chi-tiet-giao-vien.html': { nav: 'about', footerClass: 'site-footer' },
  'chuong-trinh-hoc.html': { nav: 'programs', footerClass: 'site-footer' },
  'tieu-hoc.html': { nav: 'programs', footerClass: 'site-footer' },
  'thcs.html': { nav: 'programs', footerClass: 'site-footer' },
  'thpt.html': { nav: 'programs', footerClass: 'site-footer' },
  'luyen-thi.html': { nav: 'luyen-thi', footerClass: 'site-footer exam-footer' },
  'lich-khai-giang.html': { nav: 'lich-khai-giang', footerClass: 'site-footer teachers-footer' },
  'goc-hoc-tap.html': { nav: 'goc-hoc-tap', footerClass: 'site-footer' },
  'de-thi.html': { nav: 'goc-hoc-tap', footerClass: 'site-footer' },
  'lien-he.html': { nav: 'lien-he', footerClass: 'site-footer' },
  '404.html': { nav: null, footerClass: 'site-footer' }
};

const HEADER_START = '<!-- @partial:header:start -->';
const HEADER_END = '<!-- @partial:header:end -->';
const FOOTER_START = '<!-- @partial:footer:start -->';
const FOOTER_END = '<!-- @partial:footer:end -->';

function renderHeaderForPage(template, activeNavKey) {
  let out = template.trimEnd();
  if (activeNavKey) {
    const targetRe = new RegExp(`class="nav-link" data-nav-key="${activeNavKey}"`);
    out = out.replace(
      targetRe,
      `class="nav-link active" aria-current="page" data-nav-key="${activeNavKey}"`
    );
  }
  return `  ${HEADER_START}\n${out}\n  ${HEADER_END}`;
}

function renderFooterForPage(template, footerClass) {
  let out = template.trimEnd();
  if (footerClass && footerClass !== 'site-footer') {
    out = out.replace('class="site-footer"', `class="${footerClass}"`);
  }
  return `  ${FOOTER_START}\n${out}\n  ${FOOTER_END}`;
}

function replaceBlock(html, startMarker, endMarker, fallbackRegex, replacement) {
  const markedRe = new RegExp(
    `[ \\t]*${startMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
  );
  if (markedRe.test(html)) {
    return html.replace(markedRe, replacement);
  }
  if (fallbackRegex.test(html)) {
    return html.replace(fallbackRegex, replacement);
  }
  return null;
}

function syncAll(options) {
  const checkOnly = Boolean(options && options.check);
  const headerTpl = fs.readFileSync(HEADER_PARTIAL, 'utf8');
  const footerTpl = fs.readFileSync(FOOTER_PARTIAL, 'utf8');

  const drifted = [];
  const updated = [];

  for (const [fileName, cfg] of Object.entries(PAGE_CONFIG)) {
    const filePath = path.join(ROOT_DIR, fileName);
    if (!fs.existsSync(filePath)) continue;

    const original = fs.readFileSync(filePath, 'utf8');
    const headerBlock = renderHeaderForPage(headerTpl, cfg.nav);
    const footerBlock = renderFooterForPage(footerTpl, cfg.footerClass);

    let next = replaceBlock(
      original,
      HEADER_START,
      HEADER_END,
      /[ \t]*<header\b[^>]*class="[^"]*site-header[^"]*"[^>]*>[\s\S]*?<\/header>/,
      headerBlock
    );
    if (next === null) {
      throw new Error(`Could not locate <header class="site-header"> in ${fileName}`);
    }

    next = replaceBlock(
      next,
      FOOTER_START,
      FOOTER_END,
      /[ \t]*<footer\b[^>]*class="[^"]*site-footer[^"]*"[^>]*>[\s\S]*?<\/footer>/,
      footerBlock
    );
    if (next === null) {
      throw new Error(`Could not locate <footer class="site-footer"> in ${fileName}`);
    }

    if (next !== original) {
      if (checkOnly) {
        drifted.push(fileName);
      } else {
        fs.writeFileSync(filePath, next, 'utf8');
        updated.push(fileName);
      }
    }
  }

  return { drifted, updated, total: Object.keys(PAGE_CONFIG).length };
}

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  const res = syncAll({ check: checkOnly });
  if (checkOnly) {
    if (res.drifted.length > 0) {
      console.error('Layout drift detected in:', res.drifted.join(', '));
      console.error('Run: node scripts/sync-layout.js');
      process.exit(1);
    }
    console.log(`OK: All ${res.total} pages match partials/header.html & partials/footer.html.`);
  } else {
    console.log(`Synced layout partials across ${res.updated.length}/${res.total} pages.`);
  }
}

module.exports = { syncAll, PAGE_CONFIG };
