/* remember.js — "Remember" button and count for every memorial card. */
(function () {
  'use strict';

  var VISITOR_KEY = 'welost_visitor_id';
  var LOCAL_KEY = 'welost_remembered_ids';

  var HEART_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path class="remember-heart-path" d="M12 20.5l-1.3-1.2C6.1 15.2 3 12.4 3 8.9 3 6.2 5.1 4 7.8 4c1.6 0 3 .8 4.2 2.2C13.2 4.8 14.6 4 16.2 4 18.9 4 21 6.2 21 8.9c0 3.5-3.1 6.3-7.7 10.4L12 20.5z"/>' +
    '</svg>';

  var counts = {};   // memorial id -> number
  var mine = {};     // memorial id -> true (this visitor already remembered)
  var loaded = false;
  var visitorId = null;

  /* ---------- visitor id ---------- */
  function makeId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var bytes = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function getVisitorId() {
    if (visitorId) return visitorId;
    try {
      visitorId = localStorage.getItem(VISITOR_KEY);
      if (!visitorId || visitorId.length < 16) {
        visitorId = makeId();
        localStorage.setItem(VISITOR_KEY, visitorId);
      }
    } catch (e) {
      visitorId = visitorId || makeId();
    }
    return visitorId;
  }

  /* ---------- local backup ---------- */
  function readLocal() {
    try {
      var list = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
      if (Array.isArray(list)) list.forEach(function (id) { mine[id] = true; });
    } catch (e) { /* ignore */ }
  }

  function saveLocal() {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(Object.keys(mine))); } catch (e) { /* ignore */ }
  }

  /* ---------- Supabase ---------- */
  function client() {
    var c = window.WeLostSupabase;
    return c && typeof c.rpc === 'function' ? c : null;
  }

  function load() {
    var c = client();
    if (!c) return Promise.resolve();

    return Promise.all([
      c.rpc('get_remember_counts'),
      c.rpc('get_my_remembers', { p_visitor_id: getVisitorId() })
    ]).then(function (res) {
      if (res[0].error) throw res[0].error;
      (res[0].data || []).forEach(function (row) {
        counts[String(row.memorial_id)] = Number(row.remember_count) || 0;
      });
      if (!res[1].error) {
        (res[1].data || []).forEach(function (row) { mine[String(row.memorial_id)] = true; });
        saveLocal();
      }
      loaded = true;
      refreshAll();
    }).catch(function (err) {
      console.warn('We Lost: could not load Remember counts.', err);
      loaded = true;
      refreshAll();
    });
  }

  /* ---------- UI ---------- */
  function label(n) {
    return n === 1 ? 'Person Remembered' : 'People Remembered';
  }

  function paint(bar) {
    var id = bar.getAttribute('data-remember-id');
    var btn = bar.querySelector('.remember-btn');
    var num = bar.querySelector('.remember-count__num');
    var txt = bar.querySelector('.remember-count__label');
    var n = counts[id] || 0;
    var done = !!mine[id];

    num.textContent = loaded ? n.toLocaleString('en-US') : '–';
    txt.textContent = label(n);

    btn.classList.toggle('is-remembered', done);
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    btn.querySelector('.remember-btn__text').textContent = done ? 'Remembered' : 'Remember';
  }

  function refreshAll() {
    document.querySelectorAll('.remember-bar').forEach(paint);
  }

  function onClick(bar, btn) {
    var id = bar.getAttribute('data-remember-id');
    if (mine[id] || btn.disabled) return;
    var c = client();
    if (!c) return;

    btn.disabled = true;

    // Show the change at once; undo it if the database fails
    var before = counts[id] || 0;
    mine[id] = true;
    counts[id] = before + 1;
    paint(bar);
    btn.classList.remove('is-pop');
    void btn.offsetWidth;
    btn.classList.add('is-pop');

    c.rpc('remember_memorial', { p_memorial_id: id, p_visitor_id: getVisitorId() })
      .then(function (res) {
        if (res.error) throw res.error;
        var row = Array.isArray(res.data) ? res.data[0] : res.data;
        if (row) counts[id] = Number(row.remember_count) || counts[id];
        saveLocal();
      })
      .catch(function (err) {
        console.warn('We Lost: could not save Remember.', err);
        delete mine[id];
        counts[id] = before;
      })
      .then(function () {
        btn.disabled = false;
        refreshAll();
      });
  }

  function createBar(memorialId) {
    var id = String(memorialId);

    var bar = document.createElement('div');
    bar.className = 'remember-bar';
    bar.setAttribute('data-remember-id', id);

    var count = document.createElement('div');
    count.className = 'remember-count';
    count.setAttribute('aria-live', 'polite');
    count.innerHTML =
      '<span class="remember-count__num"></span>' +
      '<span class="remember-count__label"></span>';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'remember-btn';
    btn.innerHTML = HEART_SVG + '<span class="remember-btn__text">Remember</span>';
    btn.addEventListener('click', function () { onClick(bar, btn); });

    bar.appendChild(count);
    bar.appendChild(btn);
    paint(bar);
    return bar;
  }

  readLocal();
  load();

  window.WeLostRemember = { createBar: createBar, reload: load };
})();
