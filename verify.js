// Comprehensive static & quality verifier for Lifebuoy ABA LLC.
// Enforces valid HTML, SEO tags, asset refs, form controls, zero forbidden domains,
// and ensures every CSS utility class exists in assets/style.css or assets/brand.css.
// Usage: node verify.js
'use strict';

const fs = require('fs');
const path = require('path');

const root = __dirname;
const htmlFiles = [
  'index.html',
  'about.html',
  'services.html',
  'qba-courses.html',
  'contact.html',
  'privacy.html',
  'terms.html',
  'hipaa.html',
  'refund-policy.html',
  '404.html'
];
const codeAndMetaFiles = [
  'assets/app.js',
  'assets/brand.css',
  'assets/style.css',
  'sitemap.xml',
  'robots.txt',
  '.htaccess',
  'contact.php'
];

const forbiddenPatterns = [
  { name: 'old staging domain elewa.tech', re: /elewa\.tech/i },
  { name: 'placeholder domain lifebuoyaba.example', re: /lifebuoyaba\.example/i },
  { name: 'runtime base44 dependency', re: /base44\.app/i },
  { name: 'Supabase URL', re: /supabase\.co/i }
];

const combinedCss =
  fs.readFileSync(path.join(root, 'assets/style.css'), 'utf8') +
  '\n' +
  fs.readFileSync(path.join(root, 'assets/brand.css'), 'utf8');

