/* ==========================================================================
   宝可梦数学大乱斗 · Signature Ultimate VFX Canvas Engine
   10 bespoke move-accurate animated Ultimate sequences + elemental hits
   All timed strictly inside requestAnimationFrame (zero stray setTimeouts)
   ========================================================================== */

(function () {
  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;

  var particles = [];
  var beams = [];
  var bolts = [];
  var rings = [];
  var effects = [];      // Custom timeline-driven signature Ultimate layers
  var dimAlpha = 0;
  var dimColor = '#1C1B29';
  var flashAlpha = 0;
  var flashColor = '#FFFFFF';
  var lastTime = 0;
  var rafId = null;

  var TYPE_COLORS = {
    electric: ['#FFD43B', '#FFF59D', '#00D2D3', '#FFFFFF'],
    fire: ['#FF3B30', '#FF7A00', '#FFD43B', '#FFF0B3'],
    water: ['#00D2D3', '#3B5BFF', '#90E0EF', '#FFFFFF'],
    grass: ['#2EE59D', '#14BA7A', '#FFD43B', '#B8F7D4'],
    ice: ['#74C0FC', '#E3FAFC', '#3BC9DB', '#FFFFFF'],
    dragon: ['#2B8A3E', '#FFD43B', '#4DABF7', '#FF7A00'],
    fighting: ['#FF595E', '#FFD43B', '#FF922B', '#FFFFFF'],
    psychic: ['#9B5DE5', '#FF4D8D', '#00D2D3', '#FFFFFF'],
    ghost: ['#6F3FC2', '#9B5DE5', '#FF4D8D', '#1C1B29'],
    dark: ['#343A40', '#9B5DE5', '#FF4D8D', '#FFD43B'],
    fairy: ['#FF4D8D', '#FF9EC2', '#FFD43B', '#00D2D3'],
    normal: ['#FFD43B', '#FF4D8D', '#00D2D3', '#2EE59D']
  };

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('vfx-canvas');
      if (!canvas) return false;
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    return true;
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startLoop() {
    if (rafId !== null) return;
    lastTime = performance.now();
    function tick(now) {
      var dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      updateAndDraw(dt);
      var alive = particles.length || beams.length || bolts.length || rings.length || effects.length || dimAlpha > 0.01 || flashAlpha > 0.01;
      if (alive) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (ctx) ctx.clearRect(0, 0, width, height);
        rafId = null;
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function getCenter(target, fallbackX, fallbackY) {
    if (!target) return { x: fallbackX, y: fallbackY };
    if (typeof target.x === 'number' && typeof target.y === 'number') {
      return { x: target.x, y: target.y };
    }
    if (typeof target.getBoundingClientRect === 'function') {
      var rect = target.getBoundingClientRect();
      return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.48 };
    }
    return { x: fallbackX, y: fallbackY };
  }

  function triggerFlash(color, alpha) {
    flashColor = color || '#FFFFFF';
    flashAlpha = Math.max(flashAlpha, alpha || 0.45);
  }

  function triggerDim(color, alpha) {
    dimColor = color || '#1C1B29';
    dimAlpha = Math.max(dimAlpha, alpha || 0.35);
  }

  /* ---------- Basic Primitive Spawners ---------- */
  function spawnParticle(opts) {
    particles.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      size: Math.max(2, opts.size || 8),
      color: opts.color || '#FFD43B',
      life: 0,
      maxLife: Math.max(10, opts.maxLife || 36),
      gravity: opts.gravity !== undefined ? opts.gravity : 0.18,
      shape: opts.shape || 'circle',
      text: opts.text || '',
      rot: opts.rot !== undefined ? opts.rot : Math.random() * Math.PI * 2,
      vrot: opts.vrot !== undefined ? opts.vrot : (Math.random() - 0.5) * 0.25
    });
  }

  function spawnRing(x, y, maxR, color, lineWidth, maxLife) {
    rings.push({
      x: x,
      y: y,
      r: 10,
      maxR: Math.max(20, maxR || 120),
      color: color || '#FFD43B',
      lineWidth: lineWidth || 8,
      life: 0,
      maxLife: Math.max(8, maxLife || 26)
    });
  }

  function spawnBolt(x1, y1, x2, y2, color, maxLife, thickness, subBranches) {
    var segs = 11;
    var pts = [{ x: x1, y: y1 }];
    var dx = x2 - x1;
    var dy = y2 - y1;
    var isVertical = Math.abs(dy) > Math.abs(dx);
    for (var i = 1; i < segs; i++) {
      var t = i / segs;
      var jitter = isVertical ? 54 : 34;
      pts.push({
        x: x1 + dx * t + (Math.random() - 0.5) * (isVertical ? jitter : jitter * 0.5),
        y: y1 + dy * t + (Math.random() - 0.5) * (isVertical ? jitter * 0.35 : jitter)
      });
    }
    pts.push({ x: x2, y: y2 });
    bolts.push({
      pts: pts,
      color: color || '#FFD43B',
      life: 0,
      maxLife: Math.max(6, maxLife || 18),
      thickness: thickness || 8
    });

    if (subBranches) {
      for (var b = 0; b < subBranches; b++) {
        var idx = 2 + Math.floor(Math.random() * (segs - 4));
        var p = pts[idx];
        spawnBolt(
          p.x,
          p.y,
          p.x + (Math.random() - 0.5) * 140,
          p.y + 45 + Math.random() * 85,
          '#FFF59D',
          Math.max(8, (maxLife || 18) - 4),
          Math.max(3, (thickness || 8) * 0.48),
          0
        );
      }
    }
  }

  function spawnBeam(x1, y1, x2, y2, color, coreColor, widthPx, maxLife) {
    beams.push({
      x1: x1,
      y1: y1,
      x2: x2,
      y2: y2,
      color: color,
      coreColor: coreColor || '#FFFFFF',
      width: widthPx || 32,
      life: 0,
      maxLife: Math.max(8, maxLife || 24)
    });
  }

  /* ---------- Shape Drawing Helpers ---------- */
  function drawStar(c, x, y, r, color, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (var i = 0; i < 5; i++) {
      var a1 = (i * Math.PI * 2) / 5 - Math.PI / 2;
      var a2 = a1 + Math.PI / 5;
      c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      c.lineTo(Math.cos(a2) * r * 0.45, Math.sin(a2) * r * 0.45);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#1C1B29';
    c.stroke();
    c.restore();
  }

  function drawShuriken(c, x, y, r, outerColor, rimColor, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (var i = 0; i < 4; i++) {
      var a = (i * Math.PI) / 2;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.lineTo(Math.cos(a + 0.55) * r * 0.34, Math.sin(a + 0.55) * r * 0.34);
    }
    c.closePath();
    c.fillStyle = outerColor;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = rimColor || '#1C1B29';
    c.stroke();
    c.beginPath();
    c.arc(0, 0, Math.max(3, r * 0.22), 0, Math.PI * 2);
    c.fillStyle = '#FFFFFF';
    c.fill();
    c.strokeStyle = '#1C1B29';
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
  }

  function drawStormCloud(c, cx, cy, scale, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.translate(cx, cy);
    c.scale(scale, scale);
    var puffs = [
      [-95, 10, 44], [-42, -16, 56], [24, -22, 60], [88, 6, 46], [42, 22, 42], [-34, 24, 44]
    ];
    // Dark outline shadow pass
    c.fillStyle = '#1C1B29';
    for (var i = 0; i < puffs.length; i++) {
      c.beginPath();
      c.arc(puffs[i][0], puffs[i][1], puffs[i][2] + 5, 0, Math.PI * 2);
      c.fill();
    }
    // Storm indigo body
    c.fillStyle = '#2B254A';
    for (var j = 0; j < puffs.length; j++) {
      c.beginPath();
      c.arc(puffs[j][0], puffs[j][1], puffs[j][2], 0, Math.PI * 2);
      c.fill();
    }
    // Electric yellow belly glow
    c.fillStyle = 'rgba(255, 212, 59, 0.35)';
    c.beginPath();
    c.ellipse(0, 26, 95, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /* ======================================================================
     10 BESPOKE SIGNATURE ULTIMATE CHOREOGRAPHIES
     ====================================================================== */

  // 1. Pikachu: 十万伏特·狂暴雷暴 (Storm clouds + 6 massive sky-to-ground thunderbolts!)
  function ultPikachu(a, b) {
    var cloudY = Math.max(58, b.y - 255);
    var strikeTimes = [0.16, 0.30, 0.44, 0.59, 0.74, 0.90];
    var done = {};
    triggerDim('#1E1A3D', 0.38);

    effects.push({
      t: 0,
      dur: 1.28,
      update: function (dt, c) {
        var fade = this.t < 0.14 ? this.t / 0.14 : (this.t > 1.0 ? Math.max(0, (1.28 - this.t) / 0.28) : 1);
        drawStormCloud(c, b.x - 10, cloudY, 1.15, fade * 0.96);
        drawStormCloud(c, b.x + 48, cloudY - 10, 0.85, fade * 0.88);

        for (var i = 0; i < strikeTimes.length; i++) {
          if (!done[i] && this.t >= strikeTimes[i]) {
            done[i] = true;
            var isFinisher = i === strikeTimes.length - 1;
            var sx = b.x + (Math.random() - 0.5) * (isFinisher ? 20 : 120);
            var tx = b.x + (Math.random() - 0.5) * (isFinisher ? 18 : 66);
            var ty = b.y + 38 + (Math.random() - 0.5) * 20;
            spawnBolt(sx, cloudY + 18, tx, ty, isFinisher ? '#FFFFFF' : '#FFD43B', isFinisher ? 26 : 18, isFinisher ? 18 : 11, isFinisher ? 3 : 2);
            if (isFinisher) {
              spawnBolt(b.x - 52, cloudY + 18, b.x, b.y + 20, '#00D2D3', 24, 12, 2);
              spawnBolt(b.x + 52, cloudY + 18, b.x, b.y + 20, '#FFD43B', 24, 12, 2);
            }
            spawnRing(tx, ty - 16, isFinisher ? 185 : 105, '#FFD43B', isFinisher ? 14 : 9, 22);
            triggerFlash('#FFF9C4', isFinisher ? 0.52 : 0.26);
            for (var p = 0; p < (isFinisher ? 28 : 11); p++) {
              var ang = Math.random() * Math.PI * 2;
              var spd = 4 + Math.random() * 11;
              spawnParticle({
                x: tx,
                y: ty - 16,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 2,
                size: 6 + Math.random() * 9,
                color: pick(['#FFD43B', '#FFF59D', '#00D2D3', '#FFFFFF']),
                shape: Math.random() < 0.65 ? 'star' : 'triangle',
                gravity: 0.14,
                maxLife: 24 + Math.floor(Math.random() * 16)
              });
            }
          }
        }
      }
    });
  }

  // 2. Charizard: 炼狱爆炎·大字火 (Incoming firestream -> GIANT blazing kanji 「大」!)
  function ultCharizard(a, b) {
    var burstDone = false;
    triggerDim('#3A140E', 0.34);

    effects.push({
      t: 0,
      dur: 1.3,
      update: function (dt, c) {
        if (this.t < 0.32) {
          var p = this.t / 0.32;
          var fx = a.x + (b.x - a.x) * p;
          var fy = a.y + (b.y - a.y) * p - Math.sin(p * Math.PI) * 55;
          spawnParticle({
            x: fx,
            y: fy,
            vx: (Math.random() - 0.5) * 4,
            vy: -2 - Math.random() * 3,
            size: 16 + Math.random() * 12,
            color: pick(['#FF3B30', '#FF7A00', '#FFD43B']),
            shape: 'circle',
            gravity: -0.05,
            maxLife: 22
          });
        }

        if (this.t >= 0.26) {
          if (!burstDone) {
            burstDone = true;
            triggerFlash('#FFD6A5', 0.42);
            spawnRing(b.x, b.y, 185, '#FF3B30', 14, 30);
            spawnRing(b.x, b.y, 130, '#FFD43B', 10, 24);
          }
          var fp = clamp((this.t - 0.26) / 0.2, 0, 1);
          var fade = this.t > 0.96 ? Math.max(0, (1.3 - this.t) / 0.34) : 1;
          var s = 0.5 + fp * 0.72;

          // Giant blazing 「大」 kanji fire blast!
          c.save();
          c.globalAlpha = fade;
          c.translate(b.x, b.y - 6);
          c.scale(s, s);
          c.lineCap = 'round';
          c.lineJoin = 'round';

          var drawDai = function (strokeStyle, lw) {
            c.strokeStyle = strokeStyle;
            c.lineWidth = lw;
            // Horizontal bar
            c.beginPath(); c.moveTo(-105, -24); c.lineTo(105, -24); c.stroke();
            // Left sweeping leg
            c.beginPath(); c.moveTo(0, -108); c.quadraticCurveTo(-18, 22, -96, 102); c.stroke();
            // Right sweeping leg
            c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(26, 48, 102, 102); c.stroke();
          };
          drawDai('#1C1B29', 46);
          drawDai('#FF3B30', 36);
          drawDai('#FF7A00', 22);
          drawDai('#FFD43B', 11);
          c.restore();

          if (Math.random() < 0.85) {
            spawnParticle({
              x: b.x + (Math.random() - 0.5) * 180,
              y: b.y + 40 + (Math.random() - 0.5) * 90,
              vx: (Math.random() - 0.5) * 5,
              vy: -4 - Math.random() * 6,
              size: 7 + Math.random() * 11,
              color: pick(['#FF3B30', '#FF7A00', '#FFD43B', '#FFF0B3']),
              shape: Math.random() < 0.35 ? 'triangle' : 'circle',
              gravity: -0.08,
              maxLife: 28
            });
          }
        }
      }
    });
  }

  // 3. Squirtle: 高压水炮·海啸连弹 (Twin hydro beams + giant curling Tsunami wave!)
  function ultSquirtle(a, b) {
    var waveHit = false;
    triggerDim('#0D3B66', 0.25);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        if (this.t < 0.08) {
          spawnBeam(a.x, a.y - 12, b.x, b.y - 10, '#00D2D3', '#FFFFFF', 40, 26);
          spawnBeam(a.x, a.y + 16, b.x, b.y + 14, '#3B5BFF', '#90E0EF', 28, 24);
        }
        // Giant curling tsunami wave rushing left -> right over enemy!
        if (this.t >= 0.22) {
          var wp = clamp((this.t - 0.22) / 0.72, 0, 1);
          var wx = b.x - 240 + wp * 340;
          var wy = b.y + 62;
          var fade = this.t > 0.96 ? Math.max(0, (1.25 - this.t) / 0.29) : 1;

          c.save();
          c.globalAlpha = fade * 0.94;
          c.translate(wx, wy);
          c.beginPath();
          c.moveTo(-120, 40);
          c.quadraticCurveTo(-80, -145, 52, -165);
          c.quadraticCurveTo(118, -172, 92, -110);
          c.quadraticCurveTo(50, -126, 20, -82);
          c.quadraticCurveTo(46, -40, 120, 40);
          c.closePath();
          c.fillStyle = '#00B4D8';
          c.fill();
          c.lineWidth = 6;
          c.strokeStyle = '#1C1B29';
          c.stroke();

          // White curling foam crest
          c.fillStyle = '#FFFFFF';
          for (var f = 0; f < 5; f++) {
            c.beginPath();
            c.arc(28 + f * 18, -146 + f * 10, 16 - f * 1.5, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();

          if (!waveHit && wp > 0.55) {
            waveHit = true;
            triggerFlash('#CAF0F8', 0.35);
            spawnRing(b.x, b.y, 170, '#00D2D3', 12, 26);
          }

          if (Math.random() < 0.9) {
            spawnParticle({
              x: wx + 30 + (Math.random() - 0.5) * 90,
              y: wy - 90 + (Math.random() - 0.5) * 80,
              vx: 2 + Math.random() * 8,
              vy: -5 + Math.random() * 5,
              size: 6 + Math.random() * 10,
              color: pick(['#00D2D3', '#3B5BFF', '#90E0EF', '#FFFFFF']),
              shape: 'circle',
              gravity: 0.28,
              maxLife: 28
            });
          }
        }
      }
    });
  }

  // 4. Bulbasaur: 阳光烈焰·满格炮 (Sun energy gathering -> blinding Solar Beam + razor leaves!)
  function ultBulbasaur(a, b) {
    var fired = false;
    triggerDim('#103824', 0.28);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        if (this.t < 0.34) {
          var gp = this.t / 0.34;
          var r = 14 + gp * 38;
          c.save();
          c.beginPath();
          c.arc(a.x, a.y - 16, r, 0, Math.PI * 2);
          c.fillStyle = '#FFD43B';
          c.fill();
          c.lineWidth = 4;
          c.strokeStyle = '#1C1B29';
          c.stroke();
          c.beginPath();
          c.arc(a.x, a.y - 16, r * 0.58, 0, Math.PI * 2);
          c.fillStyle = '#FFFFFF';
          c.fill();
          c.restore();

          spawnParticle({
            x: a.x + (Math.random() - 0.5) * 200,
            y: a.y - 180 + Math.random() * 100,
            vx: (a.x - (a.x + (Math.random() - 0.5) * 140)) * 0.08,
            vy: 6,
            size: 7,
            color: pick(['#FFD43B', '#2EE59D', '#FFFFFF']),
            shape: 'star',
            gravity: 0,
            maxLife: 16
          });
        } else {
          if (!fired) {
            fired = true;
            triggerFlash('#FFF59D', 0.45);
            spawnBeam(a.x, a.y - 12, b.x, b.y - 8, '#2EE59D', '#FFFDE7', 66, 36);
            spawnBeam(a.x, a.y - 12, b.x, b.y - 8, '#FFD43B', '#FFFFFF', 34, 34);
            spawnRing(b.x, b.y, 195, '#FFD43B', 14, 30);
            for (var i = 0; i < 36; i++) {
              var ang = Math.random() * Math.PI * 2;
              var spd = 5 + Math.random() * 12;
              spawnParticle({
                x: b.x,
                y: b.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 2,
                size: 8 + Math.random() * 9,
                color: pick(['#2EE59D', '#14BA7A', '#FFD43B', '#FFFFFF']),
                shape: Math.random() < 0.55 ? 'triangle' : 'star',
                gravity: 0.1,
                maxLife: 34
              });
            }
          }
        }
      }
    });
  }

  // 5. Eevee: 九彩升华·齐聚顶峰 (9 orbiting Eeveelution orbs collide in rainbow prism burst!)
  function ultEevee(a, b) {
    var prismColors = ['#FFD43B', '#FF3B30', '#00D2D3', '#2EE59D', '#9B5DE5', '#FF4D8D', '#3B5BFF', '#74C0FC', '#F8F9FA'];
    var collided = false;
    triggerDim('#2B1D4A', 0.3);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        if (this.t < 0.45) {
          var p = this.t / 0.45;
          var rad = (1 - p) * 210 + 18;
          for (var i = 0; i < 9; i++) {
            var ang = (i * Math.PI * 2) / 9 + p * Math.PI * 2.4;
            var ox = b.x + Math.cos(ang) * rad;
            var oy = b.y + Math.sin(ang) * rad * 0.72;
            c.save();
            c.beginPath();
            c.arc(ox, oy, 14 + (1 - p) * 6, 0, Math.PI * 2);
            c.fillStyle = prismColors[i];
            c.fill();
            c.lineWidth = 3.5;
            c.strokeStyle = '#1C1B29';
            c.stroke();
            c.restore();
          }
        } else {
          if (!collided) {
            collided = true;
            triggerFlash('#FFFFFF', 0.48);
            for (var k = 0; k < 9; k++) {
              var a2 = (k * Math.PI * 2) / 9;
              spawnBeam(b.x, b.y, b.x + Math.cos(a2) * 220, b.y + Math.sin(a2) * 180, prismColors[k], '#FFFFFF', 18, 28);
            }
            spawnRing(b.x, b.y, 200, '#FFD43B', 14, 30);
            for (var s = 0; s < 48; s++) {
              var sa = Math.random() * Math.PI * 2;
              var sp = 4 + Math.random() * 13;
              spawnParticle({
                x: b.x,
                y: b.y,
                vx: Math.cos(sa) * sp,
                vy: Math.sin(sa) * sp - 2,
                size: 8 + Math.random() * 9,
                color: prismColors[s % 9],
                shape: 'star',
                gravity: 0.1,
                maxLife: 38
              });
            }
          }
        }
      }
    });
  }

  // 6. Jigglypuff: 星光歌唱·催眠风暴 (Expanding concert sonic rings + floating musical notes!)
  function ultJigglypuff(a, b) {
    var waveTick = 0;
    triggerDim('#4A1C40', 0.25);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        if (this.t >= waveTick) {
          waveTick += 0.17;
          spawnRing(a.x, a.y - 10, 420, pick(['#FF4D8D', '#00D2D3', '#FFD43B']), 8, 34);
          spawnRing(b.x, b.y, 130, pick(['#FF9EC2', '#FFD43B']), 9, 24);
          for (var i = 0; i < 4; i++) {
            var prog = Math.random();
            spawnParticle({
              x: a.x + (b.x - a.x) * (0.3 + prog * 0.75) + (Math.random() - 0.5) * 60,
              y: b.y + (Math.random() - 0.5) * 110,
              vx: 2 + Math.random() * 4,
              vy: -3 - Math.random() * 4,
              size: 28 + Math.random() * 14,
              color: pick(['#FF4D8D', '#FFD43B', '#00D2D3', '#9B5DE5']),
              shape: 'text',
              text: pick(['♪', '♫', '♬', '★']),
              gravity: -0.02,
              vrot: (Math.random() - 0.5) * 0.08,
              maxLife: 36
            });
          }
        }
      }
    });
  }

  // 7. Gengar: 暗夜狂笑·无限幻影 (Giant looming crimson eyes & jagged grin + raining Shadow Balls!)
  function ultGengar(a, b) {
    var orbCount = 0;
    triggerDim('#170F2B', 0.52);

    effects.push({
      t: 0,
      dur: 1.3,
      update: function (dt, c) {
        var fade = this.t < 0.18 ? this.t / 0.18 : (this.t > 0.96 ? Math.max(0, (1.3 - this.t) / 0.34) : 1);
        // Giant phantom Gengar face behind enemy
        c.save();
        c.globalAlpha = fade * 0.88;
        c.translate(b.x, b.y - 68);
        // Glowing red eyes
        c.fillStyle = '#FF3B30';
        c.strokeStyle = '#1C1B29';
        c.lineWidth = 4;
        c.beginPath(); c.moveTo(-78, -28); c.lineTo(-18, -4); c.lineTo(-68, 12); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(78, -28); c.lineTo(18, -4); c.lineTo(68, 12); c.closePath(); c.fill(); c.stroke();
        // Jagged mischievous grin
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.moveTo(-88, 22);
        c.quadraticCurveTo(0, 96, 88, 22);
        c.quadraticCurveTo(0, 44, -88, 22);
        c.closePath();
        c.fill(); c.stroke();
        c.beginPath();
        c.moveTo(-45, 32); c.lineTo(-45, 56);
        c.moveTo(-15, 38); c.lineTo(-15, 65);
        c.moveTo(15, 38); c.lineTo(15, 65);
        c.moveTo(45, 32); c.lineTo(45, 56);
        c.stroke();
        c.restore();

        // Spawn 8 shadow balls crashing in
        var targetCount = Math.min(8, Math.floor(this.t / 0.11));
        while (orbCount < targetCount) {
          orbCount++;
          var ox = b.x + (Math.random() - 0.5) * 260;
          var oy = b.y - 190 + (Math.random() - 0.5) * 60;
          spawnBeam(ox, oy, b.x, b.y, '#6F3FC2', '#FF4D8D', 24, 14);
          spawnRing(b.x, b.y, 130, '#9B5DE5', 10, 20);
          for (var p = 0; p < 7; p++) {
            spawnParticle({
              x: b.x + (Math.random() - 0.5) * 40,
              y: b.y + (Math.random() - 0.5) * 40,
              vx: (Math.random() - 0.5) * 14,
              vy: (Math.random() - 0.5) * 14,
              size: 8 + Math.random() * 10,
              color: pick(['#6F3FC2', '#9B5DE5', '#FF4D8D', '#1C1B29']),
              shape: 'circle',
              gravity: 0.08,
              maxLife: 24
            });
          }
        }
      }
    });
  }

  // 8. Snorlax: 终极睡神·地震翻身 (Jagged seismic ground cracks + boulder eruption + meteor slam!)
  function ultSnorlax(a, b) {
    var slammed = false;
    triggerDim('#3A2918', 0.28);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        if (!slammed && this.t >= 0.14) {
          slammed = true;
          triggerFlash('#FFE6A8', 0.44);
          spawnRing(b.x, b.y + 42, 220, '#FFD43B', 15, 30);
          spawnRing(b.x, b.y + 42, 140, '#FF7A00', 12, 24);
          for (var r = 0; r < 30; r++) {
            spawnParticle({
              x: b.x + (Math.random() - 0.5) * 200,
              y: b.y + 45,
              vx: (Math.random() - 0.5) * 10,
              vy: -6 - Math.random() * 12,
              size: 10 + Math.random() * 12,
              color: pick(['#8D6E63', '#D4A373', '#FFD43B', '#FF7A00']),
              shape: 'triangle',
              gravity: 0.42,
              maxLife: 38
            });
          }
        }

        if (this.t >= 0.14) {
          var fade = this.t > 0.92 ? Math.max(0, (1.25 - this.t) / 0.33) : 1;
          c.save();
          c.globalAlpha = fade;
          c.translate(b.x, b.y + 46);
          c.strokeStyle = '#1C1B29';
          c.lineWidth = 7;
          c.lineJoin = 'round';
          c.lineCap = 'round';
          // Jagged cracks radiating left/right
          var cracks = [
            [[-10, 0], [-52, -16], [-108, 6], [-162, -12]],
            [[10, 0], [56, -18], [116, 8], [174, -10]],
            [[-4, 4], [-34, 28], [-78, 22]],
            [[6, 4], [38, 28], [86, 20]]
          ];
          for (var k = 0; k < cracks.length; k++) {
            c.beginPath();
            c.moveTo(cracks[k][0][0], cracks[k][0][1]);
            for (var j = 1; j < cracks[k].length; j++) {
              c.lineTo(cracks[k][j][0], cracks[k][j][1]);
            }
            c.stroke();
          }
          c.restore();

          // Giant comic "BOOM!" pop
          if (this.t < 0.78) {
            c.save();
            c.globalAlpha = Math.min(1, (0.78 - this.t) * 3);
            c.translate(b.x, b.y - 72 - (this.t * 25));
            c.rotate(-0.12);
            c.font = '900 48px "Fredoka", sans-serif';
            c.textAlign = 'center';
            c.lineWidth = 9;
            c.strokeStyle = '#1C1B29';
            c.strokeText('BOOM!', 0, 0);
            c.fillStyle = '#FFD43B';
            c.fillText('BOOM!', 0, 0);
            c.restore();
          }
        }
      }
    });
  }

  // 9. Mewtwo: 精神击破·星河裂变 (Spinning cosmic galaxy vortex -> shattering psychic crystal beams!)
  function ultMewtwo(a, b) {
    var shattered = false;
    triggerDim('#1E0F3B', 0.44);

    effects.push({
      t: 0,
      dur: 1.3,
      update: function (dt, c) {
        var rot = this.t * 5.2;
        var fade = this.t > 0.96 ? Math.max(0, (1.3 - this.t) / 0.34) : 1;

        c.save();
        c.globalAlpha = fade;
        c.translate(b.x, b.y);
        c.rotate(rot);
        for (var i = 0; i < 4; i++) {
          c.rotate(Math.PI / 2);
          c.beginPath();
          c.ellipse(0, 0, 128, 38, 0, 0, Math.PI * 2);
          c.strokeStyle = i % 2 === 0 ? '#9B5DE5' : '#FF4D8D';
          c.lineWidth = 7;
          c.stroke();
        }
        c.beginPath();
        c.arc(0, 0, 32 + Math.sin(this.t * 16) * 8, 0, Math.PI * 2);
        c.fillStyle = '#FFFFFF';
        c.fill();
        c.lineWidth = 5;
        c.strokeStyle = '#FF4D8D';
        c.stroke();
        c.restore();

        if (!shattered && this.t >= 0.38) {
          shattered = true;
          triggerFlash('#F3D9FA', 0.48);
          spawnBeam(a.x, a.y - 10, b.x, b.y, '#9B5DE5', '#FFFFFF', 46, 26);
          spawnRing(b.x, b.y, 210, '#FF4D8D', 14, 30);
          for (var p = 0; p < 40; p++) {
            var ang = Math.random() * Math.PI * 2;
            var spd = 6 + Math.random() * 14;
            spawnParticle({
              x: b.x,
              y: b.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 8 + Math.random() * 10,
              color: pick(['#9B5DE5', '#FF4D8D', '#00D2D3', '#FFFFFF']),
              shape: Math.random() < 0.5 ? 'triangle' : 'star',
              gravity: 0.04,
              maxLife: 34
            });
          }
        }
      }
    });
  }

  // 10. Greninja: 黄金手里剑·疾风连斩 (Giant spinning Golden Water Shurikens + anime X-slashes!)
  function ultGreninja(a, b) {
    var slashCount = 0;
    triggerDim('#0D2149', 0.32);

    effects.push({
      t: 0,
      dur: 1.25,
      update: function (dt, c) {
        // 3 flying Water Shurikens (final one giant & gold!)
        var launches = [
          { start: 0.0, dur: 0.34, r: 30, col: '#00D2D3', rim: '#1C1B29', dy: -22 },
          { start: 0.12, dur: 0.34, r: 34, col: '#3B5BFF', rim: '#1C1B29', dy: 20 },
          { start: 0.22, dur: 0.42, r: 58, col: '#FFD43B', rim: '#FF4D8D', dy: 0 }
        ];
        for (var i = 0; i < launches.length; i++) {
          var L = launches[i];
          if (this.t >= L.start && this.t <= L.start + L.dur + 0.12) {
            var p = clamp((this.t - L.start) / L.dur, 0, 1);
            var sx = a.x + (b.x - a.x) * p;
            var sy = a.y + (b.y - a.y) * p + L.dy;
            drawShuriken(c, sx, sy, L.r, L.col, L.rim, this.t * 28 + i);
          }
        }

        // Rapid anime diagonal X-slash beams across the enemy!
        if (this.t >= 0.36) {
          var targetSlashes = Math.min(6, Math.floor((this.t - 0.36) / 0.11) + 1);
          while (slashCount < targetSlashes) {
            slashCount++;
            var ang = (slashCount % 2 === 0 ? 0.65 : -0.65) + (Math.random() - 0.5) * 0.45;
            var len = 140;
            spawnBeam(
              b.x - Math.cos(ang) * len,
              b.y - Math.sin(ang) * len,
              b.x + Math.cos(ang) * len,
              b.y + Math.sin(ang) * len,
              slashCount >= 5 ? '#FFD43B' : '#00D2D3',
              '#FFFFFF',
              slashCount >= 5 ? 24 : 14,
              14
            );
            triggerFlash('#E0FBFC', 0.18);
            for (var p2 = 0; p2 < 8; p2++) {
              spawnParticle({
                x: b.x + (Math.random() - 0.5) * 50,
                y: b.y + (Math.random() - 0.5) * 50,
                vx: (Math.random() - 0.5) * 14,
                vy: (Math.random() - 0.5) * 12,
                size: 7 + Math.random() * 8,
                color: pick(['#00D2D3', '#FFD43B', '#FFFFFF']),
                shape: Math.random() < 0.5 ? 'star' : 'triangle',
                gravity: 0.18,
                maxLife: 22
              });
            }
          }
        }
      }
    });
  }

  // 11. Dragon Type: 苍穹龙陨·流星群 (Emerald Dragon Vortex + falling Draco Meteors!)
  function ultDragon(a, b) {
    var meteorCount = 0;
    triggerDim('#102A24', 0.42);
    effects.push({
      t: 0,
      dur: 1.32,
      update: function (dt, c) {
        var fade = this.t > 0.96 ? Math.max(0, (1.32 - this.t) / 0.36) : 1;
        // Swirling dragon aura rings around opponent
        c.save();
        c.globalAlpha = fade * 0.85;
        c.translate(b.x, b.y);
        c.rotate(this.t * 5.8);
        for (var i = 0; i < 3; i++) {
          c.rotate((Math.PI * 2) / 3);
          c.beginPath();
          c.ellipse(0, 0, 120, 32, 0.3, 0, Math.PI * 2);
          c.strokeStyle = i === 0 ? '#51CF66' : (i === 1 ? '#FFD43B' : '#4DABF7');
          c.lineWidth = 8;
          c.stroke();
        }
        c.restore();

        // 5 giant flaming meteors raining diagonally from top-left sky!
        var target = Math.min(5, Math.floor(this.t / 0.16) + 1);
        while (meteorCount < target) {
          meteorCount++;
          var sx = b.x - 180 + (Math.random() - 0.5) * 180;
          var sy = Math.max(20, b.y - 260);
          var tx = b.x + (Math.random() - 0.5) * 80;
          var ty = b.y + 18 + (Math.random() - 0.5) * 30;
          spawnBeam(sx, sy, tx, ty, '#FF7A00', '#FFF3BF', 28, 18);
          spawnRing(tx, ty, 150, meteorCount === 5 ? '#51CF66' : '#FFD43B', 12, 24);
          triggerFlash('#FFE8CC', meteorCount === 5 ? 0.45 : 0.22);
          for (var p = 0; p < 16; p++) {
            var ang = Math.random() * Math.PI * 2;
            var spd = 4 + Math.random() * 12;
            spawnParticle({
              x: tx, y: ty,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3,
              size: 7 + Math.random() * 10,
              color: pick(['#51CF66', '#FFD43B', '#FF7A00', '#FF3B30']),
              shape: Math.random() < 0.5 ? 'star' : 'triangle',
              gravity: 0.22, maxLife: 28
            });
          }
        }
      }
    });
  }

  // 12. Ice Type: 绝对零度·冰晶柱 (Blizzard snowstorm + 6 crystal ice pillars crashing down!)
  function ultIce(a, b) {
    var spikes = 0;
    triggerDim('#0C3547', 0.36);
    effects.push({
      t: 0,
      dur: 1.28,
      update: function (dt, c) {
        if (Math.random() < 0.95) {
          spawnParticle({
            x: b.x + (Math.random() - 0.5) * 360,
            y: Math.max(10, b.y - 240),
            vx: 4 + Math.random() * 6,
            vy: 8 + Math.random() * 7,
            size: 6 + Math.random() * 8,
            color: pick(['#FFFFFF', '#E3FAFC', '#74C0FC', '#3BC9DB']),
            shape: 'star',
            gravity: 0.08, maxLife: 34
          });
        }
        var target = Math.min(6, Math.floor(this.t / 0.13) + 1);
        while (spikes < target) {
          spikes++;
          var x = b.x + (spikes - 3.5) * 34;
          spawnBeam(x, b.y + 54, x, b.y - 125 - Math.random() * 45, '#3BC9DB', '#FFFFFF', 22, 24);
          spawnRing(x, b.y + 30, 88, '#E3FAFC', 8, 20);
          triggerFlash('#E3FAFC', 0.22);
        }
      }
    });
  }

  // 13. Fighting Type: 波导爆发·疾风连环拳 (Aura Sphere + rapid golden impact punches!)
  function ultFighting(a, b) {
    var punches = 0;
    triggerDim('#3B1D1A', 0.3);
    effects.push({
      t: 0,
      dur: 1.22,
      update: function (dt, c) {
        if (this.t < 0.34) {
          var p = this.t / 0.34;
          var ox = a.x + (b.x - a.x) * p;
          var oy = a.y + (b.y - a.y) * p;
          c.save();
          c.beginPath(); c.arc(ox, oy, 30 + Math.sin(p * 18) * 5, 0, Math.PI * 2);
          c.fillStyle = '#228BE6'; c.fill();
          c.lineWidth = 5; c.strokeStyle = '#FFD43B'; c.stroke();
          c.beginPath(); c.arc(ox, oy, 16, 0, Math.PI * 2);
          c.fillStyle = '#FFFFFF'; c.fill();
          c.restore();
        }
        if (this.t >= 0.26) {
          var target = Math.min(6, Math.floor((this.t - 0.26) / 0.12) + 1);
          while (punches < target) {
            punches++;
            var px = b.x + (Math.random() - 0.5) * 90;
            var py = b.y + (Math.random() - 0.5) * 80;
            spawnRing(px, py, punches === 6 ? 190 : 105, punches === 6 ? '#FFD43B' : '#FF595E', 12, 20);
            triggerFlash('#FFF3BF', punches === 6 ? 0.42 : 0.16);
            for (var s = 0; s < 12; s++) {
              var ang = Math.random() * Math.PI * 2;
              spawnParticle({
                x: px, y: py,
                vx: Math.cos(ang) * (5 + Math.random() * 10),
                vy: Math.sin(ang) * (5 + Math.random() * 10),
                size: 7 + Math.random() * 9,
                color: pick(['#FFD43B', '#FF595E', '#228BE6', '#FFFFFF']),
                shape: Math.random() < 0.5 ? 'star' : 'triangle',
                gravity: 0.12, maxLife: 20
              });
            }
          }
          if (this.t < 0.92) {
            c.save();
            c.translate(b.x, b.y - 78);
            c.rotate(-0.1);
            c.font = '900 46px "Fredoka", sans-serif';
            c.textAlign = 'center';
            c.lineWidth = 8; c.strokeStyle = '#1C1B29'; c.strokeText('ORA!', 0, 0);
            c.fillStyle = '#FFD43B'; c.fillText('ORA!', 0, 0);
            c.restore();
          }
        }
      }
    });
  }

  // 14. Dark Type: 深渊新月·暗影连斩 (Abyss vortex + giant crescent slashes!)
  function ultDark(a, b) {
    var slashes = 0;
    triggerDim('#0D0D1A', 0.5);
    effects.push({
      t: 0,
      dur: 1.28,
      update: function (dt, c) {
        var fade = this.t > 0.94 ? Math.max(0, (1.28 - this.t) / 0.34) : 1;
        c.save();
        c.globalAlpha = fade * 0.85;
        c.translate(b.x, b.y);
        c.rotate(this.t * 4.5);
        c.beginPath(); c.arc(0, 0, 112, 0.3, Math.PI * 1.65);
        c.strokeStyle = '#9B5DE5'; c.lineWidth = 22; c.lineCap = 'round'; c.stroke();
        c.strokeStyle = '#FF4D8D'; c.lineWidth = 9; c.stroke();
        c.restore();

        var target = Math.min(5, Math.floor(this.t / 0.16) + 1);
        while (slashes < target) {
          slashes++;
          var ang = (slashes % 2 === 0 ? 0.55 : -0.55);
          spawnBeam(b.x - Math.cos(ang) * 165, b.y - Math.sin(ang) * 145, b.x + Math.cos(ang) * 165, b.y + Math.sin(ang) * 145, '#495057', '#FF4D8D', 26, 16);
          spawnRing(b.x, b.y, 130, '#9B5DE5', 10, 20);
          triggerFlash('#E5DBFF', 0.2);
          for (var p = 0; p < 10; p++) {
            spawnParticle({
              x: b.x + (Math.random() - 0.5) * 60, y: b.y + (Math.random() - 0.5) * 60,
              vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14,
              size: 8 + Math.random() * 9,
              color: pick(['#212529', '#9B5DE5', '#FF4D8D', '#FFD43B']),
              shape: 'triangle', gravity: 0.1, maxLife: 24
            });
          }
        }
      }
    });
  }

  var ULTIMATE_MAP = {
    pikachu: ultPikachu,
    charizard: ultCharizard,
    squirtle: ultSquirtle,
    bulbasaur: ultBulbasaur,
    eevee: ultEevee,
    jigglypuff: ultJigglypuff,
    gengar: ultGengar,
    snorlax: ultSnorlax,
    mewtwo: ultMewtwo,
    greninja: ultGreninja
  };

  var TYPE_ULTIMATE_MAP = {
    electric: ultPikachu,
    fire: ultCharizard,
    water: ultSquirtle,
    grass: ultBulbasaur,
    ice: ultIce,
    dragon: ultDragon,
    fighting: ultFighting,
    psychic: ultMewtwo,
    ghost: ultGengar,
    dark: ultDark,
    fairy: ultJigglypuff,
    normal: ultEevee
  };

  /* ---------- Frame Update & Draw Loop ---------- */
  function updateAndDraw(dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Subtle dramatic backdrop dim during Ultimates
    if (dimAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = dimAlpha;
      ctx.fillStyle = dimColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      dimAlpha = Math.max(0, dimAlpha - dt * 0.45);
    }

    // Custom signature Ultimate timeline effects
    for (var e = effects.length - 1; e >= 0; e--) {
      var ef = effects[e];
      ef.t += dt;
      if (ef.t >= ef.dur) {
        effects.splice(e, 1);
        continue;
      }
      ctx.save();
      ef.update(dt, ctx);
      ctx.restore();
    }

    // Beams / Slashes
    for (var b = beams.length - 1; b >= 0; b--) {
      var bm = beams[b];
      bm.life++;
      var prog = bm.life / bm.maxLife;
      if (prog >= 1) { beams.splice(b, 1); continue; }
      var curW = Math.max(2, bm.width * (1 - prog * 0.45));
      ctx.save();
      ctx.globalAlpha = 1 - prog;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2);
      ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = curW + 10; ctx.stroke();
      ctx.strokeStyle = bm.color; ctx.lineWidth = curW; ctx.stroke();
      ctx.strokeStyle = bm.coreColor; ctx.lineWidth = Math.max(3, curW * 0.42); ctx.stroke();
      ctx.restore();
    }

    // Shockwave rings
    for (var r = rings.length - 1; r >= 0; r--) {
      var rg = rings[r];
      rg.life++;
      var rp = rg.life / rg.maxLife;
      if (rp >= 1) { rings.splice(r, 1); continue; }
      rg.r = 12 + (rg.maxR - 12) * (1 - Math.pow(1 - rp, 3));
      var lw = Math.max(2, rg.lineWidth * (1 - rp * 0.5));
      ctx.save();
      ctx.globalAlpha = 1 - rp;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = lw + 4; ctx.stroke();
      ctx.strokeStyle = rg.color; ctx.lineWidth = lw; ctx.stroke();
      ctx.restore();
    }

    // Lightning bolts
    for (var l = bolts.length - 1; l >= 0; l--) {
      var bt = bolts[l];
      bt.life++;
      var lp = bt.life / bt.maxLife;
      if (lp >= 1) { bolts.splice(l, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - lp;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bt.pts[0].x, bt.pts[0].y);
      for (var k = 1; k < bt.pts.length; k++) ctx.lineTo(bt.pts[k].x, bt.pts[k].y);
      ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = bt.thickness + 7; ctx.stroke();
      ctx.strokeStyle = bt.color; ctx.lineWidth = bt.thickness; ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, bt.thickness * 0.42); ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life++;
      if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      var alpha = 1 - p.life / p.maxLife;

      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.shape === 'text') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * 0.4);
        ctx.font = '900 ' + Math.round(p.size) + 'px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1C1B29';
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, 0, 0);
      } else if (p.shape === 'star') {
        drawStar(ctx, p.x, p.y, p.size, p.color, p.rot);
      } else if (p.shape === 'triangle') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.9, p.size * 0.8);
        ctx.lineTo(-p.size * 0.9, p.size * 0.8);
        ctx.closePath();
        ctx.fillStyle = p.color; ctx.fill();
        ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = 2; ctx.stroke();
      } else if (p.shape === 'rect') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = 1.5;
        ctx.strokeRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
        ctx.strokeStyle = '#1C1B29'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }

    // Impact screen flash on top
    if (flashAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      flashAlpha = Math.max(0, flashAlpha - dt * 2.8);
    }
  }

  /* ---------- Public API ---------- */
  function playAttack(type, tier, fromTarget, toTarget, pokemonId) {
    if (!ensureCanvas()) return;
    var palette = TYPE_COLORS[type] || TYPE_COLORS.normal;
    var a = getCenter(fromTarget, width * 0.28, height * 0.35);
    var b = getCenter(toTarget, width * 0.72, height * 0.35);

    if (tier === 'ultimate') {
      var fn = (pokemonId && ULTIMATE_MAP[pokemonId]) || TYPE_ULTIMATE_MAP[type] || ultEevee;
      fn(a, b);
      startLoop();
      return;
    }

    // Enhanced small & medium element-specific effects
    var isMed = tier === 'medium';
    if (type === 'electric') {
      spawnBolt(b.x + (Math.random() - 0.5) * 40, Math.max(10, b.y - 210), b.x, b.y + 10, '#FFD43B', 16, isMed ? 9 : 6, isMed ? 1 : 0);
      if (isMed) spawnBolt(a.x, a.y, b.x, b.y, '#00D2D3', 14, 6, 0);
    } else if (pokemonId === 'greninja') {
      effects.push({
        t: 0,
        dur: 0.32,
        update: function (dt, c) {
          var p = clamp(this.t / 0.26, 0, 1);
          drawShuriken(c, a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p, isMed ? 30 : 20, '#00D2D3', '#1C1B29', this.t * 30);
        }
      });
    } else if (isMed) {
      spawnBeam(a.x, a.y, b.x, b.y, palette[0], palette[3] || '#FFFFFF', 24, 18);
    }

    spawnRing(b.x, b.y, isMed ? 115 : 68, palette[0], isMed ? 9 : 6, 20);
    var count = isMed ? 26 : 12;
    for (var p = 0; p < count; p++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3 + Math.random() * (isMed ? 8 : 5);
      spawnParticle({
        x: b.x + (Math.random() - 0.5) * 24,
        y: b.y + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 5 + Math.random() * (isMed ? 8 : 5),
        color: pick(palette),
        shape: type === 'grass' ? 'triangle' : (Math.random() < 0.5 ? 'star' : 'circle'),
        gravity: type === 'water' || type === 'fire' ? 0.22 : 0.12,
        maxLife: 22 + Math.floor(Math.random() * 14)
      });
    }
    startLoop();
  }

  function playHitSpark(target, type) {
    if (!ensureCanvas()) return;
    var palette = TYPE_COLORS[type] || TYPE_COLORS.normal;
    var b = getCenter(target, width * 0.72, height * 0.35);
    for (var i = 0; i < 10; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3 + Math.random() * 7;
      spawnParticle({
        x: b.x + (Math.random() - 0.5) * 40,
        y: b.y + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 5 + Math.random() * 7,
        color: pick(palette),
        shape: Math.random() < 0.5 ? 'star' : 'triangle',
        gravity: 0.15,
        maxLife: 20 + Math.floor(Math.random() * 12)
      });
    }
    startLoop();
  }

  function playHeal(target) {
    if (!ensureCanvas()) return;
    var c = getCenter(target, width * 0.28, height * 0.35);
    spawnRing(c.x, c.y, 110, '#2EE59D', 8, 28);
    for (var i = 0; i < 26; i++) {
      spawnParticle({
        x: c.x + (Math.random() - 0.5) * 90,
        y: c.y + 40 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 2.5,
        vy: -3 - Math.random() * 4,
        size: 7 + Math.random() * 6,
        color: pick(['#2EE59D', '#FFD43B', '#00D2D3', '#FFFFFF']),
        shape: Math.random() < 0.6 ? 'star' : 'circle',
        gravity: -0.04,
        maxLife: 38 + Math.floor(Math.random() * 16)
      });
    }
    startLoop();
  }

  function launchConfetti() {
    if (!ensureCanvas()) return;
    var colors = ['#FFD43B', '#FF4D8D', '#00D2D3', '#2EE59D', '#9B5DE5', '#FF7A00', '#3B5BFF'];
    for (var i = 0; i < 120; i++) {
      spawnParticle({
        x: Math.random() * width,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 5.5,
        size: 7 + Math.random() * 6,
        color: pick(colors),
        shape: pick(['rect', 'star', 'triangle']),
        gravity: 0.14,
        maxLife: 95 + Math.floor(Math.random() * 55)
      });
    }
    startLoop();
  }

  window.BattleVFX = {
    playAttack: playAttack,
    playHitSpark: playHitSpark,
    playHeal: playHeal,
    launchConfetti: launchConfetti
  };
})();
