// VIEW-side release check (moved from the extension's test/overview_page_test.mjs, wave P1 VIEW CUT, owner 2026-12-07).
// Run from this repo:  node check_view.mjs [--version X.Y.Z]
// The page (index.html) is the public overview; every extension version bump adds ONE release entry here, as the NEWEST entry of #releases-data.
// The expected version is --version, else the manifest of the extension checkout (TITAN_EXT_DIR, default C:/projects/titan-ai-extension).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const PAGE = 'index.html';
const argVersion = process.argv.includes('--version') ? process.argv[process.argv.indexOf('--version') + 1] : '';
const EXT_DIR = process.env.TITAN_EXT_DIR || 'C:/projects/titan-ai-extension';
const EXT_MANIFEST = argVersion ? JSON.stringify({ version: argVersion }) : readFileSync(join(EXT_DIR, 'manifest.json'), 'utf8');
const tests = [];
function test(name, fn) { tests.push([name, fn]); }
function loadDetailsFile() { const sandbox = { window: {} }; vm.runInNewContext(read('coverage_details.js'), sandbox); return sandbox.window.TITAN_COVERAGE_DETAILS; }
const DETAILS_UNIT = 'coverage_details';
const loadDetails = () => loadDetailsFile();

test('C1 the page is MV3-safe: no inline executable script, no inline handlers, its script is a packaged file', () => {
  const page = read(PAGE);
  assert.equal(/<script>/.test(page), false, 'no inline <script>');
  assert.equal(/\son[a-z]+\s*=\s*"/i.test(page), false, 'no inline on* handlers');
  assert.match(page, /<script src="overview\.js"><\/script>/);
  assert.ok(read('overview.js').length > 0);
  assert.equal(/\binnerHTML\b|\beval\(|new Function/.test(read('overview.js')), false, 'no HTML strings or eval in the page script');
});

test('C2 the release list parses and its NEWEST release is the manifest version (each bump adds its entry)', () => {
  const page = read(PAGE);
  const releases = JSON.parse(page.match(/<script type="application\/json" id="releases-data">([\s\S]*?)<\/script>/)[1]);
  const version = JSON.parse(EXT_MANIFEST).version;
  assert.equal(releases[0].v, version, 'add a release entry for ' + version + ' to index.html (this repo) (memory overview-page-update-every-release)');
  releases.forEach((entry) => {
    assert.match(entry.v, /^\d+\.\d+\.\d+$/);
    assert.match(entry.d, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(entry.h && Array.isArray(entry.i) && (entry.i.length || entry.t === 'internal'), 'entry ' + entry.v + ' has a title and notes (only a behind-the-scenes entry may have none)');
    assert.ok(['new', 'improved', 'fixed', 'internal'].indexOf(entry.t) >= 0, 'entry ' + entry.v + ' type');
  });
  assert.match(page, new RegExp('Version <b>' + version.replace(/\./g, '\\.') + '</b>'), 'hero version');
  assert.match(page, new RegExp('Titan AI Studio ' + version.replace(/\./g, '\\.') + ' '), 'footer version');
});

// MINELEDGER1: three more groups split "not covered" for elements (built from samples only / studied but not built / not studied)
const GROUP_KEYS = ['covered', 'planned', 'partly', 'byHand', 'sampleOnly', 'minedNotBuilt', 'notMined'];
const rowTotal = (row) => GROUP_KEYS.reduce((sum, key) => sum + row[key].length, 0);
const EXPECTED_ROWS = { web: 7, nb: 6, f1: 6 };

// A tiny fake DOM, just enough to run overview.js and click the info buttons.
class FakeNode {
  constructor(tag) { this.tag = tag; this.children = []; this.className = ''; this.attrs = {}; this.listeners = {}; this.style = {}; this.own = ''; this.open = false; this.parent = null; }
  appendChild(node) { if (node.isText !== true) node.parent = this; this.children.push(node); return node; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  removeAttribute(name) { delete this.attrs[name]; }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  click() { (this.listeners.click || []).forEach((fn) => fn({ target: this, preventDefault() {} })); }
  focus() { FakeNode.focused = this; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  set textContent(value) { this.children = []; this.own = String(value); }
  get textContent() { return this.own + this.children.map((child) => child.textContent).join(' '); }
  find(predicate, out = []) { this.children.forEach((child) => { if (child.tag && predicate(child)) out.push(child); if (child.find) child.find(predicate, out); }); return out; }
}
function runPage() {
  const ids = {};
  const page = read(PAGE);
  const releasesText = page.match(/<script type="application\/json" id="releases-data">([\s\S]*?)<\/script>/)[1];
  const document = {
    getElementById(id) { if (!ids[id]) { ids[id] = new FakeNode('x'); ids[id].id = id; if (id === 'releases-data') ids[id].own = releasesText; } return ids[id]; },
    createElement: (tag) => new FakeNode(tag),
    createTextNode: (text) => { const node = new FakeNode('#text'); node.isText = true; node.own = text; return node; },
    querySelectorAll: () => []
  };
  const details = loadDetails();
  const sandbox = { window: { TITAN_COVERAGE_DETAILS: details }, document };
  vm.runInNewContext(read('overview.js'), sandbox);
  return { ids, details };
}
const CARD_METERS = { web: 'meters-web', nb: 'meters-nb', f1: 'meters-f1' };

test('D1 the details file is data only, ASCII only, and has one row per overview meter with the four named groups', () => {
  const text = read('coverage_details.js');
  assert.equal(/[^\x00-\x7f]/.test(text), false, 'ASCII only');
  const details = loadDetails();
  Object.keys(EXPECTED_ROWS).forEach((card) => {
    assert.equal(details[card].rows.length, EXPECTED_ROWS[card], card + ' row count');
    assert.ok(details[card].measured, card + ' has a measured date');
    details[card].rows.forEach((row) => {
      assert.ok(row.label && row.hint, 'label and hint');
      GROUP_KEYS.forEach((key) => assert.ok(Array.isArray(row[key]), row.label + ' has ' + key));
      assert.ok(rowTotal(row) > 0 && row.covered.length <= rowTotal(row), row.label);
    });
  });
});

test('D2 every coverage row draws an info button with a screen-reader label, and its "n of m" equals the list lengths', () => {
  const { ids, details } = runPage();
  Object.keys(CARD_METERS).forEach((card) => {
    const meters = ids[CARD_METERS[card]].children;
    assert.equal(meters.length, details[card].rows.length, card + ' meters drawn');
    meters.forEach((li, index) => {
      const row = details[card].rows[index];
      const buttons = li.find((node) => node.tag === 'button');
      assert.equal(buttons.length, 1, row.label + ' has exactly one info button');
      assert.equal(buttons[0].attrs['aria-label'], 'What is covered in ' + row.label);
      assert.equal(buttons[0].type, 'button');
      assert.match(li.textContent, new RegExp(row.covered.length + ' of ' + rowTotal(row)));
    });
  });
});

test('D3 clicking an info button opens the dialog with "Covered (n)" and "Not yet (n)" equal to the lists, plus the measured date', () => {
  const { ids, details } = runPage();
  const dialog = ids['cov-dialog'];
  Object.keys(CARD_METERS).forEach((card) => {
    ids[CARD_METERS[card]].children.forEach((li, index) => {
      const row = details[card].rows[index];
      li.find((node) => node.tag === 'button')[0].click();
      assert.equal(dialog.open, true, row.label + ' opens the dialog');
      const text = ids['cov-dialog-body'].textContent;
      assert.ok(text.indexOf('Covered (' + row.covered.length + ')') >= 0, row.label + ' covered count');
      assert.ok(text.indexOf('Not yet (' + (rowTotal(row) - row.covered.length) + ')') >= 0, row.label + ' not-yet count');
      assert.ok(text.indexOf('measured ' + details[card].measured) >= 0, 'measured date');
      assert.equal(ids['cov-dialog-body'].find((n) => n.tag === 'li').length, row.covered.length + rowTotal(row) - row.covered.length, row.label + ' one item per name');
      if (card === 'f1') assert.ok(text.indexOf('In the new builder (early access): ' + row.newBuilder.covered + ' of ' + row.newBuilder.total) >= 0, 'FORM1 per-row new-builder line');
      ids['cov-dialog-close'].click();
      assert.equal(dialog.open, false, 'Close button closes');
      assert.equal(FakeNode.focused === li.find((node) => node.tag === 'button')[0], true, 'focus returns to the opener');
    });
  });
});

test('D4 Esc (cancel) and an outside click close the dialog; a click inside the dialog does not', () => {
  const { ids, details } = runPage();
  const dialog = ids['cov-dialog'];
  const open = () => ids[CARD_METERS.web].children[0].find((node) => node.tag === 'button')[0].click();
  open();
  let prevented = false;
  dialog.listeners.cancel.forEach((fn) => fn({ preventDefault() { prevented = true; } }));
  assert.equal(prevented && dialog.open === false, true, 'Esc closes');
  open();
  dialog.listeners.click.forEach((fn) => fn({ target: ids['cov-dialog-body'] }));
  assert.equal(dialog.open, true, 'a click inside stays open');
  dialog.listeners.click.forEach((fn) => fn({ target: dialog }));
  assert.equal(dialog.open, false, 'a click on the backdrop closes');
  assert.ok(details.web.rows.length > 0);
});

test('D5 visible names are customer language: no file names, wave codes, keys, brackets or ASCII-unsafe characters', () => {
  const details = loadDetails();
  const names = [];
  Object.keys(details).forEach((card) => details[card].rows.forEach((row) => {
    names.push(row.label, row.hint);
    GROUP_KEYS.forEach((key) => row[key].forEach((name) => names.push(name)));
  }));
  assert.ok(names.length > 500);
  names.forEach((name) => {
    assert.equal(/\.(m?js|json|md|html|css)\b/i.test(name), false, 'file name in "' + name + '"');
    assert.equal(/\b(W|F|OI)\d{2,4}\b|F1FIX|F1MINE|OVINFO|\bwave\b/i.test(name), false, 'wave code in "' + name + '"');
    assert.equal(/[<>[\]{}_]|[a-z][A-Z][a-z]|[a-z]\.[a-z]/.test(name.replace(/YouTube|SmartV|JavaScript|SAP|E-commerce|FormTitan|OneDrive|MailChimp|PowerTable/g, '')), false, 'key-like text in "' + name + '"');
    assert.equal(/^[\x20-\x7e]+$/.test(name), true, 'non-ASCII in "' + name + '"');
  });
});

test('D9 the page script shows the groups of not-yet-built items in customer language', () => {
  assert.match(read('overview.js'), /Studied on the platform, not built yet/);
});

test('D8 the page declares the dialog, loads the data before the page script, and the popup code never builds HTML strings', () => {
  const page = read(PAGE);
  assert.match(page, /<dialog id="cov-dialog" aria-labelledby="cov-dialog-title">/);
  assert.ok(page.indexOf('<script src="coverage_details.js"></script>') > 0 && page.indexOf('coverage_details.js') < page.indexOf('src="overview.js"'), 'data file loads before the page script');
  assert.equal(page.indexOf('knowledge_client'), -1, 'no extension-only script');
  ['cov-web-date', 'cov-nb-date', 'cov-f1-date', 'cov-f1-partial', 'meters-web', 'meters-nb', 'meters-f1', 'cov-dialog-body', 'cov-dialog-close'].forEach((id) => assert.ok(page.indexOf('id="' + id + '"') > 0, id));
  assert.match(page, /#cov-dialog \{[^}]*max-height/, 'the dialog scrolls instead of overflowing small screens');
  assert.match(page, /@media \(prefers-color-scheme: dark\)/, 'dark mode tokens exist (the popup uses only theme variables)');
});


let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log('PASS', name); } catch (error) { failed += 1; console.log('FAIL', name, '\n ', error.message); }
}
console.log(failed ? failed + ' FAILED' : 'ALL ' + tests.length + ' PASS');
process.exit(failed ? 1 : 0);
