// Daueranzeige im Konsolenabschluss: Rundung darf keine 60 Sekunden übrig lassen.
//
// Aufruf: node --test test/dauer_text.test.js

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const HIER = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(HIER, '..', 'public', 'app.js'), 'utf8');
const QUELLE = APP.match(/function dauerText\(ms\) \{[\s\S]*?\n\}/);
assert.ok(QUELLE, 'dauerText steht in public/app.js');

const dauerText = new Function(`${QUELLE[0]}; return dauerText;`)();

test('dauerText: Millisekunden, Sekunden und Minuten', () => {
  assert.equal(dauerText(0), '0 ms');
  assert.equal(dauerText(987), '987 ms');
  assert.equal(dauerText(1500), '1,5 s');
  assert.equal(dauerText(60000), '1 min 0 s');
  assert.equal(dauerText(123456), '2 min 3 s');
});

test('dauerText: gerundete Restsekunden werden zur vollen Minute', () => {
  assert.equal(dauerText(119700), '2 min 0 s', '119,7 s sind 2 Minuten, nicht 1 min 60 s');
  assert.equal(dauerText(59999), '1 min 0 s', '59,999 s sind eine Minute, nicht 60,0 s');
  assert.equal(dauerText(599600), '10 min 0 s');
});

test('dauerText: negative Dauer bleibt bei 0', () => {
  assert.equal(dauerText(-500), '0 ms');
});
