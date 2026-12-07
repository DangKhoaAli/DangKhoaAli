# Neural Orbit V5 — Design and interaction

## Build
- Read `scripts/design-tokens.json` for the palette, typography, spacing and motion.
- Edit existing project text only in `scripts/orbit-content.json`; current values and notes are preserved.
- Run `node scripts/build-profile.cjs` to regenerate static SVGs.
- Run `node scripts/update-profile-metrics.cjs --render-snapshot` if supported by the updater, or use its existing scheduled GitHub API workflow to refresh real activity. No private metrics are invented.
- Run `python3 scripts/validate-profile.py` to validate XML, local references, contrast, glyph coverage, type sizes and file-size limits.
- Browser QA: `npm install --no-save playwright@1.51.1`, `npx playwright install chromium`, then `node scripts/render-profile-qa.cjs`. Screenshots are written to `render-tests/` and uploaded by the Profile render QA workflow.

## Typography
Be Vietnam Pro (heading/body), Newsreader Italic (tagline), JetBrains Mono (technical labels and metrics). Outlines are generated from original font glyphs and recorded in `scripts/orbit-font-outlines.json` (no runtime fonts or external font requests). Vietnamese coverage is tested from the original cmap. All static text is outlined; semantic content remains in README alt text and details. The logical size scale is 12/16/20/28/64. Mobile variants use a 400-unit logical layout scaled to a 1000-wide SVG viewBox. This avoids making glyphs tiny at 375px.

## Layout and motion
A single full-width project card per row; cards use distinct art and readable 72px metric tiles. Desktop gaps and card insets use 24/32 logical units; mobile uses compact insets. CV and LinkedIn stay hidden until real URLs are supplied. No project information or results were invented. Existing snake dates and activity values come from the snapshot. CSS animations and SMIL are inside SVGs only; decorative moving layers are disabled with reduced-motion. Hero orbit (30s), dot (2.4s), snake traversal and one-shot load reveals are intentional exceptions to the 4–14s idle timing guideline. GitHub sanitizes custom CSS and cannot implement exact per-card spacing, tilt or hover inside an embedded SVG.

## Interactive Pages preview
Open `preview.html` in a browser. A detached download loads the repository's SVGs over HTTPS; when served on Pages, all assets are local. Pages-only CSS/JS provides pointer spotlight, capped 6° tilt, border movement, focus outline, chip/tile highlights, theme switch and ripple feedback. The README itself contains no scripts.
To publish: repository Settings → Pages → Build and deployment → Source: GitHub Actions. Run **Deploy interactive profile to Pages**. The project URL is `https://dangkhoaali.github.io/DangKhoaAli/` once the deployment succeeds; source code and private repository permissions are unchanged. A Pages deployment is not proof that the user has configured Pages; check its workflow status.

## Verification
See `docs/orbit-v5-size-comparison.md` and CSV for each changed/added/removed file. SVG size limit is for the current 52-file profile set. Browser QA artifacts contain render screenshots. A GitHub README rendered by GitHub can differ from this preview; manually confirm the profile at 375px and dark/light. Live data changes normally when scheduled updates run; the validation example is a snapshot, not a permanent number.
