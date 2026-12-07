# Release 3.0.200 — Chrome Web Store package, verification, and listing inputs

**Wave:** R1 · **Branch:** `release/store-3.0.200` (worktree `C:\projects\titan-wt-r1`, cut from
`integration/three-fix-batches-2026-08-29` @ `72cc4d1`) · **Date:** 2026-09-10

This wave packaged 3.0.200, verified it **from the package** rather than from the repo, and collected
the store-listing inputs. It changed no product code. Every defect it found is reported here and left
unfixed by design.

**Upload verdict: one blocker to decide, and it is a lint rule rather than a product fault.**
See [Should anything stop the upload](#f-should-anything-stop-the-upload) at the end.

---

## R1 · Changelog

`changelog.json` gained **one** store-facing entry for 3.0.200 at the head of the file (the file is
newest-first). The entry summarises 3.0.1 → 3.0.200 by theme, with no wave numbers, no OI numbers and
no internal file names.

The six themes were derived from `git log 8e3125d..HEAD` (the range since the 3.0.0 bump) and from
`docs/reviews/OPEN_ITEMS.md`, not invented. Theme frequency over that range:
`Unified` 68, `condition(s)` 45, `verifier` 22, `repeat` 16, `Salesforce/sf-` 25, `blocked` 10,
`recovery` 6.

| Theme in the entry | Derived from |
| --- | --- |
| Native conditions | one rule per trigger with then-N/else branches, section headings toggled with their section, `{Field Label}` echoes bound by `set_value_from` |
| Salesforce read/write safety | one action-binding resolver (a read never binds a push), ambiguous steps unwired and reported, no Change-triggered prefill over mandatory typed fields |
| Repeat write-back | `records`/`writeBack` plan grammar, repeat GET, bulk update/create push forms, per-row record identity |
| Unified Builder target | one target dispatch, generated Unified section vocabulary in the target suffix, composites realized as grid stacks |
| Blocked-turn recovery | a blocked turn persists the block summary and retry lines rather than the bare plan; the post-block correction turn |
| Verifier / tooling | the verifier crosses validating step gates, fills revealed-mandatory fields, reads operator samples on the running project |

**Diff shape:** purely additive, 13 inserted lines, nothing else touched.

```
$ git diff --stat changelog.json
 changelog.json | 13 +++++++++++++
 1 file changed, 13 insertions(+)
```

**Byte hygiene of the edited file** — the file is exactly `JSON.stringify(data, null, 2)` with no
trailing newline, and a round-trip before editing was byte-identical, so the entry was spliced in
without reformatting the other 487 entries:

```
BOM: false   NUL bytes: false   CR bytes: false   valid JSON: true
entries: 487 -> 488   head: 3.0.200 (2026-09-10)   next: 3.0.0
```

> Note: the previous head entry was **3.0.0**. Nothing between 3.0.1 and 3.0.199 was ever
> changelogged — see finding **OI-95**, which explains why that is not an oversight but an
> enforced impossibility.

---

## R2 · Readiness

### Version sync — PASS

```
$ node tools/check_version_sync.mjs
Version sync OK: 3.0.200
EXIT=0
```

All four authoritative spots agree:

| Spot | Value |
| --- | --- |
| `manifest.json:53` `"version"` | `3.0.200` |
| `src/server/web-projects/builder/core.js:3` `TITAN_BUILDER_VERSION` | `v3.0.200` |
| `src/client/build-panel/build_panel.js:38` `VERSION` | `3.0.200` |
| `src/client/docgen-popup/popup.html:853` `#ts-version` | `Titan AI Studio v3.0.200` |

### `npm run check:fit` — GREEN on the shipped code, RED with the changelog entry

Two runs, and the difference between them is the whole story.

**Run A — the tree as it ships (changelog entry reverted): PASS.**

```
$ npm run check:fit          # changelog.json at HEAD
...
18 unchanged, 0 changed, 0 missing      # golden masters
FIT checks OK
EXIT=0
```
577 suite invocations, 2145 `PASS` lines, zero `FAIL`, all 18 golden masters unchanged.

**Run B — with the R1 changelog entry applied: FAIL at exactly one lint rule.**

```
$ npm run check:fit          # changelog.json with the 3.0.200 entry
...
FAIL: Rule 4 — version literals only in the 4 sync points
AssertionError: expected the current version literal "3.0.200" to appear ONLY in the 4 sync
points, found: ["changelog.json","manifest.json","src/client/build-panel/build_panel.js",
"src/client/docgen-popup/popup.html","src/server/web-projects/builder/core.js"]
Local checks failed at: node test/ownership_lint_test.mjs
FIT checks failed at: node tools/run_local_checks.mjs
EXIT=1
```

The failure is caused **solely** by the R1 entry, proven by reverting just that file:

```
$ git stash push changelog.json && node test/ownership_lint_test.mjs
PASS: Rule 4 — version literals only in the 4 sync points
All ownership lint rules passed (current state matches its dated allowlists).
EXIT=0
```

`tools/run_local_checks.mjs` exits at the first failing check, and `ownership_lint_test.mjs` sits at
entry 218 of ~193+ checks — so in Run B roughly half the suite never executed. That is why Run A
exists: it is the run that actually clears the shipped code. Filed as **OI-95**.

### Manifest permissions — each one traced to the code that needs it

Read out of the code, not from memory. `grep` counts are over `src/`.

| `permissions` | Why it exists |
| --- | --- |
| `storage` | 187 `chrome.storage.local` call sites plus 4 `chrome.storage.session` — API keys, settings, per-project chat history, build plans, the action journal. `chrome.storage.sync` is never used (0 sites). |
| `unlimitedStorage` | `build_panel.js:2294-2310` documents the incident: a large brief plus plan hit `Resource::kQuotaBytes quota exceeded` after 2-3 turns (82 KB spec + 175 KB plan → 2-3 MB of history). The comment states the extension relies on `unlimitedStorage` so a canonical brief is preserved byte-for-byte instead of truncated. |
| `activeTab` | Required, with `tabs`, by `chrome.tabs.captureVisibleTab` — `src/extension/handlers/render/tab-render.js:58` and the site-capture overlay screenshot path. |
| `scripting` | `chrome.scripting.executeScript` at `src/extension/handlers/site-capture/capture-loading-banner.js:8`, injecting the "capture in progress" banner into the capture tab at `injectImmediately`, `world: 'ISOLATED'`. |
| `tabs` | 36 sites: `sendMessage` ×14 (SW → content script), `onUpdated` ×5, `update` ×4, `query` ×4, `captureVisibleTab` ×3, `onRemoved` ×2, and one each of `remove`/`reload`/`get`/`create`. The brand-access handler opens and then closes its own tab (`brand-access.handler.js:144,165`). |
| `offscreen` | `src/extension/handlers/render/offscreen-render.js:23` — `chrome.offscreen.createDocument` with `reasons: ['IFRAME_SCRIPTING']`, to render a JS-bundled mockup in a sandboxed iframe and read the post-JS DOM off the user's visible tab. |

| `host_permissions` | Why it exists |
| --- | --- |
| `formtitan.com/*`, `*.formtitan.com/*` | The product surface: the build panel, the FORM1 capture and the DocConv overlay all inject on Titan pages (four `content_scripts` blocks). |
| `docstitan.com/*`, `*.docstitan.com/*` | The same surfaces on DocsTitan, **and** the Unified Builder target, whose hosts are `dashboard.docstitan.com` and `builder.docstitan.com` — both covered by the `*.docstitan.com` wildcard. |
| `api.openai.com/*` | `https://api.openai.com/v1/chat/completions` and `/v1/responses`. |
| `api.anthropic.com/*` | `https://api.anthropic.com/v1/messages`. |
| `api.groq.com/*` | `https://api.groq.com/openai/v1/chat/completions`. |
| `generativelanguage.googleapis.com/*` | `https://generativelanguage.googleapis.com/v1beta/models/`. |

`optional_host_permissions: ["<all_urls>"]` is **optional and runtime-gated**, never granted at
install: it is requested through `chrome.permissions.request` (40 `chrome.permissions.*` sites), only
for a site the user names, and only for Site Capture / brand-import. `popup_ui.js:6255` is the
request site; `build_panel.js:9562` is the runtime brand-permission gate added as a store-review fix
on 2026-08-31. Declining never blocks another feature.

### `content_scripts` — every match pattern, and why it is that shape

A host permission says where the extension *may* act; a `content_scripts` match
says where it *does*, unasked, on page load. The five entries below are the
whole of it. Ratcheted by `test/manifest_content_script_scope_test.mjs`, which
evaluates real URLs against these patterns rather than reading them, and by the
allowlists in `tools/check_manifest_loadable.mjs`.

| # | What it injects | `matches` | `exclude_matches`, and why |
| --- | --- | --- | --- |
| 0 | `interceptor.js` only — MAIN world, `document_start` | the four Titan/DocsTitan patterns | `il.formtitan.com/project/*` (a separate migrate host the FORM1 path does not target) **+ the runtime/preview routes** |
| 1 | `sf_catalog_provider.js` only | the four Titan/DocsTitan patterns | **the runtime/preview routes** (this entry had no exclusions before WAVE E1) |
| 2 | `design_intent.js` only | `/project/*` on all four | — (already editor-scoped) |
| 3 | **The panel bundle** — 61 scripts + 3 stylesheets, ending in `build_panel.js` | `/project/*` on all four | — (already editor-scoped) |
| 4 | The dashboard / FORM1-capture bundle — 28 scripts + 1 stylesheet | the four Titan/DocsTitan patterns | `/project/*` on all four (entry 3 owns those) + `il.formtitan.com/project/*` **+ the runtime/preview routes** |

**The runtime/preview routes**, excluded from every broadly-matching entry
(0, 1 and 4) as of WAVE E1:

```
https://{formtitan.com,*.formtitan.com,docstitan.com,*.docstitan.com}/preview.html*
https://{formtitan.com,*.formtitan.com,docstitan.com,*.docstitan.com}/ftproject/*
```

`/preview.html?projectId=<id>` is the Unified Builder's preview; `/ftproject/<id>/<id>`
is the WEB builder's published runtime. Both are what an **end user** sees, and
nothing of ours belongs on either.

This closed OI-108. Before it, entry 4 matched `*.docstitan.com/*` and excluded
only `/project/*`, so all 28 of its scripts loaded on
`builder.docstitan.com/preview.html` and the Titan AI Studio panel — version
badge, Dashboard tab, Readonly Q&A chip — mounted on top of the customer-facing
preview of the owner's own portal (observed in every preview screenshot of the
2026-09-11 live run). A runtime guard for this did exist, inside
`dashboard_launchpad.js`, but it tested one route (`/^\/ftproject\//`) — the WEB
builder's. It had never been taught the second product's preview URL, and the
other 27 scripts tested nothing at all. The fix is declarative for that reason:
a match pattern covers the whole bundle and cannot be forgotten by the next
script added to the entry.

