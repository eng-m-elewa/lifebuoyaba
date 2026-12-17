# Lifebuoy ABA — static site

A static clone of the Base44 app at `https://lifebuoy-aba-main.base44.app/`.

Built from the rendered DOM (React) of the five pages, with the original CSS bundle and
all images downloaded locally — the site has **no dependency on Base44** at runtime.

## Files

| File | Notes |
|---|---|
| `index.html` | Home (`/Home`) |
| `about.html` | About |
| `services.html` | Services |
| `qba-courses.html` | QBA Courses |
| `contact.html` | Contact — form keeps the original behaviour (1.5 s → "Thank You!", no real send) |
| `assets/style.css` | Original Base44 CSS bundle |
| `assets/app.js` | Mobile nav toggle + contact-form success behaviour |
| `assets/img-*.png/jpg` | All images downloaded from Base44 / Unsplash / Supabase |

## Local preview

```bat
node serve.js 4174
```

Then open `http://127.0.0.1:4174/`.

## Deploy to Hostinger

1. Upload the whole folder to `public_html/` (or a test subfolder) with hPanel File Manager (ZIP + extract) or FTP.
2. Open the temporary URL and check all five pages, mobile width, images and the contact form.
3. When the permanent domain is ready: point its DNS to this Hostinger account, enable free SSL, then replace
   the placeholder domain in `sitemap.xml` and in the `og:url`/canonical tags (if present) and re-upload.

Keep the Base44 app live as a backup until the new site is signed off.