function cssEscape(cls) {
  return cls.replace(/([!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, '\\$1');
}

let errors = 0;
function fail(file, msg) {
  console.log(`FAIL [${file}] ${msg}`);
  errors++;
}

function checkLocalRef(file, rawRef) {
  if (!rawRef) return;
  if (/^(https?:|mailto:|tel:|data:|#)/i.test(rawRef)) return;
  const clean = rawRef.split('?')[0].split('#')[0];
  if (!clean) return;
  const baseDir = path.dirname(path.join(root, file));
  const resolved = path.resolve(baseDir, clean);
  if (!fs.existsSync(resolved)) {
    fail(file, `Broken local ref -> ${rawRef}`);
  }
}

for (const f of htmlFiles) {
  const full = path.join(root, f);
  if (!fs.existsSync(full)) {
    fail(f, 'Missing generated HTML file');
    continue;
  }
  const s = fs.readFileSync(full, 'utf8');

  // Forbidden domains
  for (const fp of forbiddenPatterns) {
    if (fp.re.test(s)) fail(f, `Contains forbidden ${fp.name}`);
  }

  // Ensure no leftover Arabic link/directory references
  if (/href="ar\/|ar\/index\.html|ar\/qba-courses\.html/i.test(s)) {
    fail(f, 'Contains leftover link to removed Arabic version');
  }

  // Dead href="#"
  const hashLinks = s.match(/href="#"/g) || [];
  if (hashLinks.length) fail(f, `Found ${hashLinks.length} dead href="#" link(s)`);

  // Valid single closing tags & no script outside </html>
  const bodyCloses = (s.match(/<\/body>/gi) || []).length;
  const htmlCloses = (s.match(/<\/html>/gi) || []).length;
  if (bodyCloses !== 1) fail(f, `Expected 1 </body>, found ${bodyCloses}`);
  if (htmlCloses !== 1) fail(f, `Expected 1 </html>, found ${htmlCloses}`);
  const afterHtml = s.split(/<\/html>/i)[1] || '';
  if (/<script/i.test(afterHtml)) fail(f, '<script> found after </html>');

  // SEO checks
  const is404 = f === '404.html';
  if (!is404 && !/<link rel="canonical" href="https:\/\/lifebuoyaba\.com\//i.test(s)) {
    fail(f, 'Missing absolute canonical link');
  }
  if (!/<meta property="og:image" content="https:\/\/lifebuoyaba\.com\//i.test(s)) {
    fail(f, 'og:image must be an absolute https://lifebuoyaba.com/ URL');
  }
  if (!/<meta name="twitter:card"/i.test(s)) {
    fail(f, 'Missing twitter:card meta tag');
  }

  // CSS class existence check against pre-compiled style.css + brand.css
  const missingClasses = new Set();
  for (const m of s.matchAll(/class="([^"]+)"/g)) {
    for (const cls of m[1].trim().split(/\s+/)) {
      if (!cls || cls === 'group' || cls === 'peer' || cls.startsWith('lucide') || cls.startsWith('group/')) continue;
      if (!combinedCss.includes('.' + cssEscape(cls))) {
        missingClasses.add(cls);
      }
    }
  }
  if (missingClasses.size) {
    fail(f, `Missing CSS class(es) not in style.css/brand.css: ${[...missingClasses].sort().join(', ')}`);
  }

  // Image attributes & local refs
  const imgs = [...s.matchAll(/<img\s+[^>]*>/gi)].map((m) => m[0]);
  for (const img of imgs) {
    if (!/\bwidth="\d+"/i.test(img) || !/\bheight="\d+"/i.test(img)) {
      fail(f, `<img> missing width/height: ${img.slice(0, 80)}`);
    }
    if (!/\balt="/i.test(img)) {
      fail(f, `<img> missing alt attribute: ${img.slice(0, 80)}`);
    }
  }

  // Verify local src, href, srcset
  for (const m of s.matchAll(/(?:src|href)="([^"]+)"/gi)) checkLocalRef(f, m[1]);
  for (const m of s.matchAll(/srcset="([^"]+)"/gi)) {
    const parts = m[1].split(',').map((p) => p.trim().split(/\s+/)[0]);
    for (const part of parts) checkLocalRef(f, part);
  }

  // Page-specific checks
  if (f === 'contact.html') {
    if (/role="combobox"/i.test(s)) fail(f, 'Still contains broken Radix role="combobox"');
    if (/<select[^>]*aria-hidden="true"/i.test(s)) fail(f, 'Still contains hidden Radix <select>');
    const controls = [...s.matchAll(/<(?:input|select|textarea)\b[^>]*>/gi)].map((m) => m[0]);
    for (const c of controls) {
      if (!/\bname="[^"]+"/i.test(c)) fail(f, `Form control missing name: ${c.slice(0, 80)}`);
    }
    if (!/value="qaba-abat"/.test(s)) fail(f, 'Missing qaba-abat option in contact select');
  }

  if (f === 'qba-courses.html') {
    if (/New Provider Application/i.test(s) || /Annual Provider Renewal/i.test(s)) {
      fail(f, 'Still exposes internal QABA provider admin fee cards ($250/$150)');
    }
    if (!/learn\.lifebuoyaba\.com\/login\/signup\.php/.test(s)) {
      fail(f, 'Missing signup funnel link to learn.lifebuoyaba.com');
    }
    if (!/learn\.lifebuoyaba\.com\/local\/lifebuoy\/redeem\.php/.test(s)) {
      fail(f, 'Missing voucher redeem link to learn.lifebuoyaba.com');
    }
  }

  // Check leftover framer-motion styles
  if (/style="opacity:\s*1;\s*transform:\s*none;"/i.test(s)) {
    fail(f, 'Still contains leftover framer-motion inline style');
  }

  console.log(`OK   [${f}] (${imgs.length} imgs)`);
}

for (const f of codeAndMetaFiles) {
  const full = path.join(root, f);
  if (!fs.existsSync(full)) {
    fail(f, 'Missing required file');
    continue;
  }
  const s = fs.readFileSync(full, 'utf8');
  for (const fp of forbiddenPatterns) {
    if (fp.re.test(s)) fail(f, `Contains forbidden ${fp.name}`);
  }
  if (f === 'assets/brand.css') {
    for (const m of s.matchAll(/url\(['"]?([^'")]+)['"]?\)/gi)) {
      checkLocalRef(f, m[1]);
    }
  }
  console.log(`OK   [${f}]`);
}

console.log(errors ? `\nFAILED: ${errors} issue(s)` : '\nALL CHECKS PASSED');
process.exit(errors ? 1 : 0);
