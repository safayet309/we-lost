/* stats-page.js — builds the animated charts on statistics.html
   Data comes from WeLostData.getAll() (published memorials only).
   Charts are plain HTML/SVG, no chart library needed. */
(function () {
  'use strict';

  var statusEl = document.getElementById('stats-status');
  var bodyEl = document.getElementById('stats-body');
  if (!bodyEl) return;

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var COLORS = ['#183653', '#C62828', '#D9C5A1', '#4F7CAC', '#8E3B46', '#687789', '#B08968', '#2F6F6A'];
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function countBy(records, keyFn) {
    var map = {};
    records.forEach(function (record) {
      var key = keyFn(record);
      map[key] = (map[key] || 0) + 1;
    });
    return Object.keys(map).map(function (key) { return { key: key, value: map[key] }; });
  }

  function pct(value, max) {
    return max > 0 ? (value / max * 100).toFixed(1) + '%' : '0%';
  }

  function showEmpty(container, text) {
    container.appendChild(el('p', 'stats-empty', text));
  }

  /* ---------- summary numbers (count up) ---------- */
  function buildSummary(records) {
    var wrap = document.getElementById('stats-summary');
    var years = {}, districts = {}, incidents = {};

    records.forEach(function (r) {
      if (WeLostData.isValidDate(r.death_date)) years[r.death_date.slice(0, 4)] = true;
      if (r.district) districts[r.district] = true;
      incidents[(r.death_date || 'unknown') + '|' + (r.death_location || '')] = true;
    });

    [
      ['People remembered', records.length],
      ['Recorded incidents', Object.keys(incidents).length],
      ['Districts represented', Object.keys(districts).length],
      ['Years covered', Object.keys(years).length]
    ].forEach(function (item) {
      var box = el('div', 'stats-summary__item');
      var num = el('span', 'stats-summary__num', '0');
      num.setAttribute('data-target', item[1]);
      box.appendChild(num);
      box.appendChild(el('span', 'stats-summary__label', item[0]));
      wrap.appendChild(box);
    });
  }

  function countUp(node) {
    var target = Number(node.getAttribute('data-target')) || 0;
    if (reduceMotion || target === 0) {
      node.textContent = target.toLocaleString('en-US');
      return;
    }
    var duration = 1400;
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- vertical bars ---------- */
  function buildVertical(container, rows, red) {
    if (!rows.length) { showEmpty(container, 'No data yet.'); return; }

    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }));
    var cols = el('div', 'vchart__cols');

    rows.forEach(function (row, i) {
      var col = el('div', 'vcol');
      col.style.setProperty('--i', i);
      col.appendChild(el('span', 'vcol__value', row.value));

      var track = el('div', 'vcol__track');
      var bar = el('div', 'vcol__bar' + (red ? ' vcol__bar--red' : ''));
      bar.style.setProperty('--p', pct(row.value, max));
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', row.label + ': ' + row.value);
      track.appendChild(bar);

      col.appendChild(track);
      col.appendChild(el('span', 'vcol__label', row.label));
      cols.appendChild(col);
    });

    container.appendChild(cols);
  }

  /* ---------- horizontal bars ---------- */
  function buildHorizontal(container, rows) {
    if (!rows.length) { showEmpty(container, 'No data yet.'); return; }

    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }));

    rows.forEach(function (row, i) {
      var line = el('div', 'hrow');
      line.style.setProperty('--i', i);
      line.appendChild(el('span', 'hrow__label', row.label));

      var track = el('span', 'hrow__track');
      var fill = el('span', 'hrow__fill');
      fill.style.setProperty('--p', pct(row.value, max));
      fill.setAttribute('role', 'img');
      fill.setAttribute('aria-label', row.label + ': ' + row.value);
      track.appendChild(fill);

      line.appendChild(track);
      line.appendChild(el('span', 'hrow__value', row.value));
      container.appendChild(line);
    });
  }

  /* ---------- donut ---------- */
  function buildDonut(container, rows, total) {
    if (!rows.length) { showEmpty(container, 'No data yet.'); return; }

    var R = 70;
    var C = 2 * Math.PI * R;
    var svg = svgEl('svg', { viewBox: '0 0 190 190', 'class': 'donut__svg', role: 'img' });
    svg.appendChild(svgEl('title', {})).textContent = 'Share of records by kind of incident';

    var g = svgEl('g', { transform: 'rotate(-90 95 95)' });
    var legend = el('ul', 'donut__legend');
    var offset = 0;

    rows.forEach(function (row, i) {
      var color = COLORS[i % COLORS.length];
      var len = row.value / total * C;

      var ring = svgEl('circle', { cx: 95, cy: 95, r: R, 'class': 'donut__ring', stroke: color });
      ring.style.setProperty('--i', i);
      ring.style.strokeDashoffset = -offset;
      ring.setAttribute('data-dash', len.toFixed(2) + ' ' + (C - len).toFixed(2));
      g.appendChild(ring);
      offset += len;

      var li = el('li');
      li.style.setProperty('--i', i);
      var dot = el('span', 'donut__dot');
      dot.style.background = color;
      li.appendChild(dot);
      li.appendChild(el('span', 'donut__name', row.label));
      li.appendChild(el('span', 'donut__pct', Math.round(row.value / total * 100) + '%'));
      legend.appendChild(li);
    });

    svg.appendChild(g);
    var t1 = svgEl('text', { x: 95, y: 98, 'text-anchor': 'middle', 'class': 'donut__total' });
    t1.textContent = total;
    var t2 = svgEl('text', { x: 95, y: 116, 'text-anchor': 'middle', 'class': 'donut__caption' });
    t2.textContent = 'records';
    svg.appendChild(t1);
    svg.appendChild(t2);

    container.appendChild(svg);
    container.appendChild(legend);
  }

  function playDonut(card) {
    card.querySelectorAll('.donut__ring').forEach(function (ring) {
      ring.style.strokeDasharray = ring.getAttribute('data-dash');
    });
  }

  /* ---------- scroll reveal ---------- */
  function reveal(card) {
    card.classList.add('is-in');
    playDonut(card);
  }

  function setupReveal() {
    var cards = document.querySelectorAll('[data-reveal]');
    var nums = document.querySelectorAll('.stats-summary__num');

    if (!('IntersectionObserver' in window) || reduceMotion) {
      cards.forEach(reveal);
      nums.forEach(countUp);
      return;
    }

    var cardObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    cards.forEach(function (card) { cardObserver.observe(card); });

    var numObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          numObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { numObserver.observe(n); });
  }

  /* ---------- build everything ---------- */
  function build(records) {
    buildSummary(records);

    var dated = records.filter(function (r) { return WeLostData.isValidDate(r.death_date); });

    var yearRows = countBy(dated, function (r) { return r.death_date.slice(0, 4); })
      .sort(function (a, b) { return a.key < b.key ? -1 : 1; })
      .map(function (r) { return { label: r.key, value: r.value }; });
    buildVertical(document.getElementById('chart-year'), yearRows, false);

    var monthCounts = [];
    for (var m = 0; m < 12; m++) monthCounts.push(0);
    dated.forEach(function (r) { monthCounts[Number(r.death_date.slice(5, 7)) - 1]++; });
    buildVertical(
      document.getElementById('chart-month'),
      monthCounts.map(function (v, i) { return { label: MONTHS[i], value: v }; }),
      true
    );

    var districtRows = countBy(records, function (r) { return r.district || 'Unknown'; })
      .sort(function (a, b) { return b.value - a.value || (a.key < b.key ? -1 : 1); })
      .slice(0, 10)
      .map(function (r) { return { label: r.key, value: r.value }; });
    buildHorizontal(document.getElementById('chart-district'), districtRows);

    var catRows = countBy(records, function (r) { return r.incident_category || 'Not recorded'; })
      .sort(function (a, b) { return b.value - a.value || (a.key < b.key ? -1 : 1); })
      .map(function (r) { return { label: r.key, value: r.value }; });
    buildDonut(document.getElementById('chart-category'), catRows, records.length);

    statusEl.hidden = true;
    bodyEl.hidden = false;
    setupReveal();
  }

  function fail(text) {
    statusEl.textContent = text;
    statusEl.hidden = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!window.WeLostData) { fail('The statistics could not be loaded.'); return; }

    WeLostData.getAll()
      .then(function (records) {
        if (!records.length) { fail('No published memorials yet, so there are no statistics to show.'); return; }
        build(records);
      })
      .catch(function (err) {
        console.warn('We Lost: could not load statistics.', err);
        fail('The statistics could not be loaded. If you opened the file by double-clicking, please run the site with Live Server.');
      });
  });
})();