The panel itself (entry 3) was already correctly scoped to `/project/*` and is
unchanged — the editor still mounts it on both builders, which the same ratchet
asserts from the other side so a future exclusion cannot go too far.

### Debug / dev flags in the shipped copy — verified off, not asserted

| Flag | Verdict |
| --- | --- |
| `isDebug` | **Not an extension flag at all.** It is a *Titan project* setting in the generated settings catalog. `build-project.js:23536` reads `// isDebug — DO NOT TOUCH. Titan default is true. Leave as-is.` The extension never sets it. |
| `_noLiveSfWrites` | **Not a dev flag** — a per-turn user-intent safety flag. `build_panel.js:9537` defines `_tsDetectNoLiveSfWritesInMessages`, which regex-matches the user's own words ("no Salesforce writes", "SF-ready labels only", …). Default off; `build_panel.js:9549` overwrites it every send, so it is per-turn and never a cross-turn latch. `project_conformance.js:41-60` actively strips a stale copy off saved settings. |
| `useFreshBuildV2` (dark launch) | **Unreachable from any UI — verified.** The only reference in the whole client is the *read* at `build_panel.js:9673`: `window._tsUseFreshBuildV2 === true \|\| localStorage.getItem('_tsUseFreshBuildV2') === '1'`. `grep` for an assignment or `setItem` of either finds **none** in `src/`, and no `.html` surface mentions it. The flag therefore ships `false` and stays reachable only from devtools, as the V1-daily/V2-frozen doctrine intends. |
| Generic `DEBUG` / `VERBOSE` / `IS_DEV` / `DEV_MODE` / `TEST_MODE` constants | **None exist** in `src/` (grep for a declaration returns nothing). |

