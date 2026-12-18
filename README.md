# Kooby homepage

Static one-page site for `kooby.me`, built with Astro and Tailwind CSS from Kooby's design tokens.
Built locally; nothing here deploys the site (the owner creates the repository and enables Pages).

## Build and check

```sh
npm install --ignore-scripts
npm run build
npm test
```

`npm test` runs `scripts/check-built.mjs` (no dependencies) against `dist/`: required sections, alt texts,
no `<script>`, no link to the private source repository, labelled placeholders, internal links and the
supporting pages.

## Content

- The landing page is `src/pages/index.astro`; `/install/`, `/security/`, `/recovery/` and `/license/`
  are the pages linked from its install section and footer.
- `public/screens/` lists the PNG renders the homepage expects; see `docs/screens.md`. The site
  builds and passes without them until real renders from Kooby's own drawing code are supplied.
- The install command and hashes on the page are clearly marked placeholders until a release fills them.
- Dependencies are pinned exactly in `package.json`: `astro` 7.5.2, `tailwindcss` 4.3.5 and
  `@tailwindcss/vite` 4.3.5 (all MIT). `package-lock.json` is kept.
- Dependency licences and notices: `docs/DEPENDENCY-LICENSES.md`; the notice published with the site is
  `public/third-party-notices.txt`.

## Deployment (owner only)

`.github/workflows/pages.yml` is the GitHub Pages workflow for `zane593/kooby-site`.
