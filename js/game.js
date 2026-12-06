/* مغامرات يوسف ومحمد - Yousef & Mohamed Adventures
   Vanilla HTML/CSS/JS, no dependencies, offline friendly. */
(function () {
  'use strict';

  /* ================= ثوابت ================= */
  var W = 720, H = 1280;
  var HORIZON_Y = H * 0.42;
  var ROAD_TOP_HALF = W * 0.115;
  var ROAD_BOTTOM_HALF = W * 0.62;
  var VEHICLE_P = 0.90;
  var ROUNDS_PER_LEVEL = 8;

  var ANIMALS = [
    { key: 'lion',     ar: 'الأسد' },
    { key: 'elephant', ar: 'الفيل' },
    { key: 'giraffe',  ar: 'الزرافة' },
    { key: 'monkey',   ar: 'القرد' },
    { key: 'rabbit',   ar: 'الأرنب' },
    { key: 'cat',      ar: 'القطة' },
    { key: 'dog',      ar: 'الكلب' },
    { key: 'horse',    ar: 'الحصان' },
    { key: 'duck',     ar: 'البطة' },
    { key: 'bear',     ar: 'الدب' },
    { key: 'tiger',    ar: 'النمر' },
    { key: 'zebra',    ar: 'الحمار الوحشي' },
    { key: 'camel',    ar: 'الجمل' },
    { key: 'cow',      ar: 'البقرة' },
    { key: 'sheep',    ar: 'الخروف' },
    { key: 'chicken',  ar: 'الفرخة' },
    { key: 'goat',     ar: 'العنزة' },
    { key: 'panda',    ar: 'الباندا' },
    { key: 'dolphin',  ar: 'الدولفين' },
    { key: 'parrot',   ar: 'البغبغان' },
    { key: 'frog',     ar: 'الضفدع' },
    { key: 'turtle',   ar: 'السلحفاة' },
    { key: 'fox',      ar: 'الثعلب' },
    { key: 'donkey',   ar: 'الحمار' }
  ];

  var SIMILAR = [
    ['lion', 'tiger'], ['horse', 'zebra'], ['cat', 'dog'],
    ['bear', 'dog'], ['duck', 'rabbit'], ['monkey', 'bear'],
    ['elephant', 'bear'], ['giraffe', 'horse'], ['horse', 'donkey'],
    ['fox', 'dog'], ['sheep', 'goat'], ['cow', 'sheep'],
    ['chicken', 'duck'], ['chicken', 'parrot'], ['frog', 'turtle'],
    ['camel', 'horse'], ['panda', 'bear'], ['donkey', 'zebra'],
    ['goat', 'donkey'], ['cat', 'tiger']
  ];

  var VEHICLES = [
    { id: 'car_red',    kind: 'car' },
    { id: 'car_blue',   kind: 'car' },
    { id: 'car_yellow', kind: 'car' },
    { id: 'car_green',  kind: 'car' },
    { id: 'car_purple', kind: 'car' },
    { id: 'car_orange', kind: 'car' },
    { id: 'moto_red',   kind: 'moto' },
    { id: 'moto_blue',  kind: 'moto' },
    { id: 'moto_yellow',kind: 'moto' },
    { id: 'bike_red',   kind: 'bike' },
    { id: 'bike_green', kind: 'bike' },
    { id: 'bike_blue',  kind: 'bike' }
  ];

  var PRAISE = ['praise_1', 'praise_2', 'praise_3', 'praise_4', 'praise_5'];
  var RETRY = ['retry_1', 'retry_2'];

  /* ================= اللاعب ================= */
  var PLAYERS = [
    { key: 'yousef',  ar: 'يوسف', emoji: '🦁' },
    { key: 'mohamed', ar: 'محمد', emoji: '🐯' }
  ];
  var PLAYER = PLAYERS[0];   /* بيتغيّر من شاشة اختيار اللاعب */

  function playerByKey(k) {
    for (var i = 0; i < PLAYERS.length; i++) { if (PLAYERS[i].key === k) return PLAYERS[i]; }
    return null;
  }

  /* الأصوات اللي فيها اسم اللاعب: assets/audio/<player>_<name>.ogg */
  var NAMED_VOICE = ['ui_hello', 'praise_1', 'praise_2', 'praise_3', 'praise_5', 'retry_1', 'retry_2'];
  /* أصوات مشتركة مفيش فيها اسم */
  var SHARED_VOICE = ['praise_4', 'ui_pick', 'ui_go', 'ui_again', 'ui_who'];

  var VOICE_FILES = {};
  var VOICE_TEXT = {};

  function buildVoiceTables() {
    var p = PLAYER.key, n = PLAYER.ar;
    VOICE_FILES = {};
    VOICE_TEXT = {};
    NAMED_VOICE.forEach(function (k) { VOICE_FILES[k] = 'assets/audio/' + p + '_' + k + '.ogg'; });
    SHARED_VOICE.forEach(function (k) { VOICE_FILES[k] = 'assets/audio/' + k + '.ogg'; });
    VOICE_FILES['who_' + p] = 'assets/audio/who_' + p + '.ogg';

    VOICE_TEXT.ui_hello = 'أهلاً يا ' + n + '!';
    VOICE_TEXT.ui_pick = 'اختار عربيتك';
    VOICE_TEXT.ui_go = 'يلا بينا!';
    VOICE_TEXT.ui_again = 'تحب نلعب تاني؟';
    VOICE_TEXT.ui_who = 'مين هيلعب؟ يوسف ولا محمد؟';
    VOICE_TEXT['who_' + p] = n;
    VOICE_TEXT.praise_1 = 'برافو يا ' + n + '!';
    VOICE_TEXT.praise_2 = 'أحسنت يا ' + n + '!';
    VOICE_TEXT.praise_3 = 'شاطر يا ' + n + '!';
    VOICE_TEXT.praise_4 = 'ممتاز يا بطل!';
    VOICE_TEXT.praise_5 = 'الله عليك يا ' + n + '!';
    VOICE_TEXT.retry_1 = 'معلش يا ' + n + '، حاول تاني!';
    VOICE_TEXT.retry_2 = 'ركز يا ' + n + '، أنت تقدر!';
    ANIMALS.forEach(function (a) {
      VOICE_FILES['q_' + a.key] = 'assets/audio/' + p + '_q_' + a.key + '.ogg';
      VOICE_TEXT['q_' + a.key] = 'يا ' + n + '، اختار ' + a.ar;
    });
  }
  buildVoiceTables();

  /* ================= أدوات ================= */
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function restore(key, dflt) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : dflt; } catch (e) { return dflt; }
  }

  /* ================= الصور ================= */
  var IMG = {};
  function loadImg(key, src) {
    var im = new Image();
    im.onload = function () { im.ready = true; };
    im.onerror = function () { im.ready = false; };
    im.src = src;
    IMG[key] = im;
    return im;
  }
  ANIMALS.forEach(function (a) { loadImg('an_' + a.key, 'assets/animals/' + a.key + '.webp'); });
  VEHICLES.forEach(function (v) { loadImg('veh_' + v.id, 'assets/vehicles/' + v.id + '.webp'); });
  loadImg('bg_title', 'assets/bg/title.jpg');
  loadImg('bg_horizon', 'assets/bg/horizon.webp');
  loadImg('prop_tree', 'assets/bg/tree.webp');
  loadImg('prop_bush', 'assets/bg/bush.webp');
  loadImg('prop_house', 'assets/bg/house.webp');

  /* ================= الصوت ================= */
  var Sound = {
    ctx: null, master: null, musicGain: null, sfxGain: null,
    muted: false, musicOn: true, nextNote: 0, step: 0, timer: null,
    init: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.13;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.master);
    },
    unlock: function () {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') { this.ctx.resume(); }
    },
    tone: function (freq, when, dur, type, gain, dest) {
      if (!this.ctx) return;
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      var t0 = when || this.ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(dest || this.sfxGain);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    },
    tap: function () { this.tone(760, 0, 0.09, 'triangle', 0.16); },
    correct: function () {
      var self = this, now = this.ctx ? this.ctx.currentTime : 0;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        self.tone(f, now + i * 0.085, 0.34, 'triangle', 0.3);
      });
    },
    wrong: function () {
      var self = this, now = this.ctx ? this.ctx.currentTime : 0;
      [440, 349.23].forEach(function (f, i) {
        self.tone(f, now + i * 0.16, 0.3, 'sine', 0.24);
      });
    },
    star: function () { this.tone(1318.5, 0, 0.28, 'triangle', 0.22); },
    startMusic: function () {
      var self = this;
      this.init();
      if (!this.ctx || this.timer) return;
      this.nextNote = this.ctx.currentTime + 0.15;
      this.step = 0;
      this.timer = setInterval(function () { self.tick(); }, 140);
    },
    stopMusic: function () { if (this.timer) { clearInterval(this.timer); this.timer = null; } },
    tick: function () {
      if (!this.ctx || this.muted || !this.musicOn) return;
      var MEL = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46,
                 523.25, 659.25, 783.99, 880, 783.99, 698.46, 659.25, 587.33];
      var BASS = [130.81, 174.61, 196, 146.83];
      var now = this.ctx.currentTime;
      var guard = 0;
      while (this.nextNote < now + 0.45 && guard < 8) {
        var s = this.step % 16;
        this.tone(MEL[s], this.nextNote, 0.42, 'triangle', 0.16, this.musicGain);
        if (s % 4 === 0) {
          this.tone(BASS[(Math.floor(this.step / 4)) % 4], this.nextNote, 0.8, 'sine', 0.2, this.musicGain);
        }
        this.nextNote += 0.25;
        this.step++;
        guard++;
      }
    },
    setMuted: function (m) {
      this.muted = m;
      if (this.master) { this.master.gain.value = m ? 0 : 0.9; }
      if (m) { Voice.stop(); if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} } }
    }
  };

  /* ================= الصوت البشري ================= */
  var Voice = {
    cache: {},
    preload: function () {
      var self = this;
      Object.keys(this.cache).forEach(function (k) { try { self.cache[k].pause(); } catch (e) {} });
      this.cache = {};
      Object.keys(VOICE_FILES).forEach(function (k) {
        var a = new Audio();
        a.preload = 'auto';
        a.src = VOICE_FILES[k];
        a.addEventListener('error', function () { a.dataset.failed = '1'; });
        self.cache[k] = a;
      });
    },
    play: function (key, textOverride, onDone) {
      var text = textOverride || VOICE_TEXT[key] || '';
      if (Sound.muted) { if (onDone) onDone(); return; }
      var a = this.cache[key];
      if (a && a.dataset.failed !== '1') {
        try {
          a.pause();
          a.currentTime = 0;
          a.onended = function () { if (onDone) onDone(); };
          var p = a.play();
          if (p && p.catch) { p.catch(function () { speak(text); if (onDone) onDone(); }); }
          return;
        } catch (e) {}
      }
      speak(text);
      if (onDone) setTimeout(onDone, 1900);
    },
    stop: function () {
      Object.keys(this.cache).forEach(function (k) {
        try { this.cache[k].pause(); this.cache[k].currentTime = 0; } catch (e) {}
      }, this);
    }
  };

  var arVoice = null;
  function pickArabicVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) {
      if (/^ar[-_]?EG/i.test(vs[i].lang)) { arVoice = vs[i]; return; }
    }
    for (var j = 0; j < vs.length; j++) {
      if (/^ar/i.test(vs[j].lang)) { arVoice = vs[j]; return; }
    }
  }
  if ('speechSynthesis' in window) {
    pickArabicVoice();
    speechSynthesis.onvoiceschanged = pickArabicVoice;
  }
  function speak(text) {
    if (!text || Sound.muted) return;
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = arVoice ? arVoice.lang : 'ar-EG';
      if (arVoice) u.voice = arVoice;
      u.rate = 0.9;
      u.pitch = 1.15;
      u.volume = 1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ================= الحالة ================= */
  var cv = document.getElementById('stage');
  var ctx = cv.getContext('2d');
  var G = {
    screen: 'title', level: 1, round: 0, stars: 0, levelStars: 0,
    correct: 0, totalCorrect: 0,
    laneTarget: 1, laneFloat: 1, vehicle: 'car_red',
    wave: null, particles: [], props: [], clouds: [],
    roadScroll: 0, t: 0, last: 0, paused: false,
    view: { w: 360, h: 640 }, scale: 1, offX: 0, offY: 0
  };
  window.__ymGame = G;  /* للاختبار الآلي */

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cw = window.innerWidth, ch = window.innerHeight;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.view.w = cw; G.view.h = ch;
    G.scale = Math.max(cw / W, ch / H);
    G.offX = (cw - W * G.scale) / 2;
    G.offY = (ch - H * G.scale) / 2;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 250); });

  /* ================= هندسة الطريق ================= */
  function halfAt(p) { return ROAD_TOP_HALF + (ROAD_BOTTOM_HALF - ROAD_TOP_HALF) * p * p; }
  function yAt(p) { return HORIZON_Y + (H - HORIZON_Y) * Math.pow(clamp(p, 0, 1), 1.45); }
  function xAt(lane, p) { return W / 2 + ((lane - 1) * (2 / 3)) * halfAt(p); }
  function scaleAt(p) { return 0.26 + 0.86 * Math.pow(clamp(p, 0, 1), 1.2); }

  function drawSprite(im, x, yBase, h, alpha) {
    if (!im || !im.complete || !im.naturalWidth) return;
    var w = h * (im.naturalWidth / im.naturalHeight);
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(im, x - w / 2, yBase - h, w, h);
    ctx.restore();
  }

  function spriteW(im, h) {
    return (im && im.naturalWidth) ? h * (im.naturalWidth / im.naturalHeight) : h;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ================= الخلفية ================= */
  function initScenery() {
    G.clouds = [];
    for (var i = 0; i < 5; i++) {
      G.clouds.push({ x: Math.random() * W, y: 40 + Math.random() * (HORIZON_Y * 0.6), s: 0.6 + Math.random() * 0.8, v: 6 + Math.random() * 10 });
    }
    G.props = [];
    var kinds = ['prop_tree', 'prop_bush', 'prop_house'];
    for (var j = 0; j < 10; j++) {
      G.props.push({
        img: kinds[j % kinds.length],
        side: Math.random() < 0.5 ? -1 : 1,
        p: Math.random(),
        off: 0.06 + Math.random() * 0.10
      });
    }
  }

  function drawSky(dt) {
    var g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 60);
    g.addColorStop(0, '#6fd0ff');
    g.addColorStop(0.6, '#a8e6ff');
    g.addColorStop(1, '#d8f6ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, HORIZON_Y + 60);

    /* الشمس */
    var sx = W * 0.78, sy = H * 0.13;
    var rg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
    rg.addColorStop(0, 'rgba(255,236,150,0.95)');
    rg.addColorStop(0.45, 'rgba(255,214,92,0.55)');
    rg.addColorStop(1, 'rgba(255,214,92,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(sx, sy, 62, 0, Math.PI * 2); ctx.fill();

    /* السحاب */
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (var i = 0; i < G.clouds.length; i++) {
      var c = G.clouds[i];
      c.x += c.v * dt;
      if (c.x > W + 160) c.x = -160;
      var s = c.s;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 34 * s, 0, Math.PI * 2);
      ctx.arc(c.x + 42 * s, c.y + 6 * s, 28 * s, 0, Math.PI * 2);
      ctx.arc(c.x - 40 * s, c.y + 8 * s, 24 * s, 0, Math.PI * 2);
      ctx.arc(c.x + 12 * s, c.y - 22 * s, 26 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    /* الأفق: تلال وصورة الخلفية إن وجدت */
    var hz = IMG.bg_horizon;
    if (hz && hz.complete && hz.naturalWidth) {
      var hh = 300;
      var hw = hh * (hz.naturalWidth / hz.naturalHeight);
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.drawImage(hz, (W - hw) / 2, HORIZON_Y - hh + 40, hw, hh);
      ctx.restore();
    } else {
      ctx.fillStyle = '#8fd06b';
      ctx.beginPath();
      ctx.moveTo(0, HORIZON_Y + 40);
      for (var x = 0; x <= W; x += 60) {
        ctx.quadraticCurveTo(x + 30, HORIZON_Y - 40 + ((x / 60) % 2 ? 10 : -14), x + 60, HORIZON_Y + 30);
      }
      ctx.lineTo(W, HORIZON_Y + 60); ctx.lineTo(0, HORIZON_Y + 60);
      ctx.fill();
    }

    /* الأرض */
    var gg = ctx.createLinearGradient(0, HORIZON_Y + 30, 0, H);
    gg.addColorStop(0, '#9fe07a');
    gg.addColorStop(1, '#69c04b');
    ctx.fillStyle = gg;
    ctx.fillRect(0, HORIZON_Y + 34, W, H - HORIZON_Y);
  }

  function drawRoad(dt) {
    /* الطريق */
    var grd = ctx.createLinearGradient(0, HORIZON_Y, 0, H);
    grd.addColorStop(0, '#9a9ea6');
    grd.addColorStop(1, '#5d626b');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.moveTo(W / 2 - ROAD_TOP_HALF, HORIZON_Y);
    ctx.lineTo(W / 2 + ROAD_TOP_HALF, HORIZON_Y);
    ctx.lineTo(W / 2 + ROAD_BOTTOM_HALF, H);
    ctx.lineTo(W / 2 - ROAD_BOTTOM_HALF, H);
    ctx.closePath();
    ctx.fill();

    /* الحواف */
    ctx.strokeStyle = '#fff6d8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(W / 2 - ROAD_TOP_HALF, HORIZON_Y);
    ctx.lineTo(W / 2 - ROAD_BOTTOM_HALF, H);
    ctx.moveTo(W / 2 + ROAD_TOP_HALF, HORIZON_Y);
    ctx.lineTo(W / 2 + ROAD_BOTTOM_HALF, H);
    ctx.stroke();

    /* الخطوط المتقطعة */
    var scroll = G.roadScroll % 1;
    ctx.fillStyle = '#fff8e0';
    for (var d = -1; d <= 1; d += 2) {
      for (var k = 0; k < 14; k++) {
        var p0 = (k / 14 + scroll * (1 / 14)) % 1;
        var p1 = Math.min(1, p0 + 0.028);
        if (p0 < 0.02) continue;
        var x0 = W / 2 + d * halfAt(p0) / 3, x1 = W / 2 + d * halfAt(p1) / 3;
        var y0 = yAt(p0), y1 = yAt(p1);
        var w0 = 6 * scaleAt(p0), w1 = 6 * scaleAt(p1);
        ctx.beginPath();
        ctx.moveTo(x0 - w0, y0);
        ctx.lineTo(x0 + w0, y0);
        ctx.lineTo(x1 + w1, y1);
        ctx.lineTo(x1 - w1, y1);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawProps(dt) {
    for (var i = 0; i < G.props.length; i++) {
      var pr = G.props[i];
      pr.p += dt * 0.10;
      if (pr.p > 1.15) { pr.p = 0.02; pr.side = Math.random() < 0.5 ? -1 : 1; pr.off = 0.06 + Math.random() * 0.10; }
      if (pr.p < 0.05) continue;
      var sc = scaleAt(pr.p);
      var x = W / 2 + pr.side * (halfAt(pr.p) + pr.off * W);
      var y = yAt(pr.p);
      var im = IMG[pr.img];
      var h = (pr.img === 'prop_house' ? 190 : 150) * sc;
      drawSprite(im, x, y, h, clamp((pr.p - 0.05) * 4, 0, 1));
    }
  }

  function drawWave() {
    var wv = G.wave;
    if (!wv) return;
    var items = wv.items.slice().sort(function (a, b) { return a.p - b.p; });
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var p = it.p;
      if (p <= 0.02) continue;
      var y = yAt(p);
      var half = halfAt(p);
      var laneGap = (2 / 3) * half;
      var im = IMG['an_' + it.key];
      var h = 231 * scaleAt(p);
      var w = spriteW(im, h);
      /* ما نخليش الحيوانات تتراكب فوق بعض: نقصر العرض على عرض الحارة */
      var maxW = laneGap * 1.12;
      if (w > maxW) { w = maxW; h = w / (spriteW(im, 100) / 100); }
      var x = clamp(xAt(it.lane, p), w / 2 + 6, W - w / 2 - 6);
      /* ظل */
      ctx.save();
      ctx.globalAlpha = 0.18 * clamp(p, 0, 1);
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.3, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (im && im.complete && im.naturalWidth) {
        drawSprite(im, x, y, h, 1);
      } else {
        /* بديل مؤقت لو الصورة لسه ما نزلتش */
        var info = null;
        for (var k = 0; k < ANIMALS.length; k++) { if (ANIMALS[k].key === it.key) info = ANIMALS[k]; }
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        roundRect(x - w * 0.32, y - h * 0.85, w * 0.64, h * 0.62, 26);
        ctx.fill();
        ctx.fillStyle = '#2b6f9e';
        ctx.font = 'bold ' + Math.round(h * 0.16) + 'px "Noto Kufi Arabic", Tahoma, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(info ? info.ar : '', x, y - h * 0.54);
        ctx.restore();
      }
    }
  }

  function drawVehicle() {
    var p = VEHICLE_P;
    var y = yAt(p);
    var h = 196;
    var im = IMG['veh_' + G.vehicle];
    var w = spriteW(im, h);
    var x = clamp(xAt(G.laneFloat, p), w / 2 + 6, W - w / 2 - 6);
    var tilt = (G.laneTarget - G.laneFloat) * 0.10;
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 56, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (im && im.complete && im.naturalWidth) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.drawImage(im, -w / 2, -h, w, h);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#ff8a3d';
      roundRect(-70, -110, 140, 110, 26); ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles(dt) {
    for (var i = G.particles.length - 1; i >= 0; i--) {
      var q = G.particles[i];
      q.vy += 900 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.rot += q.vr * dt;
      q.life -= dt;
      if (q.life <= 0 || q.y > H + 60) { G.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = clamp(q.life * 1.4, 0, 1);
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      if (q.kind === 'star') {
        ctx.fillStyle = q.color;
        star5(0, 0, q.r, q.r * 0.45);
        ctx.fill();
      } else {
        ctx.fillStyle = q.color;
        ctx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2);
      }
      ctx.restore();
    }
  }

  function star5(cx, cy, outer, inner) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var r = (i % 2 === 0) ? outer : inner;
      var px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function celebrate() {
    var colors = ['#ff5a5f', '#ffc93c', '#4fc3f7', '#7ed957', '#ff8a3d', '#c86bfa'];
    for (var i = 0; i < 70; i++) {
      G.particles.push({
        x: W * 0.5 + (Math.random() - 0.5) * W * 0.7,
        y: H * 0.45 + (Math.random() - 0.5) * 200,
        vx: (Math.random() - 0.5) * 420,
        vy: -260 - Math.random() * 320,
        r: 6 + Math.random() * 8,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 10,
        life: 1.2 + Math.random() * 0.7,
        color: pick(colors),
        kind: Math.random() < 0.35 ? 'star' : 'confetti'
      });
    }
  }

  function drawFrame(dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(G.offX, G.offY);
    ctx.scale(G.scale, G.scale);

    drawSky(dt);
    if (G.screen === 'play' || G.screen === 'pause' || G.screen === 'levelend') {
      G.roadScroll += dt * 0.55;
      drawRoad(dt);
      drawProps(dt);
      drawWave();
      drawVehicle();
    } else {
      drawIdleRoad(dt);
    }
    drawParticles(dt);
    ctx.restore();
  }

  function drawIdleRoad(dt) {
    G.roadScroll += dt * 0.25;
    drawRoad(dt);
    drawProps(dt);
  }

  /* ================= الشاشات ================= */
  var SCREENS = ['title', 'player', 'select', 'play', 'pause', 'levelend'];
  function show(name) {
    SCREENS.forEach(function (s) {
      var el = $('screen-' + s);
      if (!el) return;
      if (s === name) el.classList.remove('hidden'); else el.classList.add('hidden');
    });
    G.screen = name;
  }

  function buildVehicleGrid() {
    var grid = $('vehicle-grid');
    grid.innerHTML = '';
    VEHICLES.forEach(function (v) {
      var cell = document.createElement('div');
      cell.className = 'vehicle-cell' + (v.id === G.vehicle ? ' selected' : '');
      cell.dataset.id = v.id;
      var im = document.createElement('img');
      im.src = 'assets/vehicles/' + v.id + '.webp';
      im.alt = '';
      cell.appendChild(im);
      if (v.id === G.vehicle) {
        var tick = document.createElement('div');
        tick.className = 'tick';
        tick.textContent = '✓';
        cell.appendChild(tick);
      }
      cell.addEventListener('click', function () { selectVehicle(v.id); });
      grid.appendChild(cell);
    });
  }

  function selectVehicle(id, silent) {
    G.vehicle = id;
    Array.prototype.forEach.call(document.querySelectorAll('.vehicle-cell'), function (c) {
      var on = c.dataset.id === id;
      c.classList.toggle('selected', on);
      var tick = c.querySelector('.tick');
      if (on && !tick) {
        var t = document.createElement('div');
        t.className = 'tick';
        t.textContent = '✓';
        c.appendChild(t);
      } else if (!on && tick) {
        tick.remove();
      }
    });
    if (!silent) { Sound.unlock(); Sound.tap(); }
    saveProgress();
  }

  function saveProgress() {
    store('ym.save.v1', { vehicle: G.vehicle, level: G.level, totalCorrect: G.totalCorrect });
  }

  /* ================= الأسئلة ================= */
  function similarKeys(key) {
    var out = [];
    SIMILAR.forEach(function (pair) {
      if (pair[0] === key) out.push(pair[1]);
      if (pair[1] === key) out.push(pair[0]);
    });
    return out;
  }

  var HOLD_P = 0.20;
  var holdTimer = null;

  function waveDuration() {
    var base = G.level === 1 ? 4.6 : (G.level === 2 ? 3.8 : 3.1);
    var ramp = 1 - 0.18 * (G.round / ROUNDS_PER_LEVEL);
    return base * ramp;
  }

  function newWave() {
    var used = {};
    var target = pick(ANIMALS);
    used[target.key] = true;

    var candidates = ANIMALS.filter(function (a) { return a.key !== target.key; });
    if (G.level >= 2) {
      var sim = similarKeys(target.key);
      var near = candidates.filter(function (a) { return sim.indexOf(a.key) >= 0; });
      var far = candidates.filter(function (a) { return sim.indexOf(a.key) < 0; });
      shuffle(far);
      candidates = near.concat(far);
    } else {
      shuffle(candidates);
    }

    var distractors = [];
    for (var i = 0; i < candidates.length && distractors.length < 2; i++) {
      if (!used[candidates[i].key]) { used[candidates[i].key] = true; distractors.push(candidates[i]); }
    }
    if (distractors.length < 2) return;

    var currentLane = Math.round(G.laneFloat);
    var free = [0, 1, 2].filter(function (l) { return l !== currentLane; });
    var targetLane = pick(free);
    var others = shuffle([0, 1, 2].filter(function (l) { return l !== targetLane; }));

    var items = [
      { key: target.key, lane: targetLane, p: 0 },
      { key: distractors[0].key, lane: others[0], p: 0 },
      { key: distractors[1].key, lane: others[1], p: 0 }
    ];

    $('btn-continue').classList.add('hidden');
    G.wave = { target: target, items: items, targetLane: targetLane, progress: 0, duration: waveDuration(), evaluated: false, hold: true };
    setQuestion(target);
    setTimeout(function () { if (G.screen === 'play' && G.wave && G.wave.target === target) askQuestion(target); }, 350);
  }

  function setQuestion(animal) {
    $('q-text').textContent = 'اختار ' + animal.ar;
    var im = $('q-img');
    im.src = 'assets/animals/' + animal.key + '.webp';
    im.alt = animal.ar;
  }

  function askQuestion(animal) {
    if (!animal) return;
    var wv = G.wave;
    if (wv) {
      wv.hold = true; wv.progress = 0; wv.evaluated = false;
      for (var i = 0; i < wv.items.length; i++) wv.items[i].p = HOLD_P;
    }
    var released = false;
    function release() {
      if (released) return;
      released = true;
      if (G.wave && G.wave === wv) G.wave.hold = false;
    }
    clearTimeout(holdTimer);
    holdTimer = setTimeout(release, 3400);
    Voice.play('q_' + animal.key, null, release);
  }

  var feedbackTimer = null;
  function showFeedback(text, isBad) {
    var fb = $('feedback');
    $('feedback-text').textContent = text;
    fb.classList.toggle('bad', !!isBad);
    fb.classList.remove('hidden');
    requestAnimationFrame(function () { fb.classList.add('show'); });
  }
  function hideFeedback() {
    var fb = $('feedback');
    fb.classList.remove('show');
    setTimeout(function () { fb.classList.add('hidden'); }, 220);
  }

  function evaluateWave() {
    var wv = G.wave;
    if (!wv || wv.evaluated) return;
    wv.evaluated = true;
    var laneNow = Math.round(G.laneFloat);
    if (laneNow === wv.targetLane) success(); else gentle();
  }

  function success() {
    G.stars++; G.levelStars++; G.correct++; G.totalCorrect++;
    $('star-count').textContent = G.stars;
    Sound.correct();
    celebrate();
    showFeedback(pick(['برافو يا ' + PLAYER.ar + '!', 'أحسنت يا ' + PLAYER.ar + '!', 'شاطر يا ' + PLAYER.ar + '!', 'ممتاز يا بطل!', 'الله عليك يا ' + PLAYER.ar + '!']), false);
    Voice.play(pick(PRAISE));
    saveProgress();
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(function () { hideFeedback(); nextRound(); }, 1700);
  }

  function gentle() {
    Sound.wrong();
    showFeedback(pick(['معلش يا ' + PLAYER.ar + '، حاول تاني!', 'ركز يا ' + PLAYER.ar + '، أنت تقدر!']), true);
    Voice.play(pick(RETRY));
    clearTimeout(feedbackTimer);
    if (G.wave) {
      G.wave.hold = true; G.wave.progress = 0; G.wave.evaluated = true;
      for (var i = 0; i < G.wave.items.length; i++) G.wave.items[i].p = HOLD_P;
    }
    feedbackTimer = setTimeout(function () {
      hideFeedback();
      $('btn-continue').classList.remove('hidden');
    }, 1500);
  }

  function continueGame() {
    $('btn-continue').classList.add('hidden');
    if (G.wave) askQuestion(G.wave.target);
  }

  function nextRound() {
    G.round++;
    if (G.round >= ROUNDS_PER_LEVEL) { levelEnd(); return; }
    newWave();
  }

  function levelEnd() {
    G.wave = null;
    $('levelend-title').textContent = G.level < 3 ? 'خلصت المستوى ' + G.level + '!' : 'خلصت كل المستويات!';
    var starStr = '';
    for (var i = 0; i < Math.min(G.levelStars, 8); i++) starStr += '★';
    $('levelend-stars').textContent = starStr || '★';
    $('levelend-line').textContent = G.levelStars >= 6 ? 'شاطر يا ' + PLAYER.ar + '!' : 'برافو يا ' + PLAYER.ar + '!';
    $('btn-next-level').querySelector('span').textContent = G.level < 3 ? 'اللي بعده' : 'نلعب تاني';
    show('levelend');
    Sound.star();
    Voice.play('ui_again');
    saveProgress();
  }

  /* ================= اختيار اللاعب ================= */
  function askWho() {
    show('player');
    Voice.play('ui_who');
  }

  function choosePlayer(key) {
    var p = playerByKey(key);
    if (!p) return;
    PLAYER = p;
    store('ym.player.v1', key);
    buildVoiceTables();
    Voice.preload();
    Sound.unlock();
    Sound.tap();
    var went = false;
    function go() {
      if (went) return;
      went = true;
      buildVehicleGrid();
      show('select');
      Voice.play('ui_hello', null, function () {
        setTimeout(function () { if (G.screen === 'select') Voice.play('ui_pick'); }, 200);
      });
    }
    Voice.play('who_' + key, null, go);
    setTimeout(go, 2600);
  }

  /* ================= اللعب ================= */
  function startGame() {
    Sound.unlock();
    Sound.startMusic();
    G.round = 0;
    G.levelStars = 0;
    G.laneTarget = 1;
    G.laneFloat = 1;
    G.wave = null;
    show('play');
    newWave();
    Voice.play('ui_go');
  }

  function moveLane(dir) {
    var nt = clamp(G.laneTarget + dir, 0, 2);
    if (nt !== G.laneTarget) {
      G.laneTarget = nt;
      Sound.tap();
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
    }
  }

  /* ================= التحديث ================= */
  function update(dt) {
    if (G.screen !== 'play') return;
    G.laneFloat += (G.laneTarget - G.laneFloat) * Math.min(1, dt * 9);
    if (G.wave && !G.wave.evaluated) {
      if (!G.wave.hold) G.wave.progress += dt / G.wave.duration;
      for (var i = 0; i < G.wave.items.length; i++) {
        G.wave.items[i].p = HOLD_P + (1 - HOLD_P) * G.wave.progress;
      }
      if (!G.wave.hold && G.wave.progress >= 0.94) evaluateWave();
    }
  }

  function drawTitleBg() {
    var im = IMG.bg_title;
    if (im && im.complete && im.naturalWidth) {
      var s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      var w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    } else {
      drawSky(0);
      drawIdleRoad(0);
    }
  }

  function render(dt) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(G.offX, G.offY);
    ctx.scale(G.scale, G.scale);

    if (G.screen === 'title' || G.screen === 'select') {
      drawTitleBg();
      drawParticles(dt);
    } else {
      drawSky(dt);
      G.roadScroll += dt * 0.55;
      drawRoad(dt);
      drawProps(dt);
      drawWave();
      drawVehicle();
      drawParticles(dt);
    }
    ctx.restore();
  }

  function loop(ts) {
    if (!G.last) G.last = ts;
    var dt = Math.min(0.05, (ts - G.last) / 1000);
    G.last = ts;
    if (!G.paused) update(dt);
    render(dt);
    requestAnimationFrame(loop);
  }

  /* ================= الأزرار ================= */
  /* سوايب واحد = حارة واحدة (لمس أو ماوس)، وبيتجاهل اللمس الزيادة */
  function bindSwipe() {
    var sx = 0, sy = 0, pid = null, used = false;
    function skip(t) { return t && t.closest && t.closest('button'); }
    function down(e) {
      if (G.screen !== 'play' || skip(e.target)) return;
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; used = false;
    }
    function move(e) {
      if (G.screen !== 'play' || used || pid === null || e.pointerId !== pid) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        Sound.unlock();
        moveLane(dx > 0 ? 1 : -1);
        used = true;
      }
    }
    function up(e) { if (e.pointerId === pid) { pid = null; used = false; } }
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    document.addEventListener('pointercancel', up, { passive: true });
  }

  function bindHold(btn, dir) {
    var timer = null;
    function start(e) {
      e.preventDefault();
      Sound.unlock();
      moveLane(dir);
      btn.classList.add('pressed');
      if (timer) clearInterval(timer);
      timer = setInterval(function () { moveLane(dir); }, 320);
    }
    function end() {
      if (timer) { clearInterval(timer); timer = null; }
      btn.classList.remove('pressed');
    }
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function bindDrag() {
    var dragId = null, lastX = 0, accum = 0;
    cv.addEventListener('pointerdown', function (e) {
      if (G.screen !== 'play') return;
      Sound.unlock();
      dragId = e.pointerId;
      lastX = e.clientX;
      accum = 0;
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    });
    cv.addEventListener('pointermove', function (e) {
      if (dragId === null || e.pointerId !== dragId || G.screen !== 'play') return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      accum += dx;
      var th = Math.max(30, window.innerWidth * 0.08);
      var guard = 0;
      while (Math.abs(accum) >= th && guard < 3) {
        var s = accum > 0 ? 1 : -1;
        moveLane(s);
        accum -= s * th;
        guard++;
      }
    });
    function stop(e) { if (dragId === e.pointerId) { dragId = null; accum = 0; } }
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);
  }

  function toggleSound() {
    var m = !Sound.muted;
    Sound.setMuted(m);
    if (!m) { Sound.unlock(); }
    Array.prototype.forEach.call(document.querySelectorAll('.sound-toggle'), function (b) {
      b.classList.toggle('muted', m);
      var label = b.querySelector('span');
      if (label) label.textContent = m ? 'الصوت مقفول' : 'الصوت شغال';
    });
  }

  function goFullscreen() {
    var el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' }).catch(function () {});
    } else if (el.webkitRequestFullscreen) {
      try { el.webkitRequestFullscreen(); } catch (e) {}
    }
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('portrait').catch(function () {});
    }
  }

  /* ================= التشغيل ================= */
  function init() {
    resize();
    initScenery();
    var savedPlayer = playerByKey(restore('ym.player.v1', ''));
    if (savedPlayer) { PLAYER = savedPlayer; buildVoiceTables(); }
    Voice.preload();
    bindDrag();
    $('btn-continue').addEventListener('click', function () {
      Sound.unlock();
      continueGame();
    });
    bindSwipe();
    bindHold($('btn-left'), -1);
    bindHold($('btn-right'), 1);

    $('btn-start').addEventListener('click', function () {
      Sound.unlock();
      goFullscreen();
      askWho();
    });

    Array.prototype.forEach.call(document.querySelectorAll('.player-btn'), function (b) {
      b.addEventListener('click', function () { choosePlayer(b.dataset.player); });
    });
    $('btn-ask-who').addEventListener('click', function () {
      Sound.unlock();
      Sound.tap();
      Voice.play('ui_who');
    });

    $('btn-back-title').addEventListener('click', function () { Sound.tap(); show('title'); });
    $('btn-go').addEventListener('click', function () { startGame(); });
    $('btn-ask-again').addEventListener('click', function () {
      Sound.tap();
      if (G.wave) askQuestion(G.wave.target);
    });
    $('btn-menu').addEventListener('click', function () {
      Sound.tap();
      G.paused = true;
      show('pause');
    });
    $('btn-resume').addEventListener('click', function () {
      Sound.tap();
      G.paused = false;
      show('play');
    });
    $('btn-change-vehicle').addEventListener('click', function () {
      Sound.tap();
      G.paused = true;
      buildVehicleGrid();
      show('select');
    });
    $('btn-home').addEventListener('click', function () {
      Sound.tap();
      G.paused = false;
      G.wave = null;
      Sound.stopMusic();
      show('title');
    });
    $('btn-next-level').addEventListener('click', function () {
      Sound.tap();
      G.level = G.level < 3 ? G.level + 1 : 1;
      saveProgress();
      startGame();
    });
    $('btn-replay').addEventListener('click', function () {
      Sound.tap();
      startGame();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sound-toggle'), function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); toggleSound(); });
    });

    document.addEventListener('keydown', function (e) {
      if (G.screen !== 'play') return;
      if (e.key === 'ArrowLeft') moveLane(-1);
      if (e.key === 'ArrowRight') moveLane(1);
    });

    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); });

    var saved = restore('ym.save.v1', null);
    if (saved) {
      if (saved.vehicle) G.vehicle = saved.vehicle;
      if (saved.level) G.level = clamp(saved.level, 1, 3);
      if (saved.totalCorrect) G.totalCorrect = saved.totalCorrect;
    }
    buildVehicleGrid();
    show('title');

    try {
      if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      }
    } catch (e) { /* سياق مقيّد: مفيش service worker، عادي */ }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