One adjacent observation, not a flag left on: `build_panel.js:9724` sends
`preflightProtocol: window._tsPreflightProtocolEnabled !== false`, i.e. the preflight protocol is
**on by default** now, with the global as an opt-*out* escape hatch. That is the current shipped
design, not a stray debug switch — noted only because the 2.79.1038 changelog described it as opt-in.

### `/dry-ship` layers

Run per `.claude/commands/dry-ship.md` (`secure` → `check` → `code-review` → `code-audit` →
`ship-result`), scoped to this wave's diff. Result files written to `.claude/results/`
(`security-result.md`, `check-result.md`, `code-review-result.md`, `code-audit-result.md`,
`ship-result.md`). The reviewed diff is documentation and one changelog entry — no product code — so
the layers' findings are correspondingly narrow, and the interesting output is the pre-existing items
they surfaced, recorded as OI-94…OI-98 below.

---

## R3 · Package facts

```
$ node tools/create_store_package.mjs
Store package folder OK: artifacts\store-upload\titan-ai-studio-3.0.200
Copied allowlist: manifest.json, LICENSE, changelog.json, assets, icons, src
EXIT=0

$ node tools/make_store_zip.mjs
wrote artifacts\store-upload\titan-ai-studio-3.0.200.zip (462 files, 4028 KB)
EXIT=0

$ node tools/smoke_v479_readzip.js
ReferenceError: require is not defined in ES module scope
EXIT=1                                    # see OI-94 — this tool cannot run, and never
                                          # inspected the store zip in the first place
```

