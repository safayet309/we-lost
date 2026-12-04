
/* cards.js — draws the memorial photo cards.
   It does NOT sort or filter.
   - sorting.js provides the display order.
   - filters.js calls WeLostCards.render(filteredList).
*/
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

    var cause =
      record.cause_of_death ||
      record.incident_category ||
      'Cause not recorded';

    var li = el('li', 'gallery__item');

    var link = el('a', 'memorial-card');
    link.href = WeLostData.detailUrl(record.slug);
    link.setAttribute(
      'aria-label',
      'Memorial of ' + name + '. Cause of death: ' + cause
    );

    // Cause of death badge
    link.appendChild(
      el('span', 'memorial-card__cause', cause)
    );

    // Square photograph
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
    link.appendChild(photoWrap);

    // Card information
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
    li.appendChild(link);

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

  // records = list to draw, total = full archive size (optional)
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

    // Notify other scripts that cards have been rendered
    document.dispatchEvent(
      new CustomEvent('welost:cards-rendered', {
        detail: { count: records.length }
      })
    );
  }

  // For loading and error messages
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
