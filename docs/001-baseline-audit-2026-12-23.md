# 001 — Baseline Audit Report (Before Remediation)

- **Date:** `2026-12-23`
- **Project:** `lifebuoyaba` (`d:\_Org\_Developer\lifebuoyaba`)
- **Live Marketing Site:** `https://lifebuoyaba.com/`
- **Linked LMS Project:** `Lifebuoy-Academy` (`D:\_Org\_Developer\Lifebuoy-Academy` → `https://learn.lifebuoyaba.com/`)
- **Git Baseline:** Branch `main`, commit `1803dd78fde72423afa40bdd3074bf9e845c63b5` (`feat: point Platform button to the live Moodle platform`)
- **Working Tree Status:** Clean (before remediation)

---

## 1. Local File Inventory (Baseline)

| Path | Size (Bytes) | Notes |
|---|---|---|
| `index.html` | `48,236` | Single-line minified React/Base44 DOM snapshot |
| `about.html` | `23,107` | Single-line minified React/Base44 DOM snapshot |
| `services.html` | `40,059` | Single-line minified React/Base44 DOM snapshot |
| `qba-courses.html` | `61,562` | Single-line minified React/Base44 DOM snapshot |
| `contact.html` | `30,596` | Single-line minified React/Base44 DOM snapshot |
| `assets/style.css` | `79,089` | Original Base44 Tailwind CSS bundle (no `@import`, no `@font-face`, no `url()`) |
| `assets/app.js` | `2,640` | Mobile nav toggle + fake 1.5s contact form "Thank You" |
| `robots.txt` | `73` | Pointed to `https://lifebuoyaba.example/sitemap.xml` |
| `sitemap.xml` | `705` | Pointed to `https://lifebuoyaba.example/` |
| `serve.js` | `1,519` | Zero-dependency Node.js local static server |
| `verify.js` | `1,190` | Basic broken-ref checker (with blind spots) |
| `tools/local-server.ps1` | `5,286` | PowerShell start/stop/status helper (port `4174`) |
| `start-local.bat` / `stop-local.bat` | `204` / `202` | Windows launchers |
| `README.md` | `1,376` | Basic deployment instructions |
| `.htaccess` | *Missing* | Not tracked in local Git |
| `.gitignore` | *Missing* | Not present in local Git |

### Local Image Assets (Baseline — All JPEG)

| File | Dimensions | Size (Bytes) | Used In |
|---|---|---|---|
| `assets/LOGO.jpg` | `720x720` | `43,261` | All 5 pages (header, footer, favicon) |
| `assets/img-01.jpg` | `600x700` | `142,206` | `index.html` |
| `assets/img-02.jpg` | `600x700` | `73,238` | `index.html` |
| `assets/img-03.jpg` | `100x100` | `6,515` | `index.html` |
| `assets/img-04.jpg` | `100x100` | `5,403` | `index.html` |
| `assets/img-05.jpg` | `100x100` | `6,455` | `index.html` |
| `assets/img-06.jpg` | `1200x630` | `78,919` | `og:image` in all 5 pages |
| `assets/img-07.jpg` | `600x500` | `57,252` | `about.html` |
| `assets/img-08.jpg` | `576x1024` | `109,246` | `about.html` |
| `assets/img-09.jpg` | `600x400` | `104,276` | `services.html` |
| `assets/img-10.jpg` | `600x400` | `47,312` | `services.html` |
| `assets/img-11.jpg` | `600x400` | `68,706` | `services.html` |
| `assets/img-12.jpg` | `600x400` | `42,980` | `services.html` |
| `assets/img-13.jpg` | `600x400` | `28,000` | `services.html` |
| `assets/img-14.jpg` | `600x400` | `29,776` | `services.html` |

Total JPEG size: `843,485` bytes (`~823.7 KB`).

---

## 2. Live Production State Verified on `2026-12-23`

### HTTP Status, Redirects & Security Headers

| URL | Status | Notes |
|---|---|---|
| `https://lifebuoyaba.com/` | `200 OK` | `Server: hcdn`; HSTS `max-age=31536000; includeSubDomains`; `X-Frame-Options: SAMEORIGIN`; `X-Content-Type-Options: nosniff`; `CSP: upgrade-insecure-requests`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation=()` |
| `http://lifebuoyaba.com/` | `301` | Redirects to `https://lifebuoyaba.com/` |
| `https://www.lifebuoyaba.com/` | `200 OK` | **Issue:** No `301` redirect to non-www apex |
| `https://lifebuoyaba.com/learn/` | `301` | Redirects to `https://learn.lifebuoyaba.com/` |
| `https://lifebuoyaba.com/about`, `/Home`, `/QBA-Courses` | `404` | Legacy Base44 routes fail on live server |
| `https://lifebuoyaba.com/nonexistent-page-test` | `404` | No custom branded `404.html` |
| `https://learn.lifebuoyaba.com/` | `303` | Live Moodle 5.3.1 LMS → `/login/index.php` |
| `https://lifebuoyaba.elewa.tech/` | `303` | **Issue:** Old staging server is still live → `/login/index.php` |

### Production-vs-Git Drift (Critical)

| File | Local Git (`1803dd7`) | Live Server (`lifebuoyaba.com`) |
|---|---|---|
| All 5 HTML files | Platform button → `https://lifebuoyaba.elewa.tech`; `<script src="assets/app.js">` | Platform button → `https://learn.lifebuoyaba.com`; `<script src="assets/app.js?v=2">` |
| `assets/app.js` | Mobile menu → `https://lifebuoyaba.elewa.tech` | Mobile menu → `https://learn.lifebuoyaba.com` (mixed CDN edge cache observed with stale response on unversioned/non-gzip request) |
| `sitemap.xml` / `robots.txt` | `https://lifebuoyaba.example/` | `https://lifebuoyaba.com/` |
| `.htaccess` | Missing from repo | Present on server (redirects `/learn/`, `http→https`, security headers) |

