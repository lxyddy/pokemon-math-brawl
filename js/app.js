/* ==========================================================================
   宝可梦数学大乱斗 · Main Game Controller & Battle State Machine
   ========================================================================== */

(function () {
  var STATS_KEY = 'pmb_stats_v1';
  var PREFS_KEY = 'pmb_prefs_v1';

  var RANKS = [
    { minWins: 0, icon: '🥚', name: '新手训练家' },
    { minWins: 2, icon: '🥉', name: '见习挑战者' },
    { minWins: 5, icon: '🥈', name: '道馆精英' },
    { minWins: 10, icon: '🥇', name: '速算大师' },
    { minWins: 20, icon: '👑', name: '宝可梦冠军' },
    { minWins: 35, icon: '🌟', name: '数学传说王' }
  ];

  var BADGE_DEFS = [
    { id: 'first_win', icon: '🎉', name: '初战告捷', desc: '赢下第1场对战', check: function (s) { return s.totalWins >= 1; } },
    { id: 'speed_ult', icon: '⚡', name: '闪电大招', desc: '累计释放5次究极大招', check: function (s) { return s.totalUlts >= 5; } },
    { id: 'combo_5', icon: '🔥', name: '五连狂飙', desc: '达成5连击及以上', check: function (s) { return s.bestCombo >= 5; } },
    { id: 'fast_2s', icon: '🚀', name: '光速大脑', desc: '2秒内答对任意题目', check: function (s) { return s.fastestMs > 0 && s.fastestMs <= 2000; } },
    { id: 'gauntlet_clear', icon: '🏆', name: '道馆制霸', desc: '通关3连道馆车轮战', check: function (s) { return s.gauntletWins >= 1; } },
    { id: 'tier_100', icon: '🧠', name: '百以内王者', desc: '在100以内档位获胜', check: function (s) { return s.won100 >= 1; } },
    { id: 'mixed_master', icon: '🌪️', name: '全能算神', desc: '在全能混合模式获胜', check: function (s) { return s.wonMixed >= 1; } },
    { id: 'solved_50', icon: '📚', name: '勤学小能手', desc: '累计答对50道题', check: function (s) { return s.totalCorrect >= 50; } },
    { id: 'wins_10', icon: '👑', name: '十胜荣耀', desc: '累计赢下10场对战', check: function (s) { return s.totalWins >= 10; } }
  ];

  var defaultStats = {
    totalWins: 0,
    totalBattles: 0,
    totalCorrect: 0,
    totalUlts: 0,
    bestCombo: 0,
    fastestMs: 0,
    gauntletWins: 0,
    won100: 0,
    wonMixed: 0
  };

  var defaultPrefs = {
    playerId: 'pikachu',
    enemyId: 'squirtle',
    tier: 20,
    opMode: 'addsub',
    bracketMode: 'mix',
    battleMode: 'single',
    pace: 'normal',
    instantFire: true
  };

  var stats = loadJson(STATS_KEY, defaultStats);
  var prefs = loadJson(PREFS_KEY, defaultPrefs);
  var rosterFilters = {
    player: { type: 'all', query: '' },
    enemy: { type: 'all', query: '' }
  };

  var battle = null;
  var activeTimers = [];
  var gaugeRaf = null;
  var bubbleTimers = { player: null, enemy: null };
  var modalKeyHandler = null;

  var $ = function (id) { return document.getElementById(id); };

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return Object.assign({}, fallback);
      var parsed = JSON.parse(raw);
      return Object.assign({}, fallback, parsed);
    } catch (e) {
      return Object.assign({}, fallback);
    }
  }

  function saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }

  function later(fn, ms) {
    var t = setTimeout(function () {
      var idx = activeTimers.indexOf(t);
      if (idx >= 0) activeTimers.splice(idx, 1);
      fn();
    }, ms);
    activeTimers.push(t);
    return t;
  }

  function clearAllTimers() {
    for (var i = 0; i < activeTimers.length; i++) {
      clearTimeout(activeTimers[i]);
    }
    activeTimers = [];
    if (gaugeRaf !== null) {
      cancelAnimationFrame(gaugeRaf);
      gaugeRaf = null;
    }
    clearTimeout(bubbleTimers.player);
    clearTimeout(bubbleTimers.enemy);
  }

  function toast(msg, variant) {
    var stack = $('toast-stack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (variant ? ' ' + variant : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2400);
  }

  function getRank(wins) {
    var best = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) {
      if (wins >= RANKS[i].minWins) best = RANKS[i];
    }
    return best;
  }

  function updateHud() {
    var r = getRank(stats.totalWins);
    $('hud-rank-icon').textContent = r.icon;
    $('hud-rank-text').textContent = r.name;
    $('hud-wins-text').textContent = stats.totalWins + '胜';
    $('hud-sound-icon').textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  /* ======================================================================
     LOBBY RENDERING & INTERACTION
     ====================================================================== */
  function renderTierButtons() {
    var wrap = $('tier-group');
    wrap.innerHTML = '';
    MathEngine.TIERS.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tier-chip' + (prefs.tier === t ? ' is-selected' : '');
      btn.dataset.tier = String(t);
      btn.textContent = t + '以内';
      btn.addEventListener('click', function () {
        SoundFX.click();
        prefs.tier = t;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
      wrap.appendChild(btn);
    });
  }

  function renderTypeFilterBar(containerId, side) {
    var wrap = $(containerId);
    if (!wrap || !window.POKEMON_TYPES) return;
    wrap.innerHTML = '';
    var activeType = rosterFilters[side].type;
    POKEMON_TYPES.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tf-pill' + (activeType === t.id ? ' is-active' : '');
      btn.style.background = activeType === t.id ? '' : (t.color + '44');
      btn.textContent = t.icon + t.label;
      btn.addEventListener('click', function () {
        SoundFX.click();
        rosterFilters[side].type = t.id;
        renderLobbyRoster(side);
      });
      wrap.appendChild(btn);
    });
  }

  function getFilteredRoster(side) {
    var f = rosterFilters[side];
    var q = (f.query || '').trim().toLowerCase();
    return POKEMON_ROSTER.filter(function (p) {
      if (f.type !== 'all' && p.type !== f.type) return false;
      if (!q) return true;
      return p.name.toLowerCase().indexOf(q) >= 0 ||
             (p.enName && p.enName.toLowerCase().indexOf(q) >= 0) ||
             p.typeLabel.indexOf(q) >= 0 ||
             String(p.dexId) === q;
    });
  }

  function renderLobbyRoster(side, scrollSelected) {
    var isPlayer = side === 'player';
    var containerId = isPlayer ? 'player-roster' : 'enemy-roster';
    var filterBarId = isPlayer ? 'player-type-filter' : 'enemy-type-filter';
    var countId = isPlayer ? 'player-count' : 'enemy-count';
    var selectedId = isPlayer ? prefs.playerId : prefs.enemyId;

    renderTypeFilterBar(filterBarId, side);
    var list = getFilteredRoster(side);
    if ($(countId)) $(countId).textContent = list.length;

    var container = $(containerId);
    container.innerHTML = '';
    if (list.length === 0) {
      container.innerHTML = '<div class="roster-empty">没有找到匹配的宝可梦，换个关键词或点「全部」试试！</div>';
      return;
    }

    list.forEach(function (p) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'poke-card' + (p.id === selectedId ? ' is-selected' : '');
      card.dataset.pokeId = p.id;
      var portrait = (window.Pokemon3D && Pokemon3D.getPortraitHtml(p)) || p.renderSvg();
      card.innerHTML =
        (p.id === selectedId ? '<span class="poke-check">✓</span>' : '') +
        '<span class="poke-portrait-slot">' + portrait + '</span>' +
        '<span class="poke-card-name">' + p.name + '</span>' +
        '<span class="poke-card-type" style="background:' + p.color + '33">' + p.typeLabel + '</span>';
      card.addEventListener('click', function () {
        SoundFX.selectPokemon(p.cryPitch);
        if (isPlayer) prefs.playerId = p.id;
        else prefs.enemyId = p.id;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
      container.appendChild(card);
    });

    if (scrollSelected) {
      var sel = container.querySelector('.poke-card.is-selected');
      if (sel && typeof sel.scrollIntoView === 'function') {
        sel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }

  function renderLobbyState(scrollSide) {
    renderLobbyRoster('player', scrollSide === 'player' || scrollSide === 'both');
    renderLobbyRoster('enemy', scrollSide === 'enemy' || scrollSide === 'both');

    // Update live 3D VS showcase + nameplates
    var pPoke = getPokemonById(prefs.playerId);
    var ePoke = getPokemonById(prefs.enemyId);

    if (window.Pokemon3D && Pokemon3D.isAvailable()) {
      Pokemon3D.mountLobby($('lobby-3d-stage'));
      Pokemon3D.setLobbyFighters(pPoke, ePoke);
    }

    $('preview-player-name').textContent = pPoke.name + ' · ' + pPoke.typeLabel;
    $('preview-player-moves').innerHTML =
      '<span class="move-mini">' + pPoke.moves.small + '</span>' +
      '<span class="move-mini ult">⚡' + pPoke.moves.ultimate.split('·')[0] + '</span>';

    $('preview-enemy-name').textContent = ePoke.name + ' · ' + ePoke.typeLabel;
    $('preview-enemy-moves').innerHTML =
      '<span class="move-mini">' + ePoke.moves.small + '</span>' +
      '<span class="move-mini ult">⚡' + ePoke.moves.ultimate.split('·')[0] + '</span>';

    var badge = $('matchup-badge');
    badge.className = 'matchup-badge';
    if (hasTypeAdvantage(pPoke.type, ePoke.type)) {
      badge.classList.add('adv-player');
      badge.textContent = '✨ 我方属性克制 +15%';
    } else if (hasTypeAdvantage(ePoke.type, pPoke.type)) {
      badge.classList.add('adv-enemy');
      badge.textContent = '🔥 强劲对手挑战';
    } else {
      badge.textContent = '⚖️ 公平巅峰对决';
    }

    // Highlight tiers, ops, bracket modes, modes, pace
    document.querySelectorAll('#tier-group .tier-chip').forEach(function (el) {
      el.classList.toggle('is-selected', Number(el.dataset.tier) === prefs.tier);
    });
    document.querySelectorAll('#op-group .op-chip').forEach(function (el) {
      el.classList.toggle('is-selected', el.dataset.op === prefs.opMode);
    });
    document.querySelectorAll('#bracket-mode-group .bracket-chip').forEach(function (el) {
      el.classList.toggle('is-selected', el.dataset.bracket === prefs.bracketMode);
    });
    document.querySelectorAll('#battle-mode-group .choice-chip').forEach(function (el) {
      el.classList.toggle('is-selected', el.dataset.bmode === prefs.battleMode);
    });
    document.querySelectorAll('#pace-group .choice-chip').forEach(function (el) {
      el.classList.toggle('is-selected', el.dataset.pace === prefs.pace);
    });

    $('selected-tier-hint').textContent = '当前：' + prefs.tier + '以内';
    var modeText = prefs.battleMode === 'gauntlet' ? '3连道馆车轮战' : '1v1单挑';
    var bText = MathEngine.BRACKET_LABELS[prefs.bracketMode] || '含括号混合';
    $('launch-summary').textContent =
      '⚡ ' + pPoke.name + ' VS ' + ePoke.name +
      ' · ' + prefs.tier + '以内' + MathEngine.OP_LABELS[prefs.opMode] +
      ' · ' + bText + ' · ' + modeText;
  }

  function showLobby() {
    clearAllTimers();
    battle = null;
    if (window.Pokemon3D) Pokemon3D.pauseBattle();
    $('view-battle').classList.add('hidden');
    $('view-lobby').classList.remove('hidden');
    $('btn-back-lobby').classList.add('hidden');
    $('ultimate-cutin').classList.add('hidden');
    renderLobbyState();
    if (window.Pokemon3D) Pokemon3D.resumeLobby();
  }

  /* ======================================================================
     BATTLE INITIALIZATION & STAGE HELPERS
     ====================================================================== */
  function buildGauntletQueue(firstEnemyId, playerId) {
    var queue = [firstEnemyId];
    var others = POKEMON_ROSTER.map(function (p) { return p.id; }).filter(function (id) {
      return id !== firstEnemyId && id !== playerId;
    });
    // Shuffle
    for (var i = others.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = others[i];
      others[i] = others[j];
      others[j] = tmp;
    }
    while (queue.length < 3 && others.length > 0) {
      queue.push(others.shift());
    }
    return queue;
  }

  function startBattle(revengeQuestions) {
    clearAllTimers();
    MathEngine.resetHistory();
    SoundFX.unlock();

    var pPoke = getPokemonById(prefs.playerId);
    var enemyQueue = (revengeQuestions && revengeQuestions.length > 0)
      ? [prefs.enemyId]
      : (prefs.battleMode === 'gauntlet'
        ? buildGauntletQueue(prefs.enemyId, prefs.playerId)
        : [prefs.enemyId]);

    var ePoke = getPokemonById(enemyQueue[0]);

    battle = {
      isRevenge: !!(revengeQuestions && revengeQuestions.length > 0),
      revengePool: revengeQuestions ? revengeQuestions.slice() : [],
      mode: prefs.battleMode,
      tier: prefs.tier,
      opMode: prefs.opMode,
      bracketMode: prefs.bracketMode || 'mix',
      pace: prefs.pace,
      enemyQueue: enemyQueue,
      stageIndex: 0,
      player: pPoke,
      enemy: ePoke,
      playerMaxHp: pPoke.hpBase,
      playerHp: pPoke.hpBase,
      enemyMaxHp: ePoke.hpBase,
      enemyHp: ePoke.hpBase,
      energy: 0,
      potions: 1,
      combo: 0,
      maxCombo: 0,
      qCount: 0,
      correctCount: 0,
      wrongAttemptsTotal: 0,
      currentWrongStreak: 0,
      fastestMs: 0,
      biggestHit: 0,
      ultsUsed: 0,
      mistakes: [],
      currentQ: null,
      qStartTime: 0,
      budgetMs: MathEngine.getTimeBudget(prefs.tier, prefs.opMode, prefs.pace),
      typed: '',
      locked: false,
      ended: false
    };

    $('chk-instant-fire').checked = !!prefs.instantFire;
    if (window.Pokemon3D) Pokemon3D.pauseLobby();
    $('view-lobby').classList.add('hidden');
    $('view-battle').classList.remove('hidden');
    $('btn-back-lobby').classList.remove('hidden');
    $('floating-dmg-layer').innerHTML = '';

    $('battle-revenge-badge').classList.toggle('hidden', !battle.isRevenge);
    $('battle-tier-badge').textContent = battle.tier + '以内 · ' + MathEngine.OP_LABELS[battle.opMode] + ' · ' + (MathEngine.BRACKET_LABELS[battle.bracketMode] || '含括号');

    if (window.Pokemon3D && Pokemon3D.isAvailable()) {
      $('arena-stage').classList.add('arena-has-3d');
      Pokemon3D.mountBattle($('battle-3d-stage'));
      Pokemon3D.setBattleFighters(battle.player, battle.enemy);
    } else {
      $('arena-stage').classList.remove('arena-has-3d');
    }

    setupStageVisuals();
    sayBubble('player', pickRandomQuip(battle.player, 'intro'), 2200);
    sayBubble('enemy', pickRandomQuip(battle.enemy, 'intro'), 2200);
    nextQuestion();
  }

  function setupStageVisuals() {
    var p = battle.player;
    var e = battle.enemy;
    var stageCount = battle.enemyQueue.length;

    $('battle-stage-badge').textContent =
      battle.isRevenge ? '💪 错题复仇' :
      (stageCount > 1 ? '🏆 道馆第 ' + (battle.stageIndex + 1) + '/' + stageCount + ' 战' : '⚔️ 1v1 自由单挑');

    $('player-battle-name').textContent = p.name;
    $('player-battle-type').textContent = p.typeLabel;
    $('player-battle-type').style.background = p.color;
    $('player-sprite').innerHTML = p.renderSvg();
    $('player-sprite').className = 'pokemon-sprite';

    $('enemy-battle-name').textContent = e.name;
    $('enemy-battle-type').textContent = e.typeLabel;
    $('enemy-battle-type').style.background = e.color;
    $('enemy-sprite').innerHTML = e.renderSvg();
    $('enemy-sprite').className = 'pokemon-sprite enemy-facing';

    var hasAdv = hasTypeAdvantage(p.type, e.type);
    $('enemy-adv-pill').classList.toggle('hidden', !hasAdv);

    // Stage dots for gauntlet
    var dots = $('enemy-stage-dots');
    dots.innerHTML = '';
    if (stageCount > 1) {
      for (var i = 0; i < stageCount; i++) {
        var d = document.createElement('span');
        d.className = 'stage-dot' + (i < battle.stageIndex ? ' done' : (i === battle.stageIndex ? ' active' : ''));
        dots.appendChild(d);
      }
    }

    updateHpBars(true);
    updateEnergyBar();
    updateComboBadge();
    updatePotionBtn();
  }

  function updateHpBars(instant) {
    if (!battle) return;
    var pPct = Math.max(0, Math.min(100, (battle.playerHp / battle.playerMaxHp) * 100));
    var ePct = Math.max(0, Math.min(100, (battle.enemyHp / battle.enemyMaxHp) * 100));

    $('player-hp-now').textContent = Math.max(0, Math.round(battle.playerHp));
    $('player-hp-max').textContent = battle.playerMaxHp;
    $('enemy-hp-now').textContent = Math.max(0, Math.round(battle.enemyHp));
    $('enemy-hp-max').textContent = battle.enemyMaxHp;

    var pFill = $('player-hp-fill');
    var pGhost = $('player-hp-ghost');
    var eFill = $('enemy-hp-fill');
    var eGhost = $('enemy-hp-ghost');

    if (instant) {
      pGhost.style.transition = 'none';
      eGhost.style.transition = 'none';
    } else {
      pGhost.style.transition = '';
      eGhost.style.transition = '';
    }

    pFill.style.width = pPct + '%';
    pGhost.style.width = pPct + '%';
    eFill.style.width = ePct + '%';
    eGhost.style.width = ePct + '%';

    pFill.className = 'hp-fill' + (pPct <= 30 ? ' hp-danger' : (pPct <= 58 ? ' hp-warn' : ''));
    eFill.className = 'hp-fill' + (ePct <= 30 ? ' hp-danger' : (ePct <= 58 ? ' hp-warn' : ''));

    // Enemy mood badge
    var mood = '😎 精神满满';
    if (ePct <= 0) mood = '💫 晕倒啦！';
    else if (ePct <= 25) mood = '😭 快撑不住啦！';
    else if (ePct <= 55) mood = '😰 汗流浃背！';
    else if (ePct <= 80) mood = '😤 认真起来了！';
    $('enemy-mood-badge').textContent = mood;

    if (instant) {
      // force reflow to restore smooth ghost transitions next tick
      void pGhost.offsetWidth;
      pGhost.style.transition = '';
      eGhost.style.transition = '';
    }
  }

  function updateEnergyBar() {
    if (!battle) return;
    var pct = Math.max(0, Math.min(100, battle.energy));
    $('player-energy-fill').style.width = pct + '%';
    $('player-energy-fill').classList.toggle('is-full', pct >= 100);
    $('player-energy-val').textContent = Math.round(pct) + '%';
    $('player-aura').classList.toggle('hidden', pct < 100);

    var megaBtn = $('btn-mega-burst');
    megaBtn.disabled = pct < 100 || battle.locked || battle.ended;
    $('mega-burst-sub').textContent = pct >= 100 ? '点击轰炸!' : '怒气满可用';
    if (window.Pokemon3D) Pokemon3D.setPlayerAura(pct >= 100);
  }

  function updateComboBadge() {
    if (!battle) return;
    var el = $('battle-combo-badge');
    if (battle.combo >= 2) {
      var bonus = Math.min(80, (battle.combo - 1) * 10);
      el.textContent = '🔥 ' + battle.combo + ' 连击! +' + bonus + '%';
      el.classList.remove('hidden');
      // re-trigger animation
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    } else {
      el.classList.add('hidden');
    }
  }

  function updatePotionBtn() {
    if (!battle) return;
    var btn = $('btn-potion');
    btn.disabled = battle.potions <= 0 || battle.playerHp >= battle.playerMaxHp || battle.locked || battle.ended;
    $('potion-count').textContent = battle.potions > 0 ? '剩 ' + battle.potions + ' 次' : '已用完';
  }

  function sayBubble(side, text, duration) {
    if (!text) return;
    var el = $(side === 'player' ? 'bubble-player' : 'bubble-enemy');
    el.textContent = text;
    el.classList.remove('hidden');
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    clearTimeout(bubbleTimers[side]);
    bubbleTimers[side] = setTimeout(function () {
      el.classList.add('hidden');
    }, duration || 2000);
  }

  function shakeArena(size) {
    var arena = $('arena-stage');
    arena.classList.remove('shake-sm', 'shake-md', 'shake-xl');
    void arena.offsetWidth;
    arena.classList.add(size === 'xl' ? 'shake-xl' : (size === 'md' ? 'shake-md' : 'shake-sm'));
  }

  function spawnDamagePopup(side, text, cls, offsetX, offsetY) {
    var layer = $('floating-dmg-layer');
    var pop = document.createElement('div');
    pop.className = 'dmg-pop' + (cls ? ' ' + cls : '');
    pop.textContent = text;
    var baseX = side === 'enemy' ? 76 : 24;
    var x = baseX + (offsetX || 0);
    var y = 48 + (offsetY || 0);
    pop.style.left = x + '%';
    pop.style.top = y + '%';
    var rot = (Math.random() - 0.5) * 26;
    pop.style.setProperty('--rot', rot.toFixed(1) + 'deg');
    layer.appendChild(pop);
    setTimeout(function () {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    }, 950);
  }

  function showMoveBanner(tierLabel, moveName, isUlt) {
    var el = $('move-banner');
    $('move-banner-tier').textContent = tierLabel;
    $('move-banner-name').textContent = moveName;
    el.className = 'turn-move-banner' + (isUlt ? ' ult' : '');
    el.classList.remove('hidden');
    later(function () {
      el.classList.add('hidden');
    }, isUlt ? 1500 : 950);
  }

  function playCutIn(attacker, moveName, subText) {
    var overlay = $('ultimate-cutin');
    $('cutin-portrait').innerHTML = (window.Pokemon3D && Pokemon3D.getPortraitHtml(attacker)) || attacker.renderSvg();
    $('cutin-tag').textContent = '⚡ 究极必杀 · 极速暴击！';
    $('cutin-move').textContent = moveName + '!';
    $('cutin-sub').textContent = subText;
    overlay.classList.remove('hidden');
    // Restart CSS animations
    var band = overlay.querySelector('.cutin-band');
    overlay.style.animation = 'none';
    band.style.animation = 'none';
    void overlay.offsetWidth;
    overlay.style.animation = '';
    band.style.animation = '';

    return new Promise(function (resolve) {
      later(function () {
        overlay.classList.add('hidden');
        resolve();
      }, 690);
    });
  }

  /* ======================================================================
     QUESTION FLOW & SPEED GAUGE
     ====================================================================== */
  function nextQuestion() {
    if (!battle || battle.ended) return;
    battle.locked = false;
    battle.typed = '';
    battle.currentWrongStreak = 0;
    battle.qCount++;

    var q = null;
    if (battle.isRevenge && battle.revengePool.length > 0) {
      var rq = battle.revengePool.shift();
      q = {
        expr: rq.expr,
        answer: rq.answer,
        isBracket: !!rq.isBracket,
        parts: rq.parts || { before: rq.expr + ' =', after: '' },
        filledExpr: rq.filledExpr || (rq.expr + ' = ' + rq.answer),
        opType: 'revenge',
        maxNum: battle.tier,
        isGolden: battle.qCount % 5 === 0
      };
      if (battle.revengePool.length === 0) {
        battle.isRevenge = false;
      }
    } else {
      q = MathEngine.generateQuestion(battle.tier, battle.opMode, battle.qCount, battle.bracketMode);
    }

    battle.currentQ = q;
    battle.budgetMs = MathEngine.getTimeBudget(battle.tier, battle.opMode, battle.pace, q.isBracket);
    battle.qStartTime = performance.now();

    $('battle-qcount-badge').textContent = '第 ' + battle.qCount + ' 题';
    $('eq-before').textContent = q.parts ? q.parts.before : (q.expr + ' =');
    $('eq-after').textContent = q.parts ? q.parts.after : '';
    $('eq-before').classList.toggle('hidden', !(q.parts && q.parts.before));
    $('eq-after').classList.toggle('hidden', !(q.parts && q.parts.after));
    $('eq-paren-l').classList.toggle('hidden', !q.isBracket);
    $('eq-paren-r').classList.toggle('hidden', !q.isBracket);
    $('equation-box').classList.toggle('is-bracket-eq', !!q.isBracket);
    $('eq-answer').textContent = '?';
    $('eq-answer').className = 'eq-answer';
    $('equation-panel').classList.toggle('is-golden', !!q.isGolden);
    $('golden-badge').classList.toggle('hidden', !q.isGolden);
    $('hint-line').textContent = q.isGolden
      ? '🌟 黄金暴击题来啦！答对伤害直接 ×1.5 倍！'
      : (q.isBracket ? '🧩 括号里填几？算得越快大招越狂暴！' : '💡 算得越快伤害越高，闪电作答触发究极大招！');

    updateEnergyBar();
    updatePotionBtn();
    startGaugeLoop();
  }

  function startGaugeLoop() {
    if (gaugeRaf !== null) {
      cancelAnimationFrame(gaugeRaf);
      gaugeRaf = null;
    }
    function tick() {
      if (!battle || battle.ended || battle.locked || !battle.currentQ) {
        gaugeRaf = null;
        return;
      }
      var elapsed = performance.now() - battle.qStartTime;
      var rem = Math.max(0, Math.min(1, 1 - elapsed / battle.budgetMs));
      $('speed-gauge-fill').style.transform = 'scaleX(' + rem.toFixed(4) + ')';
      $('timer-num').textContent = (elapsed / 1000).toFixed(1) + 's';

      var z = MathEngine.getSpeedZone(rem);
      var pill = $('speed-tier-pill');
      pill.textContent = z.text;
      pill.className = 'speed-tier-pill ' + z.cls;

      gaugeRaf = requestAnimationFrame(tick);
    }
    gaugeRaf = requestAnimationFrame(tick);
  }

  function stopGaugeLoop() {
    if (gaugeRaf !== null) {
      cancelAnimationFrame(gaugeRaf);
      gaugeRaf = null;
    }
  }

  /* ======================================================================
     INPUT HANDLING (Touch Numpad + Physical Keyboard + Instant Fire)
     ====================================================================== */
  function updateTypedDisplay() {
    var box = $('eq-answer');
    box.textContent = battle && battle.typed !== '' ? battle.typed : '?';
    box.className = 'eq-answer';
  }

  function handleDigitInput(digit) {
    if (!battle || battle.locked || battle.ended || !battle.currentQ) return;
    SoundFX.numTap();
    if (battle.typed.length >= 4) return;
    if (battle.typed === '0') {
      battle.typed = digit;
    } else {
      battle.typed += digit;
    }
    updateTypedDisplay();

    // Instant Fire check!
    if ($('chk-instant-fire').checked) {
      var ansStr = String(battle.currentQ.answer);
      if (battle.typed === ansStr) {
        submitAnswer();
      } else if (battle.typed.length >= ansStr.length && Number(battle.typed) !== battle.currentQ.answer) {
        // Brief pause so the kid sees the digit before wrong feedback
        battle.locked = true;
        later(function () {
          if (!battle || battle.ended) return;
          battle.locked = false;
          submitAnswer();
        }, 120);
      }
    }
  }

  function handleBackspace() {
    if (!battle || battle.locked || battle.ended) return;
    SoundFX.click();
    battle.typed = battle.typed.slice(0, -1);
    updateTypedDisplay();
  }

  function handleClear() {
    if (!battle || battle.locked || battle.ended) return;
    SoundFX.click();
    battle.typed = '';
    updateTypedDisplay();
  }

  function submitAnswer() {
    if (!battle || battle.locked || battle.ended || !battle.currentQ) return;
    if (battle.typed === '') {
      toast('先输入答案哦！', 'cyan');
      return;
    }

    var userVal = Number(battle.typed);
    var q = battle.currentQ;

    if (userVal === q.answer) {
      handleCorrectAnswer();
    } else {
      handleWrongAnswer(userVal);
    }
  }

  /* ======================================================================
     COMBAT RESOLUTION: ATTACKS, CRAZY MULTI-HIT DRAIN & COUNTERATTACKS
     ====================================================================== */
  function handleCorrectAnswer() {
    stopGaugeLoop();
    battle.locked = true;
    battle.correctCount++;
    battle.combo++;
    if (battle.combo > battle.maxCombo) battle.maxCombo = battle.combo;

    var elapsedMs = Math.max(200, Math.round(performance.now() - battle.qStartTime));
    if (battle.fastestMs === 0 || elapsedMs < battle.fastestMs) {
      battle.fastestMs = elapsedMs;
    }

    $('eq-answer').className = 'eq-answer is-correct';
    updateComboBadge();

    if (battle.combo >= 2) {
      SoundFX.comboUp(battle.combo);
    }

    var hasAdv = hasTypeAdvantage(battle.player.type, battle.enemy.type);
    var shot = MathEngine.evaluateShot(
      elapsedMs,
      battle.budgetMs,
      battle.combo,
      battle.currentQ.isGolden,
      hasAdv,
      false
    );

    if (shot.totalDamage > battle.biggestHit) battle.biggestHit = shot.totalDamage;
    battle.energy = Math.min(100, battle.energy + shot.energyGain);
    updateEnergyBar();

    if (shot.tier === 'ultimate') {
      battle.ultsUsed++;
      stats.totalUlts++;
    }

    var moveName =
      shot.tier === 'ultimate' ? battle.player.moves.ultimate :
      shot.tier === 'medium' ? battle.player.moves.medium :
      battle.player.moves.small;

    executePlayerAttack(shot, moveName, (elapsedMs / 1000).toFixed(1) + 's');
  }

  function triggerMegaBurst() {
    if (!battle || battle.locked || battle.ended || battle.energy < 100) return;
    stopGaugeLoop();
    battle.locked = true;
    battle.energy = 0;
    battle.ultsUsed++;
    stats.totalUlts++;
    updateEnergyBar();

    var hasAdv = hasTypeAdvantage(battle.player.type, battle.enemy.type);
    var shot = MathEngine.evaluateShot(0, battle.budgetMs, Math.max(1, battle.combo), false, hasAdv, true);
    if (shot.totalDamage > battle.biggestHit) battle.biggestHit = shot.totalDamage;
    executePlayerAttack(shot, battle.player.moves.ultimate, '怒气爆发!');
  }

  function executePlayerAttack(shot, moveName, speedTag) {
    var pSprite = $('player-sprite');
    var eSprite = $('enemy-sprite');
    var eTrack = $('enemy-hp-track');
    var isUlt = shot.tier === 'ultimate';
    var isMed = shot.tier === 'medium';

    function launchBarrage() {
      if (!battle || battle.ended) return;

      showMoveBanner(
        (isUlt ? '⚡ ' : '') + shot.label + ' (' + speedTag + ')',
        moveName,
        isUlt
      );
      sayBubble('player', isUlt ? pickRandomQuip(battle.player, 'ult') : moveName + '！去吧！', isUlt ? 1900 : 1200);

      // 3D Lunge + 2D fallback
      if (window.Pokemon3D && Pokemon3D.isAvailable()) {
        Pokemon3D.playLunge('player', shot.tier);
      }
      pSprite.classList.remove('anim-lunge-right');
      void pSprite.offsetWidth;
      pSprite.classList.add('anim-lunge-right');

      // Elemental sound + Canvas VFX anchored directly to 3D models
      if (isUlt) SoundFX.attackUltimate(battle.player.id, battle.player.type);
      else if (isMed) SoundFX.attackMedium();
      else SoundFX.attackSmall();

      var vfxFrom = (window.Pokemon3D && Pokemon3D.getScreenAnchor('player')) || pSprite;
      var vfxTo = (window.Pokemon3D && Pokemon3D.getScreenAnchor('enemy')) || eSprite;
      BattleVFX.playAttack(battle.player.type, shot.tier, vfxFrom, vfxTo, battle.player.id);

      // Start multi-hit crazy HP drain synchronized with signature ultimate!
      var hitIndex = 0;
      var stepDelay = isUlt ? 115 : 125;
      var hurtDelay = isUlt ? 260 : 110;

      later(function () {
        if (!battle || battle.ended) return;
        eSprite.classList.add('anim-hurt-enemy');
        if (window.Pokemon3D) Pokemon3D.playHurt('enemy', true);
        if (isUlt) {
          eTrack.classList.add('hp-crazy-drain');
          shakeArena('xl');
          sayBubble('enemy', pickRandomQuip(battle.enemy, 'hurtBig'), 1700);
        } else if (isMed) {
          shakeArena('md');
        } else {
          shakeArena('sm');
        }

        function doNextHit() {
          if (!battle || battle.ended) return;
          if (hitIndex >= shot.hits.length) {
            // Finisher settled
            eSprite.classList.remove('anim-hurt-enemy');
            if (window.Pokemon3D) Pokemon3D.playHurt('enemy', false);
            eTrack.classList.remove('hp-crazy-drain');
            pSprite.classList.remove('anim-lunge-right');

            // Total banner popup on big combos/ults
            if (shot.hits.length >= 2) {
              spawnDamagePopup(
                'enemy',
                '共 -' + shot.totalDamage + '!',
                isUlt ? 'dmg-ult' : 'dmg-med',
                0,
                -18
              );
            }

            if (battle.enemyHp <= 0) {
              handleEnemyDefeated();
            } else {
              later(function () {
                if (!battle || battle.ended) return;
                nextQuestion();
              }, isUlt ? 540 : 300);
            }
            return;
          }

          var dmg = shot.hits[hitIndex];
          battle.enemyHp = Math.max(0, battle.enemyHp - dmg);
          updateHpBars(false);

          if (hitIndex > 0) {
            SoundFX.hpTick(hitIndex);
            var sparkPos = (window.Pokemon3D && Pokemon3D.getScreenAnchor('enemy')) || eSprite;
            BattleVFX.playHitSpark(sparkPos, battle.player.type);
          }

          var spreadX = (Math.random() - 0.5) * 18;
          var spreadY = (Math.random() - 0.5) * 16;
          var popCls = isUlt ? 'dmg-ult' : (isMed ? 'dmg-med' : '');
          var prefix = (shot.isGolden && hitIndex === shot.hits.length - 1) ? '暴击 -' : '-';
          spawnDamagePopup('enemy', prefix + dmg, popCls, spreadX, spreadY);

          hitIndex++;
          later(doNextHit, stepDelay);
        }

        doNextHit();
      }, hurtDelay);
    }

    if (isUlt) {
      var subParts = ['连击 ×' + shot.hits.length];
      if (shot.isGolden) subParts.push('黄金暴击 ×1.5');
      if (shot.hasTypeAdvantage) subParts.push('属性克制 +15%');
      subParts.push('预计 -' + shot.totalDamage + ' HP!');
      playCutIn(battle.player, moveName, subParts.join(' · ')).then(launchBarrage);
    } else {
      launchBarrage();
    }
  }

  function handleWrongAnswer(userVal) {
    SoundFX.wrong();
    battle.combo = 0;
    battle.wrongAttemptsTotal++;
    battle.currentWrongStreak++;
    updateComboBadge();

    var eqPanel = $('equation-panel');
    eqPanel.classList.remove('is-wrong-flash');
    void eqPanel.offsetWidth;
    eqPanel.classList.add('is-wrong-flash');
    $('eq-answer').className = 'eq-answer is-wrong';

    // Record mistake once per question (preserving bracket metadata for Revenge!)
    var exists = battle.mistakes.some(function (m) { return m.expr === battle.currentQ.expr; });
    if (!exists) {
      battle.mistakes.push({
        expr: battle.currentQ.expr,
        answer: battle.currentQ.answer,
        isBracket: !!battle.currentQ.isBracket,
        parts: battle.currentQ.parts,
        filledExpr: battle.currentQ.filledExpr
      });
    }

    battle.locked = true;
    var advanceAfter = battle.currentWrongStreak >= 2;
    var enemyDmg = advanceAfter ? 13 : 10;

    $('hint-line').textContent = advanceAfter
      ? '😊 正确答案是 ' + battle.currentQ.answer + '（' + (battle.currentQ.filledExpr || battle.currentQ.expr) + '），下一题加油！'
      : '😅 ' + userVal + ' 不太对哦，再算一次试试！';

    // Enemy cheeky counterattack!
    var eSprite = $('enemy-sprite');
    var pSprite = $('player-sprite');
    sayBubble('enemy', pickRandomQuip(battle.enemy, 'taunt'), 1500);
    if (window.Pokemon3D && Pokemon3D.isAvailable()) {
      Pokemon3D.playLunge('enemy', 'small');
    }
    eSprite.classList.remove('anim-lunge-left');
    void eSprite.offsetWidth;
    eSprite.classList.add('anim-lunge-left');

    later(function () {
      if (!battle || battle.ended) return;
      SoundFX.enemyHit();
      var pPos = (window.Pokemon3D && Pokemon3D.getScreenAnchor('player')) || pSprite;
      BattleVFX.playHitSpark(pPos, battle.enemy.type);
      pSprite.classList.add('anim-hurt');
      if (window.Pokemon3D) Pokemon3D.playHurt('player', true);
      shakeArena('sm');

      battle.playerHp = Math.max(0, battle.playerHp - enemyDmg);
      updateHpBars(false);
      spawnDamagePopup('player', '-' + enemyDmg, 'dmg-player-hurt', 0, -6);

      later(function () {
        if (!battle || battle.ended) return;
        pSprite.classList.remove('anim-hurt');
        if (window.Pokemon3D) Pokemon3D.playHurt('player', false);
        eSprite.classList.remove('anim-lunge-left');

        if (battle.playerHp <= 0) {
          handlePlayerDefeated();
        } else if (advanceAfter) {
          nextQuestion();
        } else {
          // Retry same question gently without restarting timer unfairly
          battle.typed = '';
          updateTypedDisplay();
          battle.locked = false;
          updateEnergyBar();
          updatePotionBtn();
          startGaugeLoop();
        }
      }, 460);
    }, 180);
  }

  function usePotion() {
    if (!battle || battle.locked || battle.ended || battle.potions <= 0 || battle.playerHp >= battle.playerMaxHp) return;
    SoundFX.heal();
    battle.potions--;
    var healAmt = Math.round(battle.playerMaxHp * 0.32);
    battle.playerHp = Math.min(battle.playerMaxHp, battle.playerHp + healAmt);
    updateHpBars(false);
    updatePotionBtn();
    BattleVFX.playHeal((window.Pokemon3D && Pokemon3D.getScreenAnchor('player')) || $('player-sprite'));
    spawnDamagePopup('player', '+' + healAmt, 'dmg-heal', 0, -10);
    sayBubble('player', '回复满满，满血再战！', 1400);
  }

  /* ======================================================================
     STAGE CLEAR, VICTORY & DEFEAT
     ====================================================================== */
  function handleEnemyDefeated() {
    stopGaugeLoop();
    $('enemy-sprite').classList.add('anim-faint-enemy');
    if (window.Pokemon3D) {
      Pokemon3D.playFaint('enemy');
      Pokemon3D.playVictory('player');
    }
    sayBubble('player', pickRandomQuip(battle.player, 'win'), 2000);
    BattleVFX.launchConfetti();

    // Check gauntlet progression
    if (battle.stageIndex + 1 < battle.enemyQueue.length) {
      SoundFX.victoryFanfare();
      toast('🎉 击败 ' + battle.enemy.name + '！准备迎接下一位道馆强敌！', 'mint');
      later(function () {
        if (!battle || battle.ended) return;
        battle.stageIndex++;
        battle.enemy = getPokemonById(battle.enemyQueue[battle.stageIndex]);
        battle.enemyMaxHp = battle.enemy.hpBase;
        battle.enemyHp = battle.enemy.hpBase;
        // Restore 35% player HP between gauntlet fights
        var heal = Math.round(battle.playerMaxHp * 0.35);
        battle.playerHp = Math.min(battle.playerMaxHp, battle.playerHp + heal);
        if (window.Pokemon3D) Pokemon3D.setBattleFighters(battle.player, battle.enemy);
        setupStageVisuals();
        spawnDamagePopup('player', '回血 +' + heal, 'dmg-heal', 0, -10);
        sayBubble('enemy', pickRandomQuip(battle.enemy, 'intro'), 2200);
        nextQuestion();
      }, 1450);
      return;
    }

    // Full Victory!
    battle.ended = true;
    SoundFX.victoryFanfare();
    stats.totalBattles++;
    stats.totalWins++;
    stats.totalCorrect += battle.correctCount;
    if (battle.maxCombo > stats.bestCombo) stats.bestCombo = battle.maxCombo;
    if (battle.fastestMs > 0 && (stats.fastestMs === 0 || battle.fastestMs < stats.fastestMs)) {
      stats.fastestMs = battle.fastestMs;
    }
    if (battle.enemyQueue.length >= 3) stats.gauntletWins++;
    if (battle.tier === 100) stats.won100++;
    if (battle.opMode === 'mixed') stats.wonMixed++;
    saveJson(STATS_KEY, stats);
    updateHud();

    later(function () {
      openResultModal(true);
    }, 900);
  }

  function handlePlayerDefeated() {
    stopGaugeLoop();
    battle.ended = true;
    $('player-sprite').classList.add('anim-faint');
    if (window.Pokemon3D) {
      Pokemon3D.playFaint('player');
      Pokemon3D.playVictory('enemy');
    }
    SoundFX.defeatSound();

    stats.totalBattles++;
    stats.totalCorrect += battle.correctCount;
    if (battle.maxCombo > stats.bestCombo) stats.bestCombo = battle.maxCombo;
    saveJson(STATS_KEY, stats);
    updateHud();

    later(function () {
      openResultModal(false);
    }, 850);
  }

  /* ======================================================================
     MODALS (Result Report, Records/Badges, Rules)
     ====================================================================== */
  function openModal(title, htmlContent) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = htmlContent;
    $('modal-overlay').classList.remove('hidden');
  }

  function closeModal() {
    $('modal-overlay').classList.add('hidden');
    if (modalKeyHandler) {
      modalKeyHandler = null;
    }
  }

  function openResultModal(won) {
    var totalAttempts = Math.max(1, battle.correctCount + battle.wrongAttemptsTotal);
    var acc = Math.round((battle.correctCount / totalAttempts) * 100);
    var stars = won ? (acc >= 90 ? 3 : (acc >= 75 ? 2 : 1)) : 0;
    var starStr = won ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '💪 再接再厉';
    var fastestStr = battle.fastestMs > 0 ? (battle.fastestMs / 1000).toFixed(1) + 's' : '--';

    var winnerPoke = won ? battle.player : battle.enemy;
    var winnerAvatar = (window.Pokemon3D && Pokemon3D.getPortraitHtml(winnerPoke)) || winnerPoke.renderSvg();
    var html =
      '<div class="result-hero">' +
        '<div class="result-avatar">' + winnerAvatar + '</div>' +
        '<div>' +
          '<div class="result-stars">' + starStr + '</div>' +
          '<h3>' + (won ? '🎉 大获全胜！' : '💥 差一点点就赢啦！') + '</h3>' +
          '<p>' + (won
            ? battle.player.name + ' 帅气击败了对手，头脑闪电升级！'
            : '没关系！再练习一局，下次直接放大招秒杀 ' + battle.enemy.name + '！') + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="stats-grid">' +
        '<div class="stat-box"><strong>' + acc + '%</strong><span>正确率</span></div>' +
        '<div class="stat-box"><strong>' + fastestStr + '</strong><span>最快解题</span></div>' +
        '<div class="stat-box"><strong>' + battle.maxCombo + '</strong><span>最高连击</span></div>' +
        '<div class="stat-box"><strong>' + battle.biggestHit + '</strong><span>最强一击</span></div>' +
      '</div>';

    if (battle.mistakes.length > 0) {
      html += '<div class="mistakes-box"><h4>📘 错题加油站（点击下方复仇战再练一遍！）</h4><div class="mistake-list">';
      battle.mistakes.forEach(function (m) {
        var display = m.isBracket && m.filledExpr
          ? m.filledExpr.replace('(' + m.answer + ')', '(<b>' + m.answer + '</b>)')
          : m.expr + ' = <b>' + m.answer + '</b>';
        html += '<span class="mistake-pill">' + display + '</span>';
      });
      html += '</div></div>';
    }

    html += '<div class="modal-actions">' +
      '<button type="button" class="m-btn m-btn-primary" id="res-retry">🔥 再战一局</button>' +
      (battle.mistakes.length > 0
        ? '<button type="button" class="m-btn m-btn-pink" id="res-revenge">⚔️ 错题复仇战</button>'
        : '') +
      '<button type="button" class="m-btn m-btn-cyan" id="res-lobby">🔄 换角色/调难度</button>' +
    '</div>';

    openModal(won ? '🏆 对战胜利报告' : '💡 对战小结', html);

    var savedMistakes = battle.mistakes.slice();
    $('res-retry').addEventListener('click', function () {
      SoundFX.click();
      closeModal();
      startBattle();
    });
    if ($('res-revenge')) {
      $('res-revenge').addEventListener('click', function () {
        SoundFX.click();
        closeModal();
        startBattle(savedMistakes);
      });
    }
    $('res-lobby').addEventListener('click', function () {
      SoundFX.click();
      closeModal();
      showLobby();
    });
  }

  function openRecordsModal() {
    SoundFX.click();
    var r = getRank(stats.totalWins);
    var fastestStr = stats.fastestMs > 0 ? (stats.fastestMs / 1000).toFixed(1) + 's' : '--';

    var badgesHtml = BADGE_DEFS.map(function (b) {
      var ok = b.check(stats);
      return '<div class="badge-tile' + (ok ? ' unlocked' : '') + '">' +
        '<span class="b-icon">' + (ok ? b.icon : '🔒') + '</span>' +
        '<strong>' + b.name + '</strong>' +
        '<small>' + b.desc + '</small>' +
      '</div>';
    }).join('');

    var html =
      '<div class="result-hero">' +
        '<div style="font-size:48px">' + r.icon + '</div>' +
        '<div>' +
          '<h3>' + r.name + '</h3>' +
          '<p>累计胜场 ' + stats.totalWins + ' / 对战 ' + stats.totalBattles + ' 场 · 答对 ' + stats.totalCorrect + ' 题</p>' +
        '</div>' +
      '</div>' +
      '<div class="stats-grid">' +
        '<div class="stat-box"><strong>' + stats.totalWins + '</strong><span>总胜场</span></div>' +
        '<div class="stat-box"><strong>' + stats.totalUlts + '</strong><span>大招次数</span></div>' +
        '<div class="stat-box"><strong>' + stats.bestCombo + '</strong><span>最高连击</span></div>' +
        '<div class="stat-box"><strong>' + fastestStr + '</strong><span>最快记录</span></div>' +
      '</div>' +
      '<div class="badges-grid">' + badgesHtml + '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="m-btn m-btn-primary" id="rec-close">继续挑战!</button>' +
      '</div>';

    openModal('🏆 训练家战绩与徽章墙', html);
    $('rec-close').addEventListener('click', function () {
      SoundFX.click();
      closeModal();
    });
  }

  function openRulesModal() {
    SoundFX.click();
    var html =
      '<div class="rules-list">' +
        '<div class="rule-item">⚡ <strong>速度决定杀伤力：</strong>每道题上方都有彩色蓄力条，答得越快，招式越强！<br>极速区 = <strong>究极大招（5~8连击疯狂掉血！）</strong> → 中速区 = 强力中招 → 稳健小招 → 鼓励轻击。</div>' +
        '<div class="rule-item">🔥 <strong>连击与怒气必杀：</strong>连续答对会触发连击加成（最高+80%伤害！），并积攒怒气。怒气满 100% 时可点击 <strong>🔥 满怒必杀</strong> 直接释放超级大招！</div>' +
        '<div class="rule-item">🌟 <strong>黄金暴击题：</strong>每第 5 题变成金色边框，答对伤害直接 <strong>×1.5 倍</strong>！</div>' +
        '<div class="rule-item">✨ <strong>属性克制：</strong>水克火、火克草、草克水、电克水、超能⇄幽灵、妖精克幽灵，触发时额外 <strong>+15% 伤害</strong>（没有减伤惩罚，每个角色都超强！）。</div>' +
        '<div class="rule-item">⌨️ <strong>顺手操控：</strong>支持点击屏幕数字键盘，也支持电脑键盘数字键、Backspace 退格、Enter 出招。开启 <strong>⚡ 瞬发</strong> 后输对答案自动发射！</div>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="m-btn m-btn-primary" id="rules-ok">我懂啦，开战！</button>' +
      '</div>';
    openModal('❓ 数学大乱斗玩法指南', html);
    $('rules-ok').addEventListener('click', function () {
      SoundFX.click();
      closeModal();
    });
  }

  /* ======================================================================
     EVENT BINDINGS & INIT
     ====================================================================== */
  function bindEvents() {
    // Topbar
    $('btn-sound').addEventListener('click', function () {
      var m = SoundFX.toggleMute();
      updateHud();
      toast(m ? '🔇 音效已关闭' : '🔊 音效已开启', 'cyan');
    });
    $('btn-records').addEventListener('click', openRecordsModal);
    $('btn-rules').addEventListener('click', openRulesModal);
    $('btn-brand-home').addEventListener('click', function () {
      SoundFX.click();
      showLobby();
    });
    $('btn-back-lobby').addEventListener('click', function () {
      SoundFX.click();
      showLobby();
    });

    // Modal close
    $('modal-close-btn').addEventListener('click', function () {
      SoundFX.click();
      closeModal();
    });
    $('modal-overlay').addEventListener('click', function (e) {
      if (e.target === $('modal-overlay')) closeModal();
    });

    // Lobby search inputs
    if ($('player-search')) {
      $('player-search').addEventListener('input', function (e) {
        rosterFilters.player.query = e.target.value || '';
        renderLobbyRoster('player');
      });
    }
    if ($('enemy-search')) {
      $('enemy-search').addEventListener('input', function (e) {
        rosterFilters.enemy.query = e.target.value || '';
        renderLobbyRoster('enemy');
      });
    }

    // Lobby randomizers
    if ($('btn-random-player')) {
      $('btn-random-player').addEventListener('click', function () {
        var candidates = POKEMON_ROSTER.filter(function (p) { return p.id !== prefs.playerId; });
        var pick = candidates[Math.floor(Math.random() * candidates.length)];
        SoundFX.selectPokemon(pick.cryPitch);
        prefs.playerId = pick.id;
        rosterFilters.player.type = 'all';
        rosterFilters.player.query = '';
        if ($('player-search')) $('player-search').value = '';
        saveJson(PREFS_KEY, prefs);
        renderLobbyState('player');
        toast('🎲 随机我方：' + pick.name + '！', 'cyan');
      });
    }

    $('btn-random-enemy').addEventListener('click', function () {
      var candidates = POKEMON_ROSTER.filter(function (p) { return p.id !== prefs.enemyId; });
      var pick = candidates[Math.floor(Math.random() * candidates.length)];
      SoundFX.selectPokemon(pick.cryPitch);
      prefs.enemyId = pick.id;
      rosterFilters.enemy.type = 'all';
      rosterFilters.enemy.query = '';
      if ($('enemy-search')) $('enemy-search').value = '';
      saveJson(PREFS_KEY, prefs);
      renderLobbyState('enemy');
      toast('🎲 随机对手：' + pick.name + '！', 'pink');
    });

    $('btn-random-matchup').addEventListener('click', function () {
      var pIdx = Math.floor(Math.random() * POKEMON_ROSTER.length);
      var eIdx = Math.floor(Math.random() * POKEMON_ROSTER.length);
      if (eIdx === pIdx) eIdx = (pIdx + 1) % POKEMON_ROSTER.length;
      prefs.playerId = POKEMON_ROSTER[pIdx].id;
      prefs.enemyId = POKEMON_ROSTER[eIdx].id;
      rosterFilters.player = { type: 'all', query: '' };
      rosterFilters.enemy = { type: 'all', query: '' };
      if ($('player-search')) $('player-search').value = '';
      if ($('enemy-search')) $('enemy-search').value = '';
      SoundFX.selectPokemon(POKEMON_ROSTER[pIdx].cryPitch);
      saveJson(PREFS_KEY, prefs);
      renderLobbyState('both');
    });

    // Battle Mode / Op / Pace chips
    document.querySelectorAll('#battle-mode-group .choice-chip').forEach(function (el) {
      el.addEventListener('click', function () {
        SoundFX.click();
        prefs.battleMode = el.dataset.bmode;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
    });

    document.querySelectorAll('#op-group .op-chip').forEach(function (el) {
      el.addEventListener('click', function () {
        SoundFX.click();
        prefs.opMode = el.dataset.op;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
    });

    document.querySelectorAll('#bracket-mode-group .bracket-chip').forEach(function (el) {
      el.addEventListener('click', function () {
        SoundFX.click();
        prefs.bracketMode = el.dataset.bracket;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
    });

    document.querySelectorAll('#pace-group .choice-chip').forEach(function (el) {
      el.addEventListener('click', function () {
        SoundFX.click();
        prefs.pace = el.dataset.pace;
        saveJson(PREFS_KEY, prefs);
        renderLobbyState();
      });
    });

    // Launch Battle
    $('btn-start-battle').addEventListener('click', function () {
      SoundFX.click();
      startBattle();
    });

    // Numpad
    $('numpad-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.num-key');
      if (!btn) return;
      var k = btn.dataset.key;
      if (k === 'back') handleBackspace();
      else if (k === 'clear') handleClear();
      else if (k === 'submit') submitAnswer();
      else handleDigitInput(k);
    });

    // Battle perks
    $('btn-mega-burst').addEventListener('click', triggerMegaBurst);
    $('btn-potion').addEventListener('click', usePotion);
    $('chk-instant-fire').addEventListener('change', function (e) {
      prefs.instantFire = !!e.target.checked;
      saveJson(PREFS_KEY, prefs);
      SoundFX.click();
      toast(prefs.instantFire ? '⚡ 已开启瞬发出招！' : '已切换为手动确认出招', 'cyan');
    });

    // Physical keyboard support
    window.addEventListener('keydown', function (e) {
      if (!$('modal-overlay').classList.contains('hidden')) {
        if (e.key === 'Escape') closeModal();
        return;
      }
      if (!battle || battle.ended) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigitInput(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Delete' || e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        submitAnswer();
      }
    });
  }

  function init() {
    updateHud();
    renderTierButtons();
    if (window.Pokemon3D && Pokemon3D.setLoadingListener) {
      Pokemon3D.setLoadingListener(function (loading) {
        var pill = $('lobby-3d-loading');
        if (pill) pill.classList.toggle('hidden', !loading);
      });
    }
    renderLobbyState();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
