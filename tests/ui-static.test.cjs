// Statische UI-Prüfungen (Phase 4): Barrierefreiheit, Formulare, Touch-Ziele, Texte, PWA.
// Liest index.html, styles.css und die JS-Dateien als Text. Keine Browser-Abhängigkeit.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const JS_FILES = ['app.js', 'features.js', 'extras.js', 'boost.js'];
const html = read('index.html');
const css = read('styles.css');
const js = JS_FILES.map(read).join('\n');
const all = html + '\n' + js;

// Inhalt eines Elements ohne Tags und ohne ${…}-Ausdrücke
// dynamischer Text (${…}) zählt als Text: Buttons wie <button>${r[0]}</button> sind nicht icon-only
const visibleText = s => s.replace(/<[^>]*>/g, '').trim();

test('viewport-fit=cover und theme-color in Hell und Dunkel', () => {
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /name="theme-color" content="#[0-9a-f]{6}" media="\(prefers-color-scheme: light\)"/);
  assert.match(html, /name="theme-color" content="#[0-9a-f]{6}" media="\(prefers-color-scheme: dark\)"/);
});

test('Icon-Buttons ohne sichtbaren Text haben aria-label oder title', () => {
  const bad = [];
  for (const m of all.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    const text = visibleText(m[2]);
    if (!/[\p{L}\p{N}]/u.test(text) && !/aria-label=|title=/.test(m[1])) bad.push(m[0].slice(0, 90));
  }
  assert.deepEqual(bad, [], 'Icon-Button ohne Namen');
});

