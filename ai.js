// Computer player. The computer always picks before seeing your throw.
// Easy: random. Medium: guesses your favourite throw half the time.
// Hard ("Mind Reader"): learns what you throw after your last one or two throws, and uses it 70% of the time.
(function (root) {
  'use strict';
  var LEVELS = {
    easy:   { label: 'Easy',   trust: 0 },
    medium: { label: 'Medium', trust: 0.5 },
    hard:   { label: 'Hard',   trust: 0.7 }
  };
  function randomThrow(rng) { return 1 + Math.floor(rng() * 6); }
  function topOf(counts) {
    var best = 0, bestN = 0;
    for (var n = 1; n <= 6; n++) if ((counts[n] || 0) > bestN) { bestN = counts[n]; best = n; }
    return bestN > 0 ? best : 0;
  }
  function favourite(history) {
    var c = {}; history.forEach(function (t) { c[t] = (c[t] || 0) + 1; }); return topOf(c);
  }
  // What usually comes after the same last k throws?
  function afterPattern(history, k) {
    if (history.length <= k) return 0;
    var key = history.slice(-k).join(','), c = {}, seen = 0;
    for (var i = k; i < history.length; i++) {
      if (history.slice(i - k, i).join(',') === key) { c[history[i]] = (c[history[i]] || 0) + 1; seen++; }
    }
    return seen >= 2 ? topOf(c) : 0;
  }
  function predict(level, history) {
    if (!history.length) return 0;
    if (level === 'medium') return favourite(history);
    return afterPattern(history, 2) || afterPattern(history, 1) || favourite(history);
  }
  // Batting: stay away from the guessed throw, leaning toward big scores.
  function avoid(guess, rng) {
    var opts = [], total = 0;
    for (var n = 1; n <= 6; n++) if (n !== guess) { opts.push(n); total += n + 2; }
    var r = rng() * total;
    for (var i = 0; i < opts.length; i++) { r -= opts[i] + 2; if (r <= 0) return opts[i]; }
    return opts[opts.length - 1];
  }
  // role: the computer's role, 'bat' or 'bowl'. history: your earlier throws this match.
  function choose(level, role, history, rng) {
    rng = rng || Math.random;
    var L = LEVELS[level] || LEVELS.easy;
    if (!L.trust || rng() >= L.trust) return randomThrow(rng);
    var guess = predict(level, history || []);
    if (!guess) return randomThrow(rng);
    return role === 'bowl' ? guess : avoid(guess, rng);
  }
  var api = { choose: choose, randomThrow: randomThrow, LEVELS: LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HandCricketAI = api;
})(this);
