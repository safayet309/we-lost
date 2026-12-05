/* contact.js — sends contact / correction / removal requests to Supabase */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var statusEl = document.getElementById('contact-status');
  var typeEl = document.getElementById('request-type');
  var memorialEl = document.getElementById('memorial-reference');
  var submitBtn = form.querySelector('button[type="submit"]');

  // Pre-select the request type from the link:
  // contact.html#correction  or  contact.html?type=removal&memorial=name
  var params = new URLSearchParams(window.location.search);
  var wanted = (params.get('type') || window.location.hash.replace('#', '')).toLowerCase();
  if (['general', 'correction', 'removal'].indexOf(wanted) !== -1) {
    typeEl.value = wanted;
  }
  if (params.get('memorial')) {
    memorialEl.value = params.get('memorial');
  }

  function setStatus(text, state) {
    statusEl.textContent = text;
    statusEl.setAttribute('data-state', state || '');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // Spam trap: real people leave this empty
    if (form.elements.website.value) return;

    var client = window.WeLostSupabase;
    if (!client || typeof client.from !== 'function') {
      setStatus('The service is not available right now. Please try again later.', 'error');
      return;
    }

    var payload = {
      request_type: typeEl.value,
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      memorial_reference: memorialEl.value.trim() || null,
      message: form.elements.message.value.trim()
    };

    if (payload.message.length < 10) {
      setStatus('Please write a little more in your message (at least 10 characters).', 'error');
      return;
    }

    submitBtn.disabled = true;
    setStatus('Sending…', '');

    client
      .from('contact_requests')
      .insert(payload)
      .then(function (result) {
        if (result.error) throw result.error;
        form.reset();
        typeEl.value = 'general';
        setStatus('Thank you. Your message has been received and will be reviewed.', 'success');
      })
      .catch(function (err) {
        console.warn('We Lost: contact request failed.', err);
        setStatus('Sorry, your message could not be sent. Please try again later.', 'error');
      })
      .then(function () {
        submitBtn.disabled = false;
      });
  });
})();
