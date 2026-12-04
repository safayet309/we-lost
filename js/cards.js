/* cards.js — draws the memorial photo cards.
   It does NOT sort or filter. It only draws the list it is given.
   - Phase 5 (sorting.js) gives each record a `display_number`.
   - Phase 6 (filters.js) calls WeLostCards.render(filteredList). */
(function () {
  'use strict';

  var grid, emptyEl, countEl, messageEl;
  var totalRecords = 0;

  function find() {
    grid = document.getElementById('gallery-grid');
    emptyEl = document.getElementById('gallery-empty');
    countEl = document.getElementById('gallery-count');
    messageEl = document.getElementById('gallery-message');
    return !!grid;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildCard(record) {
    var name = record.full_name || 'Unnamed';
    var li = el('li', 'gallery__item');

    var link = el('a', 'memorial-card');
    link.href = WeLostData.detailUrl(record.slug);
    link.setAttribute('aria-label', 'Read the memorial page of ' + name);

    // Photo
    var photoWrap = el('div', 'memorial-card__photo');
    var img = document.createElement('img');
    img.className = 'memorial-card__img';
    img.width = 600;
    img.height = 750;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = WeLostData.photoUrl(record);
    img.alt = record.photograph_url ? 'Portrait of ' + name : 'No photograph available for ' + name;
    img.addEventListener('error', function onError() {
      img.removeEventListener('error', onError);   // avoid endless loop
      img.src = WeLostData.placeholderUrl;
      img.alt = 'No photograph available for ' + name;
    });
    photoWrap.appendChild(img);

    // Chronological number badge (display position, NOT the database id)
    if (typeof record.display_number === 'number') {
      photoWrap.appendChild(el('span', 'memorial-card__badge', '#' + record.display_number));
    }
    link.appendChild(photoWrap);

    // Text
    var body = el('div', 'memorial-card__body');
    body.appendChild(el('h3', 'memorial-card__name', name));

    var dateLine = el('p', 'memorial-card__meta');
    if (WeLostData.isValidDate(record.death_date)) {
      var time = document.createElement('time');
      time.dateTime = record.death_date;
      time.textContent = WeLostData.formatDate(record.death_date);
      dateLine.appendChild(time);
    } else {
      dateLine.textContent = 'Date unknown';
    }
    body.appendChild(dateLine);

    body.appendChild(el('p', 'memorial-card__meta memorial-card__place',
      record.death_location || 'Place not recorded'));

    link.appendChild(body);
    li.appendChild(link);
    return li;
  }

  function updateCount(shown) {
    if (!countEl) return;
    if (shown === totalRecords) {
      countEl.textContent = totalRecords + (totalRecords === 1 ? ' life remembered' : ' lives remembered');
    } else {
      countEl.textContent = 'Showing ' + shown + ' of ' + totalRecords + ' records';
    }
  }

  // records = list to draw, total = size of the full archive (optional)
  function render(records, total) {
    if (!grid && !find()) return;
    totalRecords = typeof total === 'number' ? total : records.length;

    grid.textContent = '';
    if (messageEl) messageEl.hidden = true;

    var fragment = document.createDocumentFragment();
    records.forEach(function (record) { fragment.appendChild(buildCard(record)); });
    grid.appendChild(fragment);

    if (emptyEl) emptyEl.hidden = records.length > 0;
    updateCount(records.length);

    // Tell other scripts (e.g. animations.js) that new cards are on the page
    document.dispatchEvent(new CustomEvent('welost:cards-rendered', { detail: { count: records.length } }));
  }

  // For "Loading…" and error messages
  function showMessage(text) {
    if (!grid && !find()) return;
    grid.textContent = '';
    if (emptyEl) emptyEl.hidden = true;
    if (countEl) countEl.textContent = '';
    if (messageEl) {
      messageEl.textContent = text;
      messageEl.hidden = false;
    }
  }

  window.WeLostCards = { render: render, showMessage: showMessage };
})();
