/* We Lost admin preview.
   Phase 9 intentionally stores drafts in this browser only.
   Secure authentication, database writes and Storage uploads belong to Phase 10. */
(function () {
  'use strict';

  var DRAFT_KEY = 'welost_admin_preview_drafts_v1';
  var records = [];

  function readDrafts() {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '[]'); }
    catch (error) { return []; }
  }

  function writeDrafts(items) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(items));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function niceDate(value) {
    if (!value) return 'Unknown';
    var date = new Date(value + 'T00:00:00');
    return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function loadRecords() {
    var url = new URL('../data/memorials.json', window.location.href);
    return fetch(url, { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('Could not load memorials.json');
      return response.json();
    }).then(function (data) {
      records = Array.isArray(data) ? data : (data.records || data.memorials || []);
      return records;
    });
  }

  function renderDashboard() {
    var total = document.getElementById('stat-total');
    if (!total) return;
    var published = records.filter(function (record) { return record.is_published !== false; }).length;
    total.textContent = records.length;
    document.getElementById('stat-published').textContent = published;
    renderRecordRows(records);
    renderDraftRows();
  }

  function renderRecordRows(list) {
    var body = document.getElementById('records-table');
    if (!body) return;
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="5" class="table-message">No records found.</td></tr>';
      return;
    }
    body.innerHTML = list.map(function (record) {
      return '<tr><td>' + escapeHtml(record.full_name || 'Unnamed') + '</td><td>' + escapeHtml(niceDate(record.death_date)) + '</td><td>' + escapeHtml(record.district || '—') + '</td><td><span class="status">' + (record.is_published === false ? 'Unpublished' : 'Published') + '</span></td><td><a class="small-link" href="edit-record.html?id=' + encodeURIComponent(record.id || '') + '">Edit</a></td></tr>';
    }).join('');
  }

  function renderDraftRows() {
    var body = document.getElementById('drafts-table');
    if (!body) return;
    var drafts = readDrafts();
    document.getElementById('stat-drafts').textContent = drafts.length;
    if (!drafts.length) {
      body.innerHTML = '<tr><td colspan="4" class="table-message">No local drafts yet.</td></tr>';
      return;
    }
    body.innerHTML = drafts.map(function (draft) {
      return '<tr><td>' + escapeHtml(draft.full_name || 'Unnamed') + '</td><td>' + (draft._draft_type === 'edit' ? 'Edit' : 'New record') + '</td><td>' + escapeHtml(new Date(draft._saved_at).toLocaleString()) + '</td><td><div class="draft-actions"><a class="small-link" href="edit-record.html?draft=' + encodeURIComponent(draft._draft_id) + '">Open</a><button class="small-button" type="button" data-delete-draft="' + escapeHtml(draft._draft_id) + '">Delete</button></div></td></tr>';
    }).join('');
  }

  function initDashboard() {
    var search = document.getElementById('record-search');
    if (!search) return;
    loadRecords().then(renderDashboard).catch(function (error) {
      document.getElementById('records-table').innerHTML = '<tr><td colspan="5" class="table-message">' + escapeHtml(error.message) + '. Open this project with Live Server.</td></tr>';
    });
    search.addEventListener('input', function () {
      var term = search.value.trim().toLowerCase();
      renderRecordRows(records.filter(function (record) {
        return [record.full_name, record.district, record.hometown].join(' ').toLowerCase().includes(term);
      }));
    });
    document.getElementById('drafts-table').addEventListener('click', function (event) {
      var button = event.target.closest('[data-delete-draft]');
      if (!button) return;
      writeDrafts(readDrafts().filter(function (draft) { return draft._draft_id !== button.dataset.deleteDraft; }));
      renderDraftRows();
    });
  }

  function setField(form, name, value) {
    var field = form.elements.namedItem(name);
    if (field && value != null) field.value = String(value);
  }

  function initForm() {
    var form = document.getElementById('memorial-form');
    if (!form) return;
    var params = new URLSearchParams(window.location.search);
    var mode = document.body.dataset.mode || 'add';
    var editId = params.get('id');
    var draftId = params.get('draft');
    var currentRecord = null;
    var selectedImageData = '';
    var photoInput = document.getElementById('photo-file');
    var preview = document.getElementById('photo-preview');
    var feedback = document.getElementById('form-feedback');

    function showPhoto(src) {
      preview.innerHTML = src ? '<img alt="Selected memorial photograph preview">' : '<span>No photograph selected</span>';
      if (src) preview.querySelector('img').src = src;
    }

    function populate(record) {
      Object.keys(record || {}).forEach(function (key) {
        if (key.charAt(0) === '_') return;
        if (key === 'is_published') setField(form, key, String(record[key]));
        else if (key !== 'photograph_url' && key !== 'id' && key !== 'slug' && key !== 'created_at' && key !== 'updated_at') setField(form, key, record[key]);
      });
      if (record && record.photograph_url) showPhoto(record.photograph_url);
    }

    var loadBase = mode === 'edit' ? loadRecords() : Promise.resolve([]);
    loadBase.then(function () {
      if (draftId) {
        var draft = readDrafts().find(function (item) { return item._draft_id === draftId; });
        if (draft) { currentRecord = draft; populate(draft); selectedImageData = draft._preview_image || ''; if (selectedImageData) showPhoto(selectedImageData); }
      } else if (mode === 'edit') {
        currentRecord = records.find(function (record) { return record.id === editId; });
        if (currentRecord) populate(currentRecord);
        else feedback.textContent = 'Record not found. Return to the dashboard.';
      }
    }).catch(function () { feedback.textContent = 'Could not load the record. Open the project with Live Server.'; });

    photoInput.addEventListener('change', function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        feedback.textContent = 'Please choose a JPG, PNG or WEBP image.';
        photoInput.value = '';
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        feedback.textContent = 'Image is too large. Please choose a file under 8 MB.';
        photoInput.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { selectedImageData = String(reader.result); showPhoto(selectedImageData); feedback.textContent = 'Image selected for preview only; it has not been uploaded.'; };
      reader.readAsDataURL(file);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var values = {};
      new FormData(form).forEach(function (value, key) {
        if (key !== 'photo') values[key] = value;
      });
      values.is_published = values.is_published === 'true';
      values.death_time = values.death_time || null;
      values.death_date = values.death_date || null;
      values.source_publication_date = values.source_publication_date || null;
      values.photograph_url = currentRecord && currentRecord.photograph_url ? currentRecord.photograph_url : '';
      if (selectedImageData) values._preview_image = selectedImageData;
      var base = currentRecord || {};
      var now = new Date().toISOString();
      var draft = Object.assign({}, base, values, {
        id: base.id || ('local-' + Date.now()),
        slug: base.slug || values.full_name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('memorial-' + Date.now()),
        _draft_id: (draftId || ('draft-' + Date.now())),
        _draft_type: mode,
        _saved_at: now,
        updated_at: now,
        created_at: base.created_at || now
      });
      var drafts = readDrafts();
      var index = drafts.findIndex(function (item) { return item._draft_id === draft._draft_id; });
      if (index >= 0) drafts[index] = draft; else drafts.unshift(draft);
      try {
        writeDrafts(drafts);
        feedback.textContent = 'Saved in this browser as a local draft. The live website has not changed.';
        window.setTimeout(function () { window.location.href = 'dashboard.html'; }, 1100);
      } catch (error) {
        feedback.textContent = 'Could not save this local draft. The selected image may be too large.';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDashboard();
    initForm();
  });
})();
