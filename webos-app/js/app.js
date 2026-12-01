/* Noussa TV — main controller.
   Screens: splash -> setup -> browse -> player. D-pad driven. */
(function () {
  'use strict';

  var KEY = Spatial.KEY;

  var state = {
    screen: 'splash',
    setupTab: 'm3u',
    channels: [],
    groups: [],
    activeGroup: null,   // null = all
    filtered: [],
    channelIndex: 0,
    clockTimer: null
  };

  var el = {
    screens: {
      splash: document.getElementById('splash'),
      setup: document.getElementById('setup'),
      browse: document.getElementById('browse'),
      player: document.getElementById('player')
    },
    langRow: document.getElementById('lang-row'),
    setupTabs: document.getElementById('setup-tabs'),
    paneM3u: document.getElementById('pane-m3u'),
    paneXtream: document.getElementById('pane-xtream'),
    inM3u: document.getElementById('in-m3u'),
    inXHost: document.getElementById('in-x-host'),
    inXUser: document.getElementById('in-x-user'),
    inXPass: document.getElementById('in-x-pass'),
    btnLoad: document.getElementById('btn-load'),
    setupError: document.getElementById('setup-error'),
    categories: document.getElementById('categories'),
    channels: document.getElementById('channels'),
    channelsEmpty: document.getElementById('channels-empty'),
    btnSettings: document.getElementById('btn-settings'),
    clock: document.getElementById('clock'),
    video: document.getElementById('video'),
    osd: document.getElementById('player-osd'),
    osdNum: document.getElementById('osd-num'),
    osdName: document.getElementById('osd-name'),
    osdCat: document.getElementById('osd-cat'),
    osdSpin: document.getElementById('osd-spin'),
    playerError: document.getElementById('player-error')
  };

  var osdTimer = null;

  /* ---------- screen switching ---------- */
  function show(name) {
    Object.keys(el.screens).forEach(function (k) {
      el.screens[k].classList.toggle('active', k === name);
    });
    state.screen = name;
  }

  /* ---------- setup ---------- */
  function buildLangButtons() {
    el.langRow.innerHTML = '';
    I18n.languages().forEach(function (l) {
      var b = document.createElement('button');
      b.className = 'lang-btn focusable';
      b.textContent = l.label;
      b.dataset.code = l.code;
      b.setAttribute('aria-pressed', String(l.code === I18n.get()));
      b.addEventListener('click', function () { setLang(l.code); });
      el.langRow.appendChild(b);
    });
  }

  function setLang(code) {
    I18n.set(code);
    var btns = el.langRow.querySelectorAll('.lang-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(btns[i].dataset.code === code));
    }
  }

  function setTab(tab) {
    state.setupTab = tab;
    el.paneM3u.classList.toggle('hidden', tab !== 'm3u');
    el.paneXtream.classList.toggle('hidden', tab !== 'xtream');
    var tabs = el.setupTabs.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-selected', String(tabs[i].dataset.tab === tab));
    }
  }

  function showSetupError(key) {
    el.setupError.textContent = I18n.t(key);
    el.setupError.hidden = false;
  }

  function openSetup(cfg) {
    buildLangButtons();
    setTab(cfg && cfg.type === 'xtream' ? 'xtream' : 'm3u');
    if (cfg) {
      if (cfg.type === 'xtream') {
        el.inXHost.value = cfg.host || '';
        el.inXUser.value = cfg.user || '';
        el.inXPass.value = cfg.pass || '';
      } else {
        el.inM3u.value = cfg.url || '';
      }
      if (cfg.lang) setLang(cfg.lang);
    }
    el.setupError.hidden = true;
    show('setup');
    Spatial.focus(state.setupTab === 'xtream' ? el.inXHost : el.inM3u);
  }

  function doLoad() {
    el.setupError.hidden = true;
    var cfg;
    if (state.setupTab === 'xtream') {
      var host = el.inXHost.value.trim();
      var user = el.inXUser.value.trim();
      var pass = el.inXPass.value.trim();
      if (!host || !user || !pass) { showSetupError('setup_err_xtream'); return; }
      cfg = { type: 'xtream', host: host, user: user, pass: pass, lang: I18n.get() };
    } else {
      var url = el.inM3u.value.trim();
      if (!url) { showSetupError('setup_err_empty'); return; }
      cfg = { type: 'm3u', url: url, lang: I18n.get() };
    }
    el.btnLoad.textContent = I18n.t('setup_loading');
    loadSource(cfg).then(function (data) {
      el.btnLoad.textContent = I18n.t('setup_load');
      if (!data.channels.length) { showSetupError('setup_err_none'); return; }
      Store.save(cfg);
      applyData(data);
      openBrowse();
    }).catch(function (err) {
      el.btnLoad.textContent = I18n.t('setup_load');
      showSetupError('setup_err_load');
      // eslint-disable-next-line no-console
      console.error('load error', err);
    });
  }

  function loadSource(cfg) {
    if (cfg.type === 'xtream') {
      return Xtream.load(cfg.host, cfg.user, cfg.pass);
    }
    return fetch(cfg.url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (t) { return M3U.parse(t); });
  }

  function applyData(data) {
    state.channels = data.channels;
    state.groups = data.groups;
    state.activeGroup = null;
  }

  /* ---------- browse ---------- */
  function openBrowse() {
    renderCategories();
    renderChannels();
    show('browse');
    startClock();
    var firstChan = el.channels.querySelector('.channel');
    Spatial.focus(firstChan || el.categories.querySelector('.cat') || el.btnSettings);
  }

  function renderCategories() {
    el.categories.innerHTML = '';
    var mk = function (label, group) {
      var b = document.createElement('button');
      b.className = 'cat focusable';
      b.textContent = label;
      b.dataset.group = group == null ? '' : group;
      b.setAttribute('aria-selected', String(state.activeGroup === group));
      b.addEventListener('click', function () {
        state.activeGroup = group;
        var all = el.categories.querySelectorAll('.cat');
        for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-selected', 'false');
        b.setAttribute('aria-selected', 'true');
        renderChannels();
        var fc = el.channels.querySelector('.channel');
        if (fc) Spatial.focus(fc);
      });
      el.categories.appendChild(b);
    };
    mk(I18n.t('browse_all'), null);
    state.groups.forEach(function (g) { mk(g, g); });
  }

  function currentList() {
    if (state.activeGroup == null) return state.channels;
    return state.channels.filter(function (c) { return c.group === state.activeGroup; });
  }

  function renderChannels() {
    var list = currentList();
    state.filtered = list;
    el.channels.innerHTML = '';
    el.channelsEmpty.hidden = list.length > 0;
    list.forEach(function (ch, idx) {
      var b = document.createElement('button');
      b.className = 'channel focusable';
      b.dataset.index = idx;
      var logo = ch.logo
        ? '<img class="ch-logo" src="' + escapeAttr(ch.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'">'
        : '<span class="ch-logo ph"></span>';
      b.innerHTML = logo +
        '<span class="ch-num">' + (ch.num || idx + 1) + '</span>' +
        '<span class="ch-name"></span>';
      b.querySelector('.ch-name').textContent = ch.name;
      b.addEventListener('click', function () { playIndex(idx); });
      el.channels.appendChild(b);
    });
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  /* ---------- player ---------- */
  function playIndex(idx) {
    var list = state.filtered;
    if (!list.length) return;
    if (idx < 0) idx = list.length - 1;
    if (idx >= list.length) idx = 0;
    state.channelIndex = idx;
    var ch = list[idx];
    show('player');
    el.playerError.hidden = true;
    el.osdNum.textContent = ch.num || (idx + 1);
    el.osdName.textContent = ch.name;
    el.osdCat.textContent = ch.group || '';
    flashOSD();
    spin(true);

    var v = el.video;
    try { v.pause(); } catch (e) {}
    v.removeAttribute('src');
    v.load();
    v.src = ch.url;
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* autoplay promise; ignore */ });
  }

  function spin(on) { el.osdSpin.hidden = !on; }

  function flashOSD() {
    el.osd.classList.add('show');
    if (osdTimer) clearTimeout(osdTimer);
    osdTimer = setTimeout(function () { el.osd.classList.remove('show'); }, 4000);
  }

  function changeChannel(delta) {
    playIndex(state.channelIndex + delta);
  }

  function initVideoEvents() {
    var v = el.video;
    v.addEventListener('playing', function () { spin(false); });
    v.addEventListener('waiting', function () { spin(true); });
    v.addEventListener('error', function () {
      spin(false);
      el.playerError.textContent = I18n.t('player_err');
      el.playerError.hidden = false;
    });
  }

  function stopPlayer() {
    var v = el.video;
    try { v.pause(); } catch (e) {}
    v.removeAttribute('src');
    v.load();
  }

  /* ---------- clock ---------- */
  function startClock() {
    if (state.clockTimer) return;
    var tick = function () {
      var d = new Date();
      var hh = ('0' + d.getHours()).slice(-2);
      var mm = ('0' + d.getMinutes()).slice(-2);
      el.clock.textContent = hh + ':' + mm;
    };
    tick();
    state.clockTimer = setInterval(tick, 15000);
  }

  /* ---------- global key handling ---------- */
  function onKey(e) {
    var code = e.keyCode;

    if (state.screen === 'player') {
      if (Spatial.isBack(code)) { e.preventDefault(); stopPlayer(); openBrowse(); return; }
      if (code === KEY.UP || code === KEY.CH_UP) { e.preventDefault(); changeChannel(-1); return; }
      if (code === KEY.DOWN || code === KEY.CH_DOWN) { e.preventDefault(); changeChannel(1); return; }
      if (code === KEY.ENTER || code === KEY.MEDIA_PLAY_PAUSE) { e.preventDefault(); flashOSD(); return; }
      if (code === KEY.MEDIA_STOP) { e.preventDefault(); stopPlayer(); openBrowse(); return; }
      return;
    }

    if (Spatial.isBack(code)) {
      if (state.screen === 'setup' && state.channels.length) { e.preventDefault(); openBrowse(); return; }
      // on browse/setup root: let webOS close the app
      return;
    }

    if (code === KEY.ENTER) {
      var active = document.activeElement;
      if (active && active.classList && active.classList.contains('focusable')) {
        // native click for buttons; inputs keep caret
        if (active.tagName !== 'INPUT') { e.preventDefault(); active.click(); }
      }
      return;
    }

    if (code === KEY.LEFT || code === KEY.RIGHT || code === KEY.UP || code === KEY.DOWN) {
      var screen = el.screens[state.screen];
      var items = Spatial.focusList(screen);
      var from = document.activeElement;
      if (items.indexOf(from) < 0) { Spatial.focus(items[0]); e.preventDefault(); return; }
      var next = Spatial.nextInDirection(from, items, code);
      if (next) { Spatial.focus(next); e.preventDefault(); }
    }
  }

  /* ---------- wiring ---------- */
  function wire() {
    var tabs = el.setupTabs.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () { setTab(btn.dataset.tab); });
      })(tabs[i]);
    }
    el.btnLoad.addEventListener('click', doLoad);
    el.btnSettings.addEventListener('click', function () { openSetup(Store.load()); });
    document.addEventListener('keydown', onKey, true);
    initVideoEvents();

    // webOS: handle app blur/visibility to release the pipeline.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state.screen === 'player') { try { el.video.pause(); } catch (e) {} }
    });
  }

  function boot() {
    wire();
    var cfg = Store.load();
    I18n.set((cfg && cfg.lang) || 'fr');
    I18n.apply();
    buildLangButtons();

    // small splash delay, then route
    setTimeout(function () {
      if (cfg) {
        el.btnLoad.textContent = I18n.t('setup_loading');
        loadSource(cfg).then(function (data) {
          if (data.channels.length) { applyData(data); openBrowse(); }
          else openSetup(cfg);
        }).catch(function () { openSetup(cfg); });
      } else {
        openSetup(null);
      }
    }, 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