Because the third tool is broken **and** out of scope, the package was verified directly by parsing
the ZIP central directory (read-only, from the scratchpad — no repo file added):

| Fact | Value |
| --- | --- |
| Zip size | **4,125,041 bytes** (4028.4 KB · 3.93 MB) — far under the 2 GB store ceiling |
| Entries | **462**, and 462 parsed from the central directory (EOCD count agrees) |
| Directory entries | 0 (files only) |
| Uncompressed total | 15.61 MB |
| Compression | every entry DEFLATE (method 8); no STORE entries |
| Entry-name separators | **all forward slashes** — 0 entries contain a `0x5c` backslash byte |
| Absolute / `..` traversal names | none |
| Non-ASCII entry names | none |
| Outside the allowlist | **none** — top level is exactly `manifest.json` 1, `LICENSE` 1, `changelog.json` 1, `assets` 2, `icons` 3, `src` 454 |
| Forbidden segments (`test/`, `tools/`, `.claude/`, `.git/`, `node_modules/`, `artifacts/`, `.agents/`) | **none** |
| NUL bytes in text entries | **none** |
| CR bytes in text entries | **none** (pure LF) |
| UTF-8 BOM | **2 entries** — see OI-96 |
| `manifest.json` in the zip | version `3.0.200` |
| `changelog.json` in the zip | head `3.0.200`, 488 entries — the R1 entry is in the package |

