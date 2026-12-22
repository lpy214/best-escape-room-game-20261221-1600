/* audio.js — every sound in the archive is synthesized here with WebAudio.
   No samples, no network: clicks, clunks, chain rattle, the door's creak. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, gain, filterFreq, delay) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buffer = ac.createBuffer(1, len, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buffer;
    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1800;
    filter.Q.value = 0.9;
    var g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  NA.audio = {
    isMuted: function () { return muted; },
    toggleMute: function () { muted = !muted; return muted; },
    unlock: function () { ensureContext(); },

    /* small wooden tick for hovering into a new hotspot is too much; clicks only */
    click: function () { tone(1400, 0.05, 'square', 0.035, 700); noiseBurst(0.03, 0.05, 3200); },
    softTick: function () { tone(2200, 0.03, 'square', 0.02, 1600); },
    keyBeep: function (digit) { tone(660 + (digit || 0) * 45, 0.09, 'sine', 0.09); },
    dialTick: function () { noiseBurst(0.025, 0.09, 2400); tone(900, 0.03, 'triangle', 0.03, 500); },
    pickup: function () { tone(784, 0.12, 'sine', 0.1); tone(1175, 0.18, 'sine', 0.1, null, 0.07); },
    paper: function () { noiseBurst(0.22, 0.07, 900); noiseBurst(0.16, 0.05, 1400, 0.1); },
    drawerSlide: function () { noiseBurst(0.35, 0.1, 420); tone(120, 0.3, 'triangle', 0.06, 70); },
    rugFlip: function () { noiseBurst(0.3, 0.09, 600); tone(90, 0.25, 'sine', 0.08, 55, 0.08); },
    paintingSlide: function () { noiseBurst(0.5, 0.08, 500); tone(75, 0.5, 'triangle', 0.07, 48); },
    clunk: function () { tone(95, 0.22, 'sine', 0.22, 45); noiseBurst(0.08, 0.14, 700); },
    boltThrow: function () { noiseBurst(0.12, 0.16, 1600); tone(160, 0.3, 'square', 0.07, 60, 0.05); NA.audio.clunk(); },
    chainRattle: function () {
      for (var i = 0; i < 7; i++) noiseBurst(0.05, 0.11, 2600 + Math.random() * 1800, i * 0.07);
      tone(180, 0.4, 'triangle', 0.06, 70, 0.35);
    },
    padlockOpen: function () { tone(1560, 0.08, 'square', 0.05, 900); noiseBurst(0.06, 0.12, 3000, 0.05); NA.audio.chainRattle(); },
    safeOpen: function () { NA.audio.boltThrow(); tone(70, 0.7, 'sine', 0.16, 40, 0.15); noiseBurst(0.6, 0.06, 300, 0.15); },
    errorBuzz: function () { tone(150, 0.28, 'sawtooth', 0.09, 120); tone(148, 0.28, 'sawtooth', 0.07, 118, 0.02); },
    uvHum: function () { tone(2400, 0.35, 'sine', 0.025, 2600); tone(120, 0.35, 'sine', 0.03); },
    lampSwitch: function () { tone(500, 0.05, 'square', 0.06, 250); noiseBurst(0.04, 0.08, 2000); },
    chime: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.5, 'sine', 0.09, null, i * 0.11); });
    },
    doorCreak: function () {
      tone(140, 1.1, 'sawtooth', 0.045, 320);
      tone(210, 0.9, 'sawtooth', 0.03, 90, 0.15);
      noiseBurst(0.8, 0.04, 800, 0.1);
    },
    thunder: function () { noiseBurst(1.4, 0.05, 120); tone(48, 1.2, 'sine', 0.07, 32); }
  };
})();
