document.addEventListener('DOMContentLoaded', function () {
  function setStat(name, value) {
    document.querySelectorAll('[data-stat="' + name + '"]').forEach(function (el) {
      el.textContent = value.toLocaleString('en-US');
    });
  }

  fetch('data/memorials.json')
    .then(function (res) { return res.json(); })
    .then(function (records) {
      var unique = function (list) {
        return list.filter(function (v, i) { return v && list.indexOf(v) === i; });
      };
      var years = records.map(function (r) { return (r.death_date || '').slice(0, 4); });
      var incidents = records.map(function (r) { return r.death_date + '|' + r.death_location; });

      setStat('people', records.length);
      setStat('incidents', unique(incidents).length);
      setStat('districts', unique(records.map(function (r) { return r.district; })).length);
      setStat('years', unique(years).length);
    })
    .catch(function () {
      console.warn('We Lost: could not load data/memorials.json');
    });
});