File-type census of the package folder: 444 `.js`, 5 `.html`, 4 `.json`, 4 `.css`, 3 `.png`, 1 `.md`,
1 `LICENSE`. The single `.md` is `src/server/llm/retry/README.md`, a developer note that ships for no
runtime reason (harmless; folded into OI-97's cleanup).

Five largest payloads: `titan_element_catalog.js` 1677 KB, `build-project.js` 1539 KB,
`unified_element_catalog.js` 1410 KB, **`changelog.json` 1288 KB**, `titan_project_settings_catalog.js`
1148 KB. That fourth one is dead weight — OI-97.

---

## R4 · Smoke **from the package**, on a clean lane-1 load

The requirement was to smoke the unzipped package rather than the repo. One deviation from the
work order's literal invocation was necessary, and it made the test stronger rather than weaker.

**Why `--no-sync` pointing at the unzipped dir could not be used as written.**
`tools/ts_load_extension.mjs:286` computes `EXT_DIR = <repoRoot>/artifacts/live-extension`, and
`--no-sync` means "load whatever is already at `EXT_DIR`". Pointing it at a bare unzip directory
would therefore look for `<unzip>/artifacts/live-extension`, find nothing, and be refused by
`verifyExtensionDir`. Loading the unzip from its own path instead would hand Chrome a *new* unpacked
path, mint a *second* extension id, and reproduce the duplicate-unpacked-install trap this repo has
been burned by before.

**What was done instead.** The zip was extracted over the canonical
`C:\projects\titan-ai-extension\artifacts\live-extension` (gitignored build output, backed up first),
then loaded with `--no-sync` from the main checkout. Chrome therefore ran **the package's own bytes**
at **the same path and the same extension id** — no duplicate install, and a restore that is exactly
the normal sync.

```
$ node tools/ts_load_extension.mjs . --port 9222 --no-sync
[load-extension] --no-sync: loading the existing copy at C:\projects\titan-ai-extension\artifacts\live-extension
[load-extension] the copy is loadable (manifest v3.0.200).
[load-extension] Extensions.loadUnpacked accepted the directory (id=fdeokilnffjdmkknbldlmdeekbpghgfm).
[load-extension] Titan AI Studio is loaded AND enabled (id=fdeokilnffjdmkknbldlmdeekbpghgfm).
EXIT=0
```

**Evidence it was the package and not the repo copy.** The repo's `changelog.json` head is `3.0.0`
(487 entries); the package's is `3.0.200` (488). Read from inside the running service worker:

```
service worker: chrome-extension://fdeokilnffjdmkknbldlmdeekbpghgfm/src/extension/background/service-worker.js
{ "version": "3.0.200", "name": "Titan AI Studio",
  "id": "fdeokilnffjdmkknbldlmdeekbpghgfm",
  "clHead": "3.0.200",
  "clTitle": "Conditions, Salesforce safety, and a second build target",
  "clCount": 488 }
```

**Install hygiene.** `chrome.management.getAll` before and after showed exactly **one** Titan AI
Studio (`fdeokilnffjdmkknbldlmdeekbpghgfm`, `development`, `enabled: true`, `3.0.200`) — no duplicate
at any point.

| Step | Evidence |
| --- | --- |
| Version + enabled | `3.0.200`, `enabled: true`, one install |
| Own project created | `formtitan.com/project` 3-step wizard (Type → Theme → Name) driven to completion → `https://formtitan.com/project/6aa2ffb552c76560d5f8a84d`. No existing project was touched. |
| Panel mounts | `#ts-build-panel` present; header reads `v3.0.200`, `WEB builder`, project `R1 pkg smoke clean` |
| One short build sent | The `web-text-short`-style contact-form brief, sent once |
| Language modal | answered English |
| Consultation | the build paused on a Salesforce-mapping question (**OI-98**); answered once with "UI-only, no Salesforce mapping" |
| Build applied and saved | stats row **`1 page · 28 elements · 6 fields`**; chat: `🧭 Built: A form with 6 fields. (confidence: Medium)` · `✨ Titan automatically handled 39 improvements` · `Design variant "balanced-classic" applied` |
| Rendered result | project auto-renamed *Contact Request Form*; canvas shows the `Get in Touch` hero, `Before You Send` and `Your Details` sections, and `* Full Name` / `* Work Email` with required markers |
| Salesforce buttons | **none clicked**, per the work order |

The 39 auto-fixes matter as a freshness proof in their own right: a populated auto-fix list is the
repo's own signal that the page is running current builder code rather than a stale install.

**Restore.** Lane 1 was returned to the repo copy and re-verified:

```
$ node tools/ts_load_extension.mjs . --port 9222
[load-extension] synced latest code -> C:\projects\titan-ai-extension\artifacts\live-extension (atomic swap, manifest v3.0.200)
[load-extension] Titan AI Studio is loaded AND enabled (id=fdeokilnffjdmkknbldlmdeekbpghgfm).
EXIT=0

live-extension manifest:      3.0.200
live-extension changelog head: 3.0.0     <- repo copy again (package was 3.0.200)
files:                         462
main checkout tracked tree:    clean
```

Lane 2 (9223) was never touched.

**Two side-projects were created by this wave and can be deleted:**
`6aa2fce052c76560d5f8a38d` ("R1 store-pkg smoke", build blocked — see OI-98 notes) and
`6aa2ffb552c76560d5f8a84d` ("Contact Request Form", the successful smoke).

---

## R5 · Store-listing inputs

### Privacy policy — repo file and public gist are the same text

`docs/PRIVACY_POLICY.md` (53 lines, effective 2026-09-02) was compared against the public copy at
<https://gist.github.com/yechielpo-ctrl/e599d43d77043d87052e40909423bc0b>. **They match**: same
effective date, same nine sections in the same order, same wording. The only difference is the
markdown bullet glyph (`-` in the repo, rendered as `*` by the gist), which is not a text difference.

Required coverage:

| Must cover | Covered? | Where |
| --- | --- | --- |
| API-key storage | **Yes**, explicitly | "Data stored locally": *AI provider API keys you enter (OpenAI, Anthropic, Groq, or Google Gemini)* … stored in `chrome.storage.local`, "used solely to call that provider directly and are never sent anywhere else" |
| Salesforce metadata reads | **Yes**, its own section | "Salesforce metadata": reads object/field metadata from the existing FormTitan session, processed locally, sent only to the chosen AI provider on a user-initiated build |
| The Unified host | **Yes, by inclusion** — with one wording nit | "Website access" says the extension runs on `formtitan.com` and `docstitan.com` pages only. The Unified Builder hosts are `dashboard.docstitan.com` / `builder.docstitan.com`, i.e. `docstitan.com` subdomains, matching the manifest's `*.docstitan.com`. Substantively correct; adding "and their subdomains" would make it airtight. |

**`docs/PRIVACY_POLICY.md` was deliberately left unedited.** The policy itself promises updates "at
the same URL", and this wave cannot publish the gist. Editing the repo file alone would *create* the
repo↔gist mismatch that R5 exists to detect. The subdomain wording is therefore flagged, not applied
— it should land as one commit plus one gist update, together.

The policy's "no remote code" claim was spot-checked and holds: no `<script src="http…">` in any
shipped HTML, no dynamic remote-script injection, and no `eval(`/`new Function(` call sites in `src/`
(the only matches are comments in the sandboxed tab renderer describing what its CSP permits).

### Description (3–5 sentences)

> Titan AI Studio turns a plain-English description into a working FormTitan or DocsTitan project —
> pages, forms, fields, validation, show/hide logic and Salesforce mappings — and writes it straight
> into the Titan builder you already use. Describe what you need, review what it proposes, and it
> builds; ask for a change in the next message and it edits the project in place rather than starting
> over. It also migrates a legacy FORM1 form into a modern web project and converts documents into
> Titan templates. You bring your own AI provider key (OpenAI, Anthropic, Groq or Google Gemini); the
> extension talks to that provider directly from your browser and has no server of its own.

### Permission justifications for the dashboard

Short forms of the R2 table, phrased for a reviewer:

- **storage / unlimitedStorage** — keeps your provider key, settings and each project's chat history
  and build plan in local extension storage. Briefs and generated plans routinely run to megabytes,
  which exceeds the default quota, so the unlimited variant is required to avoid truncating a
  project brief.
- **tabs / activeTab** — the extension's panel runs as a content script and the builder logic runs
  in the service worker; these let the two exchange messages with the correct Titan tab, reload the
  tab after a project is saved, and take a screenshot of a page the user explicitly asked to capture.
- **scripting** — injects a small "capture in progress" banner into the tab the user chose to
  capture, so the page is not silently busy.
- **offscreen** — renders a JavaScript-heavy page in an isolated, invisible document to read its
  finished HTML, instead of doing that inside the user's own tab.
- **Host access to formtitan.com / docstitan.com (and subdomains)** — the product surface; the panel
  and the document popup only exist on those pages.
- **Host access to api.openai.com / api.anthropic.com / api.groq.com /
  generativelanguage.googleapis.com** — the four AI providers the user can choose, called directly
  with the user's own key. No other network destination exists.
- **Optional access to all sites** — never granted at install. Requested at the moment the user asks
  to import branding from a site they name, or to capture a form they chose to migrate, and used only
  for that action. Declining leaves every other feature working.

### Screenshots to capture (files only — nothing uploaded)

Store minimum is 1; 4–5 at 1280×800 is the useful set. Both build targets are represented.

| # | Surface | Target | Shot |
| --- | --- | --- | --- |
| 1 | Build panel with a finished build | WEB | Panel open beside the rendered project — the R4 smoke frame is already a good composition: stats row reading `1 page · 28 elements · 6 fields`, the "Built: a form with 6 fields" summary, and the rendered `Get in Touch` form behind it |
| 2 | Conversational edit | WEB | A follow-up message changing the built project, with the edit summary in the chat |
| 3 | Build panel on the Unified Builder | Unified | Panel on `builder.docstitan.com` with the Unified fence line (`<name> · N entities · M issues`) visible |
| 4 | FORM1 → Web migration | WEB | The migration/capture surface mid-convert on a Titan page |
| 5 | DocConv popup | — | `src/client/docgen-popup/popup.html` overlay with a document loaded |

An existing capture for #1 is at
`…/scratchpad/pkg_final.png` (1920×1265) and can be cropped to 1280×800.

---

## Findings — reported, not fixed

Numbered from OI-94 (`OPEN_ITEMS.md` currently ends at OI-93). This wave does not own
`docs/reviews/OPEN_ITEMS.md`, so the auditor should file these there.

### OI-94 · `tools/smoke_v479_readzip.js` cannot run, and never verified the store zip

`open` · found by R1 · **severity: low for the product, high for the release checklist**

Three independent problems, all pre-existing:

1. It is CommonJS (`require`, `__dirname`) with a `.js` extension in a `"type": "module"` package, so
   Node refuses it outright: `ReferenceError: require is not defined in ES module scope`. The tool
   dates from `86c13b2`; `package.json` gained `"type": "module"` later, at `50e0c4d`
   (2.79.678) — so it has been dead since then.
2. It `require`s `../content/shared/zip_utils.js`. The `content/` tree no longer exists; that source
   now lives at `src/client/shared/zip_utils.js`.
3. **It was never a store-package verifier.** It is a `TitanZip.createZip`/`readZip` round-trip unit
   smoke for the FORM1 bundle helper. It contains no reference to `artifacts`, `store-upload` or any
   `.zip` on disk.

Consequence: a release checklist step that reads as "verify the package" verifies nothing, and would
not have failed even if the zip were malformed. R3's package verification here was done by parsing
the central directory instead. Fix is a decision, not a patch: either rename to `.cjs` and repoint it
at `src/client/shared/zip_utils.js` (restoring the unit smoke), or write an actual store-zip
verifier and stop citing this one in release instructions. The checks R3 performed by hand are the
natural specification for the latter.

### OI-95 · Ownership-lint Rule 4 makes a current-version changelog entry impossible

`open` · found by R1 · **severity: this is the release-gate blocker**

`test/ownership_lint_test.mjs:153-170` (Rule 4) greps `*.js`, `*.json` and `*.html` for the current
`manifest.json` version literal and asserts the hit set equals exactly the four sync points. It has
no allowlist. `changelog.json` records a `"version"` per entry by design, so **any** changelog entry
for the shipping version is a fifth hit and fails the rule — and with it `npm test` and
`npm run check:fit`.

This is why the changelog's head entry was still 3.0.0 while the product shipped 3.0.200: the rule
silently converted "changelog the release" into "fail the suite". The two requirements are
individually reasonable and jointly unsatisfiable, so somebody has to choose. Cheapest correct fix is
one line — exclude `changelog.json` from Rule 4's grep (or add it beside the four sync points with a
comment saying it is a historical record, not a sync point), since `check_version_sync.mjs` remains
the real guard against version drift. Out of scope here: this wave owns no files under `test/`.

