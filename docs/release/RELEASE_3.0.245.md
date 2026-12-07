# Release 3.0.245 — store package (2026-09-16)

Branch `integration/three-fix-batches-2026-08-29`, HEAD `2b4af28` (pushed; remote = local). Both live lanes on 3.0.245.

## What this release carries (since the 3.0.201 store entry)

Waves merged by the auditor, each with its own ratchet suites and a green full chain (`npm test` = the listed checks plus every discovered
`test/*_test.mjs`, 647 at this release):

| Wave | Theme | OIs closed |
| --- | --- | --- |
| W105–W116, U24–U28 | URL clone capture, identity floors, stepper/tracker mappers, Unified shell and content rail, stepper chrome, requirements identity | 169–248 (see OPEN_ITEMS) |
| W117 | one carrier for field notes; inline-SVG logo through the http gates; Unified brand-mark contrast; one authoritative structure; WEB option stacking measured at runtime | 249–253 |
| W118 | section gating; Salesforce write completion + admission on describe-less targets; conditional-required; stepper Next measured; calculated fields audited | 255–258, 260 (half) |
| W119 | nested gates inherit their branch; flows named; one push row per field; radio-group shared-name disclosure (platform report) | 262, 263/264 (half), 261 filed |
| W120 | brand logo verdict on the bytes we hold; measured palette; brand access disclosed | 265 |
| W121 | code archives as requirements (LWC/Apex readers); Unified hover/focus states; operator parity; primary-action push; reachability; dependent picklists; rule names | 263, 268–273 |
| W122 | WEB builder parity: minted params disclosed, primary-action push, element wins over literal, clear-on-hide scoped | 264, 266, 267, 271 |
| W123 | shell text on its ground; nested-surface ground; logo slot aspect + re-host retry; reads on load; one nav per WEB portal | 276–280 |
| auditor | Unified menu is a TOP header until the platform's sidebar collapses on mobile (owner directive) | 281 (policy) |

Platform reports filed this cycle: `WEB_RADIO_VARIANT_IGNORED_AT_RUNTIME.md`, `UNIFIED_STEPPER_NEXT_NO_VALIDATION.md`,
`UNIFIED_RADIO_GROUP_SHARED_NAME.md`, plus the top-header policy (OI-281).

Open after this release (next wave, not blocking): OI-248 structural (structured clarification options), OI-254 (stepper dot number colour, platform),
OI-259/118 (review echo), OI-260 realizer half (calculate preset catalog), OI-274 (WEB objectApi gate), OI-275 (buildWebsite autofix clone), and the
older backlog listed in OPEN_ITEMS.

## Package facts

```
$ node tools/create_store_package.mjs      # allowlist: manifest.json, LICENSE, changelog.json, assets, icons, src
$ node tools/make_store_zip.mjs            # forward-slash entry names + DEFLATE
wrote artifacts\store-upload\titan-ai-studio-3.0.245.zip (545 files, 4686 KB)
```

Desktop copy: `C:\Users\USER\Desktop\titan-ai-studio-3.0.245.zip` (4,798,229 bytes). Verification of the ZIP (central directory parsed read-only):
entry count matches, no backslash names, no test/tools/docs entries, `manifest.json` version 3.0.245, service worker and every content script and
web-accessible resource present, `build_panel.js` VERSION 3.0.245 — see the session log for the exact output.

## Verification before packaging

- Full chain `Local checks OK` on the release tree (chain log `npm_test_245.log`); independent sweep 647/647.
- `npm run test:golden` 18 unchanged; validator dry-run 13/13; `check_version_sync` OK; `check_manifest_loadable` OK; `check_unlanded_work` OK.
- Live: both lanes reloaded with 3.0.245, single install per lane.
