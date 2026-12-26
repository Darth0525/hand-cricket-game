const assert = require('assert');
const { createMatch, clampWickets, tossWins } = require('./game.js');

// same throw = out; different = runs
let m = createMatch({ wickets: 2, firstBat: 'player' });
let e = m.playBall(4, 4);
assert(e.out && m.outs === 1 && m.runs === 0);
e = m.playBall(6, 2);
assert(!e.out && e.runs === 6 && m.runs === 6);

// innings ends when wickets used, target = first score + 1
e = m.playBall(3, 3);
assert.strictEqual(e.next, 'innings-break');
assert.strictEqual(m.target, 7);
assert.strictEqual(m.batting, 'computer');

// chase ends the moment target passed; computer wins
m.playBall(5, 1);            // 5
e = m.playBall(2, 1);        // 7 -> target reached
assert.strictEqual(e.next, 'match-over');
assert.strictEqual(m.result.winner, 'computer');

// chase falls short: first side wins by runs
m = createMatch({ wickets: 1, firstBat: 'computer' });
m.playBall(6, 1); m.playBall(2, 2);        // computer 6, out
m.playBall(3, 1); e = m.playBall(4, 4);    // player 3, out
assert.strictEqual(m.result.winner, 'computer');
assert.strictEqual(m.result.margin, 3);

// tie
m = createMatch({ wickets: 1, firstBat: 'player' });
m.playBall(4, 1); m.playBall(2, 2);
m.playBall(4, 1); e = m.playBall(5, 5);
assert.strictEqual(m.result.by, 'tie');

// wickets clamp
assert.strictEqual(clampWickets(0), 1);
assert.strictEqual(clampWickets(99), 10);
assert.strictEqual(clampWickets(5), 5);

// toss
assert.strictEqual(tossWins('heads', () => 0.1).won, true);
assert.strictEqual(tossWins('heads', () => 0.9).won, false);

// Maths bonus settles at the end of each over (6 balls), rounded up
m = createMatch({ wickets: 1, firstBat: 'player' });
for (let i = 0; i < 5; i++) { m.playBall(1, 2); m.addBonus('player', 0.25); assert.strictEqual(m.endBall().over, null); }
assert.strictEqual(m.snapshot().total, 5);                 // nothing added mid-over
assert.strictEqual(m.snapshot().overBonus, 1.25); assert.strictEqual(m.snapshot().overBall, 5);
m.playBall(2, 1); m.addBonus('player', 0.5);               // 6th ball: 7 runs, 1.75 waiting
let r = m.endBall();
assert.strictEqual(r.next, 'continue');
assert.strictEqual(r.over.reason, 'over'); assert.strictEqual(r.over.over, 1);
assert.strictEqual(r.over.bonus, 2); assert.strictEqual(r.over.bonusRaw, 1.75);
assert.strictEqual(r.over.before, 7); assert.strictEqual(r.over.after, 9);
assert.strictEqual(m.snapshot().total, 9); assert.strictEqual(m.snapshot().overNo, 2); assert.strictEqual(m.snapshot().overBall, 0);
// over 2: a quarter, then out: the part over settles when the innings ends
m.playBall(3, 1); m.addBonus('player', 0.25); assert.strictEqual(m.endBall().over, null);
e = m.playBall(4, 4);
assert.strictEqual(e.next, 'innings-break');
assert.strictEqual(e.over.reason, 'innings'); assert.strictEqual(e.over.bonus, 1);
assert.strictEqual(m.log[0].runs, 10); assert.strictEqual(m.log[0].bonus, 3); assert.strictEqual(m.log[0].total, 13);
assert.strictEqual(m.log[0].overs.length, 2);
assert.strictEqual(m.target, 14);
assert.strictEqual(m.batters[0].bonus, 3);

// Bowling second: runs saved come off at the end of each over
for (let i = 0; i < 6; i++) { m.playBall(1, 2); m.addBonus('player', 0.5); r = m.endBall(); }
assert.strictEqual(r.over.saved, 3); assert.strictEqual(r.over.before, 6); assert.strictEqual(r.over.after, 3);
assert.strictEqual(m.snapshot().needed, 11);
// over 2: the computer passes the target with runs saved waiting: the over ends there
m.playBall(6, 1); m.addBonus('player', 0.5); m.endBall();  // 9, half a run saved waiting
e = m.playBall(5, 1);                                        // 14 reaches the target...
assert.strictEqual(e.next, 'continue');
assert.strictEqual(e.over.reason, 'target'); assert.strictEqual(e.over.saved, 1);
assert.strictEqual(e.over.before, 14); assert.strictEqual(e.over.after, 13);   // ...but 1 saved pulls it back
assert.strictEqual(m.snapshot().needed, 1); assert.strictEqual(m.snapshot().overNo, 3);
e = m.playBall(2, 1);                                        // nothing waiting now: the computer wins
assert.strictEqual(e.next, 'match-over'); assert.strictEqual(m.result.winner, 'computer');

