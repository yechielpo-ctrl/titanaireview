# Release 3.0.274 — store package (2026-09-22)

Branch `integration/three-fix-batches-2026-08-29`, HEAD `7ba8994` (pushed; remote = local at packaging time). Both live lanes on 3.0.274
(verified by reading `chrome.runtime.getManifest().version` from an own tab on each lane).

## What this release carries (since the 3.0.250 store ZIP)

Waves merged by the auditor, each with its own ratchet suites, a green full chain (`npm test` = the listed checks plus every discovered
`test/*_test.mjs`) and an independent one-by-one sweep of every unit test on the merged tree (0 failures at this release):

| Version | Waves | Theme | OIs |
| --- | --- | --- | --- |
| 3.0.251–3.0.265 | W126–W146 | language settled, two typed scope switches, capture asks before acting, typed HOLD, theme entity (Brand book), preflight knows the scope, push-param integrity, measured contrast on bands/dots, attachment follows objectApi, realizer disclosures in the reply, MF-1 show-only, operator parity, time/password controls, inert button disclosed | 282–327 |
| 3.0.266 | W147–W150 | scope-aware requirements manifest and gate; brand logo + palette from a rendered tab; stepper nav/review/push integrity; Unified scope disclosure, truthful brand line, button/rail contrast | 328–343 |
| 3.0.267 | W152–W154 | visible pre-send stops + model-budgeted lossless limit + FORM1 bundle trim; FORM1 capture gaps (conditional required, bracket groups, push-notify, ProgressBar, nested repeat depth); conditions-off keeps navigation; multi-choice guidance | 345–354 |
| 3.0.268–3.0.271 | W155–W161 | multi-select clarification chips, persisted typed questions, multi-pick note, ordered answers, comma-safe labels, rows follow the model's multi flag, "Pick several" switch; native bracket groups + opt-in compact stepper rail; capture-direct scope object; FORM1 → Unified route document; content_group tables credited on wizards; capture manifest scope-dropped | 355–368 |
| 3.0.272 | W162 | Unified: childless bands dropped, field label/text/border measured against the field ground, Brand book carries the handoff palette, one palette key set (owner sign-off: 3.0:1 border floor for every build) | 369–372 |
| 3.0.273 | W163–W166 | one contrast census over the realized document (Unified) and over every catalog colour prop × breakpoint (WEB); prose-vocabulary decisions replaced by typed fields and typed questions (project kind, URL treatment, faithful clone, translation completion, Discovery scope); authored colours disclosed, never repainted, provenance follows cascades | 373–384 |
| 3.0.274 | W167–W170 | semantic required-field match; no condition critical without conditions; translucent borders + idle input border in the WEB census, census always logs; rendered-tab observability, document-wide logo scan, truthful unmapped headline, census summary carried, 150 s polish-retry budget, theme-level pairs fixed, kit palette on the theme entity, KPI item colours | 385–397 |

Adversarial sweep of `src/` for example-keyed logic (`C:\tmp\titan-observe\runs\w165-example-patch-sweep\SWEEP.md`): 0 runtime branches keyed on
an owner example; 7 prose-vocabulary decisions found, 6 removed in W165 (the 7th sits on a dead code path and is documented).

Platform reports filed this cycle: `WEB_PREVIEW_BODY_MIN_WIDTH_1367.md` (the WEB preview pins `body` to 1367px on every project checked;
not produced by this extension). Design documents: `docs/architecture/FORM1_TO_UNIFIED_ROUTE.md`.

Open after this release (next waves, not blocking): the "Build with N of M fields" offer for a REWORDED (not dropped) required field
(build-recovery.js counts raw fields; W167 R3 proved the gap); the WEB preview body pin (platform); Unified Layers legibility (platform);
FORM1 → Unified realizer waves (nested repeat first); OI-381 (delegation regex on a dead restyle path).

## Package facts

```
$ npm run check:fit                        # FIT checks OK (golden 18 unchanged)
$ node tools/create_store_package.mjs      # allowlist: manifest.json, LICENSE, changelog.json, assets, icons, src
$ node tools/make_store_zip.mjs            # forward-slash entry names + DEFLATE
wrote artifacts\store-upload\titan-ai-studio-3.0.274.zip (560 files, 4895 KB)
```

Desktop copy: `C:\Users\USER\Desktop\titan-ai-studio-3.0.274.zip` (5,012,537 bytes, byte-identical to the artifact; sha256 `0e007022406ba359…`).
Verification of the ZIP (central directory parsed read-only, every entry CRC-checked): 560 entries, no backslash or absolute names, no
`.git`/`.claude`/`artifacts`/`test`/`tools`/`docs`/`node_modules` entries, top level = `LICENSE, assets, changelog.json, icons, manifest.json, src`,
`manifest.json` version 3.0.274, `changelog.json` opens with the 3.0.274 entry (entries 3.0.266–3.0.274 added for this package).

## Verification before packaging

- Full chain `Local checks OK` on the release tree (chain log `npm_test_274.log`); independent one-by-one sweep of every unit test: 0 failures.
- `npm run test:golden` 18 unchanged (goldens re-captured in W164/W166/W168 for the owner-signed 3.0:1 border floor, each move listed in
  `test/golden/buildproject-golden.mjs`); `check_version_sync` OK; `check_manifest_loadable` OK; `check:fit` OK.
- Live: both lanes loaded with 3.0.274 through `tools/ts_load_extension.mjs`, single install per lane.
