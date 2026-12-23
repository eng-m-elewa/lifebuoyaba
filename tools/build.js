/**
 * Zero-dependency static site builder for Lifebuoy ABA LLC.
 * Composes src/partials/* + src/pages/*.html into valid root & ar/ HTML files,
 * sitemap.xml, and robots.txt.
 *
 * Usage: node tools/build.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const SITE = 'https://lifebuoyaba.com';
const OG_IMAGE = `${SITE}/assets/img-06.jpg`;
const ASSET_VER = 'v=3';

const NAV_ACTIVE = 'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 bg-[#1E3A5F] text-white';
const NAV_IDLE = 'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 text-gray-600 hover:text-[#1E3A5F] hover:bg-gray-100';

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'MedicalBusiness',
  name: 'Lifebuoy ABA LLC',
  description: 'Compassionate, evidence-based Applied Behavior Analysis (ABA) therapy services in Virginia and remote consultation plus QABA-approved coursework serving the Middle East.',
  url: `${SITE}/`,
  logo: `${SITE}/assets/LOGO.jpg`,
  image: OG_IMAGE,
  telephone: '+1-703-499-1179',
  email: 'info@lifebuoyaba.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '8311 Kinsley Mill Pl',
    addressLocality: 'Gainesville',
    addressRegion: 'VA',
    postalCode: '20155',
    addressCountry: 'US'
  },
  areaServed: ['Virginia, USA', 'Dubai, UAE', 'Qatar', 'Egypt', 'Saudi Arabia'],
  openingHours: 'Mo-Fr 08:00-18:00',
  medicalSpecialty: 'Applied Behavior Analysis'
};

const qabaCoursesSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      name: 'Lifebuoy ABA LLC',
      url: `${SITE}/qba-courses.html`,
      logo: `${SITE}/assets/LOGO.jpg`,
      telephone: '+1-703-499-1179',
      email: 'info@lifebuoyaba.com',
      sameAs: ['https://learn.lifebuoyaba.com/']
    },
    {
      '@type': 'ItemList',
      name: 'QABA-Approved Preparatory Courses',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'Course',
            name: 'ABAT® — Applied Behavior Analysis Technician (40 Hours)',
            description: '40 hours of QABA-approved assessment-based ABA coursework including 3 hours Ethics and 5 hours Autism Core Knowledge, delivered bilingually (EN/AR) with interactive eBook and mastery quizzes.',
            provider: { '@type': 'Organization', name: 'Lifebuoy ABA LLC', sameAs: SITE },
            inLanguage: ['en', 'ar'],
            url: `${SITE}/qba-courses.html#courses`
          }
        },
        {
          '@type': 'ListItem',
          position: 2,
          item: {
            '@type': 'Course',
            name: 'QASP-S® — Qualified Autism Services Practitioner-Supervisor (188 Hours)',
            description: '188 hours of QABA-approved coursework including supervision training for practitioners supervising ABAT technicians.',
            provider: { '@type': 'Organization', name: 'Lifebuoy ABA LLC', sameAs: SITE },
            inLanguage: ['en', 'ar'],
            url: `${SITE}/qba-courses.html#courses`
          }
        },
        {
          '@type': 'ListItem',
          position: 3,
          item: {
            '@type': 'Course',
            name: 'QBA® — Qualified Behavior Analyst (270 Hours)',
            description: '270 hours of QABA-approved instruction for masters-level+ ABA professionals overseeing client treatment plans and supervising ABAT and QASP-S clinicians.',
            provider: { '@type': 'Organization', name: 'Lifebuoy ABA LLC', sameAs: SITE },
            inLanguage: ['en', 'ar'],
            url: `${SITE}/qba-courses.html#courses`
          }
        }
      ]
    }
  ]
};

const pages = [
  {
    src: 'src/pages/index.raw.html',
    out: 'index.html',
    lang: 'en',
    dir: 'ltr',
    nav: 'home',
    title: 'Lifebuoy ABA LLC — Applied Behavior Analysis Therapy & QABA Training',
    description: 'Compassionate, evidence-based Applied Behavior Analysis (ABA) therapy in Virginia, remote consultations across the Middle East, and QABA-approved coursework (ABAT®, QASP-S®, QBA®).',
    canonical: `${SITE}/`,
    altAr: 'ar/index.html',
    hreflang: [
      { lang: 'en', href: `${SITE}/` },
      { lang: 'ar', href: `${SITE}/ar/` },
      { lang: 'x-default', href: `${SITE}/` }
    ],
    schema: localBusinessSchema,
    sitemap: { loc: `${SITE}/`, changefreq: 'weekly', priority: '1.0' }
  },
  {
    src: 'src/pages/about.raw.html',
    out: 'about.html',
    lang: 'en',
    dir: 'ltr',
    nav: 'about',
    title: 'About Lifebuoy ABA LLC — Our Mission, Values & Founder',
    description: 'Learn about Lifebuoy ABA LLC, founded by BCBA Nada Saleh, delivering compassionate, evidence-based ABA therapy in Virginia and serving families across the Middle East.',
    canonical: `${SITE}/about.html`,
    altAr: 'ar/index.html',
    schema: localBusinessSchema,
    sitemap: { loc: `${SITE}/about.html`, changefreq: 'monthly', priority: '0.8' }
  },
  {
    src: 'src/pages/services.raw.html',
    out: 'services.html',
    lang: 'en',
    dir: 'ltr',
    nav: 'services',
    title: 'ABA Therapy Services — In-Home, Center-Based & School Consultation | Lifebuoy ABA LLC',
    description: 'Explore evidence-based ABA services from Lifebuoy ABA LLC: in-home therapy, center-based care, school consultation, parent training, social skills groups, and assessments.',
    canonical: `${SITE}/services.html`,
    altAr: 'ar/index.html',
    schema: localBusinessSchema,
    sitemap: { loc: `${SITE}/services.html`, changefreq: 'monthly', priority: '0.8' }
  },
  {
    src: 'src/pages/qba-courses.raw.html',
    out: 'qba-courses.html',
    lang: 'en',
    dir: 'ltr',
    nav: 'qba',
    title: 'QABA-Approved Courses (ABAT®, QASP-S®, QBA®) | Lifebuoy ABA LLC',
    description: 'Enroll in QABA-approved preparatory coursework for ABAT® (40 hrs), QASP-S® (188 hrs), and QBA® (270 hrs) with bilingual interactive eBook, video modules, and mastery quizzes.',
    canonical: `${SITE}/qba-courses.html`,
    altAr: 'ar/qba-courses.html',
    hreflang: [
      { lang: 'en', href: `${SITE}/qba-courses.html` },
      { lang: 'ar', href: `${SITE}/ar/qba-courses.html` },
      { lang: 'x-default', href: `${SITE}/qba-courses.html` }
    ],
    schema: qabaCoursesSchema,
    sitemap: { loc: `${SITE}/qba-courses.html`, changefreq: 'weekly', priority: '0.9' }
  },
  {
    src: 'src/pages/contact.raw.html',
    out: 'contact.html',
    lang: 'en',
    dir: 'ltr',
    nav: 'contact',
    title: 'Contact Lifebuoy ABA LLC — Request a Free Consultation or Course Enrollment',
    description: 'Schedule a free ABA therapy consultation or inquire about ABAT®, QASP-S®, and QBA® coursework enrollment. Serving Virginia and the Middle East.',
    canonical: `${SITE}/contact.html`,
    altAr: 'ar/index.html',
    schema: localBusinessSchema,
    sitemap: { loc: `${SITE}/contact.html`, changefreq: 'monthly', priority: '0.9' }
  },
  {
    src: 'src/pages/privacy.html',
    out: 'privacy.html',
    lang: 'en',
    dir: 'ltr',
    nav: '',
    title: 'Privacy Policy | Lifebuoy ABA LLC',
    description: 'How Lifebuoy ABA LLC collects, uses, and safeguards website inquiry information and protects visitor privacy.',
    canonical: `${SITE}/privacy.html`,
    altAr: 'ar/index.html',
    sitemap: { loc: `${SITE}/privacy.html`, changefreq: 'yearly', priority: '0.3' }
  },
  {
    src: 'src/pages/terms.html',
    out: 'terms.html',
    lang: 'en',
    dir: 'ltr',
    nav: '',
    title: 'Terms of Service | Lifebuoy ABA LLC',
    description: 'Terms of use for Lifebuoy ABA LLC websites, QABA-approved preparatory coursework, and intellectual property notices.',
    canonical: `${SITE}/terms.html`,
    altAr: 'ar/index.html',
    sitemap: { loc: `${SITE}/terms.html`, changefreq: 'yearly', priority: '0.3' }
  },
  {
    src: 'src/pages/hipaa.html',
    out: 'hipaa.html',
    lang: 'en',
    dir: 'ltr',
    nav: '',
    title: 'HIPAA Privacy & Electronic Communication Notice | Lifebuoy ABA LLC',
    description: 'Notice on how Lifebuoy ABA LLC approaches HIPAA compliance and guidance for families regarding electronic inquiries.',
    canonical: `${SITE}/hipaa.html`,
    altAr: 'ar/index.html',
    sitemap: { loc: `${SITE}/hipaa.html`, changefreq: 'yearly', priority: '0.3' }
  },
  {
    src: 'src/pages/refund-policy.html',
    out: 'refund-policy.html',
    lang: 'en',
    dir: 'ltr',
    nav: '',
    title: 'Refund, Cancellation, Grading & Appeals Policy | Lifebuoy ABA LLC',
    description: 'Clear coursework refund, cancellation, 80% mastery grading policy, certificate issuance timeline, and formal appeals process for QABA-approved courses.',
    canonical: `${SITE}/refund-policy.html`,
    altAr: 'ar/qba-courses.html',
    sitemap: { loc: `${SITE}/refund-policy.html`, changefreq: 'yearly', priority: '0.4' }
  },
  {
    src: 'src/pages/404.html',
    out: '404.html',
    lang: 'en',
    dir: 'ltr',
    nav: '',
    noindex: true,
    title: 'Page Not Found | Lifebuoy ABA LLC',
    description: 'The requested page could not be found. Return to Lifebuoy ABA LLC home, QABA courses, or contact us.',
    altAr: 'ar/index.html'
  },
  {
    src: 'src/pages/ar/index.html',
    out: 'ar/index.html',
    lang: 'ar',
    dir: 'rtl',
    nav: 'home',
    title: 'Lifebuoy ABA LLC — علاج تحليل السلوك التطبيقي ودورات QABA المعتمدة',
    description: 'خدمات تحليل السلوك التطبيقي (ABA) المبنية على الأدلة، استشارات عن بُعد للشرق الأوسط، وبرامج تدريب QABA المعتمدة (ABAT® و QASP-S® و QBA®) باللغتين العربية والإنجليزية.',
    canonical: `${SITE}/ar/`,
    altEn: '../index.html',
    hreflang: [
      { lang: 'en', href: `${SITE}/` },
      { lang: 'ar', href: `${SITE}/ar/` },
      { lang: 'x-default', href: `${SITE}/` }
    ],
    schema: localBusinessSchema,
    sitemap: { loc: `${SITE}/ar/`, changefreq: 'weekly', priority: '0.9' }
  },
  {
    src: 'src/pages/ar/qba-courses.html',
    out: 'ar/qba-courses.html',
    lang: 'ar',
    dir: 'rtl',
    nav: 'qba',
    title: 'دورات QABA المعتمدة (ABAT® و QASP-S® و QBA®) | Lifebuoy ABA LLC',
    description: 'انضم إلى برامج QABA المعتمدة مع Lifebuoy ABA LLC: برنامج ABAT® التفاعلي (40 ساعة، 13 وحدة فيديو، كتاب إلكتروني ثنائي اللغة، كروت ذكية، واختبارات إتقان 80%).',
    canonical: `${SITE}/ar/qba-courses.html`,
    altEn: '../qba-courses.html',
    hreflang: [
      { lang: 'en', href: `${SITE}/qba-courses.html` },
      { lang: 'ar', href: `${SITE}/ar/qba-courses.html` },
      { lang: 'x-default', href: `${SITE}/qba-courses.html` }
    ],
    schema: qabaCoursesSchema,
    sitemap: { loc: `${SITE}/ar/qba-courses.html`, changefreq: 'weekly', priority: '0.9' }
  }
];

function escAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderHeader(page, headerTpl) {
  let h = headerTpl
    .replace('{{NAV_HOME}}', page.nav === 'home' ? NAV_ACTIVE : NAV_IDLE)
    .replace('{{NAV_SERVICES}}', page.nav === 'services' ? NAV_ACTIVE : NAV_IDLE)
    .replace('{{NAV_QBA}}', page.nav === 'qba' ? NAV_ACTIVE : NAV_IDLE)
    .replace('{{NAV_ABOUT}}', page.nav === 'about' ? NAV_ACTIVE : NAV_IDLE)
    .replace('{{NAV_CONTACT}}', page.nav === 'contact' ? NAV_ACTIVE : NAV_IDLE)
    .replace('{{ALT_AR_URL}}', page.altAr || 'ar/index.html')
    .replace('{{ALT_EN_URL}}', page.altEn || '../index.html');
  return h;
}

function renderPage(page, partials) {
  const isAr = page.lang === 'ar';
  const prefix = isAr ? '../' : '';
  const bodyContent = fs.readFileSync(path.join(ROOT, page.src), 'utf8').trim();
  const header = renderHeader(page, isAr ? partials.headerAr : partials.headerEn);
  const footer = isAr ? partials.footerAr : partials.footerEn;

  const headLines = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escAttr(page.title)}</title>`,
    `<meta name="description" content="${escAttr(page.description)}">`
  ];

  if (page.noindex) {
    headLines.push('<meta name="robots" content="noindex, follow">');
  } else if (page.canonical) {
    headLines.push(`<link rel="canonical" href="${escAttr(page.canonical)}">`);
  }

  if (Array.isArray(page.hreflang)) {
    for (const alt of page.hreflang) {
      headLines.push(`<link rel="alternate" hreflang="${alt.lang}" href="${escAttr(alt.href)}">`);
    }
  }

  headLines.push(
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Lifebuoy ABA LLC">',
    `<meta property="og:locale" content="${isAr ? 'ar_AR' : 'en_US'}">`,
    `<meta property="og:title" content="${escAttr(page.title)}">`,
    `<meta property="og:description" content="${escAttr(page.description)}">`
  );
  if (page.canonical) {
    headLines.push(`<meta property="og:url" content="${escAttr(page.canonical)}">`);
  }
  headLines.push(
    `<meta property="og:image" content="${OG_IMAGE}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escAttr(page.title)}">`,
    `<meta name="twitter:description" content="${escAttr(page.description)}">`,
    `<meta name="twitter:image" content="${OG_IMAGE}">`,
    `<link rel="icon" href="${prefix}assets/favicon.ico" sizes="any">`,
    `<link rel="icon" type="image/png" href="${prefix}assets/favicon.png">`,
    `<link rel="apple-touch-icon" href="${prefix}assets/LOGO.jpg">`,
    `<link rel="stylesheet" href="${prefix}assets/style.css?${ASSET_VER}">`,
    `<link rel="stylesheet" href="${prefix}assets/brand.css?${ASSET_VER}">`
  );

  if (page.schema) {
    headLines.push(`<script type="application/ld+json">${JSON.stringify(page.schema)}</script>`);
  }

  return `<!DOCTYPE html>
<html lang="${page.lang}" dir="${page.dir}">
<head>
${headLines.join('\n')}
</head>
<body>
<div class="min-h-screen flex flex-col bg-white">
${header}
<main class="flex-grow">
${bodyContent}
</main>
${footer}
</div>
<script src="${prefix}assets/app.js?${ASSET_VER}" defer></script>
</body>
</html>
`;
}

function build() {
  const partials = {
    headerEn: fs.readFileSync(path.join(SRC, 'partials', 'header-en.html'), 'utf8'),
    footerEn: fs.readFileSync(path.join(SRC, 'partials', 'footer-en.html'), 'utf8'),
    headerAr: fs.readFileSync(path.join(SRC, 'partials', 'header-ar.html'), 'utf8'),
    footerAr: fs.readFileSync(path.join(SRC, 'partials', 'footer-ar.html'), 'utf8')
  };

  const sitemapEntries = [];

  for (const page of pages) {
    const html = renderPage(page, partials);
    const outPath = path.join(ROOT, page.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    console.log(`Built ${page.out} (${Buffer.byteLength(html, 'utf8')} bytes)`);
    if (page.sitemap) sitemapEntries.push(page.sitemap);
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((e) => `  <url><loc>${e.loc}</loc><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`Built sitemap.xml (${sitemapEntries.length} URLs)`);

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /src/
Disallow: /tools/
Disallow: /docs/

Sitemap: ${SITE}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');
  console.log('Built robots.txt');
}

build();
