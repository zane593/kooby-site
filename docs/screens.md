# Screen renders expected by the homepage

The homepage (`src/pages/index.astro`) references the PNG files below. They are supplied by the orchestrator as
renders made by **Kooby's own drawing code with synthetic books** — no mock-ups and no real books or personal data.
Made on 2026-12-18 with Kooby's development gallery (`gallery -- screen home reader r-toc`, the reviewed pages), with
its "Fixture" stamp switched off for the render, then converted from PGM to PNG. Do not add fake screens here.

| File | Screen | Alt text on the page |
|---|---|---|
| `library.png` | Kooby's Library screen with a shelf of synthetic books | Kooby Library screen with a shelf of synthetic books |
| `reader.png` | Kooby's Reader screen showing a synthetic book open on a page | Kooby Reader screen showing a synthetic book |
| `contents.png` | Kooby's Contents screen for the same synthetic book | Kooby Contents screen for a synthetic book |

Expected format: PNG, 1072×1448 pixels (the Kobo Clara Colour screen, 536×724 logical at 2×). If a name or
dimension changes, update `src/pages/index.astro` and `scripts/check-built.mjs` in the same change.
