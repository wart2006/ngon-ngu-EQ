#!/usr/bin/env node
'use strict';

/**
 * Production SEO Sync Tool (canonical, og:url, absolute og:image, JSON-LD, sitemap.xml, robots.txt)
 *
 * Usage:
 *   node scripts/sync-seo.js
 *   SITE_BASE_URL=https://domain-cua-ban.vn node scripts/sync-seo.js
 *   node scripts/sync-seo.js --check
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DEFAULT_BASE_URL = 'https://canhcambooks.edu.vn';
const BASE_URL = (process.env.SITE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
const LASTMOD = '2026-12-16';

const PUBLIC_PAGES = [
  { file: 'index.html', urlPath: '/', priority: '1.0', changefreq: 'weekly', schema: 'org_website' },
  { file: 'gioi-thieu.html', urlPath: '/gioi-thieu.html', priority: '0.8', changefreq: 'monthly', schema: 'org' },
  { file: 'doi-ngu-giao-vien.html', urlPath: '/doi-ngu-giao-vien.html', priority: '0.8', changefreq: 'monthly', schema: 'org' },
  { file: 'chi-tiet-giao-vien.html', urlPath: '/chi-tiet-giao-vien.html', priority: '0.6', changefreq: 'monthly', schema: 'org' },
  { file: 'chuong-trinh-hoc.html', urlPath: '/chuong-trinh-hoc.html', priority: '0.9', changefreq: 'weekly', schema: 'course_all' },
  { file: 'tieu-hoc.html', urlPath: '/tieu-hoc.html', priority: '0.85', changefreq: 'monthly', schema: 'course_tieuhoc' },
  { file: 'thcs.html', urlPath: '/thcs.html', priority: '0.85', changefreq: 'monthly', schema: 'course_thcs' },
  { file: 'thpt.html', urlPath: '/thpt.html', priority: '0.85', changefreq: 'monthly', schema: 'course_thpt' },
  { file: 'luyen-thi.html', urlPath: '/luyen-thi.html', priority: '0.9', changefreq: 'weekly', schema: 'course_luyenthi' },
  { file: 'lich-khai-giang.html', urlPath: '/lich-khai-giang.html', priority: '0.9', changefreq: 'weekly', schema: 'org' },
  { file: 'goc-hoc-tap.html', urlPath: '/goc-hoc-tap.html', priority: '0.8', changefreq: 'weekly', schema: 'org' },
  { file: 'de-thi.html', urlPath: '/de-thi.html', priority: '0.9', changefreq: 'weekly', schema: 'exam_bank' },
  { file: 'lien-he.html', urlPath: '/lien-he.html', priority: '0.8', changefreq: 'monthly', schema: 'contact_faq' }
];

const SEO_START = '<!-- @seo:meta:start -->';
const SEO_END = '<!-- @seo:meta:end -->';

function buildOrgObject(baseUrl) {
  return {
    '@type': 'EducationalOrganization',
    name: 'CLB Ngôn ngữ và EQ — Cánh Cam Books',
    url: `${baseUrl}/`,
    logo: `${baseUrl}/cv/b230368378b4f208b06db3b760604583f6f085f3.png`,
    telephone: '+84-812-034-714',
    email: 'canhcambooks.com@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Lô 2, số 35 Lê Văn Thiêm, Phường Thanh Xuân',
      addressLocality: 'Hà Nội',
      addressCountry: 'VN'
    }
  };
}

function buildJsonLd(page, baseUrl) {
  const org = buildOrgObject(baseUrl);
  const pageUrl = `${baseUrl}${page.urlPath}`;

  if (page.schema === 'org_website') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'WebSite',
          name: 'Ngôn ngữ và EQ — Cánh Cam Books',
          url: `${baseUrl}/`,
          inLanguage: 'vi-VN'
        }
      ]
    };
  }

  if (page.schema === 'contact_faq') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Con có được kiểm tra năng lực đầu vào và học thử miễn phí trước khi đăng ký không?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Có. Mỗi học sinh khi đăng ký tư vấn đều được sắp xếp 1 buổi đánh giá năng lực đọc hiểu – diễn đạt và trải nghiệm lớp học thử hoàn toàn miễn phí để giáo viên xếp đúng lớp phù hợp trình độ.'
              }
            },
            {
              '@type': 'Question',
              name: 'Sĩ số mỗi lớp học tại Ngôn ngữ & EQ là bao nhiêu học sinh?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Mỗi lớp duy trì sĩ số tối ưu từ 10–15 học sinh (riêng lớp ôn thi chuyển cấp và lớp Tiểu học đầu cấp tối đa 12 em) để thầy cô có thể tương tác, lắng nghe và chấm chữa chi tiết bài viết của từng bạn.'
              }
            }
          ]
        }
      ]
    };
  }

  const courseMap = {
    course_all: {
      name: 'Chương trình học Ngôn ngữ & EQ (Tiểu học – THCS – THPT)',
      description: 'Lộ trình toàn diện phát triển năng lực đọc hiểu, viết sáng tạo, tư duy phản biện và trí tuệ cảm xúc EQ cho học sinh từ lớp 1 đến lớp 12.'
    },
    course_tieuhoc: {
      name: 'Chương trình Tiếng Việt, Ngôn ngữ & EQ Tiểu học (Lớp 1 – 5)',
      description: 'Xây dựng nền tảng đọc hiểu, viết đoạn văn giàu hình ảnh, thuyết trình tự tin và ôn thi chuyển cấp lớp 5 lên 6.'
    },
    course_thcs: {
      name: 'Chương trình Ngữ văn Tư duy & EQ THCS (Lớp 6 – 9)',
      description: 'Làm chủ kỹ năng đọc hiểu ngữ liệu mới, tư duy nghị luận xã hội và luyện thi Ngữ văn vào lớp 10.'
    },
    course_thpt: {
      name: 'Chương trình Ngữ văn Chuyên sâu & EQ THPT (Lớp 10 – 12)',
      description: 'Phát triển tư duy học thuật, lập luận phản biện và luyện thi Tốt nghiệp THPT Quốc gia, Đánh giá năng lực.'
    },
    course_luyenthi: {
      name: 'Chương trình Luyện thi Chuyển cấp & THPT Quốc gia',
      description: 'Ôn thi chuyển cấp lớp 5 lên 6, vào lớp 10 công lập/chuyên và Tốt nghiệp THPT Quốc gia với lộ trình cá nhân hóa.'
    }
  };

  if (courseMap[page.schema]) {
    const c = courseMap[page.schema];
    return {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: c.name,
      description: c.description,
      url: pageUrl,
      inLanguage: 'vi-VN',
      provider: org
    };
  }

  if (page.schema === 'exam_bank') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Kho Đề thi và Đáp án Ngữ văn — Ngôn ngữ và EQ',
      description: 'Hệ thống đề kiểm tra, đề thi chuyển cấp lớp 5 lên 6, vào lớp 10 và THPT Quốc gia kèm hướng dẫn chấm chi tiết.',
      url: pageUrl,
      inLanguage: 'vi-VN',
      isPartOf: { '@type': 'WebSite', name: 'Ngôn ngữ và EQ — Cánh Cam Books', url: `${baseUrl}/` }
    };
  }

  return Object.assign({ '@context': 'https://schema.org' }, org);
}

function buildSeoBlock(page, baseUrl) {
  const canonicalUrl = `${baseUrl}${page.urlPath}`;
  const jsonLd = JSON.stringify(buildJsonLd(page, baseUrl));
  return [
    `  ${SEO_START}`,
    `  <link rel="canonical" href="${canonicalUrl}" />`,
    `  <meta property="og:url" content="${canonicalUrl}" />`,
    `  <script type="application/ld+json">${jsonLd}</script>`,
    `  ${SEO_END}`
  ].join('\n');
}

function buildRobotsTxt(baseUrl) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin.html',
    'Disallow: /src/admin/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    ''
  ].join('\n');
}

function buildSitemapXml(baseUrl) {
  const urls = PUBLIC_PAGES.map(
    (p) =>
      `  <url>\n` +
      `    <loc>${baseUrl}${p.urlPath}</loc>\n` +
      `    <lastmod>${LASTMOD}</lastmod>\n` +
      `    <changefreq>${p.changefreq}</changefreq>\n` +
      `    <priority>${p.priority}</priority>\n` +
      `  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function syncSeo(options) {
  const checkOnly = Boolean(options && options.check);
  const baseUrl = (options && options.baseUrl ? options.baseUrl : BASE_URL).replace(/\/+$/, '');
  const drifted = [];
  const updated = [];

  for (const page of PUBLIC_PAGES) {
    const filePath = path.join(ROOT_DIR, page.file);
    if (!fs.existsSync(filePath)) continue;

    const original = fs.readFileSync(filePath, 'utf8');
    let next = original;

    /* Upgrade relative og:image to absolute URL */
    next = next.replace(
      /<meta\s+property="og:image"\s+content="(cv\/[^"]+)"\s*\/>/i,
      `<meta property="og:image" content="${baseUrl}/$1" />`
    );

    const seoBlock = buildSeoBlock(page, baseUrl);
    const markedRe = new RegExp(
      `[ \\t]*${SEO_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${SEO_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
    );

    if (markedRe.test(next)) {
      next = next.replace(markedRe, seoBlock);
    } else if (/<meta\s+property="og:image"[^>]*>/i.test(next)) {
      next = next.replace(/(<meta\s+property="og:image"[^>]*>)/i, `$1\n${seoBlock}`);
    } else {
      next = next.replace(/<\/head>/i, `${seoBlock}\n</head>`);
    }

    if (next !== original) {
      if (checkOnly) drifted.push(page.file);
      else {
        fs.writeFileSync(filePath, next, 'utf8');
        updated.push(page.file);
      }
    }
  }

  /* robots.txt & sitemap.xml */
  const generatedFiles = [
    { name: 'robots.txt', content: buildRobotsTxt(baseUrl) },
    { name: 'sitemap.xml', content: buildSitemapXml(baseUrl) }
  ];

  for (const gf of generatedFiles) {
    const fp = path.join(ROOT_DIR, gf.name);
    const existing = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : null;
    if (existing !== gf.content) {
      if (checkOnly) drifted.push(gf.name);
      else {
        fs.writeFileSync(fp, gf.content, 'utf8');
        updated.push(gf.name);
      }
    }
  }

  return { drifted, updated, total: PUBLIC_PAGES.length + generatedFiles.length };
}

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  const res = syncSeo({ check: checkOnly });
  if (checkOnly) {
    if (res.drifted.length > 0) {
      console.error('SEO drift detected in:', res.drifted.join(', '));
      console.error('Run: node scripts/sync-seo.js');
      process.exit(1);
    }
    console.log(`OK: All ${res.total} SEO targets (13 pages + robots.txt + sitemap.xml) are synced.`);
  } else {
    console.log(`Synced SEO metadata & files (${res.updated.length}/${res.total} updated) for ${BASE_URL}.`);
  }
}

module.exports = { syncSeo, PUBLIC_PAGES, DEFAULT_BASE_URL };
