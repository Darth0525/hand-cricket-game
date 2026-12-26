// Local records, kept in this browser on this device.
(function (root) {
  'use strict';
  var KEY = 'handcricket.records.v1', NAME_KEY = 'handcricket.name', TOP_KEY = 'handcricket.top.v1', BONUS_KEY = 'handcricket.topbonus.v1',
      SET_KEY = 'handcricket.settings.v1', MAX = 200, TOP_MAX = 10;
  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  var api = {
    list: function () { var r = read(KEY, []); return Array.isArray(r) ? r : []; },
    add: function (rec) { var r = api.list(); r.unshift(rec); if (r.length > MAX) r.length = MAX; return write(KEY, r); },
    clear: function () { return write(KEY, []); },
    summary: function () {
      var r = api.list(), s = { played: r.length, won: 0, lost: 0, tied: 0, best: 0 };
      r.forEach(function (m) {
        if (m.result === 'won') s.won++; else if (m.result === 'lost') s.lost++; else s.tied++;
        if (m.playerScore > s.best) s.best = m.playerScore;
      });
      return s;
    },
    // Top individual scores. Returns the rank (1..10) the entry landed at, or 0.
    // Scores saved before 0.5.9 included the maths bonus; take it out once and re-sort.
    top: function () {
      var r = read(TOP_KEY, []); if (!Array.isArray(r)) return [];
      var changed = false;
      r.forEach(function (x) { if (!x.pure) { x.runs = Math.max(0, x.runs - (x.bonus || 0)); x.pure = true; changed = true; } });
      if (changed) { r.sort(function (a, b) { return b.runs - a.runs || a.balls - b.balls || (a.date < b.date ? -1 : 1); }); write(TOP_KEY, r); }
      return r;
    },
    addTop: function (entry) {
      var r = api.top(); entry.id = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      entry.pure = true; r.push(entry);
      r.sort(function (a, b) { return b.runs - a.runs || a.balls - b.balls || (a.date < b.date ? -1 : 1); });
      r = r.slice(0, TOP_MAX); write(TOP_KEY, r);
      for (var i = 0; i < r.length; i++) if (r[i].id === entry.id) return i + 1;
      return 0;
    },
    // Highest maths bonus in a match (bonus runs batting + runs saved bowling). Returns rank or 0.
    topBonus: function () { var r = read(BONUS_KEY, []); return Array.isArray(r) ? r : []; },
    addTopBonus: function (entry) {
      var r = api.topBonus(); entry.id = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      r.push(entry);
      r.sort(function (a, b) { return b.bonus - a.bonus || (b.right || 0) - (a.right || 0) || (a.date < b.date ? -1 : 1); });
      r = r.slice(0, TOP_MAX); write(BONUS_KEY, r);
      for (var i = 0; i < r.length; i++) if (r[i].id === entry.id) return i + 1;
      return 0;
    },
    clearTop: function () { write(BONUS_KEY, []); return write(TOP_KEY, []); },
    settings: function (fallback) { var v = read(SET_KEY, null); return v && typeof v === 'object' ? Object.assign({}, fallback, v) : fallback; },
    saveSettings: function (v) { write(SET_KEY, v); },
    getName: function () { return read(NAME_KEY, 'Player'); },
    setName: function (n) { write(NAME_KEY, n); }
  };
  root.HandCricketStore = api;
})(this);
