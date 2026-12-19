'use strict';
// Vergleichsstand der gerenderten Ansichten (19 Ansichten x 4 Datenstände), seit dem Umbau der Oberfläche (Premium-UI).
// Geprüft wird je Ansicht: HTML ohne Handler-Attribute (Hash), Reihenfolge der Handler (Ereignis, Tag, Funktion, Argumente),
// keine Inline-Handler, jede Funktion ist in ACTS registriert und am Fenster vorhanden.
// Gewollte Änderung an der Oberfläche: UPDATE_SNAPSHOTS=1 node --test tests/handler-aequivalenz.test.cjs, dann den Diff prüfen.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { loadApp } = require('./harness/load-app.cjs');
const { makeExtreme } = require('./fixtures/extreme.cjs');

const DATEI = path.join(__dirname, 'fixtures', 'snapshots', 'handler-alt.json');
const SNAP = JSON.parse(fs.readFileSync(DATEI, 'utf8'));
const fixture = n => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8'));
const FIX = { leer: () => fixture('empty.json'), klein: () => fixture('small.json'), grenzfaelle: () => fixture('edge.json'), extrem: () => makeExtreme() };
const PLATZHALTER = ['$value', '$checked', '$el', '$event'];
const dec = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#96;/g, '`').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strip = h => h.replace(/\son(?:click|change|input)="[^"]*"/g, '').replace(/\sdata-(?:click|change|input)="[^"]*"/g, '').replace(/\sdata-args="[^"]*"/g, '');
const tagOf = (html, pos) => { const i = html.lastIndexOf('<', pos); return (html.slice(i + 1).match(/^[a-zA-Z][\w-]*/) || ['?'])[0]; };
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const NEU = /\sdata-(click|change|input)="([^"]*)"(?: data-args="([^"]*)")?/g;

function rendern(view, fx) {
  // seed: IDs aus uid() beim Laden sind in Altund Neu gleich (Snapshot mit demselben seed erzeugt)
  const app = loadApp({ now: '2026-10-26T10:00:00Z', tz: 'Europe/Berlin', fixture: FIX[fx](), seed: 1234 });
  app.h.setTab(view);
  return { html: app.render(), app };
}

const NEUSCHREIBEN = process.env.UPDATE_SNAPSHOTS === '1';
const neuerStand = {};

test('Snapshot: alle 76 Ansichten x Datenstände sind vorhanden', () => {
  assert.equal(Object.keys(SNAP.views).length, 76);
});

for (const key of Object.keys(SNAP.views)) {
  const [view, fx] = key.split('|');
  test(`Ansicht ${view} mit Daten "${fx}": entspricht dem Vergleichsstand`, () => {
    const { html, app } = rendern(view, fx);
    assert.doesNotMatch(html, /\son(?:click|change|input|keydown|submit|focus|blur|load|error)=/, 'Inline-Handler gerendert');
    const list = [...html.matchAll(NEU)].map(m => [m[1], tagOf(html, m.index), dec(m[2]), m[3] ? JSON.parse(dec(m[3])) : []]);
    const registriert = new Set(Array.from(app.evalApp('[...ACTS]')));
    for (const [, , name, args] of list) {
      assert.ok(registriert.has(name), `${name} nicht in ACTS`);
      assert.equal(app.evalApp(`typeof window[${JSON.stringify(name)}]`), 'function', `${name} ist keine Funktion`);
      for (const a of args) if (typeof a === 'string' && a.startsWith('$')) assert.ok(PLATZHALTER.includes(a), `Platzhalter ${a}`);
    }
    const ist = { hash: sha(strip(html)), list: list.map(e => JSON.stringify(e)) };
    if (NEUSCHREIBEN) { neuerStand[key] = ist; return; }
    assert.deepEqual(ist.list, SNAP.views[key].list, 'Handler unterscheiden sich');
    assert.equal(ist.hash, SNAP.views[key].hash, 'HTML unterscheidet sich vom Vergleichsstand');
  });
}

if (NEUSCHREIBEN) test.after(() => fs.writeFileSync(DATEI, JSON.stringify({ views: neuerStand }, null, 1) + '\n'));
