# Deployment & Rollback Guide — Lifebuoy ABA LLC (`lifebuoyaba.com`)

- **Target Document Root:** `/home/u421422045/domains/lifebuoyaba.com/public_html/`
- **Linked LMS:** `https://learn.lifebuoyaba.com/` (`/home/u421422045/moodle-lifebuoy/public`)
- **Hostinger SSH:** `ssh -p 65002 u421422045@189.12.196.220`

---

## 1. Local Build & Pre-Upload Gate

Always rebuild and pass `verify.js` before uploading:

```bat
php tools/optimize-images.php
node tools/build.js
node verify.js
php -l contact.php
```

`node verify.js` must finish with `ALL CHECKS PASSED`.

---

## 2. Files to Upload to `public_html/`

Upload the following runtime files & folders (do **NOT** upload `.git/`, `src/`, `tools/`, `docs/`, `*.bat`, `serve.js`, `verify.js`, or `README.md`):

- `.htaccess`
- `index.html`, `about.html`, `services.html`, `qba-courses.html`, `contact.html`
- `privacy.html`, `terms.html`, `hipaa.html`, `refund-policy.html`, `404.html`
- `ar/` (`ar/index.html`, `ar/qba-courses.html`)
- `assets/` (`style.css`, `brand.css`, `app.js`, `favicon.ico`, `favicon.png`, `fonts/`, all `*.jpg` and `*.webp`)
- `contact.php`
- `sitemap.xml`, `robots.txt`

> **Backup First:** Before replacing files, compress the existing `public_html/` folder into a timestamped backup outside the web root (e.g., `~/domains/lifebuoyaba.com/backups/site-pre-deploy-YYYYMMDD.tar.gz`).

---

## 3. Configure Real Contact Form (`contact-config.php`)

1. Copy `contact-config.example.php` to **`public_html/contact-config.php`** on the server (never commit it to Git).
2. Set the real Hostinger SMTP password for `noreply@lifebuoyaba.com` (port `465`, SSL, `smtp.hostinger.com`).
3. *(Optional)* Fill in `recaptcha_secret` to enforce server-side Google reCAPTCHA v3 checks.
4. Set file permissions to `0600` or `0640`.
5. Note: `.htaccess` blocks direct HTTP requests to `contact-config.php` and `contact-config.example.php` (`403 Forbidden`).

---

## 4. Purge CDN Cache & Post-Deploy Smoke Checks

1. In Hostinger hPanel → **Performance / CDN → Purge All Cache**.
2. Verify live behavior:
   - `http://lifebuoyaba.com/` → `301` to `https://lifebuoyaba.com/`
   - `https://www.lifebuoyaba.com/` → `301` to `https://lifebuoyaba.com/`
   - `https://lifebuoyaba.com/learn/` → `301` to `https://learn.lifebuoyaba.com/`
   - `https://lifebuoyaba.com/QBA-Courses` → `301` to `https://lifebuoyaba.com/qba-courses.html`
   - `https://lifebuoyaba.com/nonexistent-check` → `404` showing branded `404.html`
   - `https://lifebuoyaba.com/contact-config.php` → `403`
   - `https://lifebuoyaba.com/ar/` and `/ar/qba-courses.html` → `200` with Cairo font & RTL layout
   - Submit one real test message on `https://lifebuoyaba.com/contact.html?service=qaba-abat` and confirm receipt in `info@lifebuoyaba.com`.
   - Confirm `https://lifebuoyaba.com/assets/app.js` contains `learn.lifebuoyaba.com` and `contact.php` (no `elewa.tech`).

---

## 5. Retiring the Old Staging Subdomain (`lifebuoyaba.elewa.tech`)

When ready to retire `https://lifebuoyaba.elewa.tech/`:

1. Replace the staging web root `.htaccess` with:
   ```apache
   RewriteEngine On
   RewriteRule ^(.*)$ https://learn.lifebuoyaba.com/$1 [R=301,L]
   ```
2. In Bunny Stream (Library `833925`), remove `lifebuoyaba.elewa.tech` from **Allowed Referrers**, keeping only `learn.lifebuoyaba.com`.

---

## 6. Deploying the Reverse Link in `Lifebuoy-Academy`

From `D:\_Org\_Developer\Lifebuoy-Academy`, follow its `docs/DEPLOY.md`:

```bash
php tools/pack-release.php
# Upload tools/deploy-prod.sh + lifebuoy-custom.tar.gz to /tmp/ on Hostinger, then run:
bash /tmp/deploy-prod.sh /tmp/lifebuoy-custom.tar.gz
rm -f /tmp/deploy-prod.sh /tmp/lifebuoy-custom.tar.gz
```

---

## 7. Rollback

Restore the pre-deploy archive into `public_html/` and purge Hostinger CDN cache:

```bash
tar xzf ~/domains/lifebuoyaba.com/backups/site-pre-deploy-YYYYMMDD.tar.gz \
  -C /home/u421422045/domains/lifebuoyaba.com/public_html/
```
