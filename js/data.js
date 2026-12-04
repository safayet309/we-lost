/* data.js — the ONLY file that knows where memorial data comes from.
   Today: data/memorials.json.  Later (Phase 10): Supabase.
   Every other file asks WeLostData for records, so switching
   to Supabase will only change this file. */
(function () {
  'use strict';

  // Works from any page (root pages and /memorial/ page).
  var scriptSrc = document.currentScript ? document.currentScript.src : '';
  function fromRoot(path) {
    return scriptSrc ? new URL('../' + path, scriptSrc).href : path;
  }

  var DATA_URL = fromRoot('data/memorials.json');
  var PLACEHOLDER_URL = fromRoot('assets/images/placeholders/portrait-placeholder.svg');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
  var cache = null;

  // True only for a real ISO date like 2019-04-15
  function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var p = value.split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.getUTCFullYear() === +p[0] && d.getUTCMonth() === +p[1] - 1 && d.getUTCDate() === +p[2];
  }

  // 2019-04-15  ->  "15 April 2019"  (no timezone problems)
  function formatDate(value) {
    if (!isValidDate(value)) return 'Date unknown';
    var p = value.split('-');
    return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
  }

  // Photo links in the JSON are written from the site root; make them work on every page.
  function photoUrl(record) {
    var url = record && record.photograph_url;
    if (!url) return PLACEHOLDER_URL;
    if (/^(https?:)?\/\//.test(url) || url.indexOf('data:') === 0) return url;
    return fromRoot(url);
  }

  // Link to a person's memorial page (Phase 7 builds that page).
  function detailUrl(slug) {
    return fromRoot('memorial/index.html') + '?slug=' + encodeURIComponent(slug);
  }

  // Loads every PUBLISHED record (drafts never reach the public pages).
  function getAll() {
    if (cache) return Promise.resolve(cache);
    return fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (list) {
        if (!Array.isArray(list)) throw new Error('memorials.json must be a list');
        cache = list.filter(function (r) { return r && r.is_published === true; });
        return cache;
      });
  }

  function getBySlug(slug) {
    return getAll().then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].slug === slug) return list[i];
      }
      return null;
    });
  }

  window.WeLostData = {
    getAll: getAll,
    getBySlug: getBySlug,
    isValidDate: isValidDate,
    formatDate: formatDate,
    photoUrl: photoUrl,
    placeholderUrl: PLACEHOLDER_URL,
    detailUrl: detailUrl
  };
})();
