const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadApp } = require('./harness/load-app.cjs');

// Rückgängig, Fehler am Feld, Buchung mit Vorlage, Standardzustand der Abschnitte.
const small = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'small.json'), 'utf8'));
const app = () => loadApp({ now: '2026-08-15T10:00:00Z', tz: 'Europe/Berlin', fixture: small() });
const kopie = x => JSON.parse(JSON.stringify(x));
const rueckgaengig = a => { const b = a.el('toast').children.find(c => c.textContent === 'Rückgängig'); assert.ok(b, 'Meldung bietet Rückgängig an'); b.onclick(); };

for (const [k, tab] of [['tx', 'cash'], ['as', 'assets'], ['debts', 'assets'], ['sales', 'tax']]) {
  test(`Löschen (${k}) wirkt sofort, Rückgängig stellt Inhalt und Reihenfolge her`, () => {
    const a = app();
    a.h.setTab(tab); a.render();
    const vorher = kopie(a.h.S()[k]);
    assert.ok(vorher.length > 0, 'Testdaten vorhanden');
    a.evalApp(`del('${k}','${vorher[0].id}')`);
    assert.deepEqual(kopie(a.h.S()[k]), vorher.slice(1));
    rueckgaengig(a);
    assert.deepEqual(kopie(a.h.S()[k]), vorher);
  });
}

test('Neue Position ohne Namen: Fehler steht am Feld, nichts gespeichert', () => {
  const a = app();
  a.h.setTab('assets');
  a.evalApp("formAuf('as')");
  const n = a.h.S().as.length;
  a.evalApp('addAs()');
  assert.equal(a.h.S().as.length, n);
  assert.ok(a.el('an_f') && a.el('an_f').textContent, 'Meldung unter dem Namensfeld');
});

test('Buchung „Jeden Monat“ legt Buchung und verknüpfte Vorlage an', () => {
  const a = app();
  const tx = a.h.S().tx.length, rec = a.h.S().rec.length;
  a.evalApp("bucheTx('2026-08-15','Wohnen',12.5,'Test',true)");
  const s = a.h.S();
  assert.equal(s.tx.length, tx + 1);
  assert.equal(s.rec.length, rec + 1);
  assert.equal(s.tx[tx].r, s.rec[rec].id);
});

test('Selten gebrauchte Abschnitte sind anfangs zu und lassen sich öffnen', () => {
  const a = app();
  a.h.setTab('cash');
  const zustand = () => a.render().match(/data-pk="cash:Wiederkehrend"[\s\S]*?aria-expanded="(\w+)"/)[1];
  assert.equal(zustand(), 'false');
  a.evalApp("tg('cash:Wiederkehrend')");
  assert.equal(zustand(), 'true');
});

for (const menge of [0.1, 0.5]) test(`Verkauf von ${menge}: Rückgängig stellt Position, Verkäufe und Gewinnsumme her`, () => {
  const a = app();
  a.h.setTab('assets'); a.render();
  const bild = () => { const s = kopie(a.h.S()); return { as: s.as, sales: s.sales, real: Math.round((s.real || 0) * 100) }; };
  const vorher = bild(), coin = vorher.as.find(x => x.k === 'crypto');
  a.h.setTrd({ id: coin.id, m: 's' }); a.render();
  for (const [id, v] of [['tq', menge], ['tp2', 30000], ['tf2', 5], ['td2', '2026-08-15']]) a.el(id).value = String(v);
  a.evalApp('doTr()');
  assert.equal(a.h.S().sales.length, vorher.sales.length + 1);
  rueckgaengig(a);
  assert.deepEqual(bild(), vorher);
});

test('Einzelne Buchungen zeigen Cent, glatte Beträge nicht', () => {
  const a = app();
  assert.equal(a.evalApp('eurC(12.5)').replace(/\s/g, ' '), '12,50 €');
  assert.equal(a.evalApp('eurC(900)').replace(/\s/g, ' '), '900 €');
  assert.equal(a.evalApp("eurC(0.999)").replace(/\s/g, ' '), '1 €');
});
