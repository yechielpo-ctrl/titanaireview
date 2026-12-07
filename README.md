# Titan AI Studio overview (public page)

This repo is the ONE source of the overview page. The extension ships no copy; its header Overview button opens https://yechielpo-ctrl.github.io/titanaireview/.

Files: index.html (page + release list `#releases-data`), overview.js (page script), coverage_details.js (generated data, see below), check_view.mjs (release check).

Release flow (auditor, after the extension version bump):
1. Add ONE release entry (newest first) to `#releases-data` in index.html, and update the hero "Version <b>X</b>" and the footer "Titan AI Studio X " text.
2. If the coverage matrices changed: in the extension checkout run `node tools/overview/gen_coverage_details.mjs` (set TITAN_VIEW_DIR to this checkout if it is not C:/projects/titanaireview). It writes coverage_details.js HERE directly; never copy or edit it by hand.
3. `node check_view.mjs` (expected version = the extension manifest, or `--version X.Y.Z`). Must print ALL PASS.
4. Commit and publish (GitHub Pages).
