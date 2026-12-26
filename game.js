// Hand cricket rules engine. No DOM access, so it can be tested in Node.
(function (root) {
  'use strict';

  var MIN_WICKETS = 1, MAX_WICKETS = 10;

  function clampWickets(n) {
    n = Math.round(Number(n)) || MIN_WICKETS;
    return Math.max(MIN_WICKETS, Math.min(MAX_WICKETS, n));
  }

  // Bonus runs come in quarters (a right answer is worth 1/4 run). They are rounded
  // up to whole runs when an over is settled.
  function whole(x) { return Math.ceil(Number(x) - 1e-9) || 0; }

  var BALLS_PER_OVER = 6;

  // sides: 'player' and 'computer'. firstBat: which side bats first.
  // Maths bonus, settled over by over, as in cricket: during an over the batting side can
  // earn bonus runs and the bowling side runs saved, in quarters. At the end of each over
  // (6 balls) both are rounded up to whole runs and settled into the score. An over also
  // ends early when the innings ends, or when the chasing side passes the target while
  // runs saved are waiting (they may pull it back under the target).
  function createMatch(opts) {
    var wickets = clampWickets(opts.wickets);
    var other = { player: 'computer', computer: 'player' };
    var m = {
      wickets: wickets,
      firstBat: opts.firstBat,
      innings: 1,
      batting: opts.firstBat,
      runs: 0,               // runs scored with the hands this innings
      bonus: 0,              // settled bonus runs for the batting side this innings (whole runs)
      saved: 0,              // settled runs saved by the bowling side this innings (whole runs)
      overBonus: 0,          // bonus earned in the over being played (quarters allowed)
      overSaved: 0,          // runs saved in the over being played (quarters allowed)
      overNo: 1,             // the over being played, from 1
      overBall: 0,           // balls bowled in this over, 0 to 6
      overs: [],             // settled overs this innings
      outs: 0,
      balls: 0,
      target: null,          // set when innings 2 starts
      scores: { player: 0, computer: 0 },
      log: [],               // each finished innings: {batting, runs, bonus, saved, total, overs, outs, balls}
      batters: [],           // log of each batter's score: {side, index, runs, balls, bonus, out}
      current: { side: opts.firstBat, index: 0, runs: 0, balls: 0, bonus: 0 },
      finished: false,
      result: null
    };

    function bowling() { return other[m.batting]; }
    function total() { return Math.max(0, m.runs + m.bonus - m.saved); }
    function chaseDone() { return m.innings === 2 && total() >= m.target; }

    // Round up the over's maths and add it to the score. Returns what was settled.
    function settle(reason) {
      var b = whole(m.overBonus), s = whole(m.overSaved), before = total(), rec = null;
      if (m.overBall > 0 || b || s) {
        m.bonus += b; m.saved += s; m.current.bonus += b;
        rec = { innings: m.innings, over: m.overNo, balls: m.overBall, batting: m.batting,
                bonus: b, saved: s, bonusRaw: m.overBonus, savedRaw: m.overSaved,
                before: before, after: total(), reason: reason, target: m.target };
        m.overs.push(rec);
      }
      m.overBonus = 0; m.overSaved = 0; m.overBall = 0; m.overNo++;
      return rec;
    }

    function endBatter(out) {
      m.batters.push({
        side: m.current.side, index: m.current.index,
        runs: m.current.runs, balls: m.current.balls, bonus: m.current.bonus, out: out
      });
    }

    function finishMatch() {
      m.finished = true;
      var firstSide = m.firstBat, secondSide = other[m.firstBat];
      var first = m.scores[firstSide], second = m.scores[secondSide];
      if (second > first) {
        m.result = { winner: secondSide, margin: second - first, by: 'chase',
                     wicketsLeft: m.wickets - m.outs };
      } else if (first > second) {
        m.result = { winner: firstSide, margin: first - second, by: 'runs' };
      } else {
        m.result = { winner: null, margin: 0, by: 'tie' };
      }
      // Who would have won on hand runs alone? Tells the UI when maths made the difference.
      var f = m.log[0].runs, s = m.log[1].runs;
      var plain = s > f ? secondSide : f > s ? firstSide : null;
      m.result.mathsSwing = plain !== m.result.winner;
    }

    function endInnings() {
      var t = total();
      m.log.push({ batting: m.batting, runs: m.runs, bonus: m.bonus, saved: m.saved, total: t,
                   overs: m.overs.slice(), outs: m.outs, balls: m.balls });
      m.scores[m.batting] = t;
      if (m.innings === 1) {
        m.innings = 2;
        m.target = t + 1;
        m.batting = other[m.batting];
        m.runs = 0; m.bonus = 0; m.saved = 0; m.outs = 0; m.balls = 0;
        m.overBonus = 0; m.overSaved = 0; m.overNo = 1; m.overBall = 0; m.overs = [];
        m.current = { side: m.batting, index: 0, runs: 0, balls: 0, bonus: 0 };
        return 'innings-break';
      }
      finishMatch();
      return 'match-over';
    }

    // One ball. batThrow and bowlThrow are integers 1..6 (6 = thumb).
    // ev.over holds an over that this ball settled early (innings end, or the target passed).
    // The normal end of an over is settled by endBall(), after any maths for the ball.
    m.playBall = function (batThrow, bowlThrow) {
      if (m.finished) throw new Error('Match is over');
      var ev = { batThrow: batThrow, bowlThrow: bowlThrow, batting: m.batting,
                 out: false, runs: 0, next: 'continue', over: null };
      m.balls++; m.current.balls++; m.overBall++;
      if (batThrow === bowlThrow) {
        ev.out = true;
        m.outs++;
        if (m.outs >= m.wickets) {
          ev.over = settle('innings');
          endBatter(true);
          ev.next = endInnings();
        } else {
          endBatter(true);
          m.current = { side: m.batting, index: m.outs, runs: 0, balls: 0, bonus: 0 };
        }
      } else {
        ev.runs = batThrow;
        m.runs += batThrow;
        m.current.runs += batThrow;
        if (chaseDone()) {
          // Runs saved this over may pull the score back under the target.
          ev.over = settle(whole(m.overSaved) > 0 ? 'target' : 'innings');
          if (chaseDone()) {
            endBatter(false);
            ev.next = endInnings();
          }
        }
      }
      ev.state = snapshot();
      return ev;
    };

    // Call after each ball (and its maths). At the sixth ball the over is settled.
    // Returns { over: settled over or null, next: 'continue' | 'match-over' }.
    m.endBall = function () {
      if (m.finished || m.overBall < BALLS_PER_OVER) return { over: null, next: m.finished ? 'match-over' : 'continue' };
      var rec = settle('over');
      if (chaseDone()) {
        endBatter(false);
        return { over: rec, next: endInnings() };
      }
      return { over: rec, next: 'continue' };
    };

    // Maths bonus earned by `side` (whole runs or quarters) in the over being played.
    // The batting side gets bonus runs; the bowling side gets runs saved.
    m.addBonus = function (side, n) {
      if (m.finished) return 'match-over';
      n = Math.max(0, Math.round(Number(n) * 4) / 4 || 0);
      if (side === m.batting) m.overBonus += n;
      else m.overSaved += n;
      return 'continue';
    };
    // Batters still at the crease when the match ends (not out) are added to the log.
    m.allBatters = function () {
      var list = m.batters.slice();
      if (m.finished) return list;
      return list.concat([{ side: m.current.side, index: m.current.index, runs: m.current.runs,
                            balls: m.current.balls, bonus: m.current.bonus, out: false }]);
    };

    function snapshot() {
      return { innings: m.innings, batting: m.batting, runs: m.runs, bonus: m.bonus, saved: m.saved,
               overBonus: m.overBonus, overSaved: m.overSaved, overNo: m.overNo, overBall: m.overBall,
               total: total(), outs: m.outs, wicketsLeft: m.wickets - m.outs, target: m.target,
               needed: m.target === null ? null : Math.max(0, m.target - total()),
               scores: { player: m.scores.player, computer: m.scores.computer },
               finished: m.finished, result: m.result };
    }
    m.snapshot = snapshot;
    m.bowling = bowling;
    return m;
  }

  // Coin toss: returns true when the player's call wins.
  function tossWins(call, rng) {
    var flip = (rng || Math.random)() < 0.5 ? 'heads' : 'tails';
    return { flip: flip, won: flip === call };
  }

  var api = { createMatch: createMatch, tossWins: tossWins, clampWickets: clampWickets, whole: whole,
              BALLS_PER_OVER: BALLS_PER_OVER, MIN_WICKETS: MIN_WICKETS, MAX_WICKETS: MAX_WICKETS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HandCricket = api;
})(this);