---

## 3. Baseline Findings Summary

### P0 — Critical
1. **Production-vs-Git Drift:** Any deployment from local Git would revert live links back to `lifebuoyaba.elewa.tech` and `lifebuoyaba.example` and overwrite `.htaccess`.
2. **Fake Contact Form & Broken Select Control (`contact.html` / `assets/app.js`):**
   - Form submission calls `e.preventDefault()`, waits `1.5s`, and displays a fake "Thank You!" message without sending any data.
   - `Service Interested In` is a dead Radix UI `<button role="combobox" aria-controls="radix-:r0:">` paired with a hidden `<select aria-hidden="true" tabindex="-1">`.
   - All 6 inputs/textarea/select lack `name` attributes.
   - No options for QABA coursework (`ABAT®`, `QASP-S®`, `QBA®`) and no HIPAA PHI notice.
3. **QABA Compliance Gap & Broken Enrollment Funnel (`qba-courses.html`):**
   - Page claims public pricing + refund/cancellation policies are required, yet neither exists on the site.
   - Two internal administrative provider fee cards (`$250 New Provider Application`, `$150 Annual Provider Renewal`) are displayed publicly to students.
   - No direct funnel connecting trainees to `learn.lifebuoyaba.com/login/signup.php` or voucher redemption (`redeem.php`), even though Report `042` activated SMTP, self-registration, reCAPTCHA v3, and vouchers on the live LMS.
4. **Dead Links & Missing Legal Pages:** `30` `href="#"` links across the 5 footers (Facebook, Instagram, LinkedIn, Privacy Policy, Terms of Service, HIPAA Compliance).
5. **Invalid HTML Closing Tags (All 5 Pages):** Duplicate `</body></html>` with `<script src="assets/app.js"></script>` placed outside `</html>`.

### P1 — Important
1. `www.lifebuoyaba.com` serves `200 OK` without canonical redirect; no `<link rel="canonical">` on any page.
2. `og:image` uses relative path `assets/img-06.jpg`; missing `og:url`, `twitter:*` cards, and `JSON-LD` structured data (`MedicalBusiness` / `EducationalOrganization` / `Course`).
3. Weak generic meta descriptions on inner pages.
4. Missing `width`/`height`, `loading="lazy"`, and WebP variants across all `23` `<img>` tags; favicon uses heavy `42 KB` `LOGO.jpg`.
5. Leftover `style="opacity: 1; transform: none;"` (`68` occurrences) and duplicate empty toast containers (`z-[100]`).
6. Mobile toggle button and footer social links lack `aria-label` / `aria-expanded`.
7. `verify.js` blind spots: misses `elewa.tech` inside JS arrays, `lifebuoyaba.example` inside `sitemap.xml`/`robots.txt`, dead `href="#"`, duplicate `</body>`, and missing SEO/image attributes.
8. Legacy Base44 routes (`/Home`, `/about`, `/QBA-Courses`) return `404`; no branded `404.html`.

### P2 — Strategic & Cross-Project Alignment
1. **Color Palette Mismatch:** Marketing site uses Base44 colors (`#1E3A5F`, `#FF6B4A`, `#4ECDC4`), while `Lifebuoy-Academy/_tokens.scss` uses Direction A (`#1B3B6F`, `#F2B84B`, `#E8503A`, `#4EAE7D`, `#8FC3E8`, `#F3F7FD`).
2. **Missing Reverse Navigation in LMS:** `Lifebuoy-Academy` `frontpage_guest.mustache` and `footer.mustache` have no link back to `https://lifebuoyaba.com/`.
3. **Brand/Region Consistency:** Legal name `Lifebuoy ABA LLC` missing in marketing copy/footer; footer mentions only `"Virginia"` despite serving Middle East (`Dubai, Qatar, Egypt, Saudi Arabia`).
4. **No Arabic Pages:** LMS is fully bilingual (AR/EN), while the marketing site is English-only.
5. **Staging Cleanup Pending:** `https://lifebuoyaba.elewa.tech/` remains live and should be redirected (`301`) to `https://learn.lifebuoyaba.com/` and removed from Bunny Stream `AllowedReferrers`.
6. **Maintainability:** Header and footer duplicated across 5 single-line HTML files with no build step.

---

## 4. Reference Integration Notes (`Lifebuoy-Academy`)

- Official Moodle theme tokens: `D:\_Org\_Developer\Lifebuoy-Academy\theme\lifebuoy\scss\lifebuoy\_tokens.scss`
- Shared official brand assets available locally:
  - `theme/lifebuoy/pix/favicon.ico` (`9,593` B)
  - `theme/lifebuoy/pix/favicon.png` (`2,932` B)
  - `theme/lifebuoy/fonts/Cairo-arabic.woff2` (`30,896` B)
  - `theme/lifebuoy/fonts/Cairo-latin.woff2` (`33,820` B)
- Live LMS endpoints verified in Report `042`:
  - `https://learn.lifebuoyaba.com/`
  - `https://learn.lifebuoyaba.com/login/signup.php`
  - `https://learn.lifebuoyaba.com/local/lifebuoy/redeem.php`
- Mail infrastructure verified in Report `042`: Hostinger SMTP `smtp.hostinger.com:465` (SSL), `noreply@lifebuoyaba.com`, MX/SPF/DMARC active on `lifebuoyaba.com`.
