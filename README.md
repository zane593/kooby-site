# Kooby homepage

Static one-page site, served from the GitHub Pages project URL `https://zane593.github.io/kooby-site/`, built with Astro and Tailwind CSS from Kooby's design tokens.
Built locally; nothing here deploys the site (the owner creates the repository and enables Pages).

## Build and check

```sh
npm install --ignore-scripts
npm run build
npm test
```

`npm test` runs `scripts/check-built.mjs` (no dependencies) against `dist/`: required sections, alt texts,
no `<script>`, no link to the private source repository, labelled placeholders, internal links and the
supporting pages. It also checks that every internal URL, asset, canonical and Open Graph/Twitter
URL respects the base path. It reads `SITE_URL` and `BASE_PATH` like the build does.

## Content

- The landing page is `src/pages/index.astro`; `/install/`, `/security/`, `/recovery/` and `/license/`
  are the pages linked from its install section and footer.
- `public/screens/` lists the PNG renders the homepage expects; see `docs/screens.md`. The site
  builds and passes without them until real renders from Kooby's own drawing code are supplied.
- The current version, install command and hashes come from `src/data/release.json`. After a release, in the Kooby repository:
  `python3 -I tools/release/release_ops.py site-data --assets ASSETS > src/data/release.json` (with this path); add
  `--check FILE` to compare an existing file with the signed assets. Changelog and roadmap text is written by hand.
- Dependencies are pinned exactly in `package.json`: `astro` 7.5.2, `tailwindcss` 4.3.5 and
  `@tailwindcss/vite` 4.3.5 (all MIT). `package-lock.json` is kept.
- Dependency licences and notices: `docs/DEPENDENCY-LICENSES.md`; the notice published with the site is
  `public/third-party-notices.txt`.

## Deployment (owner only)

`.github/workflows/pages.yml` is the GitHub Pages workflow for `zane593/kooby-site`.

`site` and `base` come from `SITE_URL` (default `https://zane593.github.io`) and `BASE_PATH`
(default `/kooby-site`). Pages and components build every link and asset with `src/lib/url.ts`;
never hardcode the base path.

## Moving to kooby.me

No change to the Kobo app or the update infrastructure is needed: the install command and the update
channel only use `github.com/zane593/kooby-releases`.

1. Build for the root domain: set `SITE_URL=https://kooby.me` and `BASE_PATH=/` (as workflow `env`, or
   change the defaults in `astro.config.mjs`). Check with `SITE_URL=https://kooby.me BASE_PATH=/ npm run build && SITE_URL=https://kooby.me BASE_PATH=/ npm test`.
2. In the repository's Settings -> Pages, set the custom domain `kooby.me` and enable Enforce HTTPS.
3. DNS at the registrar: for the apex, `A` records `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153` (and the matching `AAAA` records from GitHub's Pages docs);
   for `www`, a `CNAME` to `zane593.github.io`.
4. Verify the domain in the GitHub account's Pages settings (a `TXT` record) before or right after
   step 2, so nobody else can claim it (domain takeover protection).
