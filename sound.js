// Small sounds made in the browser. No audio files.
(function (root) {
  'use strict';
  var ctx = null, muted = false;
  try { muted = localStorage.getItem('handcricket.muted') === '1'; } catch (e) {}
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol, slideTo) {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var S = {
    tick: function (n) { tone(n === 3 ? 880 : 520, 0, 0.12, 'square', 0.08); },
    reveal: function () { tone(220, 0, 0.12, 'triangle', 0.2, 120); },
    runs: function (n) { for (var i = 0; i < Math.min(n, 5); i++) tone(520 + i * 90, i * 0.06, 0.12, 'triangle', 0.14); },
    six: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.22, 'triangle', 0.16); }); },
    out: function () { tone(400, 0, 0.5, 'sawtooth', 0.12, 90); },
    right: function () { tone(880, 0, 0.1, 'sine', 0.2); tone(1320, 0.09, 0.2, 'sine', 0.2); },
    wrong: function () { tone(300, 0, 0.18, 'square', 0.07); },
    flip: function () { [1568, 2093, 1760, 2349].forEach(function (f, i) { tone(f, i * 0.05, 0.09, 'triangle', 0.07); }); },
    land: function () { tone(1318, 0, 0.08, 'triangle', 0.1); tone(988, 0.07, 0.16, 'triangle', 0.09); },
    win: function () { [523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.2, 'triangle', 0.16); }); },
    lose: function () { [392, 349, 330, 262].forEach(function (f, i) { tone(f, i * 0.16, 0.24, 'triangle', 0.12); }); },
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = m; try { localStorage.setItem('handcricket.muted', m ? '1' : '0'); } catch (e) {} },
    unlock: function () { ac(); }
  };
  root.HandCricketSound = S;
})(this);
