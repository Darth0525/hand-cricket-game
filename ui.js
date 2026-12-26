(function () {
  'use strict';
  var VERSION = '0.5.10';
  var HC = window.HandCricket, AI = window.HandCricketAI, H = window.HandCricketHands,
      Store = window.HandCricketStore, Snd = window.HandCricketSound;
  var $ = function (id) { return document.getElementById(id); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  var TICK_MS = 750;       // one count of the 1, 2, 3
  var RESULT_MS = 2600;    // how long the runs / OUT stay before the next count
  var SECS_MIN = 3, SECS_MAX = 20;   // time per sum
  var RIGHT = 0.25, QUICK = 0.5;     // bonus runs per sum; each over's total is rounded up
  var TEAMS = {
    india:     { name: 'India',     code: 'IND', bat: 'Kohli', bowl: 'Bumrah' },
    australia: { name: 'Australia', code: 'AUS', bat: 'Smith', bowl: 'Starc' },
    england:   { name: 'England',   code: 'ENG', bat: 'Root',  bowl: 'Archer' }
  };
  var LEVEL_NOTES = {
    easy: 'Throws at random.',
    medium: 'Watches which number you play most.',
    hard: 'Mind Reader: learns your patterns. Mix up your throws!'
  };

  function clampSecs(n) { n = Math.round(Number(n)) || 10; return Math.max(SECS_MIN, Math.min(SECS_MAX, n)); }
  var saved = Store.settings({ wickets: 1, level: 'easy', country: 'india', maths: false, mathsSecs: 10, sameName: true, names: [] });
  var was = Number(saved.defaults) || 0;
  if (was < 2) saved.wickets = 1;      // 0.4.6 made 1 wicket the default
  if (was < 4) saved.maths = false;    // 0.6.0: maths bonus is off by default (reset once; your later choice is kept)
  var cfg = {
    name: Store.getName(), wickets: HC.clampWickets(saved.wickets),
    level: AI.LEVELS[saved.level] ? saved.level : 'easy',
    country: TEAMS[saved.country] ? saved.country : 'india',
    maths: saved.maths === true, mathsSecs: clampSecs(saved.mathsSecs),
    sameName: saved.sameName !== false, names: Array.isArray(saved.names) ? saved.names : []
  };
  function saveCfg() {
    Store.setName(cfg.name);
    Store.saveSettings({ defaults: 4, wickets: cfg.wickets, level: cfg.level, country: cfg.country, maths: cfg.maths,
                         mathsSecs: cfg.mathsSecs, sameName: cfg.sameName, names: cfg.names });
  }

  var match = null, phase = 'idle', picked = null, lastPick = null, history = [];
  var auto = true, token = 0, paused = false, stats = null;
  async function pauseGate() { while (paused) await sleep(150); }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active', 'modal'); });
    $('screen-' + id).classList.add('active');
    window.scrollTo(0, 0);
  }
  function inPlay() { return $('screen-play').classList.contains('active') && !!match; }
  function anim(el, cls) { el.className = 'hand'; void el.offsetWidth; if (cls) el.classList.add(cls); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  // 1.75 -> "1¾", 0.5 -> "½", 2 -> "2"
  function frac(x) {
    var w = Math.floor(x + 1e-9), q = Math.round((x - w) * 4);
    var f = ['', '\u00bc', '\u00bd', '\u00be'][q];
    return (w || !f ? String(w) : '') + f;
  }
  function team() { return TEAMS[cfg.country]; }
  function sideName(side) { return side === 'player' ? cfg.name : team().name; }
  function levelLabel() { return AI.LEVELS[cfg.level].label; }
  function batterName(i) {
    if (cfg.sameName || cfg.wickets === 1) return cfg.name;
    var n = (cfg.names[i] || '').trim();
    return n || cfg.name + ' ' + (i + 1);
  }

  $('version').textContent = 'Version ' + VERSION;
  $('hero-hands').innerHTML = H.handSVG(2) + H.handSVG(6);
  $('hand-me').innerHTML = H.handSVG(0);
  $('hand-opp').innerHTML = H.handSVG(0);
  document.addEventListener('pointerdown', function () { Snd.unlock(); }, { once: true });

  // The phone's keyboard shrinks the visible screen. Size the play screen to what is visible.
  function fitViewport() {
    var vv = window.visualViewport, h = vv ? vv.height : window.innerHeight;
    document.documentElement.style.setProperty('--app-h', Math.round(h) + 'px');
  }
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitViewport);
  window.addEventListener('resize', fitViewport);
  fitViewport();

  // ---------- home ----------
  function drawHome() {
    $('quick-note').textContent = cfg.name + ' · ' + plural(cfg.wickets, 'wicket') + ' · vs ' + team().name +
      ' · ' + levelLabel() + (cfg.maths ? ' · Maths bonus' : '');
  }
  drawHome();
  $('btn-quick').onclick = startToss;
  $('btn-play-computer').onclick = function () { drawSetup(false); show('setup'); };
  $('btn-help-home').onclick = function () { show('how'); };
  $('btn-menu-home').onclick = function () { openMenu('home'); };

  // ---------- menu (home and play) ----------
  var menuCtx = 'home', quitSure = false;
  function drawMenu() {
    $('menu-sound').textContent = 'Sound: ' + (Snd.isMuted() ? 'OFF' : 'ON');
    $('menu-sound').classList.toggle('off', Snd.isMuted());
    $('menu-auto').textContent = 'Auto count: ' + (auto ? 'ON' : 'OFF');
    $('menu-auto').classList.toggle('off', !auto);
    $('menu-quit').textContent = quitSure ? 'Tap again to quit' : 'Quit match';
  }
  function openMenu(ctx) {
    menuCtx = ctx; quitSure = false;
    var play = ctx === 'play';
    $('menu-settings').classList.toggle('hidden', play);
    $('menu-auto').classList.toggle('hidden', !play);
    $('menu-quit').classList.toggle('hidden', !play);
    $('menu-close').textContent = play ? 'Back to the game' : 'Close';
    if (play) { paused = true; $('maths-in').blur(); }
    drawMenu();
    $('menu').classList.remove('hidden');
  }
  function closeMenu(resume) {
    $('menu').classList.add('hidden');
    if (menuCtx === 'play' && resume) { paused = false; refocusMaths(); }
  }
  $('menu-close').onclick = function () { closeMenu(true); };
  $('menu').addEventListener('click', function (e) { if (e.target === $('menu')) closeMenu(true); });
  $('menu-sound').onclick = function () { Snd.setMuted(!Snd.isMuted()); drawMenu(); };
  $('menu-auto').onclick = function () { auto = !auto; drawMenu(); };
  $('menu-settings').onclick = function () { closeMenu(false); drawSetup(true); show('setup'); };
  $('menu-records').onclick = function () {
    var play = menuCtx === 'play';
    closeMenu(false); drawRecords();
    if (play) $('screen-records').classList.add('active', 'modal'); else show('records');
  };
  $('menu-quit').onclick = function () {
    if (!quitSure) { quitSure = true; drawMenu(); return; }
    closeMenu(false); quit();
  };
  function quit() { token++; paused = false; match = null; phase = 'idle'; hideMaths(); $('overlay').classList.add('hidden'); drawHome(); show('home'); }

  // Rules and Records open over the match (paused) or as their own screen.
  function closeOr(id, fallback) {
    var s = $('screen-' + id);
    if (s.classList.contains('modal')) { s.classList.remove('active', 'modal'); paused = false; refocusMaths(); }
    else show(fallback);
  }
  $('btn-rules').onclick = function () { paused = true; $('maths-in').blur(); $('screen-how').classList.add('active', 'modal'); };
  $('btn-menu').onclick = function () { openMenu('play'); };
  $('btn-how-back').onclick = function () { closeOr('how', 'home'); };
  $('btn-rec-back').onclick = function () { closeOr('records', 'home'); };

  // ---------- throw buttons ----------
  var tw = $('throws');
  [1, 2, 3, 4, 5, 6].forEach(function (n) {
    var b = document.createElement('button');
    b.className = 'throw'; b.dataset.n = n;
    b.setAttribute('aria-label', n === 6 ? 'Thumb, 6 runs' : plural(n, 'finger'));
    b.innerHTML = H.handSVG(n) + '<span>' + n + '</span>';
    b.addEventListener('click', function () { onThrow(n); });
    tw.appendChild(b);
  });
  document.addEventListener('keydown', function (e) {
    if (!$('menu').classList.contains('hidden')) { if (e.key === 'Escape') closeMenu(true); return; }
    if (!inPlay() || paused) return;
    if (phase === 'maths') {
      var inp = $('maths-in');
      if (document.activeElement === inp) return;        // the box handles its own typing
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); inp.value = (inp.value + e.key).slice(0, 3); onMathsInput(); }
      else if (e.key === 'Backspace') { e.preventDefault(); inp.value = inp.value.slice(0, -1); }
      else if (e.key === 'Enter') { e.preventDefault(); finishMaths(false); }
      return;
    }
    if (e.key >= '1' && e.key <= '6') onThrow(Number(e.key));
  });
  function markPicked() {
    tw.querySelectorAll('.throw').forEach(function (b) { b.classList.toggle('picked', Number(b.dataset.n) === picked); });
  }

  // ---------- rules ----------
  var rh = $('rule-hands');
  [1, 2, 3, 4, 5, 6].forEach(function (n) {
    var d = document.createElement('div');
    d.innerHTML = H.handSVG(n) + '<span>= ' + n + '</span>';
    rh.appendChild(d);
  });

  // ---------- records ----------
  // Clearing is tucked away: Top Scores > "Manage scores" > Clear > tap again to confirm.
  function resetManage() {
    $('manage-box').classList.add('hidden');
    var b = $('btn-rec-clear'); delete b.dataset.sure; b.textContent = 'Clear all records';
  }
  $('btn-rec-manage').onclick = function () {
    if ($('manage-box').classList.contains('hidden')) $('manage-box').classList.remove('hidden'); else resetManage();
  };
  $('btn-rec-clear').onclick = function () {
    var b = $('btn-rec-clear');
    if (b.dataset.sure) { Store.clear(); Store.clearTop(); resetManage(); drawRecords(); }
    else { b.dataset.sure = '1'; b.textContent = 'Yes, delete everything'; }
  };
  document.querySelectorAll('#rec-tabs button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('#rec-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('rec-top-wrap').classList.toggle('hidden', b.dataset.tab !== 'top'); resetManage();
      $('rec-bonus').classList.toggle('hidden', b.dataset.tab !== 'bonus');
      $('rec-matches').classList.toggle('hidden', b.dataset.tab !== 'matches');
    };
  });

  // ---------- setup ----------
  function readSetup() {
    cfg.name = ($('player-name').value || '').trim() || 'Player';
    cfg.sameName = $('same-name').checked;
    cfg.maths = $('maths-on').checked;
    $('batter-names').querySelectorAll('input').forEach(function (inp, i) { cfg.names[i] = inp.value.trim(); });
    saveCfg(); drawHome();
  }
  function drawNames() {
    var box = $('batter-names');
    $('names-field').classList.toggle('hidden', cfg.wickets === 1);
    box.classList.toggle('hidden', cfg.sameName);
    var old = [];
    box.querySelectorAll('input').forEach(function (inp, i) { old[i] = inp.value; });
    box.textContent = '';
    for (var i = 0; i < cfg.wickets; i++) {
      var l = document.createElement('label'); l.textContent = (i + 1) + '.';
      var inp = document.createElement('input');
      inp.type = 'text'; inp.maxLength = 14; inp.autocomplete = 'off';
      inp.placeholder = i === 0 ? ($('player-name').value || 'Player') : 'Batter ' + (i + 1);
      inp.value = old[i] !== undefined ? old[i] : (cfg.names[i] || '');
      l.appendChild(inp); box.appendChild(l);
    }
  }
  function drawOptions() {
    $('wk-count').textContent = cfg.wickets;
    document.querySelectorAll('#country-seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.country === cfg.country); });
    $('country-note').textContent = team().bat + ' bats and ' + team().bowl + ' bowls.';
    $('maths-more').classList.toggle('hidden', !cfg.maths);
    $('secs-count').textContent = cfg.mathsSecs + ' s';
    $('secs-minus').disabled = cfg.mathsSecs <= SECS_MIN; $('secs-plus').disabled = cfg.mathsSecs >= SECS_MAX;
    $('secs-note').textContent = 'Quick means right within ' + quickSecsText() + '.';
    document.querySelectorAll('#level-seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.level === cfg.level); });
    $('level-note').textContent = LEVEL_NOTES[cfg.level];
  }
  function quickSecsText() { var q = cfg.mathsSecs / 2; return (q % 1 ? q.toFixed(1) : q) + ' seconds'; }
  function drawSetup(openMore) {
    $('player-name').value = cfg.name;
    $('same-name').checked = cfg.sameName;
    $('maths-on').checked = cfg.maths;
    $('more-options').open = !!openMore;
    drawOptions(); drawNames();
  }
  $('wk-minus').onclick = function () { cfg.wickets = HC.clampWickets(cfg.wickets - 1); drawOptions(); drawNames(); };
  $('wk-plus').onclick = function () { cfg.wickets = HC.clampWickets(cfg.wickets + 1); drawOptions(); drawNames(); };
  $('secs-minus').onclick = function () { cfg.mathsSecs = clampSecs(cfg.mathsSecs - 1); drawOptions(); };
  $('secs-plus').onclick = function () { cfg.mathsSecs = clampSecs(cfg.mathsSecs + 1); drawOptions(); };
  $('same-name').onchange = function () { cfg.sameName = $('same-name').checked; drawNames(); };
  $('maths-on').onchange = function () { cfg.maths = $('maths-on').checked; drawOptions(); };
  document.querySelectorAll('#country-seg button').forEach(function (b) {
    b.onclick = function () { cfg.country = b.dataset.country; drawOptions(); };
  });
  document.querySelectorAll('#level-seg button').forEach(function (b) {
    b.onclick = function () { cfg.level = b.dataset.level; drawOptions(); };
  });
  $('btn-setup-back').onclick = function () { readSetup(); show('home'); };
  $('btn-to-toss').onclick = function () { readSetup(); startToss(); };

  // ---------- toss ----------
  var tossFirstBat = null;
  function startToss() {
    $('toss-vs').textContent = cfg.name + ' vs ' + team().name;
    resetCoin();
    $('toss-result').textContent = ''; $('toss-result').className = 'toss-result';
    $('toss-msg').textContent = 'Call it! Heads or tails?';
    $('toss-call').classList.remove('hidden');
    $('toss-choice').classList.add('hidden');
    $('btn-toss-continue').classList.add('hidden');
    show('toss');
  }
  var coinAnims = [];
  (function buildRim() {                      // 9 thin discs from one face to the other
    var coin = $('coin');
    for (var i = 0; i < 9; i++) {
      var d = document.createElement('div'); d.className = 'coin-edge';
      d.style.transform = 'translateZ(calc(var(--ct) * ' + ((i - 4) / 4.5).toFixed(3) + '))';
      coin.insertBefore(d, coin.firstChild);
    }
  })();
  var coinTimers = [];
  function setTossHand(pose) { $('toss-hand-img').src = 'hands/' + pose + '.png'; }
  function resetCoin() {
    coinAnims.forEach(function (a) { a.cancel(); }); coinAnims = [];
    coinTimers.forEach(clearTimeout); coinTimers = [];
    $('coin').style.transform = '';     // CSS rest pose: lying flat
    setTossHand(0);                     // fist, thumb tucked under the coin
  }
  // Flick the coin off the thumb: it rises, spins and lands showing `face`. Heads is the front.
  function flipCoin(face) {
    resetCoin();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var FLAT = 65;                                     // tilt that makes the coin lie nearly flat
    var endDeg = FLAT + (face === 'tails' ? 180 : 0) + (reduce ? 0 : 360 * 6);
    if (reduce || !$('coin').animate) { $('coin').style.transform = 'rotateX(' + (endDeg - FLAT) + 'deg)'; return sleep(300); }
    var fly = $('coin-fly'), stage = fly.parentNode;
    var up = -Math.max(40, fly.offsetTop - 12), T = 2000;   // rise to the top of the stage, below the title
    var ground = Math.max(0, stage.clientHeight - fly.offsetTop - fly.offsetHeight);   // drop to the floor of the stage
    var dx = Math.round(stage.clientWidth / 2 - (fly.offsetLeft + fly.offsetWidth / 2));   // land in the middle
    // Fist with the thumb tucked under the coin. The fist cocks back, the thumb snaps out
    // (fist picture swaps to the thumbs-up) and the coin shoots up. The hand then moves
    // out of the way and the coin falls to the ground, bouncing once.
    var SNAP = 0.18, LAND = 0.86, X = 'translateX(-26%) ';
    coinAnims.push($('toss-hand').animate([
      { transform: X + 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: X + 'translate(0,4%) rotate(7deg)', opacity: 1, offset: SNAP - 0.04, easing: 'cubic-bezier(.6,0,.9,.4)' },
      { transform: X + 'translate(0,-6%) rotate(-6deg) scale(1.04)', opacity: 1, offset: SNAP + 0.03, easing: 'ease-out' },
      { transform: X + 'translate(0,0) rotate(0deg)', opacity: 1, offset: SNAP + 0.12, easing: 'ease-in' },
      { transform: X + 'translate(-75%,35%) rotate(-18deg)', opacity: 0, offset: 0.5 },
      { transform: X + 'translate(-75%,35%) rotate(-18deg)', opacity: 0 }], { duration: T, fill: 'forwards' }));
    coinAnims.push(fly.animate([
      { transform: 'translate(0,0)' },
      { transform: 'translate(0,6px)', offset: SNAP - 0.04 },
      { transform: 'translate(0,0)', offset: SNAP, easing: 'cubic-bezier(.2,.75,.45,1)' },
      { transform: 'translate(' + Math.round(dx * 0.5) + 'px,' + up + 'px)', offset: 0.5, easing: 'cubic-bezier(.55,0,.8,.35)' },
      { transform: 'translate(' + dx + 'px,' + ground + 'px)', offset: LAND, easing: 'ease-out' },
      { transform: 'translate(' + dx + 'px,' + (ground - 18) + 'px)', offset: LAND + 0.06, easing: 'ease-in' },
      { transform: 'translate(' + dx + 'px,' + ground + 'px)' }], { duration: T, fill: 'forwards' }));
    coinAnims.push($('coin').animate([
      { transform: 'rotateX(' + FLAT + 'deg)' },
      { transform: 'rotateX(' + FLAT + 'deg)', offset: SNAP / LAND, easing: 'cubic-bezier(.3,.55,.4,1)' },
      { transform: 'rotateX(' + endDeg + 'deg)' }], { duration: T * LAND, fill: 'forwards' }));
    coinTimers.push(setTimeout(function () { setTossHand(6); Snd.flip(); }, T * SNAP));
    // Once it settles, the view tips over the top of the coin so the face reads clearly.
    return sleep(T).then(function () {
      Snd.land();
      coinAnims.push($('coin').animate([
        { transform: 'rotateX(' + endDeg + 'deg) scale(1)' },
        { transform: 'rotateX(' + (endDeg - FLAT) + 'deg) scale(1.3)' }], { duration: 550, easing: 'ease-out', fill: 'forwards' }));
      return sleep(550);
    });
  }
  document.querySelectorAll('[data-call]').forEach(function (b) {
    b.onclick = async function () {
      var call = b.dataset.call;
      var t = HC.tossWins(call);                      // 50-50, decided before the coin lands
      $('toss-call').classList.add('hidden');
      $('toss-msg').textContent = 'You called ' + call + '...';
      await flipCoin(t.flip);
      var res = $('toss-result');
      res.textContent = t.flip === 'heads' ? 'Heads!' : 'Tails!';
      res.className = 'toss-result'; void res.offsetWidth; res.classList.add('pop');
      if (t.won) {
        Snd.right();
        $('toss-msg').textContent = 'You called ' + call + '. You win the toss! Bat or bowl first?';
        $('toss-choice').classList.remove('hidden');
      } else {
        var cpuBat = Math.random() < 0.5;
        tossFirstBat = cpuBat ? 'computer' : 'player';
        $('toss-msg').textContent = 'You called ' + call + '. ' + team().name + ' win the toss and will ' + (cpuBat ? 'bat' : 'bowl') + ' first.';
        $('btn-toss-continue').classList.remove('hidden');
      }
    };
  });
  document.querySelectorAll('[data-choice]').forEach(function (b) {
    b.onclick = function () {
      tossFirstBat = b.dataset.choice === 'bat' ? 'player' : 'computer';
      $('toss-choice').classList.add('hidden');
      startMatch();
    };
  });
  $('btn-toss-continue').onclick = startMatch;

  // ---------- match ----------
  function startMatch() {
    token++;
    match = HC.createMatch({ wickets: cfg.wickets, firstBat: tossFirstBat });
    history = []; stats = { right: 0, quick: 0, total: 0 };
    show('play');
    beginInnings();
  }
  function role() { return match.batting === 'player' ? 'bat' : 'bowl'; }
  function drawLabels() {
    var bat = role() === 'bat';
    $('me-label').textContent = bat ? batterName(match.current.index) : cfg.name;
    $('opp-label').textContent = (bat ? team().bowl : team().bat) + ' (' + team().code + ')';
    document.querySelector('.side.me').classList.toggle('batting', bat);
    document.querySelector('.side.opp').classList.toggle('batting', !bat);
  }
  function fists() {
    H.setPose($('hand-me'), 0); H.setPose($('hand-opp'), 0);
    anim($('hand-me')); anim($('hand-opp'));
    $('num-me').textContent = ''; $('num-opp').textContent = '';
  }
  function center(text, cls, sub) {
    var c = $('center-main');
    c.className = 'center-main'; c.textContent = text; void c.offsetWidth;
    if (cls) cls.split(' ').forEach(function (k) { c.classList.add(k); });
    $('center-sub').textContent = sub || '';
  }
  function beginInnings() {
    phase = 'waiting'; picked = null; lastPick = null; markPicked();
    fists(); center('', '', ''); hideMaths(); drawLabels();
    $('prompt').textContent = role() === 'bat' ? batterName(0) + ' is batting. Tap a number to start the count!'
                                                : 'You are bowling to ' + team().bat + '. Throw the same number to get ' + team().bat + ' out! Tap a number.';
    drawScore();
  }
  // What the player has earned with maths in the over being played: bonus runs when batting, runs saved when bowling.
  function earnedNow() { var s = match.snapshot(); return role() === 'bat' ? s.overBonus : s.overSaved; }
  function earnedText(n) { return role() === 'bat' ? 'This over +' + frac(n) : 'Saved this over ' + frac(n); }
  function drawScore() {
    var s = match.snapshot();
    $('sb-innings').textContent = 'Innings ' + s.innings + ': ' + sideName(s.batting) + ' bats';
    $('sb-score').textContent = s.total;
    var adj = s.overBonus - s.overSaved, chip = $('sb-bonus');
    chip.classList.toggle('hidden', !cfg.maths || adj === 0);
    chip.textContent = adj > 0 ? '+' + frac(adj) : '\u2212' + frac(-adj);
    chip.title = adj > 0 ? 'maths bonus this over, rounded up and added at the end of the over'
                         : 'runs saved this over, rounded up and taken off at the end of the over';
    $('sb-wk').textContent = 'Wickets left: ' + s.wicketsLeft;
    var ov = $('sb-over');
    ov.classList.toggle('hidden', !cfg.maths);
    $('sb-over-no').textContent = 'Over ' + s.overNo;
    ov.querySelectorAll('i').forEach(function (d, i) { d.classList.toggle('on', i < s.overBall); });
    ov.setAttribute('aria-label', 'Over ' + s.overNo + ', ' + s.overBall + ' of ' + HC.BALLS_PER_OVER + ' balls');
    $('sb-target').textContent = s.target === null ? '' :
      'Target ' + s.target + ' | ' + (s.batting === 'player' ? s.needed + ' more to win' : team().name + ' need ' + s.needed + ' more');
  }

  function onThrow(n) {
    if (!match || match.finished || paused || phase === 'maths' || !$('overlay').classList.contains('hidden')) return;
    picked = n; markPicked();
    if (phase === 'waiting') runBall();
  }

  async function runBall() {
    var my = ++token;
    phase = 'counting';
    var cpuRole = role() === 'bat' ? 'bowl' : 'bat';
    var cpu = AI.choose(cfg.level, cpuRole, history);
    fists(); drawLabels();
    anim($('hand-me'), 'shake'); anim($('hand-opp'), 'shake');
    $('prompt').textContent = picked ? 'You can change your pick until 3!' : 'Pick your throw before 3!';
    for (var i = 1; i <= 3; i++) {
      center(String(i), 'tick', ''); Snd.tick(i);
      await sleep(TICK_MS);
      await pauseGate();
      if (my !== token) return;
    }
    phase = 'revealing';
    var late = picked === null;
    var mine = late ? (lastPick || 1) : picked;
    lastPick = mine; picked = null; markPicked();
    history.push(mine);
    H.setPose($('hand-me'), mine); H.setPose($('hand-opp'), cpu);
    anim($('hand-me'), 'reveal'); anim($('hand-opp'), 'reveal');
    $('num-me').textContent = mine; $('num-opp').textContent = cpu;
    Snd.reveal();
    var batting = role() === 'bat';
    var before = match.snapshot().total;
    var batterIdx = match.current.index;
    var ev = match.playBall(batting ? mine : cpu, batting ? cpu : mine);
    drawScore();
    var who = batting ? batterName(batterIdx) : team().bat;
    if (ev.out) {
      center('OUT!', 'res out', 'Both threw ' + mine + '. ' + who + ' is out!');
      anim($(batting ? 'hand-me' : 'hand-opp'), 'loser');
      setTimeout(Snd.out, 120);
    } else {
      center('+' + ev.runs, 'res ' + (ev.runs === 6 ? 'six' : 'runs'), who + ' scores ' + ev.runs + (ev.runs === 6 ? '. SIX!' : ''));
      if (ev.runs === 6) { setTimeout(Snd.six, 120); confetti(40); } else setTimeout(function () { Snd.runs(ev.runs); }, 120);
    }
    $('prompt').textContent = late ? 'Too slow! Your last throw (' + mine + ') was used.' :
      (ev.next === 'continue' ? (ev.out && batting ? 'Next in: ' + batterName(match.current.index) + '!' : 'Pick your next throw!') : '');

    var next = ev.next, ov = ev.over;
    if (cfg.maths && !ev.out && next === 'continue' && !ov) {
      await sleep(900);
      if (my !== token) return;
      var got = await quickMaths(before, ev.runs, batting, my);
      if (my !== token) return;
      if (got > 0) {
        match.addBonus('player', got);
        drawScore();
        center(batting ? '+' + frac(got) : frac(got) + ' saved', 'res runs', got === QUICK ? 'Quick maths!' : 'Maths bonus!');
      }
      await sleep(900);
    } else {
      await sleep(ov ? 1400 : RESULT_MS);
    }
    await pauseGate();
    if (my !== token) return;
    if (next === 'continue' && !ov) {           // the sixth ball ends the over
      var eb = match.endBall(); ov = eb.over; next = eb.next;
    }
    var carded = false;
    if (ov && cfg.maths && overCardNeeded(ov, next)) {
      await overCard(ov, next);
      if (my !== token) return;
      carded = true;
    }
    drawScore();
    drawLabels();
    if (next === 'continue') {
      if (auto && !carded) { runBall(); }
      else {
        phase = 'waiting'; fists(); center('', '', '');
        if (picked) runBall(); else $('prompt').textContent = 'Tap a number for the next ball.';
      }
    } else if (next === 'innings-break') {
      phase = 'idle';
      var s = match.snapshot(), first = match.log[0];
      drawSums($('overlay-sums'), [first]);
      showOverlay('Innings over', sideName(first.batting) + ' scored ' + first.total + '. ' +
        (s.batting === 'player' ? 'You need ' : team().name + ' need ') + s.target + ' to win.', 'Start innings 2', beginInnings);
    } else {
      phase = 'idle';
      showResult();
    }
  }

  // The over card: the maths bonus for the over, rounded up, goes into the score.
  // Shown at the end of every over, when the chasing side passes the target with runs saved
  // waiting (the umpires' review), and when a chase ends all out with bonus runs waiting.
  function overCardNeeded(o, next) {
    if (o.reason === 'over' || o.reason === 'target') return true;
    return next === 'match-over' && o.batting === 'player' && o.bonus > 0 && o.before < o.target;
  }
  function overCard(o, next) {
    var s = match.snapshot(), done = next !== 'continue', me = cfg.name, them = team().name;
    var batting = o.batting === 'player', n = batting ? o.bonus : o.saved, raw = batting ? o.bonusRaw : o.savedRaw;
    var rounded = n && raw !== n ? ' (' + frac(raw) + ', rounded up)' : '';
    var sum = sideName(o.batting) + ' ' + o.before + (batting ? ' + ' : ' \u2212 ') + n + ' = ' + o.after + '.';
    var need = s.innings === 2 && !done ?
      (s.batting === 'player' ? ' Now ' + me + ' needs ' + plural(s.needed, 'more run') + ' to win.' : ' ' + them + ' need ' + plural(s.needed, 'more run') + '.') : '';
    var title, text, btn = done ? 'See the result' : 'Next over';
    if (o.reason === 'target') {
      title = 'Umpires\u2019 review!';
      text = them + ' reached the target, but ' + me + ' saved ' + plural(n, 'run') + rounded + ' in this over with quick maths! ' + sum +
        (done ? ' Even so, ' + them + ' still got there.' : ' The over ends here.' + need);
    } else if (o.reason === 'innings') {
      title = 'Last over bonus!';
      text = me + ' is out ' + plural(o.target - o.before, 'run') + ' short. But the umpires add ' + plural(n, 'bonus run') + rounded +
        ' from this over! ' + sum + ' ' + (o.after >= o.target ? 'That wins the match!' : o.after === o.target - 1 ? 'That ties the match!' : 'Not quite enough this time.');
    } else {
      title = 'End of over ' + o.over;
      if (!n) text = 'No maths bonus in this over. Keep going!' + need;
      else text = (batting ? me + ' earned ' + plural(n, 'bonus run') : me + ' saved ' + plural(n, 'run')) + rounded +
        ' with quick maths in this over. ' + sum + (done ? (batting ? ' That wins the match!' : '') : need);
    }
    if (n) { Snd.six(); if (batting || o.reason === 'target') confetti(40); }
    drawScore();
    $('overlay-sums').classList.add('hidden');
    return new Promise(function (resolve) { showOverlay(title, text, btn, resolve); });
  }

  // A line per innings, such as "India: 15 − 4 saved = 11". Only innings with maths in them get the sum.
  function drawSums(box, innings) {
    box.textContent = '';
    function row(a, b) {
      var r = document.createElement('div');
      var n = document.createElement('span'); n.textContent = a;
      var v = document.createElement('b'); v.textContent = b;
      r.appendChild(n); r.appendChild(v); box.appendChild(r);
    }
    innings.forEach(function (L) {
      if (!L.bonus && !L.saved) return;
      row(sideName(L.batting), L.runs + (L.bonus ? ' + ' + L.bonus + ' maths bonus' : '') +
        (L.saved ? ' \u2212 ' + L.saved + ' saved' : '') + ' = ' + L.total);
      var parts = (L.overs || []).filter(function (o) { return o.bonus || o.saved; }).map(function (o) {
        return 'Over ' + o.over + ': ' + (o.bonus ? '+' + o.bonus : '\u2212' + o.saved);
      });
      if (parts.length) row('', parts.join(' \u00b7 '));
    });
    box.classList.toggle('hidden', !box.children.length);
  }

  // ---------- quick maths ----------
  var mathsState = null;
  var mIn = $('maths-in'), screenPlay = $('screen-play');
  $('maths').addEventListener('submit', function (e) { e.preventDefault(); finishMaths(false); });
  mIn.addEventListener('input', onMathsInput);
  function onMathsInput() {
    var v = mIn.value.replace(/\D/g, '').slice(0, 3);
    if (v !== mIn.value) mIn.value = v;
    // A right answer counts straight away, so a phone keyboard with no Enter key still works.
    if (mathsState && !mathsState.done && v !== '' && Number(v) === mathsState.answer) finishMaths(false);
  }
  function refocusMaths() {
    if (mathsState && !mathsState.done) setTimeout(function () { mIn.focus({ preventScroll: true }); }, 30);
  }
  function closeMathsPanel() {
    $('maths').classList.add('hidden'); screenPlay.classList.remove('maths-open');
    mIn.blur(); window.scrollTo(0, 0);
  }
  function hideMaths() {
    if (mathsState && !mathsState.done) { mathsState.done = true; clearInterval(mathsState.timer); mathsState.resolve(0); }
    mathsState = null;
    closeMathsPanel();
  }
  function drawMathsTotal(extra) {
    $('maths-total').textContent = earnedText(earnedNow() + (extra || 0));
  }
  function finishMaths(timeUp) {
    var st = mathsState; if (!st || st.done) return;
    st.done = true; clearInterval(st.timer);
    var typed = mIn.value.trim();
    var right = typed !== '' && Number(typed) === st.answer;
    var quick = right && st.elapsed <= st.total / 2;
    var got = right ? (quick ? QUICK : RIGHT) : 0;
    stats.total++; if (right) stats.right++; if (quick) stats.quick++;
    $('maths').classList.add(right ? 'right' : 'wrong');
    drawMathsTotal(got);
    if (right) {
      Snd.right();
      $('maths-hint').textContent = (quick ? 'Quick! +' : 'Right! +') + frac(got);
      $('prompt').textContent = (quick ? 'Quick and right! ' : 'Right! ') +
        (st.batting ? '+' + frac(got) + ' bonus run, added' : frac(got) + ' run saved, taken off') + ' at the end of the over.';
    } else {
      Snd.wrong();
      mIn.value = st.answer;
      $('maths-hint').textContent = 'It is ' + st.answer;
      $('prompt').textContent = (timeUp && typed === '' ? 'Time is up. ' : '') + 'The answer is ' + st.answer + '. No problem, keep going!';
    }
    mIn.readOnly = true;
    setTimeout(function () {
      closeMathsPanel();
      if (phase === 'maths') phase = 'revealing';   // taps on the throws count again for the next ball
      st.resolve(got);
    }, 1200);
  }
  function quickMaths(a, b, batting, my) {
    return new Promise(function (resolve) {
      var st = mathsState = { answer: a + b, done: false, resolve: resolve, elapsed: 0,
                              total: cfg.mathsSecs * 1000, batting: batting };
      phase = 'maths';
      $('maths').className = 'maths';
      screenPlay.classList.add('maths-open');
      $('maths-q').textContent = a + ' + ' + b + ' =';
      mIn.value = ''; mIn.readOnly = false;
      $('maths-hint').textContent = 'Quick: +' + frac(QUICK);
      drawMathsTotal(0);
      $('prompt').textContent = batting ? 'Quick Maths! What is your new score?' : 'Quick Maths! What is ' + team().name + '\u2019s new score?';
      var fill = $('maths-fill');
      fill.style.transform = 'scaleX(1)';
      var last = Date.now();
      st.timer = setInterval(function () {
        var now = Date.now(), dt = now - last; last = now;
        if (my !== token) { hideMaths(); return; }
        if (paused || st.done) return;          // the timer stops while the menu or rules are open
        st.elapsed += dt;
        fill.style.transform = 'scaleX(' + Math.max(0, 1 - st.elapsed / st.total) + ')';
        if (st.elapsed > st.total / 2) { $('maths-hint').textContent = 'Right: +' + frac(RIGHT); fill.classList.add('late'); }
        else fill.classList.remove('late');
        if (st.elapsed >= st.total) finishMaths(true);
      }, 100);
      setTimeout(function () { if (mathsState === st && !st.done) mIn.focus({ preventScroll: true }); }, 60);
    });
  }

  function showOverlay(title, text, btn, cb) {
    $('overlay-title').textContent = title; $('overlay-text').textContent = text;
    $('overlay-btn').textContent = btn;
    $('overlay').classList.remove('hidden');
    $('overlay-btn').onclick = function () { $('overlay').classList.add('hidden'); cb(); };
  }

  // ---------- result ----------
  function showResult() {
    var r = match.result, sc = match.snapshot().scores, t, txt, them = team().name;
    var wl = function () { return plural(r.wicketsLeft, 'wicket') + ' left.'; };
    if (r.by === 'tie') { t = 'It is a tie!'; txt = 'Both sides scored ' + sc.player + '.'; }
    else if (r.winner === 'player') {
      t = 'You win, ' + cfg.name + '!';
      if (r.by === 'chase' && !r.wicketsLeft) txt = 'You were all out, but the maths bonus from your last over got you there!';
      else {
        txt = r.by === 'chase' ? 'You chased it down with ' + wl() : 'You won by ' + plural(r.margin, 'run') + '.';
        if (r.mathsSwing) txt += ' Your maths made the difference!';
      }
    } else {
      t = them + ' wins';
      txt = r.by === 'chase' ? them + ' chased it down with ' + wl() : them + ' won by ' + plural(r.margin, 'run') + '. Try again!';
    }
    if (r.winner === 'player') { Snd.win(); confetti(90); } else if (r.winner === 'computer') Snd.lose();
    var now = new Date().toISOString(), opponent = them + ' (' + levelLabel() + ')';
    Store.add({
      date: now, name: cfg.name, opponent: opponent, wickets: match.wickets,
      playerScore: sc.player, computerScore: sc.computer, firstBat: match.firstBat,
      mathsRight: cfg.maths ? stats.right : null, mathsTotal: cfg.maths ? stats.total : null,
      result: r.winner === null ? 'tied' : (r.winner === 'player' ? 'won' : 'lost'), version: VERSION
    });
    var best = 0, bestName = '';
    var mine = match.batters.filter(function (b) { return b.side === 'player'; });
    var entries = [];
    mine.forEach(function (b) {
      var entry = { name: batterName(b.index), runs: b.runs, bonus: HC.whole(b.bonus || 0), balls: b.balls,   // runs off the bat only
                    out: b.out, opponent: opponent, date: now };
      var rank = Store.addTop(entry); entries.push(entry);
      if (rank && (!best || rank <= best)) { best = rank; bestName = batterName(b.index); }
    });
    $('result-title').textContent = t; $('result-text').textContent = txt;
    var box = $('result-scores'); box.textContent = '';
    [[cfg.name, sc.player], [them, sc.computer]].forEach(function (p) {
      var d = document.createElement('div'); d.textContent = p[0];
      var b = document.createElement('b'); b.textContent = p[1]; d.appendChild(b); box.appendChild(d);
    });
    var lastLog = match.log;
    drawSums($('result-sums'), match.log);
    if (cfg.maths && stats.total) {
      var acc = document.createElement('div');
      var a1 = document.createElement('span'); a1.textContent = 'Quick Maths';
      var a2 = document.createElement('b');
      a2.textContent = stats.right + ' of ' + stats.total + ' right' + (stats.quick ? ' (' + stats.quick + ' quick)' : '');
      acc.appendChild(a1); acc.appendChild(a2); $('result-sums').appendChild(acc);
      $('result-sums').classList.remove('hidden');
    }
    var bl = $('result-batters'); bl.textContent = '';
    mine.forEach(function (b) {
      var row = document.createElement('div');
      var n = document.createElement('span'); n.textContent = batterName(b.index) + (b.out ? '' : ' (not out)');
      var v = document.createElement('b');
      v.textContent = (b.runs + HC.whole(b.bonus || 0)) + ' off ' + plural(b.balls, 'ball') + (b.bonus ? ' (+' + HC.whole(b.bonus) + ' maths)' : '');
      row.appendChild(n); row.appendChild(v); bl.appendChild(row);
    });
    if (best) {
      var badge = document.createElement('div'); badge.className = 'badge';
      badge.textContent = best === 1 ? 'New high score: ' + bestName + '!' : bestName + ' made the Top 10 at #' + best + '!';
      bl.appendChild(badge);
    }
    // One batter: their line is already in the sums and the Top 5 row, so skip the batter list.
    bl.classList.toggle('hidden', mine.length < 2);
    resultEntries.runs = entries; resultEntries.bonus = [];
    if (cfg.maths && stats.total) {
      var myBonus = 0;
      (lastLog || []).forEach(function (inn) { myBonus += inn.batting === 'player' ? (inn.bonus || 0) : (inn.saved || 0); });
      var be = { name: cfg.name, bonus: myBonus, right: stats.right, total: stats.total, opponent: opponent, date: now };
      if (myBonus > 0) { Store.addTopBonus(be); resultEntries.bonus = [be]; }
    }
    $('result-top-tabs').classList.toggle('hidden', !cfg.maths);
    document.querySelectorAll('#result-top-tabs button').forEach(function (x) { x.classList.toggle('on', x.dataset.rt === 'runs'); });
    drawResultTop('runs');
    match = null;
    show('result');
  }
  $('btn-again').onclick = startToss;
  $('btn-home').onclick = function () { drawHome(); show('home'); };

  // ---------- records ----------
  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }
  // One row of a top list. kind 'runs' shows runs (* = not out); 'bonus' shows maths bonus runs.
  function topRow(x, rankNo, mine, compact, kind) {
    var row = document.createElement('div');
    row.className = 'rec top' + (rankNo === 1 ? ' first' : '') + (mine ? ' mine' : '') + (rankNo ? '' : ' outside') + (compact ? ' compact' : '');
    var rank = document.createElement('span'); rank.className = 'rank'; rank.textContent = rankNo || '-';
    var mid = document.createElement('span'); mid.textContent = x.name + (mine ? ' (this match)' : '');
    if (!compact) {
      var sub = document.createElement('span'); sub.className = 'sub';
      sub.textContent = (kind === 'bonus' ? (x.total ? x.right + ' of ' + x.total + ' sums right' : '') : plural(x.balls, 'ball')) +
        ' vs ' + x.opponent + ', ' + fmtDate(x.date);
      mid.appendChild(sub);
    }
    var runs = document.createElement('span'); runs.className = 'runs';
    if (kind === 'bonus') runs.textContent = '+' + x.bonus;
    else {
      runs.textContent = x.runs + (x.out === false ? '*' : '');
      var balls = document.createElement('small'); balls.className = 'balls'; balls.textContent = ' off ' + plural(x.balls, 'ball');
      runs.appendChild(balls);
    }
    row.appendChild(rank); row.appendChild(mid); row.appendChild(runs);
    return row;
  }
  // The Top 5 at the end of a match (one line per score), with this match highlighted.
  // A score outside the Top 5 gets its own row under it, with its rank.
  // With Quick Maths on, a toggle switches to the Top 5 maths bonus.
  var RESULT_TOP = 5, resultEntries = { runs: [], bonus: [] };
  function drawResultTop(kind) {
    var list = $('result-top-list'); list.textContent = '';
    var all = kind === 'bonus' ? Store.topBonus() : Store.top(), tops = all.slice(0, RESULT_TOP);
    var entries = resultEntries[kind];
    if (!cfg.maths) { var h = document.createElement('h3'); h.textContent = 'Top Scores'; list.appendChild(h); }
    if (!tops.length) { var e0 = document.createElement('p'); e0.className = 'rec-note'; e0.textContent = 'No bonus runs yet.'; list.appendChild(e0); }
    var ids = entries.map(function (e) { return e.id; });
    tops.forEach(function (x, i) { list.appendChild(topRow(x, i + 1, ids.indexOf(x.id) >= 0, true, kind)); });
    entries.forEach(function (e) {
      if (tops.some(function (x) { return x.id === e.id; })) return;
      var rankAll = 0, val = function (x) { return kind === 'bonus' ? x.bonus : x.runs; };
      all.forEach(function (x, i) { if (x.id === e.id) rankAll = i + 1; });
      // Not kept in the saved Top 10: rank it against the saved list anyway.
      if (!rankAll) rankAll = all.filter(function (x) { return val(x) > val(e); }).length + 1;
      list.appendChild(topRow(e, rankAll, true, true, kind));
    });
  }
  document.querySelectorAll('#result-top-tabs button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('#result-top-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      drawResultTop(b.dataset.rt);
    };
  });
  function drawRecords() {
    resetManage();
    var top = $('rec-top'); top.textContent = '';
    var tops = Store.top();
    if (!tops.length) {
      var e0 = document.createElement('p'); e0.className = 'rec-empty'; e0.textContent = 'No top scores yet. Go bat!'; top.appendChild(e0);
    }
    tops.forEach(function (x, i) { top.appendChild(topRow(x, i + 1, false, false, 'runs')); });
    var bl = $('rec-bonus'); bl.textContent = '';
    var bonuses = Store.topBonus();
    if (!bonuses.length) {
      var eb = document.createElement('p'); eb.className = 'rec-empty'; eb.textContent = 'No maths bonus yet. Switch on Quick Maths and play!'; bl.appendChild(eb);
    }
    bonuses.forEach(function (x, i) { bl.appendChild(topRow(x, i + 1, false, false, 'bonus')); });

    var s = Store.summary(), sum = $('rec-summary'), list = $('rec-list');
    sum.textContent = ''; list.textContent = '';
    [['Played', s.played], ['Won', s.won], ['Lost', s.lost], ['Tied', s.tied]].forEach(function (p) {
      var d = document.createElement('div'); var b = document.createElement('b');
      b.textContent = p[1]; d.appendChild(b); d.appendChild(document.createTextNode(p[0])); sum.appendChild(d);
    });
    var recs = Store.list();
    if (!recs.length) {
      var e = document.createElement('p'); e.className = 'rec-empty'; e.textContent = 'No matches yet. Go play one!'; list.appendChild(e);
    }
    recs.forEach(function (m) {
      var row = document.createElement('div'); row.className = 'rec';
      var tag = document.createElement('span'); tag.className = 'tag ' + m.result; tag.textContent = m.result.toUpperCase();
      var mid = document.createElement('span');
      mid.textContent = m.name + ' ' + m.playerScore + ' vs ' + (m.opponent || 'Computer') + ' ' + m.computerScore + ' (' + plural(m.wickets, 'wkt') + ')';
      if (m.mathsTotal) {
        var sub = document.createElement('span'); sub.className = 'sub';
        sub.textContent = 'Maths ' + m.mathsRight + ' of ' + m.mathsTotal + ' right';
        mid.appendChild(sub);
      }
      var when = document.createElement('span'); when.className = 'when'; when.textContent = fmtDate(m.date);
      row.appendChild(tag); row.appendChild(mid); row.appendChild(when); list.appendChild(row);
    });
  }

  // ---------- effects ----------
  function confetti(n) {
    var fx = $('fx'), colors = ['#ffc83d', '#e0483c', '#2f6fdc', '#a14bff', '#2e8b4a', '#fff'];
    for (var i = 0; i < n; i++) {
      var c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (1.4 + Math.random() * 1.6) + 's';
      c.style.animationDelay = Math.random() * 0.4 + 's';
      fx.appendChild(c);
      setTimeout(function (el) { el.remove(); }.bind(null, c), 3600);
    }
  }
})();
