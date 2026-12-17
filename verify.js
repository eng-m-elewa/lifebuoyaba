// Checks the static clone for broken local references and leftover remote dependencies.
const fs = require('fs');
const path = require('path');
const root = __dirname;
const pages = ['index.html','about.html','services.html','qba-courses.html','contact.html'];
let errors = 0;
for (const f of [...pages, 'assets/style.css', 'assets/app.js']) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { console.log('MISSING FILE', f); errors++; continue; }
  const s = fs.readFileSync(p, 'utf8');
  const refs = [...s.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(m => m[1]);
  for (const r of refs) {
    if (!fs.existsSync(path.join(root, r))) { console.log('BROKEN REF', f, '->', r); errors++; }
  }
  const remote = [...s.matchAll(/(?:src|href|url\()\s*["']?(https?:\/\/[^"')]+)/g)].map(m => m[1]);
  const localOnly = remote.filter(u => !/qababoard\.com|maps\.google\.com|tel:|mailto:/.test(u));
  if (localOnly.length) { console.log('REMOTE LEFT', f, '->', [...new Set(localOnly)].slice(0,5)); errors++; }
  console.log(f, refs.length, 'local refs,', remote.length, 'remote links');
}
console.log(errors ? `FAILED: ${errors}` : 'ALL CHECKS PASSED');
process.exit(errors ? 1 : 0);