// Bowling second: runs saved are not always enough
m = createMatch({ wickets: 1, firstBat: 'player' });
m.playBall(3, 1); m.playBall(2, 2);                          // player 3, target 4
m.playBall(1, 2); m.addBonus('player', 0.5);                 // computer 1, half a run saved waiting
e = m.playBall(6, 1);                                        // 7: 1 saved still leaves 6
assert.strictEqual(e.over.reason, 'target'); assert.strictEqual(e.over.after, 6);
assert.strictEqual(e.next, 'match-over'); assert.strictEqual(m.result.winner, 'computer');

// Batting second: the over's bonus can win the chase at the end of the over
m = createMatch({ wickets: 1, firstBat: 'computer' });
m.playBall(6, 1); m.playBall(4, 1); m.playBall(3, 3);        // computer 10, target 11
for (let i = 0; i < 5; i++) { m.playBall(1, 2); m.addBonus('player', 0.5); m.endBall(); }   // 5, 2.5 waiting
m.playBall(4, 1); m.addBonus('player', 0.5);                 // 9 on the hands, 3 waiting
r = m.endBall();
assert.strictEqual(r.next, 'match-over'); assert.strictEqual(r.over.bonus, 3); assert.strictEqual(r.over.after, 12);
assert.strictEqual(m.result.winner, 'player'); assert.strictEqual(m.result.mathsSwing, true);

// Batting second: out 2 short, but the over's bonus is added at the end and wins
m = createMatch({ wickets: 1, firstBat: 'computer' });
m.playBall(6, 1); m.playBall(4, 1); m.playBall(3, 3);        // computer 10, target 11
[2, 2, 2, 2, 1].forEach(n => { m.playBall(n, 6); m.addBonus('player', 0.5); m.endBall(); });   // 9, 2.5 waiting
e = m.playBall(4, 4);                                        // out
assert.strictEqual(e.over.reason, 'innings'); assert.strictEqual(e.over.bonus, 3);
assert.strictEqual(e.over.before, 9); assert.strictEqual(e.over.after, 12);
assert.strictEqual(m.result.winner, 'player'); assert.strictEqual(m.result.mathsSwing, true);
const pb = m.batters.filter(b => b.side === 'player')[0];
assert.strictEqual(pb.runs, 9); assert.strictEqual(pb.bonus, 3); assert.strictEqual(pb.out, true);

// no maths: the chase is decided on the hands
m = createMatch({ wickets: 1, firstBat: 'computer' });
m.playBall(3, 1); m.playBall(2, 2);                   // computer 3, target 4
m.playBall(6, 1);                                     // player 6: won
assert.strictEqual(m.result.winner, 'player'); assert.strictEqual(m.result.mathsSwing, false);
assert.strictEqual(m.addBonus('player', 2), 'match-over');
assert.strictEqual(m.scores.player, 6);

// batter index advances on each wicket
m = createMatch({ wickets: 3, firstBat: 'player' });
m.playBall(2, 2); assert.strictEqual(m.current.index, 1);
m.playBall(5, 1); m.playBall(3, 3); assert.strictEqual(m.current.index, 2);
assert.strictEqual(m.batters[1].runs, 5);

// AI levels
const AI = require('./ai.js');
let seq = 0; const rng = () => { seq = (seq * 9301 + 49297) % 233280; return seq / 233280; };
for (const lvl of ['easy', 'medium', 'hard']) for (const role of ['bat', 'bowl']) for (let k = 0; k < 200; k++) {
  const t = AI.choose(lvl, role, [1, 2, 3, 6, 6, 6, 4], rng);
  assert(t >= 1 && t <= 6 && Number.isInteger(t));
}
// hard bowler learns a fixed pattern: player always throws 6 after 6
const hist = []; let hits = 0;
for (let k = 0; k < 120; k++) { hist.push(6); if (k > 20 && AI.choose('hard', 'bowl', hist, rng) === 6) hits++; }
assert(hits > 60, 'hard should catch a repeated throw, got ' + hits);
// hard batter avoids the predicted throw
let clash = 0;
for (let k = 0; k < 200; k++) if (AI.choose('hard', 'bat', hist, rng) === 6) clash++;
assert(clash < 40, 'hard batter should avoid the predicted throw, got ' + clash);

console.log('All game tests passed');
