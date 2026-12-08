
const categorySelect = document.getElementById('incident-category');

if (categorySelect && window.WeLostIncidentCategories) {

    window.WeLostIncidentCategories
        .loadIntoSelect(categorySelect, 'Select')
        .catch(function (error) {

            console.warn(
                'Dynamic categories could not be loaded:',
                error
            );

        });

}



/* submit-page.js — public "Submit a Memorial" form
   Saves the submission in Supabase (table memorial_submissions, status "pending").
   The photo goes to the PRIVATE bucket "submission-photos".
   Nothing appears on the website until the admin approves it. */
(function () {
  'use strict';

  var BUCKET = 'submission-photos';
  var MAX_INPUT_SIZE = 8 * 1024 * 1024;     // 8 MB chosen by the visitor
  var MAX_UPLOAD_SIZE = 3 * 1024 * 1024;    // 3 MB after conversion (bucket limit)
  var WAIT_SECONDS = 120;                   // minimum time between two submissions
  var LAST_KEY = 'welost_last_submission';

  var form = document.getElementById('submit-form');
  if (!form) return;

  var statusEl = document.getElementById('submit-status');
  var submitBtn = form.querySelector('button[type="submit"]');
  var photoInput = document.getElementById('photo');
  var previewEl = document.getElementById('photo-preview');
  var permissionRow = document.getElementById('photo-permission-row');
  var permissionBox = document.getElementById('photo-permission');
  var previewUrl = null;

  function setStatus(text, state) {
    statusEl.textContent = text;
    statusEl.setAttribute('data-state', state || '');
  }

  function value(name) {
    var field = form.elements[name];
    return field ? String(field.value || '').trim() : '';
  }

  function orNull(text) {
    return text ? text : null;
  }

  /* ---------- photo preview ---------- */
  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    previewEl.textContent = '';
    previewEl.hidden = true;
    permissionRow.hidden = true;
    permissionBox.checked = false;
  }

  photoInput.addEventListener('change', function () {
    var file = photoInput.files && photoInput.files[0];
    clearPreview();
    if (!file) return;

    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) === -1) {
      setStatus('Please choose a JPG, PNG or WEBP photo.', 'error');
      photoInput.value = '';
      return;
    }
    if (file.size > MAX_INPUT_SIZE) {
      setStatus('The photo must be smaller than 8 MB.', 'error');
      photoInput.value = '';
      return;
    }

    setStatus('', '');
    previewUrl = URL.createObjectURL(file);
    var img = document.createElement('img');
    img.src = previewUrl;
    img.alt = 'Preview of the selected photo';
    previewEl.appendChild(img);
    previewEl.hidden = false;
    permissionRow.hidden = false;
  });

  /* ---------- convert the photo to a small WEBP ---------- */
  function toWebP(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();

      image.onload = function () {
        try {
          var scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(function (blob) {
            URL.revokeObjectURL(url);
            if (!blob || blob.type !== 'image/webp') {
              reject(new Error('This browser could not prepare the photo.'));
              return;
            }
            resolve(blob);
          }, 'image/webp', quality);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };

      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('The selected photo could not be read.'));
      };

      image.src = url;
    });
  }

  function prepareBlob(file) {
    return toWebP(file, 1600, 0.82).then(function (blob) {
      if (blob.size <= MAX_UPLOAD_SIZE) return blob;
      return toWebP(file, 1200, 0.7).then(function (smaller) {
        if (smaller.size > MAX_UPLOAD_SIZE) throw new Error('The photo is too large. Please choose a smaller one.');
        return smaller;
      });
    });
  }

  function uniqueName() {
    var id = window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now() + '-' + Math.random().toString(36).slice(2);
    return new Date().getFullYear() + '/' + id + '.webp';
  }

  /* ---------- checks ---------- */
  function secondsToWait() {
    try {
      var last = Number(localStorage.getItem(LAST_KEY) || 0);
      var left = WAIT_SECONDS - Math.floor((Date.now() - last) / 1000);
      return left > 0 ? left : 0;
    } catch (e) {
      return 0;
    }
  }

  function validate() {
    if (value('full_name').length < 2) return 'Please enter the full name of the person.';

    var date = value('death_date');
    if (date && date > new Date().toISOString().slice(0, 10)) return 'The date of death cannot be in the future.';

    if (value('incident_description').length < 30) return 'Please tell us a little more about what happened (at least 30 characters).';

    var url = value('source_url');
    if (url && !/^https?:\/\/\S+$/i.test(url)) return 'The source link must start with http:// or https://';

    if (value('submitter_name').length < 2) return 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(value('submitter_email'))) return 'Please enter a valid email address.';

    if (photoInput.files && photoInput.files[0] && !permissionBox.checked) {
      return 'Please confirm that you have permission to share the photo, or remove the photo.';
    }
    if (!form.elements.consent.checked) return 'Please tick the confirmation box at the end of the form.';

    return '';
  }

  /* ---------- submit ---------- */
  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // Spam trap: real people leave this empty
    if (form.elements.website.value) return;

    var client = window.WeLostSupabase;
    if (!client || typeof client.from !== 'function') {
      setStatus('The service is not available right now. Please try again later.', 'error');
      return;
    }

    var wait = secondsToWait();
    if (wait > 0) {
      setStatus('Thank you. Please wait ' + wait + ' seconds before sending another submission.', 'error');
      return;
    }

    var problem = validate();
    if (problem) { setStatus(problem, 'error'); return; }

    submitBtn.disabled = true;
    setStatus('Sending…', '');

    var file = photoInput.files && photoInput.files[0];

    var uploadStep = file
      ? prepareBlob(file).then(function (blob) {
          var path = uniqueName();
          return client.storage.from(BUCKET)
            .upload(path, blob, { contentType: 'image/webp', cacheControl: '3600', upsert: false })
            .then(function (res) {
              if (res.error) throw res.error;
              return path;
            });
        })
      : Promise.resolve(null);

    uploadStep
      .then(function (photoPath) {
        var payload = {
          full_name: value('full_name'),
          death_date: orNull(value('death_date')),
          district: orNull(value('district')),
          hometown: orNull(value('hometown')),
          death_location: orNull(value('death_location')),
          cause_of_death: orNull(value('cause_of_death')),
          incident_category: orNull(value('incident_category')),
          incident_description: value('incident_description'),
          source_title: orNull(value('source_title')),
          source_url: orNull(value('source_url')),
          photo_path: photoPath,
          photo_permission: !!photoPath && permissionBox.checked,
          submitter_name: value('submitter_name'),
          submitter_email: value('submitter_email'),
          relationship: orNull(value('relationship')),
          consent: true
        };

        return client.from('memorial_submissions').insert(payload).then(function (res) {
          if (res.error) throw res.error;
        });
      })
      .then(function () {
        try { localStorage.setItem(LAST_KEY, String(Date.now())); } catch (e) { /* ignore */ }
        form.reset();
        clearPreview();
        setStatus('Thank you. Your submission has been received. Our team will review it before anything is published.', 'success');
        statusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function (err) {
        console.warn('We Lost: submission failed.', err);
        setStatus(
          file
            ? 'Sorry, your submission could not be sent. Please try again, or send it without the photo.'
            : 'Sorry, your submission could not be sent. Please try again later.',
          'error'
        );
      })
      .then(function () {
        submitBtn.disabled = false;
      });
  });
})();
