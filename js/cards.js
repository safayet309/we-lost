/* cards.js — We Lost Memorial Cards */
(function () {
  'use strict';

  var grid, emptyEl, countEl, messageEl;
  var totalRecords = 0;

  // Black mourning ribbon icon
  var RIBBON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path fill-rule="evenodd" d="M12 2.5C8.2 2.5 6.2 5.8 7.8 9c.9 1.8 2.6 3.6 4.2 5 1.6-1.4 3.3-3.2 4.2-5 1.6-3.2-.4-6.5-4.2-6.5zm0 2.7c-1.8 0-2.5 1.7-1.8 3.1.5 1 1.2 1.9 1.8 2.6.6-.7 1.3-1.6 1.8-2.6.7-1.4 0-3.1-1.8-3.1z"/>' +
    '<path d="M10.9 13l2.2 1.6-3.7 7.2-1.1-2.2-2.4.8z"/>' +
    '<path d="M13.1 13l-2.2 1.6 3.7 7.2 1.1-2.2 2.4.8z"/>' +
    '</svg>';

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

    var cause =
      record.cause_of_death ||
      record.incident_category ||
      'Cause not recorded';

    var li = el('li', 'gallery__item');
    // Card wrapper (a button cannot live inside a link)
    var card = el('div', 'memorial-card');

    var link = el('a', 'memorial-card__link');
    link.href = WeLostData.detailUrl(record.slug);
    link.setAttribute(
      'aria-label',
      'Memorial of ' + name + '. Cause of death: ' + cause
    );

    // Photograph
    var photoWrap = el('div', 'memorial-card__photo');

    var img = document.createElement('img');
    img.className = 'memorial-card__img';
    img.width = 600;
    img.height = 600;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = WeLostData.photoUrl(record);

    img.alt = record.photograph_url
      ? 'Portrait of ' + name
      : 'No photograph available for ' + name;

    img.addEventListener('error', function onError() {
      img.removeEventListener('error', onError);
      img.src = WeLostData.placeholderUrl;
      img.alt = 'No photograph available for ' + name;
    });

    photoWrap.appendChild(img);

    // Black mourning ribbon badge
    var ribbon = el('span', 'memorial-card__ribbon');
    ribbon.setAttribute('aria-hidden', 'true');
    ribbon.innerHTML = RIBBON_SVG;
    photoWrap.appendChild(ribbon);

    link.appendChild(photoWrap);

    // Cause of death — below photograph
    link.appendChild(
      el('p', 'memorial-card__cause', cause)
    );

    // Name and date
    var body = el('div', 'memorial-card__body');

    body.appendChild(
      el('h3', 'memorial-card__name', name)
    );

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
    link.appendChild(body);

    card.appendChild(link);

    // Remember button + count (bottom of the card)
    if (window.WeLostRemember && record.id !== undefined && record.id !== null) {
      card.appendChild(WeLostRemember.createBar(record.id));
    }

    li.appendChild(card);
    return li;
  }

  function updateCount(shown) {
    if (!countEl) return;

    if (shown === totalRecords) {
      countEl.textContent =
        totalRecords +
        (totalRecords === 1
          ? ' life remembered'
          : ' lives remembered');
    } else {
      countEl.textContent =
        'Showing ' + shown + ' of ' + totalRecords + ' records';
    }
  }

  function render(records, total) {
    if (!grid && !find()) return;

    totalRecords = typeof total === 'number'
      ? total
      : records.length;

    grid.textContent = '';

    if (messageEl) messageEl.hidden = true;

    var fragment = document.createDocumentFragment();

    records.forEach(function (record) {
      fragment.appendChild(buildCard(record));
    });

    grid.appendChild(fragment);

    if (emptyEl) {
      emptyEl.hidden = records.length > 0;
    }

    updateCount(records.length);

    document.dispatchEvent(
      new CustomEvent('welost:cards-rendered', {
        detail: { count: records.length }
      })
    );
  }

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

  window.WeLostCards = {
    render: render,
    showMessage: showMessage
  };
})();