### OI-96 · Two shipped source files carry a UTF-8 BOM

`open` · found by R1 · **severity: cosmetic**

- `src/client/content-scripts/dashboard_adapter_probe.js` — `EF BB BF` then `(function() {`; a
  declared `content_scripts` entry.
- `src/extension/handlers/dashboard-chat.js` — `EF BB BF` then `import { with…`; imported by
  `plan-chat.js` and `message-router.js`.

Both pass `node --check`, a BOM is legal leading whitespace in JS, and both run in production at
3.0.200 today, so this is not an upload risk. Worth stripping for consistency, since every other text
entry in the package is BOM-free and pure LF. Not a blocker.

### OI-97 · `changelog.json` ships 1.26 MB to every user and is never read

`open` · found by R1 · **severity: low**

`changelog.json` is in `create_store_package.mjs`'s `ALLOWLIST` (and in `ts_load_extension.mjs`'s),
so it ships — 1288 KB, the fourth-largest file in the package. But nothing fetches it:
`chrome.runtime.getURL('changelog.json')` appears nowhere in `src/`, and it is not a
`web_accessible_resource`. The `tg-changelog-*` CSS classes in `build_panel.js:14498+` are reused for
an unrelated modal. R4's smoke could only read it from *inside* the service worker, which is not a
path any product code takes.

