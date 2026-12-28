# Hand Cricket: product requirements (PRD)

**Covers:** version 0.5.9 · **Updated:** 26 December 2026 · **Status:** v0.5 is built; a play-test is next

Hand Cricket is a browser game of the playground hand game, played against the computer. Each ball, both players throw 1 to 6 on a count of 1, 2, 3: different throws score runs for the batter, and the same throw is out. An optional maths bonus asks the player to add each ball's runs to the score, and pays in bonus runs. The game runs from one folder, with no install, no server and no account.

Version 0.5 is the "simpler and prettier" release. It adds Quick Play, a short setup, a play screen with only the hands, the score and the throws, a maths bonus settled at the end of every over, a cartoon coin toss, and short top lists that fit on one screen. Next come a play-test with a young player, then an Auto level in v0.6, then online play.

## Contents

- [Problem and why now](#problem-and-why-now)
- [Users and personas](#users-and-personas)
- [Goals, non-goals and success metrics](#goals-non-goals-and-success-metrics)
- [Baseline: v0.4.7, before this release](#baseline-v047-before-this-release)
- [Requirements for v0.5](#requirements-for-v05)
- [What v0.5 delivers](#what-v05-delivers)
- [Design details](#design-details)
- [How the computer levels work](#how-the-computer-levels-work)
- [Prioritising the backlog](#prioritising-the-backlog)
- [Roadmap: now, next, later](#roadmap-now-next-later)
- [Risks, assumptions and open questions](#risks-assumptions-and-open-questions)
- [Play-test plan](#play-test-plan)
- [Running the game](#running-the-game)
- [Releasing the game](#releasing-the-game)

## Problem and why now

Hand cricket is usually played face to face, so there is no way to play it alone or across distance. The goal is a game to play any time, alone or with someone far away, that also quietly practises mental addition.

The game grew fast: six releases after 0.1.0 added computer levels, Quick Maths, batter names, records and sounds. The question "is this getting overwhelming?" was the signal to stop adding and decide what matters. Version 0.5 answers it by cutting what a player sees before the first ball.

## Users and personas

| Persona | Who | Wants | Watch out for |
| --- | --- | --- | --- |
| The young player (primary) | Anyone aged 8 or older, the main player | Fast fun, winning sometimes, big clear hands | Long setup screens, reading heavy text, losing every game |
| The owner | The person building the game, who knows it well | A polished game to share, and a way to learn product skills | Building features nobody else asked for |
| The opponent at a distance | A friend playing online (phase 3) | Playing together from two places | Lag, account sign-ups, safety for young players |

The young player is the **primary persona**: if a choice helps the owner but confuses the young player, the young player wins. The game targets **ages 8 and up**: players who read short words and can add a one-digit number to a two-digit score.

## Goals, non-goals and success metrics

**Goals**

1. A young player can start and finish a match on their own, without help.
2. The play screen stays simple: hands, score and throw buttons, with everything else behind a menu or a question mark.
3. The game feels fair: tough on Hard, but beatable.
4. Quick Maths builds adding skills and pays off in bonus runs, without slowing the game down.
5. Cartoon hands animate well enough that the owner is happy to share the game.
6. Two people can play each other from two places (phase 3).

**Non-goals for now**

- Multiplayer with strangers, chat or accounts.
- Commentary, tournaments or team modes.
- An app store release.

**Success metrics**

| Metric | Target | How we measure it |
| --- | --- | --- |
| Time from home screen to first ball | Under 10 seconds with Quick Play | Stopwatch during the play-test |
| Matches finished without asking for help | 3 of 3 in the play-test | Watch the player |
| Win rate against Hard, for a practised player | 30% to 50% | Match Records screen after 10 games |
| Matches played in the week after the play-test | 5 or more, unprompted | Match Records screen |
| Quick Maths answers correct | Rising week over week | Sums right on the result screen and in Match Records |

## Baseline: v0.4.7, before this release

Version 0.4.7 (20 Dec 2026) was a complete single-player game that ran in a browser from one folder, with no server.

| Area | What existed |
| --- | --- |
| Match | Setup, 1 to 10 wickets (1 by default since 0.4.6), coin toss, auto 1-2-3 count, two innings with a chase, result screen |
| Opponent | Computer at Easy (random), Medium (guesses your favourite) and Hard (learns your patterns) |
| Learning | Quick Maths: type your new score in 10, 7, 5 or 3 seconds for +1 run |
| Personal touch | Batter names per wicket, Top Scores, Match Records, setup remembers the last choices |
| Feel | Cartoon hand pictures (since 0.4.2) tilted toward each other, shake and reveal animation, sounds with mute, confetti for sixes and wins |
| Help | Rules of Play screen, also reachable mid-match |
| Fit | Phones, tablets and laptops, upright or sideways |

The setup screen held six decisions before the first ball: wickets, names, level, Quick Maths, its timer and the toss. That was the main source of "overwhelming". Quick Maths also drew its own number pad over the play screen.

## Requirements for v0.5

Priorities use MoSCoW: Must, Should, Could and Won't (this release).

| ID | User story | Priority | Done when |
| --- | --- | --- | --- |
| R1 | As a young player, I want a Quick Play button so I can start a match in one tap | Must | Home to first ball in under 10 seconds, using the last settings |
| R2 | As a young player, I want setup to ask only my name, wickets, the opposition country and whether to play for maths bonus runs, so I can start fast | Must | Wickets default to 1. A Maths bonus tick box, on by default, shows a short explanation and the time per sum when ticked. Level and batter names have defaults, and sit under "More options" and in the menu |
| R3 | As a young player, I want a play screen with only the hands, the score and the throw buttons, so it's easy to use | Must | Rules sit behind a ? button; settings, sound, records and quit sit behind a menu button |
| R4 | As the owner, I want good cartoon hands that animate each throw so I'm proud to share the game | Should | 7 poses (a fist plus 1 to 6) in one cartoon style, a shake-then-reveal animation, both players facing each other, and the owner approves them |
| R5 | As a young player, I want to pick the country I play against, so the computer has real cricketers' names | Should | Setup offers India, Australia and England. The computer bats and bowls as that team's players: India (Kohli, Bumrah), Australia (Smith, Starc), England (Root, Archer). Difficulty is a separate choice |
| R6 | As a player, I want Quick Maths in a panel at the bottom of the screen, typed with my own keyboard | Should | The game draws no number pad; a laptop uses its keyboard and a phone opens its own number keyboard. The hands stay in view, and the throw buttons hide while a sum is up. Time per sum is 10 seconds by default and can be set from 3 to 20 |
| R7 | As a player, I want bonus runs for every right maths answer, and more for quick ones | Should | ¼ run per right answer, ½ if answered in the first half of the timer. At the end of every over (6 balls) they are rounded up and settled: added to my score when batting, taken off the computer's as runs saved when bowling |
| R8 | As a player, I want the computer to get harder when I keep winning and easier when I keep losing | Could | An Auto level follows the rules in [Auto level](#auto-level) and tells the player when it moves |
| R9 | As the owner, I want Quick Maths accuracy shown in Match Records so I can see learning | Could | Records show correct and total answers per match |
| R10 | As a player, I want made-up commentary after each ball for atmosphere | Won't (this release) | Parked for a later release |
| R11 | As a player, I want to play a friend online from two places | Won't (this release) | Phase 3, after the play-test |
| R12 | As a young player, I want a fun coin toss that looks like the rest of the game, so the match starts with a bit of drama | Should | A cartoon coin in the hands' style is flicked off a fist by the thumb, spins, lands flat and shows a fair 50-50 result. Quick Play goes straight to it |
| R13 | As a young player, I want to see at the end of a match whether my innings made the top scores, without scrolling | Should | The result screen shows the Top 5, one line per score as runs off balls, with this match highlighted, and still fits on one phone screen. A score outside the Top 5 shows as its own row with its rank. Records shows the full Top 10. High scores count runs off the bat only, with no maths bonus |
| R14 | As a player who plays for the maths bonus, I want a separate list of the highest bonus earned, so good maths gets its own record | Should | With the maths bonus on, a toggle on the result screen switches between Top Scores and Top Bonus. Records has a Top Bonus tab |
| R15 | As the owner, I want clearing records to be hard to do by accident | Should | Clearing sits behind Top Scores, then "Manage scores", with a warning and a second tap to confirm |

## What v0.5 delivers

Every Must and Should is built, plus R9. Ten versions of 0.5 shipped between 20 and 25 Dec 2026. R8 Auto level is next, in v0.6. R10 and R11 stay parked.

| Version | Date | What changed |
| --- | --- | --- |
| 0.5.0 | 20 Dec 2026 | R1 to R7 and R9: Quick Play, the short setup, the simple play screen with ? and menu, the typed maths panel, the opposition country and maths accuracy in records |
| 0.5.1 | 20 Dec 2026 | A smaller maths bonus (¼ and ½ run) and the maths panel at the bottom on every screen |
| 0.5.2 | 21 Dec 2026 | The bonus settles at the end of every over; R12, a cartoon coin toss |
| 0.5.3 | 25 Dec 2026 | The thumb flicks the coin; both fists pump in step for the 1-2-3; the thumbs-up points upward on both sides |
| 0.5.4 | 25 Dec 2026 | The coin rests on a fist and the thumb snaps out to flick it |
| 0.5.5 | 25 Dec 2026 | The hand moves away and the coin falls to the ground, bouncing once |
| 0.5.6 | 25 Dec 2026 | The coin lies flat; R15, clearing records moved behind "Manage scores"; the result screen shows the Top 10 |
| 0.5.7 | 25 Dec 2026 | A 3D coin with a gold rim, and a close-up once it lands; long names wrap; the result screen shows the Top 5 |
| 0.5.8 | 25 Dec 2026 | R13, a Top 3 that fits on one screen, with no bonus in high-score rows; R14, the Top Bonus list and toggle; Starc spelled right |
| 0.5.9 | 25 Dec 2026 | The Top 5 again, one line per score in cricket style (24 off 9 balls); high scores count runs off the bat only, and saved scores were corrected; this match's score always shows with its rank |

| ID | In the game now | How to check it |
| --- | --- | --- |
| R1 | A big Quick Play button on the home screen, with a line under it naming the settings it uses | Time home screen to first ball |
| R2 | Setup asks name, wickets, team and a ticked Maths bonus box. Ticked, it explains the bonus and sets the time per sum, 3 to 20 seconds. Level and batter names sit under More options | Open "Set up a match" |
| R3 | The play screen shows the score, the hands and the throws. ? opens the rules and pauses. The menu holds auto count, sound, Top Scores and quit | Open the menu mid-count: the count stops |
| R4 | 7 painted cartoon poses that face each other, with fists that pump in step for the 1-2-3 | Play a match on a phone and a laptop |
| R5 | India, Australia or England. The computer bats and bowls as Kohli and Bumrah, Smith and Starc, or Root and Archer | The label reads Starc (AUS) when Australia bowls |
| R6 | A typed answer box, no drawn number pad. A panel at the bottom of the screen on phones and laptops alike. The throw buttons hide while a sum is up | Play once on a phone and once on a laptop |
| R7 | +¼ run for a right answer, +½ for a quick one, shown in a badge as it grows. At the end of every over of 6 balls it is rounded up and settled into the score. Bonus runs when batting, runs saved when bowling | Six dots under the score count the over. After the sixth ball an End of over card shows the sum, such as Player 7 + 3 = 10 |
| R9 | The result screen and Match Records show sums right, such as 2 of 3 right | Records, Matches tab |
| R12 | A 3D gold coin, a face for heads and crossed bats for tails, lies on a fist. Tap Heads or Tails: the thumb flicks it, it spins, falls and lands flat, then the view tips over to show the face | Toss ten times: both faces come up |
| R13 | The Top 5 under Play Again and Home, one line per score such as "24 off 9 balls", with this match highlighted. A score outside the Top 5 gets its own highlighted row with its rank, such as #6 | Finish a match with a full Top 10: the whole result screen fits on a phone |
| R14 | Top Scores and Top Bonus toggle on the result screen when the maths bonus is on; a Top Bonus tab in Records | Play with the bonus on, then switch the toggle |
| R15 | "Manage scores" under Top Scores opens a warning and a "Clear all records" button that asks again | Tap Clear once: nothing is deleted |

**The maths bonus took three tries.** Building it found a gap in the first spec. The computer stops batting the moment it reaches the target, so if runs saved only came off at the end of the innings, 6 runs saved while bowling second would win every match. Version 0.5.0 counted the bonus toward the target as it was earned. Version 0.5.1 kept it secret until the umpires revealed it at the key moment. Version 0.5.2 settles it at the end of every over, as cricket does. At most 3 runs can wait in an over, so the target never moves far, and the over ends early if the other team reaches the target while runs saved are waiting.

**The coin toss took six.** The first drawn coin (0.5.2) worked, but the flick and the fall read better after five quick rounds of feedback in one day: a real thumb flick, a coin that rests flat on a fist, a fall to the ground, and finally a 3D coin with a rim and a close-up of the face.

**The top list took four.** The result screen's list went from the Top 10 (0.5.6) to a Top 5 (0.5.7), a Top 3 (0.5.8), and back to a Top 5 in 0.5.9, now one line per score so the whole screen still fits on a phone.

> [!NOTE]
> Not yet checked on a real phone: an iPhone's number keyboard has no Enter key. A right answer counts as soon as it is typed, and an OK button sends any other answer. The play-test should check both.

## Design details

The play screen shows only what a ball needs. Everything else moves behind two small buttons, and Quick Maths has its own panel.

### Screen layout

- **Home:** a big Quick Play button with a line naming the settings it will use, a "Set up a match" button, and the ? and menu buttons in a corner.
- **Setup:** your name, wickets (1 by default), the opposition country, and a **Maths bonus** tick box (on by default). Ticking it shows: "After each scoring ball, add the runs to the score and type the new score. Right: +¼ run. Quick: +½ run. Wrong: no problem. At the end of every over (6 balls) they are rounded up and added to the score. When you bowl, they are runs saved." It also shows the time per sum, 10 seconds by default, with − and + to set it from 3 to 20.
- **More options:** level (Easy by default) and batter names (your name for every batter). The same options are in the menu.
- **Coin toss:** the coin on a fist, Heads and Tails buttons, then Bat first or Bowl first if you win.
- **Play screen:** the scoreboard at the top (score, target, the six over dots and the bonus badge), a message band under it, the two hands in the middle and six throw buttons at the bottom. Nothing else.
- **Menu button:** match settings (from home), Top Scores and Records, auto count and quit (in a match), and sound.
- **? button:** Rules of Play. It pauses the count while open.
- **Result:** who won and how, both scores, the maths bonus over by over, sums right, your batters (when there is more than one), Play Again and Home, then the Top 5.
- **Records:** three tabs, Top Scores, Top Bonus and Matches, and a small "Manage scores" link.

### Quick Maths panel

- **Where:** a panel at the bottom of the screen on every device, phone or laptop, so the hands stay in view. The six throw buttons hide while a sum is up and come back once it is answered or the time runs out. With the maths bonus off, the throw buttons are always there.
- **Typing:** a plain answer box. The game draws no number pad. A laptop uses its own keyboard. On a phone, the phone's own number keyboard pops up. A right answer counts as soon as it is typed; Enter or an OK button sends any other answer, because a phone's number keyboard often has no Enter key.
- **Questions:** after every ball that adds runs, the panel asks "old score + runs = ?". When batting, it is your score; when bowling, it is the computer's score.
- **Timer:** 10 seconds by default, set from 3 to 20 seconds in setup. No answer in time counts as wrong.

### Maths bonus: quarter runs, settled every over

Every right answer earns a quarter run, and a quick answer earns half a run. They add up during an over of 6 balls and go into the score at its end, rounded up, like an over change in cricket. So even one right answer in an over is worth a run, and an over can add at most 3.

```math
\text{bonus runs in an over} = \left\lceil \tfrac{1}{4} \times \text{right answers} + \tfrac{1}{4} \times \text{quick right answers} \right\rceil
```

- **Right answer:** +¼ run. **Right in the first half of the time per sum** (within 5 of 10 seconds, say): +½ run.
- **Wrong or too slow:** 0. Nothing is taken away.
- **On screen:** six dots under the score count the balls of the over. A gold badge beside the score shows the bonus waiting in this over, such as "+¾", or the runs saved, such as "−½". The maths panel shows the same, such as "This over +¾".
- **End of the over:** an End of over card shows the sum, such as "Player 7 + 3 = 10", and the next over starts from that score. **When you bat**, the bonus is added to your score. **When you bowl**, it is runs saved, taken off the computer's score. An innings that ends mid-over settles that part over the same way.
- **The chase:** the score always includes the settled bonus, so the target is easy to follow. **Bowling second:** if the computer reaches the target in the middle of an over while runs saved are waiting, the over ends there and an "Umpires' review!" card takes them off; the computer may still need more. **Batting second:** if you are out just short, the bonus from your last over is still added, and a "Last over bonus!" card shows whether it wins. Out 2 runs short with 3 bonus runs waiting wins the match.
- **Against the computer only you answer.** In online play (phase 3) both players answer.
- **Balance:** an over can add at most 3 runs (6 quick answers make 3). A 1-wicket innings against Easy has about 5 scoring balls and about 17 runs, so maths adds about 2 or 3. Rounding up each over makes one right answer worth a whole run, which rewards trying.

### Coin toss

The coin is drawn in code in the same cartoon style as the hands, so no outside picture is needed.

- **When:** Quick Play and "Go to the Toss" both open it, so it comes up before every match.
- **The coin:** a 3D gold coin with a rim you can see. Heads shows a smiling face in a cap; tails shows two crossed cricket bats and a ball.
- **Calling:** the player taps Heads or Tails. The result is drawn at that moment, a fair 50-50.
- **Animation:** the coin lies flat on a fist with the thumb tucked under it. The fist cocks back, the thumb snaps out with a click and the coin shoots up, spinning. The hand moves out of the way, and the coin falls to the middle of the ground, bounces once and lands flat. Then the view tips over the top and zooms in a little, so heads or tails reads clearly, with a ching. Phones set to reduce motion skip the spin.
- **After:** win, and you choose Bat first or Bowl first. Lose, and the computer chooses, also 50-50.

### Top scores and records

Everything is kept in the browser on the device the game is played on. There is no account and nothing leaves the device.

- **Top Scores:** the 10 best innings, counted in runs off the bat only, since the maths bonus has its own list. A row shows the rank, the batter, the runs off the balls faced (with * for not out), the opponent and the date. Ties go to the innings with fewer balls. Scores saved before 0.5.9 had their bonus taken out once, automatically.
- **Top Bonus:** the 10 biggest maths bonuses in a match. A match's bonus is the bonus runs earned while batting plus the runs saved while bowling. A row shows "+3", the sums right, the opponent and the date. Ties go to more sums right.
- **On the result screen:** the Top 5 under Play Again and Home, one line per score such as "24 off 9 balls", with this match highlighted. A score outside the Top 5 shows as its own highlighted row with its rank, such as #6. With the maths bonus on, a Top Scores and Top Bonus toggle switches the list. With one wicket the separate batter line is left out, since the sums and the Top 5 row already show it, so the whole screen fits on a phone.
- **Records screen:** tabs for Top Scores, Top Bonus and Matches. Matches shows played, won, lost and tied, then every match with its sums right.
- **Clearing:** a small "Manage scores" link under Top Scores opens a warning: "This deletes every top score and match record on this device. It cannot be undone." "Clear all records" then asks "Yes, delete everything" before it deletes.

### Hands: cartoon poses, animated in the game

The hands are 7 still cartoon images (a fist, then 1 to 6) that the owner made with an image model, and the game does the animation. Both players face each other: the computer's hand is a mirror image. For the 1-2-3 both fists pump in step, then pop to the throw. The thumbs-up (6) points upward on both sides.

These were the routes considered:

| Route | How it works | Good | Watch out |
| --- | --- | --- | --- |
| **Still cartoon images, one per pose (chosen)** | Photograph a hand in 7 poses. An image model redraws each in one cartoon style. The game shakes the fist for 1-2-3, then pops to the pose | Exact gestures, small files, works offline, one consistent look | Make one pose first and use it as the style reference for the other six, or they drift apart |
| AI video per throw | A video model makes a short clip for each throw | Rich motion | Video files are heavy on a phone, hard to loop and hard to put on a clear background, and the style drifts between clips |
| Hand video tracked onto a cartoon rig | Hand tracking such as MediaPipe reads finger joints from a video and drives a rigged cartoon hand in Rive or Lottie | Real finger motion | Needs animation skills and the most work; too much for 7 poses |
| A ready-made Lottie hand pack | Buy a set of animated hand gestures | Fast and professional | Packs have thumbs up, fist and victory, but rarely 1 to 5 fingers in one style |

## How the computer levels work

Each level is a different guessing strategy, and harder levels trust their guess more often. The computer always picks before it sees your throw, so it never cheats.

| Level | What it does each ball | The idea behind it | How to beat it |
| --- | --- | --- | --- |
| Easy | Picks 1 to 6 at random, each equally likely | Uniform random choice | Nothing to beat; it's luck |
| Medium | Half the time, guesses your most-used throw this match. The other half, random | Frequency counting | Don't lean on one favourite number |
| Hard, the "Mind Reader" | 70% of the time, looks at your last two throws and recalls what you threw after that same pair before (it needs to have seen the pair twice). If it can't, it tries your last one throw, then your favourite. The other 30%, random | Pattern prediction, a simple Markov chain, the same idea as a phone keyboard guessing your next word | Avoid habits like 4 then 6 then 4; mix it up |

The opposition country only changes the players' names. It never changes the difficulty.

Once it has a guess, the computer uses it two ways. When bowling, it throws your guessed number to get you out. When batting, it avoids your guessed number and leans toward big scores.

The guess rate (0%, 50%, 70%) is the main dial for difficulty. If the play-test shows Hard is too hard, lowering it to 60% is a one-line change in `ai.js`.

### The algorithms, step by step

This is what the computer does on every ball, written as pseudocode. It matches `ai.js` line for line.

```text
EVERY BALL, ALL LEVELS
  The computer picks before it sees your throw.
  trust = Easy 0%, Medium 50%, Hard 70%
  roll a random number between 0 and 1
  if the roll is trust or more:
      throw a random number, 1 to 6              (a luck ball)
  otherwise:
      guess = this level's guess (below)
      if there is no guess yet: throw a random number, 1 to 6
      if the computer is bowling: throw the guess (match you to get you out)
      if the computer is batting: throw AVOID(guess)

EASY
  trust is 0%, so every ball is a luck ball

MEDIUM, "your favourite"
  guess = the number you have thrown most this match
          (a tie goes to the smaller number)

HARD, "Mind Reader"
  look at your last 2 throws, say 4 then 6
  find every earlier time you threw 4 then 6, and what you threw next
  if that pair has come up at least twice: guess = what came next most often
  else: do the same with only your last throw
  else: guess = your favourite, as on Medium

AVOID(guess), when the computer bats
  never throw the guess; pick one of the other five numbers,
  weighted toward big scores: weight = number + 2
  example, guess 6: 1 has weight 3, 2 has 4, 3 has 5, 4 has 6, 5 has 7 (out of 25)
  so it throws 5 most often (28%) and 1 least often (12%)
```

The computer remembers your throws for the whole match, both innings, and forgets them when a new match starts.

**Example on Hard.** You throw 4, 6, 4, 6, 4. The pair "6 then 4" has come up only once before, so Hard drops to your last throw: both times after a 4 you threw 6, so it guesses 6. When it bowls, it throws 6 on 70% of balls.

How often the computer gets you out on each ball when it bowls:

| Your style | Easy | Medium | Hard |
| --- | --- | --- | --- |
| Truly random throws | 17% | 17% | 17% |
| Always the same number | 17% | 58% | 75% |
| A repeating pattern, such as 4, 6, 4, 6 | 17% | about 33% | 75% |

Against truly random throws every level gets you out 1 time in 6, because no guess can beat randomness. The levels only punish habits. That is why the play-test watches for habits: a player who keeps throwing a lucky number will find Hard far harder than Easy.

### Auto level

An Auto level (planned for v0.6) moves the player between Easy, Medium and Hard by simple rules, so the game stays tough but beatable without anyone touching settings. Games call this dynamic difficulty adjustment.

| When | What happens |
| --- | --- |
| A new player starts | Easy |
| 2 wins in a row | Up one level, with a message such as "You beat Easy twice! Next up: Medium" |
| 2 losses in a row | Down one level, with a message such as "Let's try Easy for a bit" |
| A tie | Counts as neither a win nor a loss |
| Already on Hard and winning | Stays on Hard |
| The player picks a level by hand | Auto switches off until they pick Auto again |

Two in a row, not one, so a single lucky win or unlucky loss doesn't move the level. The level is saved on the device, so the next match starts where the last one ended.

```text
AUTO LEVEL (planned for v0.6)
  a new player starts on Easy, with wins = 0 and losses = 0
  after each match:
    win:  wins = wins + 1, losses = 0
    loss: losses = losses + 1, wins = 0
    tie:  nothing changes
    if wins = 2 and the level is below Hard:
        move up one level, wins = 0, say "You beat Easy twice! Next up: Medium"
    if losses = 2 and the level is above Easy:
        move down one level, losses = 0, say "Let's try Easy for a bit"
  save the level on the device
  picking a level by hand switches Auto off
```

The play-test first shows how often the player wins on each level, which tells us whether "2 in a row" is the right rule.

## Prioritising the backlog

The backlog is ranked with RICE. Quick Play scores highest by a wide margin, because every match touches it and it costs half a day. Online play scores lowest today: huge impact, but the most effort and the least certainty. It stays on the roadmap because it is the original goal.

```math
\text{RICE score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}
```

| Item | Reach (% of matches it touches) | Impact (0.5 to 3) | Confidence | Effort (build days) | RICE score |
| --- | --- | --- | --- | --- | --- |
| Quick Play button | 100 | 2 | 80% | 0.5 | 320 |
| Short setup: name, wickets, country, bonus | 100 | 1 | 80% | 0.5 | 160 |
| Cartoon animated hands (done in 0.4.2 to 0.4.7) | 100 | 2 | 80% | 1 | 160 |
| Opposition country with player names | 100 | 0.5 | 80% | 0.5 | 80 |
| Simple play screen with menu and ? buttons | 100 | 1 | 80% | 1 | 80 |
| Quick Maths bottom panel, typed answers | 50 | 1 | 80% | 0.5 | 80 |
| Auto level | 100 | 1 | 50% | 1 | 50 |
| Maths bonus: quarter runs, more for quick | 50 | 1 | 80% | 1 | 40 |
| Quick Maths accuracy in Records | 30 | 1 | 50% | 0.5 | 30 |
| Commentary | 100 | 1 | 50% | 2 | 25 |
| Online play with a friend | 50 | 3 | 50% | 5 | 15 |

The numbers are estimates made from the owner's feedback so far. Confidence in the maths bonus went up from 50% to 80% once it became simple runs per right answer, which an 8-year-old can follow.

## Roadmap: now, next, later

The order is simplify, then learn from the play-test, then go online. No dates are set: each phase starts when the gate before it is passed.

| Stage | What is in it | Gate to move on |
| --- | --- | --- |
| **Done: v0.5** (0.5.0 to 0.5.9, 20 to 25 Dec 2026) | Quick Play, short setup, menu and ? buttons, typed maths panel, maths bonus each over, opposition country, cartoon hands and coin toss, Top 5 and Top Bonus | **Now: the play-test.** 3 of 3 matches with no help |
| **Next: v0.6**, learn from the play-test | Fix what confused the player, tune the Hard level, Auto level, check the End of over card is fun | **The online decision.** The owner approves Firebase or another way |
| **Later: phase 3**, play together | Online play by game code, made-up commentary | |

## Risks, assumptions and open questions

The biggest risk is that a young player finds Hard unbeatable and stops playing. The play-test is designed to catch that early.

| Risk or assumption | If it's wrong | What we do about it |
| --- | --- | --- |
| Assumption: young players can read the setup screen | They need help to start every match | Quick Play skips setup entirely |
| Risk: Hard "Mind Reader" wins too often | The player feels cheated and quits | Watch win rate; lower Hard's guess rate from 70% if a practised player wins under 30% |
| Risk: the 7 cartoon hands don't match each other | Hands look worse than before | Resolved in 0.4.2: the 7 images share one style |
| Risk: the maths bonus flips a result the player thought they'd won, or maths decides every match | It feels unfair | Done in 0.5.2: the bonus is small (at most 3 runs an over), shows on screen as it grows, and settles every over with a card that shows the sum, so a result never flips without warning |
| Assumption: Quick Maths is fun, not homework | Players switch it off or avoid the game | Ask directly in the play-test; the Top Bonus list (0.5.8) gives maths its own record to chase |
| Assumption: the phone keyboard doesn't hide the hands | The player can't see the throw while typing | The play screen shrinks to the space above the keyboard, so the hands get smaller but stay in view; test on a real phone |
| Risk: records are deleted by accident | Top scores the player is proud of are lost | Done in 0.5.6: clearing sits behind "Manage scores" and two taps |
| Risk: records live in one browser on one device | Clearing the browser's data or switching devices loses them | Fine for playing on one device; online play in phase 3 would need records stored online |
| Risk: real player names in a game shared publicly | Players' names and likeness are protected | Fine for private play; switch to made-up names before any public release |
| Risk: online play needs a server and care for young players' safety | Phase 3 takes far longer than expected | Private game code only, no accounts or chat; decide on Firebase after the play-test |

**Open questions**

- [ ] Should we add more countries later, such as Pakistan, South Africa or New Zealand?
- [ ] Once Auto level exists, should it be the default instead of Easy?
- [ ] Does Hard feel tough but beatable?
- [x] How big should the quick-answer bonus be? Decided in 0.5.1 and 0.5.2: ¼ run for a right answer, ½ for a quick one, rounded up at the end of every over.
- [x] Defaults under More options and in setup? Decided: Easy, and Maths bonus on with 10 seconds per sum.
- [x] Which age group? Decided: 8 and up.
- [x] How many top scores fit on the result screen? Decided in 0.5.9: a Top 5, one line per score, with this match's rank always shown and the full Top 10 in Records.

## Play-test plan

One 20-minute session with a young player, watched but not helped, tells us whether v0.5 works for its primary persona.

**Before**

1. Open the game on the device the player usually uses. Clear nothing; keep their old records.
2. Have a notebook and a phone stopwatch ready.

**During** (stay quiet, only watch and write)

1. Say only: "Can you play a game of hand cricket against the computer?"
2. Time how long until the first ball is thrown.
3. Note every pause, frown or question, and which screen it was on.
4. Note whether the player finds the menu and ? buttons without help.
5. Let the player play 3 matches: one on Easy, then let them pick the level and the country.
6. With Quick Maths on, watch the player type answers: does the keyboard cover the hands, and do they beat the timer?
7. Watch the player's face at the coin toss, the End of over card and the Top 5: excited, or confused?

**After** (ask, don't lead)

- "What was the best part?"
- "Was anything confusing or annoying?"
- "Did the computer feel fair?"
- "Would you play again tomorrow?"

Avoid "Did you like the new hands?": it invites a polite yes. Ask "What do you think of the hands?" instead.

## Running the game

Open `index.html` in any modern browser on a phone, tablet or laptop. There is nothing to install, no server and no sign-in, and it works offline.

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The screens and their look |
| `ui.js` | Screen flow: setup, toss, play, Quick Maths, result and records |
| `game.js` | Match rules, scoring and the maths bonus settled each over |
| `ai.js` | The computer levels |
| `hands.js`, `hands/` | The 7 cartoon hand pictures |
| `sound.js` | Sound effects and mute |
| `storage.js` | Settings, top scores, top bonuses and match records, kept in the browser |
| `game.test.js` | Rule tests: run `node game.test.js` |
| `CHANGELOG.md` | Every version and what changed |
| `CONTRIBUTING.md` | How to make a change and publish a release |
| `.github/` | Automatic tests and deploys, and the issue and pull request forms |

## Releasing the game

Players only get versions that someone has tried first. GitHub Pages hosts two copies of the game:

| Copy | Address | What it shows |
| --- | --- | --- |
| Staging | https://darth0525.github.io/hand-cricket-game/staging/ | Whatever is on `main`, with a red STAGING label and separate scores |
| Live | https://darth0525.github.io/hand-cricket-game/ | The latest published release |

1. A change is made on a branch and sent as a pull request.
2. The rule tests run by themselves, and the maintainer reviews the change.
3. Merging to `main` updates staging only.
4. The maintainer plays a match on staging.
5. Publishing a release with a tag such as `v0.5.11` updates the live game.

If a release goes wrong, the maintainer can put the previous one back. [CONTRIBUTING.md](CONTRIBUTING.md#for-the-maintainer) has the exact steps and the one-time setup.
