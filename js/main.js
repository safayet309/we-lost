/* main.js — starts the homepage.
   Flow:  data.js (load) -> sorting.js (order + number) -> cards.js (draw) -> statistics
   After everything is ready, main.js announces it with the event  "welost:ready".
   Later scripts (search.js, filters.js, animations.js, ...) just listen for that event,
   so this file does not need to change again:

     document.addEventListener('welost:ready', function (e) {
       var allRecords = e.detail.records;   // full ordered + numbered list
     });

   The same list is also available as  window.WeLostApp.records  */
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

  WeLostCards.showMessage('Loading memorials…');

  WeLostData.getAll()
    .then(function (records) {
      // Order by real death date and give every dated record its #number
      var ordered = WeLostSorting.sortAndNumber(records);

      window.WeLostApp.records = ordered;
      updateStats(ordered);
      WeLostCards.render(ordered, ordered.length);

      document.dispatchEvent(new CustomEvent('welost:ready', { detail: { records: ordered } }));
    })
    .catch(function (err) {
      console.warn('We Lost: could not load memorial data.', err);
      WeLostCards.showMessage(
        'The memorial records could not be loaded. If you opened the file by double-clicking, ' +
        'please run the site with Live Server (or a local web server) instead.'
      );
    });
});
