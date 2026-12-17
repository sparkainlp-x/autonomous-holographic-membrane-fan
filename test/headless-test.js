// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Jean-Francois Brisson (Spark AI NLP)
// Headless logic test: node test/headless-test.js
'use strict';
const assert = require('assert');
const S = require('../sim.js');

function run(regime, ticks, seed) {
  const sim = S.createSim({ seed: seed == null ? 20261217 : seed });
  for (let k = 0; k < ticks; k++) S.step(sim, regime, k / 60);
  return S.metrics(sim);
}

const none = { observer: false, calibrator: false, healer: false };
const all = { observer: true, calibrator: true, healer: true };

// 1. Common-mode alone: perfectly ordered, perfectly wrong.
const common = run({ rho: 1, selfKnowing: 0.06, triad: none, destruction: 0 }, 900);
console.log('common-mode   ', common);
assert(common.meanErr > 0.8, 'common-mode error must persist');
assert(common.orderR > 0.9, 'common-mode must stay ordered');
assert(common.crystallized < 0.1, 'common-mode must not crystallize');

// 2. Observer alone does (almost) nothing.
const observer = run(
  { rho: 1, selfKnowing: 0.06, triad: { observer: true, calibrator: false, healer: false }, destruction: 0 },
  900);
console.log('observer alone', observer);
assert(Math.abs(observer.meanErr - common.meanErr) < 0.05,
  'observer alone must not repair');

// 3. Full autonomous director loop crystallizes before the fragment phase.
const sim = S.createSim({});
let at38 = null;
for (let k = 0; k < 60 * 60; k++) {
  const t = k / 60;
  S.step(sim, S.directorAt(t), t);
  if (Math.abs(t - 38) < 1 / 120) at38 = S.metrics(sim);
}
console.log('autonomous @38s', at38);
assert(at38 && at38.crystallized > 0.85,
  'autonomous run must crystallize >85% by 38s, got ' + (at38 && at38.crystallized));
assert(at38.meanErr < 0.15, 'autonomous mean error must fall below 0.15');

// 4. Director loops and phases are in order.
assert.strictEqual(S.directorAt(0).phase, 'common');
assert.strictEqual(S.directorAt(60).phase, 'common');
assert.strictEqual(S.directorAt(120 + 25).phase, 'crystallize');
assert.strictEqual(S.LOOP_SECONDS, 60);

// 5. Determinism: same seed, same outcome.
const a = run({ rho: 0.35, selfKnowing: 0.26, triad: all, destruction: 0 }, 600);
const b = run({ rho: 0.35, selfKnowing: 0.26, triad: all, destruction: 0 }, 600);
assert.strictEqual(a.meanErr, b.meanErr);
console.log('triad regime  ', a);
assert(a.crystallized > 0.5, 'triad regime must crystallize majority');

console.log('ALL HEADLESS TESTS PASS');
