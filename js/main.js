/* main.js — starts the homepage.
   Flow:  data.js (load) -> sorting.js (order + number, Phase 5)
          -> cards.js (draw) -> statistics (numbers in the hero + stats bar)
   Other scripts can read the full ordered list from  window.WeLostApp.records */
document.addEventListener('DOMContentLoaded', function () {
  window.WeLostApp = { records: [] };

  // Footer year (used when the footer is switched on)
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  function setStat(name, value) {
    document.querySelectorAll('[data-stat="' + name + '"]').forEach(function (el) {
      el.textContent = value.toLocaleString('en-US');
    });
  }

  function updateStats(records) {
    var years = {}, districts = {}, incidents = {};
    records.forEach(function (r) {
      if (WeLostData.isValidDate(r.death_date)) years[r.death_date.slice(0, 4)] = true;
      if (r.district) districts[r.district] = true;
      incidents[(r.death_date || 'unknown') + '|' + (r.death_location || '')] = true;
    });
    setStat('people', records.length);
    setStat('incidents', Object.keys(incidents).length);
    setStat('districts', Object.keys(districts).length);
    setStat('years', Object.keys(years).length);
  }

  // Phase 4 temporary rule: number records in the order they are in the file.
  // From Phase 5, sorting.js does this properly (by real death date).
  function numberInGivenOrder(records) {
    var n = 0;
    return records.map(function (r) {
      var copy = Object.assign({}, r);
      copy.display_number = WeLostData.isValidDate(r.death_date) ? ++n : null;
      return copy;
    });
  }

  WeLostCards.showMessage('Loading memorials…');

  WeLostData.getAll()
    .then(function (records) {
      var ordered = (window.WeLostSorting && WeLostSorting.sortAndNumber)
        ? WeLostSorting.sortAndNumber(records)
        : numberInGivenOrder(records);

      window.WeLostApp.records = ordered;
      updateStats(ordered);
      WeLostCards.render(ordered, ordered.length);
    })
    .catch(function (err) {
      console.warn('We Lost: could not load memorial data.', err);
      WeLostCards.showMessage(
        'The memorial records could not be loaded. If you opened the file by double-clicking, ' +
        'please run the site with Live Server (or a local web server) instead.'
      );
    });
});