test('Eingabefelder haben einen Namen (aria-label, aria-labelledby oder label for)', () => {
  const bad = [];
  for (const m of all.matchAll(/<(input|select|textarea)\b([^>]*?)\/?>/g)) {
    const attrs = m[2];
    if (/type=["']?(hidden)/.test(attrs)) continue;
    if (/aria-label=|aria-labelledby=/.test(attrs)) continue;
    const id = (attrs.match(/\bid=["']?([\w-]+)/) || [])[1];
    if (id && !/\$\{/.test(id) && all.includes('for="' + id + '"')) continue;
    // Auch Eingaben mit ${…} in den Attributen zählen: sie wurden früher übersprungen (Befund U-20, Nachabnahme)
    bad.push(m[0].slice(0, 90));
  }
  assert.deepEqual(bad, [], 'Eingabefeld ohne Namen');
});

test('Navigation als nav mit aria-label, aktiver Eintrag mit aria-current="page"', () => {
  // Phase 2B: Icon-Rail und Tab-Leiste sind eine Navigation (nav), kein tablist mehr
  assert.match(html, /<nav class="tabs" id="tb" aria-label="[^"]+">/);
  assert.match(js, /aria-current="page"/);
});

test('Dialoge mit role=dialog und aria-modal', () => {
  const sheet = (js.match(/<div class="qsh"[^>]*>/) || [''])[0];
  assert.match(sheet, /role="dialog"/);
  assert.match(sheet, /aria-modal="true"/);
});

test('keine dekorativen Fensterpunkte mehr in der Kopfzeile (Distill)', () => {
  const dots = html.match(/<span class="dot"[^>]*>/g) || [];
  assert.equal(dots.length, 0);
});

test('sichtbarer Tastaturfokus ist per CSS definiert', () => {
  assert.match(css, /:focus-visible\{[^}]*outline:/);
});

test('Touch-Ziele: Tab-Schaltflächen mindestens 44 px hoch', () => {
  assert.match(css, /\.tabs button\{[^}]*min-height:44px/);
});

test('Schnellerfassung-Sheet scrollt bei kleinem Display', () => {
  assert.match(css, /\.qsh>div\{[^}]*max-height:[^;]+;[^}]*overflow-y:auto/);
});

test('reduzierte Bewegung ist in CSS abgeschaltet', () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\*\{animation:none!important/);
});

test('Texte: keine englischen Bedienbegriffe im Deutschen Oberfläche', () => {
  // ganze Wörter: Funktionsnamen wie autoRecurring zählen nicht als UI-Text
  const forbidden = /\bRecurring\b|Fuck You|Save changes|\bCancel\b/;
  assert.doesNotMatch(all, forbidden);
});

test('PWA: Manifest mit maskable-Icon und Namen', () => {
  const man = JSON.parse(read('manifest.webmanifest'));
  assert.ok(man.name && man.short_name);
  assert.ok(man.icons.some(i => /maskable/.test(i.purpose || '')), 'kein maskable-Icon');
});

test('Eingabefelder: Schrift mindestens 16 px (kein Zoom in iOS), auch inline', () => {
  assert.match(css, /input,select,textarea\{[^}]*font-size:16px/);
  const small = [];
  for (const m of all.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
    const f = m[0].match(/font-size:\s*(\d+)px/);
    if (f && Number(f[1]) < 16) small.push(m[0].slice(0, 90));
  }
  assert.deepEqual(small, [], 'Eingabefeld unter 16 px');
});

// Seit dem Umbau sind die Flächen selbst mindestens 44 px groß, ohne unsichtbare Erweiterung.
test('Trefferflächen: Kopfzeilen-Icons, Abschnittskopf, Chips und Schaltflächen sind 44 px groß', () => {
  const regel = sel => { const m = css.match(new RegExp('(?:^|\\n|,)' + sel.replace(/[.]/g, '\\.') + '(?:,[^{]*)?\\{([^}]*)\\}')); assert.ok(m, 'Regel fehlt: ' + sel); return m[1]; };
  for (const sel of ['.btn', '.chip', '.pt', '.ac', '.tl', '.rg']) assert.match(regel(sel), /min-height:(4[4-9]|[5-9]\d)px/, sel + ' zu niedrig');
  for (const sel of ['.btn.x', '.pt']) assert.match(regel(sel), /(?:min-)?width:(4[4-9]|[5-9]\d)px/, sel + ' zu schmal');
});

test('Farbpunkte: farbig und aria-hidden, der Name steht in Textfarbe', () => {
  assert.doesNotMatch(js, /■/, 'Schriftzeichen als Marker');
  const pkt = js.match(/<span class="pkt"[^>]*>/g) || [];
  assert.ok(pkt.length >= 3, 'Farbpunkte fehlen');
  assert.ok(pkt.every(p => /aria-hidden="true"/.test(p)), 'Farbpunkt ohne aria-hidden');
});

// Bewegung nur für sich ändernde Inhalte (Design-Hinweis): Endlos läuft im Stylesheet allein der Live-Punkt bei laufender Synchronisierung.
// Offen und hier festgehalten: der SVG-Pulse (ANIM in app.js) auf Endpunkten der Diagramme ist unbegrenzt (ENDKONTROLLE-BERICHT, Teil A3).
test('Bewegung: Endlos-Animationen im Stylesheet nur der Live-Punkt, Badge ohne Animation (Distill)', () => {
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const endlos = rules.filter(m => /animation:[^;}]*infinite/.test(m[2])).map(m => m[1].trim());
  assert.deepEqual(endlos, ['.live.pulse'], 'unbegrenzte Animation außer dem Live-Punkt');
  assert.doesNotMatch(css, /\.badge\{[^}]*animation/, 'Badge: keine Animation');
  assert.doesNotMatch(css, /\.s-crypto\b|\.p\{animation/, 'blinkende Warnungen');
  assert.doesNotMatch(css, /\.bar i::after\{[^}]*animation/, 'Schimmer auf Fortschrittsbalken');
});

test('Bewegung: SVG-Pulse in app.js ist die einzige bekannte unbegrenzte Animation außerhalb des Stylesheets', () => {
  assert.equal((js.match(/repeatCount="indefinite"/g) || []).length, 1, 'eine Stelle (ANIM) erwartet');
});
