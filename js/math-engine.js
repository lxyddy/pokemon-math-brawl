/* ==========================================================================
   宝可梦数学大乱斗 · Math Engine (with Bracket Fill-in-the-Blank Equations)
   Tiers: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100
   Modes: add, sub, addsub, mul, mixed
   Bracket Modes: standard, mix (default), bracket
   ========================================================================== */

(function () {
  var TIERS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  var OP_LABELS = {
    add: '纯加法',
    sub: '纯减法',
    addsub: '加减混合',
    mul: '乘法挑战',
    mixed: '全能混合'
  };
  var BRACKET_LABELS = {
    standard: '标准算式',
    mix: '含括号混合',
    bracket: '专练括号题'
  };

  var recentExprs = [];
  var lastWasBracket = false;
  var sinceLastBracket = 0;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function rememberExpr(expr) {
    recentExprs.push(expr);
    if (recentExprs.length > 8) {
      recentExprs.shift();
    }
  }

  function resetHistory() {
    recentExprs = [];
    lastWasBracket = false;
    sinceLastBracket = 0;
  }

  function wrapStandard(expr, answer, opType, maxNum) {
    return {
      expr: expr,
      answer: answer,
      isBracket: false,
      parts: { before: expr + ' =', after: '' },
      filledExpr: expr + ' = ' + answer,
      opType: opType,
      maxNum: maxNum
    };
  }

  function wrapBracket(before, after, answer, opType, maxNum) {
    var bTrim = before;
    var aTrim = after;
    return {
      expr: bTrim + '( )' + aTrim,
      answer: answer,
      isBracket: true,
      parts: { before: bTrim, after: aTrim },
      filledExpr: bTrim + '(' + answer + ')' + aTrim,
      opType: opType,
      maxNum: maxNum
    };
  }

  /* ---------- Standard Equation Generators ---------- */
  function makeAddition(maxNum) {
    var minA = maxNum <= 10 ? 1 : 2;
    var a = randInt(minA, Math.max(minA, maxNum - 1));
    var maxB = maxNum - a;
    var minB = maxB >= 2 ? 1 : 0;
    var b = randInt(minB, maxB);
    return wrapStandard(a + ' + ' + b, a + b, 'add', maxNum);
  }

  function makeSubtraction(maxNum) {
    var minA = maxNum <= 10 ? 2 : 5;
    var a = randInt(minA, maxNum);
    var b;
    if (maxNum >= 20 && Math.random() < 0.55 && a >= 12) {
      var onesA = a % 10;
      if (onesA < 9) {
        var candidates = [];
        for (var k = 1; k < a; k++) {
          if (k % 10 > onesA) candidates.push(k);
        }
        if (candidates.length > 0) {
          b = candidates[randInt(0, candidates.length - 1)];
        }
      }
    }
    if (b === undefined) {
      b = randInt(1, Math.max(1, a - 1));
    }
    return wrapStandard(a + ' - ' + b, a - b, 'sub', maxNum);
  }

  function makeAddSubChain(maxNum) {
    if (Math.random() < 0.5) {
      var a = randInt(1, Math.max(1, maxNum - 2));
      var b = randInt(1, Math.max(1, maxNum - a));
      var sum = a + b;
      var c = randInt(1, Math.max(1, sum));
      return wrapStandard(a + ' + ' + b + ' - ' + c, sum - c, 'addsub', maxNum);
    } else {
      var a2 = randInt(Math.min(3, maxNum), maxNum);
      var b2 = randInt(1, Math.max(1, a2 - 1));
      var diff = a2 - b2;
      var maxC = maxNum - diff;
      var c2 = randInt(maxC >= 1 ? 1 : 0, maxC);
      return wrapStandard(a2 + ' - ' + b2 + ' + ' + c2, diff + c2, 'addsub', maxNum);
    }
  }

  function makeMultiplication(maxNum) {
    var pairs = [];
    var fancyPairs = [];
    var maxFactor = Math.min(10, maxNum);
    for (var a = 1; a <= maxFactor; a++) {
      for (var b = 1; b <= maxFactor; b++) {
        if (a * b <= maxNum) {
          pairs.push([a, b]);
          if (a >= 2 && b >= 2) fancyPairs.push([a, b]);
        }
      }
    }
    var pool = (fancyPairs.length >= 6 && Math.random() < 0.85) ? fancyPairs : pairs;
    var pick = pool[randInt(0, pool.length - 1)];
    return wrapStandard(pick[0] + ' × ' + pick[1], pick[0] * pick[1], 'mul', maxNum);
  }

  function makeDivision(maxNum) {
    var candidates = [];
    for (var divisor = 2; divisor <= Math.min(10, maxNum); divisor++) {
      var maxQuotient = Math.min(10, Math.floor(maxNum / divisor));
      for (var q = 1; q <= maxQuotient; q++) {
        var dividend = divisor * q;
        if (dividend <= maxNum && dividend >= 2) {
          candidates.push([dividend, divisor, q]);
        }
      }
    }
    var rich = candidates.filter(function (c) { return c[2] >= 2; });
    var pool = (rich.length >= 6 && Math.random() < 0.85) ? rich : candidates;
    var pick = pool[randInt(0, pool.length - 1)];
    return wrapStandard(pick[0] + ' ÷ ' + pick[1], pick[2], 'div', maxNum);
  }

  function makeMulAddSubChain(maxNum) {
    var pairs = [];
    for (var a = 2; a <= Math.min(9, maxNum); a++) {
      for (var b = 2; b <= Math.min(9, maxNum); b++) {
        if (a * b <= maxNum) pairs.push([a, b]);
      }
    }
    if (pairs.length === 0) return makeAddSubChain(maxNum);
    var pick = pairs[randInt(0, pairs.length - 1)];
    var prod = pick[0] * pick[1];
    if (prod < maxNum && (prod <= 4 || Math.random() < 0.55)) {
      var c = randInt(1, Math.min(15, maxNum - prod));
      return wrapStandard(pick[0] + ' × ' + pick[1] + ' + ' + c, prod + c, 'mixed', maxNum);
    } else {
      var c2 = randInt(1, Math.min(12, prod));
      return wrapStandard(pick[0] + ' × ' + pick[1] + ' - ' + c2, prod - c2, 'mixed', maxNum);
    }
  }

  /* ---------- Bracket Fill-in-the-Blank Equation Generators ---------- */
  function makeBracketAddition(maxNum) {
    var minSum = Math.min(3, maxNum);
    var c = randInt(minSum, maxNum);
    var a = randInt(1, Math.max(1, c - 1));
    var b = c - a;
    if (Math.random() < 0.5) {
      // a + ( ) = c
      return wrapBracket(a + ' + ', ' = ' + c, b, 'add', maxNum);
    }
    // ( ) + b = c
    return wrapBracket('', ' + ' + b + ' = ' + c, a, 'add', maxNum);
  }

  function makeBracketSubtraction(maxNum) {
    if (Math.random() < 0.52) {
      // a - ( ) = c  (e.g., 12 - ( ) = 5)
      var minA = maxNum <= 10 ? 2 : 5;
      var a = randInt(minA, maxNum);
      var c;
      if (maxNum >= 20 && Math.random() < 0.5 && a >= 12) {
        var onesA = a % 10;
        var borrowCands = [];
        for (var k = 1; k < a; k++) {
          if (k % 10 > onesA) borrowCands.push(k);
        }
        if (borrowCands.length > 0) {
          c = borrowCands[randInt(0, borrowCands.length - 1)];
        }
      }
      if (c === undefined) {
        c = randInt(0, a - 1);
      }
      return wrapBracket(a + ' - ', ' = ' + c, a - c, 'sub', maxNum);
    } else {
      // ( ) - b = c  (e.g., ( ) - 13 = 4)
      var minTotal = maxNum <= 10 ? 2 : 5;
      var total = randInt(minTotal, maxNum);
      var b = randInt(1, total - 1);
      var c2 = total - b;
      return wrapBracket('', ' - ' + b + ' = ' + c2, total, 'sub', maxNum);
    }
  }

  function makeBracketMultiplication(maxNum) {
    var pairs = [];
    var fancyPairs = [];
    var maxFactor = Math.min(10, maxNum);
    for (var a = 1; a <= maxFactor; a++) {
      for (var b = 1; b <= maxFactor; b++) {
        if (a * b <= maxNum) {
          pairs.push([a, b]);
          if (a >= 2 && b >= 2) fancyPairs.push([a, b]);
        }
      }
    }
    var pool = (fancyPairs.length >= 6 && Math.random() < 0.85) ? fancyPairs : pairs;
    var pick = pool[randInt(0, pool.length - 1)];
    var prod = pick[0] * pick[1];
    if (Math.random() < 0.5) {
      // a × ( ) = prod
      return wrapBracket(pick[0] + ' × ', ' = ' + prod, pick[1], 'mul', maxNum);
    }
    // ( ) × b = prod
    return wrapBracket('', ' × ' + pick[1] + ' = ' + prod, pick[0], 'mul', maxNum);
  }

  function makeBracketDivision(maxNum) {
    var candidates = [];
    for (var divisor = 2; divisor <= Math.min(10, maxNum); divisor++) {
      var maxQ = Math.min(10, Math.floor(maxNum / divisor));
      for (var q = 1; q <= maxQ; q++) {
        var dividend = divisor * q;
        if (dividend <= maxNum && dividend >= 2) {
          candidates.push([dividend, divisor, q]);
        }
      }
    }
    var rich = candidates.filter(function (c) { return c[2] >= 2; });
    var pool = (rich.length >= 6 && Math.random() < 0.85) ? rich : candidates;
    var pick = pool[randInt(0, pool.length - 1)];
    if (Math.random() < 0.5) {
      // dividend ÷ ( ) = q
      return wrapBracket(pick[0] + ' ÷ ', ' = ' + pick[2], pick[1], 'div', maxNum);
    }
    // ( ) ÷ divisor = q
    return wrapBracket('', ' ÷ ' + pick[1] + ' = ' + pick[2], pick[0], 'div', maxNum);
  }

  function generateBracketSingle(maxNum, opMode) {
    var r = Math.random();
    if (opMode === 'add') return makeBracketAddition(maxNum);
    if (opMode === 'sub') return makeBracketSubtraction(maxNum);
    if (opMode === 'mul') return makeBracketMultiplication(maxNum);
    if (opMode === 'addsub') {
      return r < 0.5 ? makeBracketAddition(maxNum) : makeBracketSubtraction(maxNum);
    }
    // mixed
    if (r < 0.28) return makeBracketAddition(maxNum);
    if (r < 0.58) return makeBracketSubtraction(maxNum);
    if (r < 0.79) return makeBracketMultiplication(maxNum);
    return makeBracketDivision(maxNum);
  }

  function generateStandardSingle(maxNum, opMode) {
    var r = Math.random();
    if (opMode === 'add') return makeAddition(maxNum);
    if (opMode === 'sub') return makeSubtraction(maxNum);
    if (opMode === 'mul') return makeMultiplication(maxNum);

    if (opMode === 'addsub') {
      if (r < 0.40) return makeAddition(maxNum);
      if (r < 0.80) return makeSubtraction(maxNum);
      return makeAddSubChain(maxNum);
    }

    if (r < 0.22) return makeAddition(maxNum);
    if (r < 0.44) return makeSubtraction(maxNum);
    if (r < 0.64) return makeMultiplication(maxNum);
    if (r < 0.82) return makeDivision(maxNum);
    if (maxNum >= 20) return makeMulAddSubChain(maxNum);
    return makeAddSubChain(maxNum);
  }

  function generateQuestion(maxNum, opMode, qIndex, bracketMode) {
    var tier = TIERS.indexOf(maxNum) >= 0 ? maxNum : 20;
    var mode = OP_LABELS[opMode] ? opMode : 'addsub';
    var bMode = BRACKET_LABELS[bracketMode] ? bracketMode : 'mix';

    var useBracket = false;
    if (bMode === 'bracket') {
      useBracket = true;
    } else if (bMode === 'mix') {
      var isFocusTier = tier <= 20 && (mode === 'add' || mode === 'sub' || mode === 'addsub');
      if (qIndex === 1) {
        // Open battle with a normal equation for natural pacing
        useBracket = false;
      } else if (lastWasBracket) {
        // Never put two bracket questions back-to-back
        useBracket = false;
      } else if (isFocusTier) {
        // 10-20以内加减法: higher bracket focus (~30-35% overall, guaranteed by 4th gap)
        useBracket = (sinceLastBracket >= 3) || (Math.random() < 0.35);
      } else {
        // Other tiers/modes: lighter bracket sprinkle (~15-20% overall)
        useBracket = Math.random() < 0.22;
      }
    }

    lastWasBracket = useBracket;
    sinceLastBracket = useBracket ? 0 : sinceLastBracket + 1;

    var q = null;
    for (var attempt = 0; attempt < 24; attempt++) {
      var candidate = useBracket
        ? generateBracketSingle(tier, mode)
        : generateStandardSingle(tier, mode);
      if (recentExprs.indexOf(candidate.expr) === -1) {
        q = candidate;
        break;
      }
      q = candidate;
    }

    rememberExpr(q.expr);
    q.isGolden = typeof qIndex === 'number' && qIndex > 0 && qIndex % 5 === 0;
    return q;
  }

  function getTimeBudget(maxNum, opMode, pace, isBracket) {
    var baseMs = 6800 + (maxNum / 10 - 1) * 580;
    if (opMode === 'sub') baseMs += 900;
    if (opMode === 'addsub') baseMs += 1300;
    if (opMode === 'mul') baseMs += 1500;
    if (opMode === 'mixed') baseMs += 2400;
    if (isBracket) baseMs += 1000;

    if (pace === 'chill') baseMs *= 1.4;
    if (pace === 'turbo') baseMs *= 0.78;

    return Math.round(baseMs);
  }

  function splitIntoHits(totalDamage, hitCount) {
    var count = Math.max(1, Math.min(hitCount, totalDamage));
    var base = Math.floor(totalDamage / count);
    var rem = totalDamage - base * count;
    var hits = [];
    for (var i = 0; i < count; i++) {
      hits.push(base + (i < rem ? 1 : 0));
    }
    if (count >= 4) {
      var stealTotal = 0;
      for (var j = 0; j < count - 1; j++) {
        if (hits[j] >= 4) {
          hits[j] -= 1;
          stealTotal += 1;
        }
      }
      hits[count - 1] += stealTotal;
    }
    return hits;
  }

  function evaluateShot(elapsedMs, budgetMs, combo, isGolden, hasTypeAdvantage, forceMega) {
    var safeBudget = Math.max(1000, budgetMs || 8000);
    var remainingRatio = clamp(1 - elapsedMs / safeBudget, 0, 1);

    var tier = 'light';
    var baseDmg = randInt(9, 13);
    var hitCount = 1;
    var energyGain = 14;
    var label = '鼓励轻击';

    if (forceMega || remainingRatio >= 0.62) {
      tier = 'ultimate';
      baseDmg = randInt(44, 58) + (forceMega ? 10 : 0);
      hitCount = randInt(5, 8);
      energyGain = forceMega ? 0 : 34;
      label = forceMega ? '满怒究极大招!' : '极速究极大招!';
    } else if (remainingRatio >= 0.34) {
      tier = 'medium';
      baseDmg = randInt(24, 36);
      hitCount = randInt(2, 3);
      energyGain = 24;
      label = '强力中招!';
    } else if (remainingRatio >= 0.10) {
      tier = 'small';
      baseDmg = randInt(14, 21);
      hitCount = 1;
      energyGain = 18;
      label = '稳健小招';
    }

    var comboMult = 1 + Math.min(8, Math.max(0, (combo || 1) - 1)) * 0.10;
    var goldenMult = isGolden ? 1.5 : 1;
    var advMult = hasTypeAdvantage ? 1.15 : 1;

    var totalDamage = Math.max(1, Math.round(baseDmg * comboMult * goldenMult * advMult));
    var hits = splitIntoHits(totalDamage, hitCount);

    return {
      tier: tier,
      label: label,
      remainingRatio: remainingRatio,
      totalDamage: totalDamage,
      hits: hits,
      energyGain: energyGain,
      comboMult: comboMult,
      isGolden: !!isGolden,
      hasTypeAdvantage: !!hasTypeAdvantage
    };
  }

  function getSpeedZone(remainingRatio) {
    if (remainingRatio >= 0.62) return { tier: 'ultimate', text: '⚡ 究极大招就绪！', cls: 'tier-ultimate' };
    if (remainingRatio >= 0.34) return { tier: 'medium', text: '🔥 强力中招蓄力', cls: 'tier-medium' };
    if (remainingRatio >= 0.10) return { tier: 'small', text: '✨ 稳健小招', cls: 'tier-small' };
    return { tier: 'light', text: '🌱 答对就能攻击！', cls: 'tier-light' };
  }

  window.MathEngine = {
    TIERS: TIERS,
    OP_LABELS: OP_LABELS,
    BRACKET_LABELS: BRACKET_LABELS,
    generateQuestion: generateQuestion,
    getTimeBudget: getTimeBudget,
    evaluateShot: evaluateShot,
    getSpeedZone: getSpeedZone,
    resetHistory: resetHistory
  };
})();