So it is inert payload, growing by one entry per release. Either surface it (make it a
`web_accessible_resource` and have the changelog modal read it — the intent the CSS class names
imply), or drop it from the allowlist and keep it a repo-only record. `src/server/llm/retry/README.md`
is a smaller instance of the same "ships for no runtime reason" class.

### OI-98 · A consultation demands a Salesforce owner for a plain form field, ignoring an explicit "no Salesforce"

`open` · found by R1 (lane 1 live, packaged 3.0.200) · **severity: medium — first-run UX**

Reproduced on **two** freshly created WEB projects, with different prompts:

- `6aa2fce052c76560d5f8a38d` — the pilot's `web-text-short` brief.
- `6aa2ffb552c76560d5f8a84d` — the same fields plus the explicit instruction *"Do not use Salesforce.
  Use your best judgement for anything unspecified and do not ask questions."*

Both stalled on the same blocking consultation:

> A few quick questions before I build: 1. Some Salesforce objects/fields your request needs are not
> verified in the connected org. How should we proceed? Requested Salesforce mappings: **Full** —
> which object owns this? Ways to continue: Reconnect or refresh metadata from the correct org; Map
> these to verified existing objects; Switch to UI-only (unbound prototype); Provide the correct API
> names / more info

Two things are wrong. The mapping token is **`Full`** — the first word of the field label "Full
Name", so a plain label appears to have been split into a Salesforce field reference. And the
explicit "do not use Salesforce / do not ask questions" instruction did not suppress it. The build
completes correctly once answered ("UI-only, no Salesforce mapping" → 1 page / 28 elements / 6
fields), so this costs a turn and an interaction rather than the build — but it means the simplest
possible first-run prompt does not build unattended, and it invites a user to answer a question about
a Salesforce object they never asked for.

