// Checks the built static HTML for ticket 17's acceptance criteria.
// No dependencies; run with `npm test` after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Same env vars as astro.config.mjs, so the check validates either deployment mode.
const SITE = (process.env.SITE_URL || 'https://zane593.github.io').replace(/\/+$/, '');
const BASE = `/${(process.env.BASE_PATH || '/kooby-site').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
const re = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

function htmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (full.endsWith('.html')) out.push(full);
  }
  return out;
}

const dist = 'dist';
const indexPath = join(dist, 'index.html');
check(existsSync(indexPath), 'dist/index.html exists (run `npm run build` first)');
if (existsSync(indexPath)) {
  const html = readFileSync(indexPath, 'utf8');
  const allHtml = htmlFiles(dist).map((f) => ({ f, text: readFileSync(f, 'utf8') }));

  // Language, semantics, no JavaScript.
  check(/<html[^>]*\blang="en"/i.test(html), 'html has lang="en"');
  check((html.match(/<h1\b/gi) || []).length === 1, 'exactly one h1');
  check(/<footer\b/i.test(html), 'has a footer landmark');

  // Required sections.
  for (const id of ['points', 'screens', 'devices', 'install', 'changelog', 'roadmap']) {
    check(new RegExp(`id="${id}"`, 'i').test(html), `section id="${id}" is present`);
  }

  // Hero: tagline, private beta label, cat-on-books artwork.
  check(
    html.includes('A little bookshop in your pocket.'),
    "hero tagline 'A little bookshop in your pocket.' is present",
  );
  check(/private beta/i.test(html), 'hero shows a Private beta label');
  const heroImg = html.match(new RegExp(`<img\\b[^>]*src="${re(BASE)}kooby-icon-1024\\.png"[^>]*>`, 'i'));
  check(heroImg !== null, 'hero artwork kooby-icon-1024.png is present under the base path');
  check(
    heroImg !== null && /alt="[^"]*cat[^"]*books[^"]*"/i.test(heroImg[0]),
    'hero artwork alt text names the cat on books',
  );

  // Four points.
  for (const point of [/its own engine/i, /works offline/i, /made for e-?ink/i, /lives beside/i, /Kobo's own software/i]) {
    check(point.test(html), `four-points content matches ${point}`);
  }
  check(/Kobo&#39;s own software|Kobo's own software/i.test(html), "four points mention the Kobo's own software");

  // Screens: own drawing code with synthetic books, labelled, expected PNG names, alt text.
  check(/rendered by Kooby(?:&#39;|')s own drawing code/i.test(html), 'screens are labelled as rendered by Kooby\'s own drawing code');
  check(/synthetic books/i.test(html), 'screens are labelled as using synthetic books');
  for (const name of ['library', 'reader', 'contents']) {
    const img = html.match(new RegExp(`<img\\b[^>]*src="${re(BASE)}screens/${name}\\.png"[^>]*>`, 'i'));
    check(img !== null, `screen image /screens/${name}.png is referenced`);
    check(img !== null && /alt="[^"]+"/i.test(img[0]), `screen image ${name}.png has alt text`);
  }
  const screensReadme = 'docs/screens.md';
  check(existsSync(screensReadme), 'docs/screens.md documents the expected PNG names');
  if (existsSync(screensReadme)) {
    const readme = readFileSync(screensReadme, 'utf8');
    for (const name of ['library.png', 'reader.png', 'contents.png']) {
      check(readme.includes(name), `docs/screens.md lists ${name}`);
    }
  }

  // Supported devices exactly as the supported-firmware document.
  for (const text of ['Kobo Clara Colour', '4.46.23852', '6.0.279225', '6.1.286258', 'Experimental', 'Not supported']) {
    check(html.includes(text), `supported devices mention '${text}'`);
  }
  check(/\brefused\b/i.test(html), 'unsupported devices are marked refused');
  check(/stock firmware update removes Kooby/i.test(html), 'stock firmware update caveat is present');

  // Install summary with the published release's command and hashes (v0.2.4, zane593/kooby-releases).
  const RELEASE = {
    version: '0.2.4',
    repo: 'zane593/kooby-releases',
    installer: '81b23545a7efa1c2bae81f90bb77ca3ff6ad05640042b88bea156e0e9defe2bb',
    verifier: '71ab6ff4851ced6ea06c23102c93a8fd0d8afdb32b915bd11d308e28bea4564f',
  };
  const COMMAND =
    `f=$(mktemp) && curl -fsSL --proto '=https' --proto-redir '=https' --max-time 30 --max-filesize 1048576 ` +
    `'https://github.com/${RELEASE.repo}/releases/download/v${RELEASE.version}/kooby-install.sh' -o "$f" && ` +
    `echo "${RELEASE.installer}  $f" | shasum -a 256 -c - && ` +
    `sh "$f" --repo ${RELEASE.repo} --version ${RELEASE.version} --verifier-sha256 ${RELEASE.verifier}`;
  const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
  const installMatch = html.match(/<section\b[^>]*id="install"[^>]*>[\s\S]*?<\/section>/i);
  const install = installMatch ? installMatch[0] : '';
  check(install.length > 0, 'install section can be read');
  check(!/PLACEHOLDER/.test(install) && !/>[^<]*placeholder/i.test(install), 'install section has no placeholder token or text left');
  check(decode(install).includes(COMMAND), 'install section shows the exact v0.2.4 command');
  check(install.includes(RELEASE.installer), 'install section shows the installer SHA-256');
  check(install.includes(RELEASE.verifier), 'install section shows the Mac verifier SHA-256');
  check(html.includes(`href="${BASE}install/"`) && install.includes(`href="${BASE}install/"`), 'install section links to the full guide');
  check(/kooby-releases/.test(install), 'install section references the Release repository');

  // Changelog and road map.
  check(!/arrives with v0\.2\.0|is available to invited testers/i.test(html), 'the hero does not call v0.2.0 a future release');
  check(/0\.1\.3/.test(html), 'changelog mentions 0.1.3');
  check(/16 December 2026|2026-12-16/.test(html), 'changelog dates 0.1.3');
  const roadmapMatch = html.match(/<section\b[^>]*id="roadmap"[^>]*>[\s\S]*?<\/section>/i);
  const roadmap = roadmapMatch ? roadmapMatch[0] : '';
  check(roadmap.length > 0, 'roadmap section can be read');
  check(/0\.2\.0/.test(roadmap), 'roadmap mentions v0.2.0');
  check(/over-the-air/i.test(roadmap), 'roadmap mentions over-the-air updates');
  check(/0\.2\.1/.test(roadmap) && /0\.2\.2/.test(roadmap) && /0\.2\.3 — released/.test(roadmap) && /0\.2\.4 — released/.test(roadmap), 'roadmap mentions v0.2.1, v0.2.2, and v0.2.3 and v0.2.4 released');

  // Footer links and the v1.0 source note.
  check(html.includes(`href="${BASE}security/"`) && /security/i.test(html), 'footer links to the security policy');
  check(html.includes(`href="${BASE}recovery/"`) && /recovery/i.test(html), 'footer links to the recovery guide');
  check(html.includes(`href="${BASE}license/"`) && /license/i.test(html), 'footer links to the license');
  check(html.includes('https://github.com/zane593/kooby-releases'), 'footer links to the Release repository');
  check(html.includes('Source available at v1.0'), "footer says 'Source available at v1.0'");

  // Accessibility basics: every image has non-empty alt text.
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  check(imgs.length >= 4, 'hero and screen images are present');
  for (const img of imgs) {
    check(/\balt="[^"]+"/i.test(img), `image has non-empty alt text: ${img.slice(0, 80)}`);
  }

  // No JavaScript anywhere in the built site.
  for (const { f, text } of allHtml) {
    check(!/<script\b/i.test(text), `no <script> in ${f}`);
  }

  // No link to the private repository zane593/kooby (release/site repos are allowed).
  for (const { f, text } of allHtml) {
    const hits = text.match(/zane593\/kooby(?!-releases(?:-test)?\b|-site\b)/gi) || [];
    check(hits.length === 0, `no link to the private repository in ${f}`);
  }

  // No external requests (CDN fonts, scripts, stylesheets, images or CSS urls).
  for (const { f, text } of allHtml) {
    // rel=canonical is metadata, not a request.
    check(!/<link\b(?![^>]*rel="canonical")[^>]*href="https?:\/\//i.test(text), `no external <link> request in ${f}`);
    check(!/<img\b[^>]*src="https?:\/\//i.test(text), `no external image in ${f}`);
    check(!/<script\b[^>]*src="https?:\/\//i.test(text), `no external script in ${f}`);
  }
  const cssFiles = [];
  function collectCss(dir) {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) collectCss(full);
      else if (full.endsWith('.css')) cssFiles.push(full);
    }
  }
  if (existsSync(dist)) collectCss(dist);
  let cssText = '';
  for (const f of cssFiles) {
    const text = readFileSync(f, 'utf8');
    cssText += text;
    check(!/@import\s+(?:url\()?["']?https?:\/\//i.test(text), `no external CSS import in ${f}`);
    check(!/url\(["']?https?:\/\//i.test(text), `no external CSS url() in ${f}`);
  }
  check(/prefers-reduced-motion\s*:\s*reduce/i.test(cssText), 'CSS disables motion under prefers-reduced-motion');

  // Supporting pages linked from the footer and install section exist.
  for (const page of ['security', 'recovery', 'license', 'install']) {
    check(existsSync(join(dist, page, 'index.html')), `built page ${page}/index.html exists`);
    const file = join(dist, page, 'index.html');
    if (existsSync(file)) {
      const text = readFileSync(file, 'utf8');
      check(/<html[^>]*\blang="en"/i.test(text), `${page} page has lang="en"`);
      check(/<h1\b/i.test(text), `${page} page has an h1`);
    }
  }

  // Official GitHub Pages workflow file is present; nothing is deployed by this script.
  const workflowPath = '.github/workflows/pages.yml';
  check(existsSync(workflowPath), '.github/workflows/pages.yml is present');
  if (existsSync(workflowPath)) {
    const workflow = readFileSync(workflowPath, 'utf8');
    check(workflow.includes('actions/configure-pages@'), 'workflow uses actions/configure-pages');
    check(workflow.includes('actions/upload-pages-artifact@'), 'workflow uses actions/upload-pages-artifact');
    check(workflow.includes('actions/deploy-pages@'), 'workflow uses actions/deploy-pages');
  }
}

// Base path and SEO: every internal URL carries the base path and points to a file that exists.
const resolved = (url) => {
  const path = url.split(/[?#]/)[0].slice(BASE.length);
  const file = join(dist, path.endsWith('/') || path === '' ? join(path, 'index.html') : path);
  return existsSync(file) ? file : null;
};
for (const { f, text } of htmlFiles(dist).map((f) => ({ f, text: readFileSync(f, 'utf8') }))) {
  const urls = [];
  for (const m of text.matchAll(/\b(?:href|src|srcset|content)="([^"]*)"/gi)) {
    for (const part of m[1].split(',')) urls.push(part.trim().split(/\s+/)[0]);
  }
  for (const raw of urls) {
    const url = raw.replace(/&amp;/g, '&');
    const ownAbsolute = url.startsWith(`${SITE}/`) || url === SITE;
    if (ownAbsolute) {
      check(url.startsWith(`${SITE}${BASE}`), `absolute URL ${url} keeps the base path in ${f}`);
    }
    if (!(ownAbsolute || (url.startsWith('/') && !url.startsWith('//')))) continue;
    const local = ownAbsolute ? url.slice(SITE.length) : url;
    check(local.startsWith(BASE), `internal URL ${url} starts with ${BASE} in ${f}`);
    if (!local.startsWith(BASE)) continue;
    const target = resolved(local);
    check(target !== null, `internal URL ${url} points to a file in dist/ (${f})`);
    const hash = local.split('#')[1];
    if (target && hash && target.endsWith('.html')) {
      check(new RegExp(`\\bid="${re(hash)}"`).test(readFileSync(target, 'utf8')), `anchor #${hash} exists for ${url} in ${f}`);
    }
  }
  const canonical = text.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1];
  const rel = f.slice(dist.length + 1).replace(/index\.html$/, '');
  check(canonical === `${SITE}${BASE}${rel}`, `canonical is ${SITE}${BASE}${rel} in ${f} (got ${canonical})`);
  const og = (name) => text.match(new RegExp(`<meta\\b[^>]*(?:property|name)="${name}"[^>]*content="([^"]*)"`, 'i'))?.[1];
  check(og('og:url') === `${SITE}${BASE}${rel}`, `og:url matches the canonical URL in ${f}`);
  check(og('og:image')?.startsWith(`${SITE}${BASE}`), `og:image is absolute under the base path in ${f}`);
  check(og('twitter:image')?.startsWith(`${SITE}${BASE}`), `twitter:image is absolute under the base path in ${f}`);
  check(og('og:title') && og('og:description') && og('twitter:card'), `Open Graph/Twitter basics in ${f}`);
}

// Only page content is published: build tools (some LGPL, such as sharp/libvips) must never reach dist/.
for (const entry of readdirSync(dist, { recursive: true })) {
  if (statSync(join(dist, entry)).isFile()) {
    check(/\.(html|css|png)$/.test(entry) || entry === 'third-party-notices.txt', `unexpected published file: ${entry}`);
  }
}
check(existsSync(join(dist, 'third-party-notices.txt')), 'third-party-notices.txt is published');

if (failures.length > 0) {
  console.error(`Built-site check failed (${failures.length}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('Built-site check passed.');
