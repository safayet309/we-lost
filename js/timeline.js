/* timeline.js — groups published memorials by year */
(function () {
  'use strict';

  var root = document.getElementById('timeline');
  var jump = document.getElementById('timeline-jump');
  var statusEl = document.getElementById('timeline-status');
  if (!root) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showStatus(text) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.hidden = !text;
  }

  function groupByYear(records) {
    var groups = [];
    var index = {};

    records.forEach(function (record) {
      var key = WeLostData.isValidDate(record.death_date)
        ? record.death_date.slice(0, 4)
        : 'unknown';

      if (!index[key]) {
        index[key] = { key: key, items: [] };
        groups.push(index[key]);
      }
      index[key].items.push(record);
    });

    return groups;
  }

  function buildItem(record) {
    var li = el('li');
    var link = el('a', 'timeline__link');
    link.href = WeLostData.detailUrl(record.slug);

    link.appendChild(
      el('span', 'timeline__number', record.display_number ? '#' + record.display_number : '—')
    );

    var text = el('span');
    text.appendChild(el('span', 'timeline__name', record.full_name));

    var meta = [WeLostData.formatDate(record.death_date)];
    if (record.death_location) meta.push(record.death_location);
    text.appendChild(el('span', 'timeline__meta', meta.join(' · ')));

    link.appendChild(text);
    li.appendChild(link);
    return li;
  }

  function render(records) {
    var groups = groupByYear(records);
    var fragment = document.createDocumentFragment();

    groups.forEach(function (group) {
      var label = group.key === 'unknown' ? 'Date unknown' : group.key;
      var id = 'year-' + group.key;

      var section = el('section', 'timeline__year');
      section.id = id;
      section.appendChild(el('h2', null, label));
      section.appendChild(
        el('p', 'timeline__count', group.items.length + (group.items.length === 1 ? ' life remembered' : ' lives remembered'))
      );

      var list = el('ul', 'timeline__list');
      group.items.forEach(function (record) { list.appendChild(buildItem(record)); });
      section.appendChild(list);

      fragment.appendChild(section);

      if (jump) {
        var li = el('li');
        var a = el('a', null, label);
        a.href = '#' + id;
        li.appendChild(a);
        jump.appendChild(li);
      }
    });

    root.appendChild(fragment);
  }

  showStatus('Loading timeline…');

  WeLostData.getAll()
    .then(function (records) {
      var ordered = WeLostSorting.sortAndNumber(records);

      if (!ordered.length) {
        showStatus('No memorials have been published yet.');
        return;
      }

      showStatus('');
      render(ordered);
    })
    .catch(function (err) {
      console.warn('We Lost: timeline could not load.', err);
      showStatus('The timeline could not be loaded. Please try again later.');
    });
})();
