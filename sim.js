// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Jean-Francois Brisson (Spark AI NLP)
//
// Autonomous holographic membrane simulation core.
// Classical toy simulation only. "Membrane", "healer", "crystallize" are
// metaphors for measured laws in the companion membrane repos; this file
// makes no claim about nature, brains, quantum mechanics, or living systems.
//
// Measured laws this toy visualizes (see README for repo citations):
//  - Observer + calibrator + healer triad: 3.546 together vs 1.466 sum of parts
//  - ~22% self-knowing crystallizes the whole (sharp threshold in the toy)
//  - Common-mode order is perfectly ordered, perfectly wrong (H=0, err 1.532)
//  - Symmetry autocorrection primitives: 10/10 frozen claims on a fresh testbed
//    (anchor floor in every unit's own update, disagreement down-weighting,
//     trusted anchor not pulled and not voted on)
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var LOOP_SECONDS = 60;

  function wrap(a) {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  }

  // Deterministic seeded RNG so the fan loop and headless tests reproduce.
  function mulberry32(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Autonomous director: a 60 s loopable timeline. No input needed.
  // t in seconds (any value; wraps). Returns the regime for that moment.
  function directorAt(t) {
    var x = ((t % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
    if (x < 10) {
      return { phase: 'common', t: x, rho: 1.0, selfKnowing: 0.06,
               triad: { observer: false, calibrator: false, healer: false },
               destruction: 0 };
    }
    if (x < 18) {
      // Triad arrives scattered; self-knowing rises toward the threshold.
      var f = (x - 10) / 8;
      return { phase: 'arrival', t: x, rho: 1.0 - 0.55 * f,
               selfKnowing: 0.06 + 0.16 * f,
               triad: { observer: true, calibrator: true, healer: true },
               destruction: 0 };
    }
    if (x < 38) {
      return { phase: 'crystallize', t: x, rho: 0.35, selfKnowing: 0.26,
               triad: { observer: true, calibrator: true, healer: true },
               destruction: 0 };
    }
    if (x < 46) {
      // Holographic fragment test: half the pattern dims, then recreates.
      var d = Math.sin(((x - 38) / 8) * Math.PI); // 0 -> 1 -> 0
      return { phase: 'fragment', t: x, rho: 0.25, selfKnowing: 0.26,
               triad: { observer: true, calibrator: true, healer: true },
               destruction: 0.55 * d };
    }
    if (x < 54) {
      return { phase: 'hold', t: x, rho: 0.2, selfKnowing: 0.26,
               triad: { observer: true, calibrator: true, healer: true },
               destruction: 0 };
    }
    // Gentle reset: common-mode bias returns so the loop can restart.
    var r = (x - 54) / 6;
    return { phase: 'reset', t: x, rho: 0.2 + 0.8 * r,
             selfKnowing: 0.26 - 0.2 * r,
             triad: { observer: r < 0.5, calibrator: r < 0.5, healer: r < 0.5 },
             destruction: 0 };
  }

  function createSim(opts) {
    opts = opts || {};
    var n = opts.n || 220;
    var seed = opts.seed == null ? 20261217 : opts.seed;
    var rng = mulberry32(seed);
    var bias = opts.bias == null ? 1.2 : opts.bias; // common-mode trauma target
    var agents = [];
    var i, j;
    for (i = 0; i < n; i++) {
      // Uniform-ish disc distribution (golden-angle spiral + jitter).
      var frac = (i + 0.5) / n;
      var rad = Math.sqrt(frac) * 0.92;
      var ang = i * 2.399963 + (rng() - 0.5) * 0.35;
      agents.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad,
        theta: bias + (rng() - 0.5) * 0.22, // ordered around the wrong value
        selfKnowing: false,
        dim: 0,
        neighbours: []
      });
    }
    // k nearest neighbours, precomputed once.
    for (i = 0; i < n; i++) {
      var dists = [];
      for (j = 0; j < n; j++) {
        if (j === i) continue;
        var dx = agents[i].x - agents[j].x;
        var dy = agents[i].y - agents[j].y;
        dists.push([dx * dx + dy * dy, j]);
      }
      dists.sort(function (a, b) { return a[0] - b[0]; });
      agents[i].neighbours = dists.slice(0, 6).map(function (d) { return d[1]; });
    }
    // Deterministic activation order for self-knowing (scattered, not frontier).
    var order = agents.map(function (_, k) { return k; });
    for (i = n - 1; i > 0; i--) {
      j = Math.floor(rng() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    return {
      agents: agents, n: n, bias: bias, tick: 0, order: order,
      triadPos: {
        observer: { x: 0, y: -0.55 },
        calibrator: { x: -0.55, y: 0.4 },
        healer: { x: 0.55, y: 0.4 }
      }
    };
  }

  function setSelfKnowing(sim, fraction) {
    var target = Math.round(fraction * sim.n);
    for (var k = 0; k < sim.n; k++) {
      sim.agents[sim.order[k]].selfKnowing = k < target;
    }
  }

  function moveTriad(sim, t) {
    // Slow autonomous patrols (Lissajous), scattered so nucleation is spread.
    sim.triadPos.observer.x = 0.62 * Math.sin(t * 0.11);
    sim.triadPos.observer.y = 0.62 * Math.cos(t * 0.083);
    sim.triadPos.calibrator.x = 0.66 * Math.sin(t * 0.071 + 2.1);
    sim.triadPos.calibrator.y = 0.66 * Math.sin(t * 0.097 + 0.7);
    sim.triadPos.healer.x = 0.66 * Math.cos(t * 0.061 + 4.0);
    sim.triadPos.healer.y = 0.66 * Math.sin(t * 0.113 + 2.9);
  }

  function proximity(agent, pos, radius) {
    var dx = agent.x - pos.x, dy = agent.y - pos.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    return Math.max(0, 1 - d / radius);
  }

  // One tick. regime: directorAt() output or a manual override for tests:
  // { rho, selfKnowing, triad:{observer,calibrator,healer}, destruction }
  function step(sim, regime, tSeconds) {
    var agents = sim.agents;
    setSelfKnowing(sim, regime.selfKnowing);
    if (tSeconds != null) moveTriad(sim, tSeconds);

    // Local means first (disagreement autocorrection needs them).
    var localMean = new Array(sim.n);
    var i, j;
    for (i = 0; i < sim.n; i++) {
      var s = 0, c = 0;
      for (j = 0; j < agents[i].neighbours.length; j++) {
        var th = agents[agents[i].neighbours[j]].theta;
        s += Math.sin(th); c += Math.cos(th);
      }
      localMean[i] = Math.atan2(s, c);
    }

    var next = new Array(sim.n);
    for (i = 0; i < sim.n; i++) {
      var a = agents[i];
      var dTheta = 0;

      // Common-mode shared correction: pulls everyone toward the shared
      // (wrong) bias. Strength = rho. This is what makes order != truth.
      var rhoEff = regime.rho;
      var pCal = regime.triad.calibrator
        ? proximity(a, sim.triadPos.calibrator, 0.85) : 0;
      // Calibrator breaks the shared channel locally (independence repair).
      rhoEff *= (1 - 0.85 * pCal);
      // Disagreement autocorrection: a unit that strongly disagrees with its
      // neighbourhood down-weights the shared pull in its own update.
      var disagreement = Math.abs(wrap(a.theta - localMean[i]));
      var sharedWeight = 1 / (1 + 6 * disagreement * disagreement);
      dTheta += 0.006 * rhoEff * sharedWeight * wrap(sim.bias - a.theta);

      // Neighbour coupling: coherence spreads locally.
      dTheta += 0.004 * wrap(localMean[i] - a.theta);

      // Anchor floor: a self-knowing unit carries a trusted anchor (healthy
      // pattern 0) inside its own update. Not pulled, not voted on.
      if (a.selfKnowing) {
        dTheta += 0.024 * wrap(0 - a.theta);
      }

      // Healer pulls toward the healthy pattern nearby. Observer alone does
      // exactly nothing; with calibrator + healer present the triad boost
      // encodes the measured superadditivity (3.546 vs 1.466 sum).
      if (regime.triad.healer) {
        var pHeal = proximity(a, sim.triadPos.healer, 0.85);
        var triadBoost = (regime.triad.observer && regime.triad.calibrator)
          ? 2.4 : 1.0;
        dTheta += 0.030 * triadBoost * pHeal * wrap(0 - a.theta);
      }

      // Crystallized neighbours nucleate repair (scattered nucleation).
      var cryst = 0;
      for (j = 0; j < a.neighbours.length; j++) {
        if (Math.abs(wrap(agents[a.neighbours[j]].theta)) < 0.15) cryst++;
      }
      if (cryst > 0) {
        dTheta += 0.020 * (cryst / a.neighbours.length) * wrap(0 - a.theta);
      }

      next[i] = a.theta + dTheta;
      // Fragment dimming is visual only; the pattern itself is retained.
      a.dim = regime.destruction && (i % 2 === 0) ? regime.destruction : 0;
    }
    for (i = 0; i < sim.n; i++) agents[i].theta = wrap(next[i]);
    sim.tick++;
  }

  function metrics(sim) {
    var err = 0, s = 0, c = 0, cryst = 0, knowing = 0;
    for (var i = 0; i < sim.n; i++) {
      var th = sim.agents[i].theta;
      var e = Math.abs(wrap(th));
      err += e;
      s += Math.sin(th); c += Math.cos(th);
      if (e < 0.15) cryst++;
      if (sim.agents[i].selfKnowing) knowing++;
    }
    return {
      meanErr: err / sim.n,
      orderR: Math.sqrt(s * s + c * c) / sim.n, // 1 = perfectly ordered
      crystallized: cryst / sim.n,
      selfKnowing: knowing / sim.n
    };
  }

  var api = {
    LOOP_SECONDS: LOOP_SECONDS,
    wrap: wrap,
    mulberry32: mulberry32,
    directorAt: directorAt,
    createSim: createSim,
    step: step,
    metrics: metrics
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MembraneSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