Not an upload blocker (a human answers it in one message, and the release gate recorded in
`OPEN_ITEMS.md` passed on a richer brief). Worth a wave: the `Full` token points at a specific
tokenisation bug rather than a vague prompt problem.

### Observed but **not** filed: a requirements-gate block on the canary brief

On `6aa2fce052c76560d5f8a38d` the requirements gate refused a build with *"Missing required content,
so nothing was built or saved: • steps: 0 / 1 • Required 1 workflow steps but only 0 present"*, and a
subsequent **Try again** ran a full correction pass ("Correcting the plan in one call:
visual_semantic_family_underuse") and then ended with nothing applied and no error card. That looks
like a gate false-positive on a single-page form, and the pilot's own `web-text-short` scenario
declares `requiredSteps: []`.

It is deliberately **not** filed as a finding, because that turn is confounded: the prompt was sent
twice (the second send landed as the answer to the pending consultation), which is not a flow a user
would produce. It needs one clean single-turn reproduction before anyone spends a wave on it. Noted
here so the observation is not lost.

The recovery machinery itself demonstrably works, which is the release-relevant half: the block
rendered as a recovery card with *Try again / Revise details / Report Bug / Cancel* and a reference
(`bf_mtvw3kmn`), and **Try again** re-entered the correction path.

---

## (f) Should anything stop the upload?

**One item needs a decision before `npm run check:fit` can be green with the changelog entry, and it
is not a product defect.**

| # | Item | Blocks upload? |
| --- | --- | --- |
| 1 | **OI-95** — ownership Rule 4 fails on the R1 changelog entry | **Blocks the green suite, not the package.** The shipped code passes `check:fit` completely (Run A: 577 suites, 0 failures, 18/18 golden masters). The zip is unaffected either way. Three ways out, auditor's call: (a) one-line Rule 4 exclusion for `changelog.json`, then re-run — recommended; (b) ship the package and land the changelog entry separately; (c) drop the R1 entry, which forfeits the store-facing changelog again. |
| 2 | OI-94 — the "package smoke" tool is dead | No. The package was verified directly instead, and the results are in R3. Fix the checklist so it stops citing a tool that cannot run. |
| 3 | OI-98 — Salesforce consultation on a plain field | No. Costs one interaction; the build then completes. Worth a wave soon because it hits the simplest first-run path. |
| 4 | OI-96 — BOM on two files | No. Cosmetic; both parse and run today. |
| 5 | OI-97 — 1.26 MB inert `changelog.json` | No. Wasteful, not harmful. |
| 6 | Privacy-policy subdomain wording | No. Substantively correct as written. Must be changed in the repo **and** the gist together, never one alone. |

Everything R2–R5 was asked to establish is otherwise green: version sync at 3.0.200 across all four
spots; the shipped tree fully passing `check:fit`; every manifest permission traced to the code that
needs it; the dark-launch `useFreshBuildV2` proven unreachable from the UI; a package with no file
outside the allowlist, no `test/`/`tools/`/`.claude/` content, all-forward-slash entry names and no
NUL bytes; and a clean-profile load of that package that mounted the panel and built and saved a real
project before lane 1 was restored.
