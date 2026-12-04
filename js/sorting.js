/* sorting.js — puts records in chronological order and numbers them.
   Rules (Phase 5):
   1. Oldest death date first, newest last.
   2. Same date  -> the earlier death_time (if known) comes first, then the record id.
      So the order is always the same, every time.
   3. Unknown or invalid date -> shown AFTER all dated records, and gets NO number.
   4. display_number (#1, #2, ...) is made here, from the position in the sorted list.
      It is NOT stored in the data and is NOT the database id.
   5. This file never changes the original list. It returns a new, numbered copy.
   Search and filters (Phase 6) must filter the list this file returns, so every
   person keeps the same number even when only a few cards are shown. */
(function () {
  'use strict';

  var ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  var TIME = /^\d{2}:\d{2}/;

  function hasValidDate(record) {
    var value = record && record.death_date;
    if (window.WeLostData && typeof WeLostData.isValidDate === 'function') {
      return WeLostData.isValidDate(value);
    }
    return typeof value === 'string' && ISO_DATE.test(value);
  }

  // Compare two text values the same way on every browser (numbers inside text count as numbers)
  function compareText(a, b) {
    return String(a == null ? '' : a).localeCompare(String(b == null ? '' : b), 'en', { numeric: true });
  }

  // Records with a known time come before records with an unknown time (on the same date)
  function compareTime(a, b) {
    var ta = TIME.test(a.death_time || '') ? a.death_time.slice(0, 5) : '';
    var tb = TIME.test(b.death_time || '') ? b.death_time.slice(0, 5) : '';
    if (ta === tb) return 0;
    if (ta === '') return 1;
    if (tb === '') return -1;
    return ta < tb ? -1 : 1;
  }

  // Order of two records that BOTH have a valid date.
  function compareDated(a, b) {
    if (a.death_date !== b.death_date) return a.death_date < b.death_date ? -1 : 1;
    return compareTime(a, b) || compareText(a.id, b.id);
  }

  // Order of two records that have NO valid date: by name, then id.
  function compareUndated(a, b) {
    return compareText(a.full_name, b.full_name) || compareText(a.id, b.id);
  }

  // Returns a new list: dated records (numbered 1, 2, 3 ...) then undated records (no number).
  function sortAndNumber(records) {
    var list = Array.isArray(records) ? records : [];
    var dated = [];
    var undated = [];

    list.forEach(function (record) {
      var copy = Object.assign({}, record);
      (hasValidDate(copy) ? dated : undated).push(copy);
    });

    dated.sort(compareDated);
    undated.sort(compareUndated);

    dated.forEach(function (record, index) { record.display_number = index + 1; });
    undated.forEach(function (record) { record.display_number = null; });

    return dated.concat(undated);
  }

  window.WeLostSorting = {
    sortAndNumber: sortAndNumber,
    compareDated: compareDated,
    compareUndated: compareUndated
  };
})();
