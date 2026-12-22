/* ==========================================================================
   宝可梦数学大乱斗 · Web Audio Synth SoundFX Engine
   Zero external audio files — works offline via file:// and HTTP
   ========================================================================== */

(function () {
  var STORAGE_KEY = 'pmb_muted_v1';
  var ctx = null;
  var muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type, volume, delay) {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume, delay, filterFreq) {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime + (delay || 0);
    var sampleCount = Math.max(1, Math.floor(ac.sampleRate * duration));
    var buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    var src = ac.createBufferSource();
    src.buffer = buffer;

    var filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq || 1400, now);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(volume || 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  var SoundFX = {
    isMuted: function () {
      return muted;
    },
    toggleMute: function () {
      muted = !muted;
      try {
        localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
      } catch (e) {}
      if (!muted) {
        this.click();
      }
      return muted;
    },
    unlock: function () {
      ensureCtx();
    },
    click: function () {
      tone(520, 680, 0.06, 'triangle', 0.09, 0);
    },
    numTap: function () {
      tone(420, 560, 0.05, 'sine', 0.08, 0);
    },
    selectPokemon: function (basePitch) {
      var p = basePitch || 440;
      tone(p, p * 1.25, 0.09, 'triangle', 0.12, 0);
      tone(p * 1.25, p * 1.5, 0.13, 'sine', 0.11, 0.07);
    },
    attackSmall: function () {
      tone(340, 180, 0.12, 'square', 0.08, 0);
      noiseBurst(0.11, 0.09, 0.02, 1600);
    },
    attackMedium: function () {
      tone(220, 520, 0.14, 'sawtooth', 0.11, 0);
      tone(520, 130, 0.24, 'square', 0.1, 0.12);
      noiseBurst(0.22, 0.15, 0.12, 1800);
    },
    attackUltimate: function (pokemonId, pokemonType) {
      if (pokemonId === 'pikachu' || pokemonType === 'electric') {
        tone(900, 140, 0.14, 'sawtooth', 0.12, 0.08);
        noiseBurst(0.28, 0.22, 0.14, 3200);
        noiseBurst(0.32, 0.24, 0.42, 2600);
        noiseBurst(0.45, 0.28, 0.72, 2200);
        tone(110, 40, 0.42, 'sawtooth', 0.16, 0.74);
        return;
      }
      if (pokemonId === 'charizard' || pokemonType === 'fire') {
        tone(160, 420, 0.25, 'sawtooth', 0.12, 0);
        noiseBurst(0.55, 0.24, 0.2, 950);
        tone(120, 38, 0.5, 'sawtooth', 0.18, 0.28);
        return;
      }
      if (pokemonId === 'squirtle' || pokemonId === 'greninja' || pokemonType === 'water') {
        for (var i = 0; i < 4; i++) {
          tone(520 + i * 110, 180, 0.1, 'triangle', 0.11, i * 0.1);
          noiseBurst(0.14, 0.16, i * 0.12 + 0.05, 2100);
        }
        noiseBurst(0.38, 0.22, 0.55, 1400);
        return;
      }
      if (pokemonType === 'ice') {
        var chime = [1046, 1318, 1568, 1760, 2093];
        for (var ic = 0; ic < chime.length; ic++) {
          tone(chime[ic], chime[ic] * 0.88, 0.18, 'sine', 0.11, ic * 0.08);
        }
        noiseBurst(0.42, 0.18, 0.35, 4200);
        return;
      }
      if (pokemonType === 'dragon') {
        tone(150, 560, 0.28, 'sawtooth', 0.14, 0);
        noiseBurst(0.3, 0.22, 0.2, 1600);
        noiseBurst(0.32, 0.24, 0.45, 1200);
        tone(140, 38, 0.52, 'sawtooth', 0.18, 0.5);
        return;
      }
      if (pokemonType === 'fighting') {
        for (var f = 0; f < 5; f++) {
          tone(360 + f * 60, 110, 0.09, 'square', 0.11, f * 0.09);
          noiseBurst(0.08, 0.18, f * 0.09 + 0.02, 1400);
        }
        tone(220, 62, 0.35, 'sawtooth', 0.17, 0.48);
        return;
      }
      if (pokemonId === 'bulbasaur' || pokemonId === 'mewtwo' || pokemonType === 'grass' || pokemonType === 'psychic') {
        tone(220, 1080, 0.36, 'sine', 0.13, 0);
        tone(330, 1320, 0.36, 'triangle', 0.09, 0.04);
        noiseBurst(0.42, 0.2, 0.38, 2800);
        tone(880, 220, 0.38, 'sawtooth', 0.12, 0.38);
        return;
      }
      if (pokemonId === 'jigglypuff' || pokemonId === 'eevee' || pokemonType === 'fairy' || pokemonType === 'normal') {
        var notes = [523, 659, 784, 988, 1175, 1568];
        for (var n = 0; n < notes.length; n++) {
          tone(notes[n], notes[n] * 1.06, 0.15, 'sine', 0.12, n * 0.075);
        }
        noiseBurst(0.28, 0.14, 0.48, 3000);
        return;
      }
      if (pokemonId === 'gengar' || pokemonId === 'snorlax' || pokemonType === 'ghost' || pokemonType === 'dark') {
        tone(260, 52, 0.48, 'sawtooth', 0.18, 0.08);
        noiseBurst(0.48, 0.26, 0.14, 650);
        tone(180, 44, 0.52, 'square', 0.14, 0.42);
        return;
      }
      tone(180, 920, 0.36, 'sawtooth', 0.13, 0);
      noiseBurst(0.38, 0.2, 0.34, 2400);
      tone(140, 48, 0.45, 'sawtooth', 0.16, 0.34);
    },
    hpTick: function (stepIndex) {
      var pitch = 300 + ((stepIndex || 0) % 6) * 55;
      tone(pitch, pitch * 0.72, 0.055, 'square', 0.065, 0);
    },
    comboUp: function (combo) {
      var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      var f = scale[Math.min(scale.length - 1, Math.max(0, (combo || 1) - 1))];
      tone(f, f * 1.12, 0.11, 'triangle', 0.11, 0);
      tone(f * 1.25, f * 1.5, 0.13, 'sine', 0.09, 0.06);
    },
    wrong: function () {
      tone(220, 165, 0.16, 'sawtooth', 0.1, 0);
      tone(165, 115, 0.22, 'sawtooth', 0.1, 0.11);
    },
    enemyHit: function () {
      tone(190, 88, 0.22, 'square', 0.12, 0);
      noiseBurst(0.18, 0.14, 0, 900);
    },
    heal: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i], 0.16, 'sine', 0.11, i * 0.065);
      }
    },
    victoryFanfare: function () {
      var seq = [
        [523.25, 0.0, 0.13],
        [659.25, 0.12, 0.13],
        [783.99, 0.24, 0.13],
        [1046.5, 0.36, 0.34],
        [783.99, 0.62, 0.14],
        [1046.5, 0.76, 0.48]
      ];
      for (var i = 0; i < seq.length; i++) {
        tone(seq[i][0], seq[i][0], seq[i][2], 'triangle', 0.14, seq[i][1]);
      }
    },
    defeatSound: function () {
      tone(392, 349, 0.22, 'triangle', 0.12, 0);
      tone(330, 277, 0.24, 'triangle', 0.12, 0.2);
      tone(247, 175, 0.45, 'sawtooth', 0.1, 0.4);
    }
  };

  window.SoundFX = SoundFX;
})();
