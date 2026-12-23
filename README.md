# Lifebuoy ABA LLC — Marketing Website

Static bilingual (EN + AR) marketing website for **Lifebuoy ABA LLC**, integrated with the Moodle 5.3.1 learning platform at [`https://learn.lifebuoyaba.com/`](https://learn.lifebuoyaba.com/).

Zero npm dependencies — built with plain Node.js built-ins and pure PHP 8+ for the contact handler.

---

## Structure

```text
lifebuoyaba/
├── src/
│   ├── partials/              ← Shared EN & AR headers/footers (single source of truth)
│   └── pages/                 ← Page bodies (EN + legal + 404 + ar/)
├── assets/
│   ├── style.css              ← Original Tailwind bundle
│   ├── brand.css              ← Unified brand tokens (mirrors Lifebuoy-Academy _tokens.scss) + Cairo RTL
│   ├── app.js                 ← Bilingual mobile nav, ?service= prefill, fetch('contact.php')
│   ├── fonts/                 ← Self-hosted Cairo WOFF2 (SIL OFL)
│   ├── favicon.ico / .png     ← Official lightweight favicons
│   └── *.jpg / *.webp         ← Original JPEGs + WebP counterparts (45.5% smaller)
├── tools/
│   ├── build.js               ← Generates all 12 HTML pages, sitemap.xml, robots.txt
│   ├── optimize-images.php    ← Generates WebP images via PHP GD
│   └── local-server.ps1       ← Start/stop/status helper (port 4174)
├── docs/
│   ├── 001-baseline-audit-2026-12-23.md
│   ├── 002-execution-report-2026-12-23.md
│   └── DEPLOY.md
├── contact.php                ← Zero-dependency Hostinger SMTP-over-SSL form handler
├── contact-config.example.php ← Copy to contact-config.php (gitignored) on production
├── .htaccess                  ← HTTPS + non-www 301, /learn/ 301, legacy Base44 301, security headers
├── serve.js                   ← Local preview server (includes mock POST /contact.php)
└── verify.js                  ← Quality, SEO, link, and forbidden-domain gate
```

## Generated Pages

- **English:** `index.html`, `about.html`, `services.html`, `qba-courses.html`, `contact.html`
- **Legal & Compliance:** `privacy.html`, `terms.html`, `hipaa.html`, `refund-policy.html`, `404.html`
- **Arabic (RTL):** `ar/index.html`, `ar/qba-courses.html`

## Common Commands

```bat
:: Rebuild WebP assets (only needed when adding/replacing JPGs)
php tools/optimize-images.php

:: Build all HTML pages + sitemap.xml + robots.txt
node tools/build.js

:: Run all quality, SEO, HTML, and asset checks
node verify.js

:: Local preview (http://127.0.0.1:4174/)
node serve.js 4174
```

## Documentation & Deployment

- Baseline audit (before changes): [docs/001-baseline-audit-2026-12-23.md](docs/001-baseline-audit-2026-12-23.md)
- Execution report (after changes): [docs/002-execution-report-2026-12-23.md](docs/002-execution-report-2026-12-23.md)
- Production deployment & rollback: [docs/DEPLOY.md](docs/DEPLOY.md)
