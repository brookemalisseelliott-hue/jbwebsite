/* JB Contracting ATX, shared analytics + conversion tracking.
 *
 * GA4 property G-QEZESKC3B6. Only the live domain reports: local previews,
 * test servers and file:// pages still get a working jbTrack, they just never
 * configure the tag, so test submissions cannot land in the lead counts.
 * (Five fake generate_lead events from 127.0.0.1 on 3 Sep 2026 are why.)
 * Testing the LIVE site? Add ?notrack to the URL and nothing is recorded.
 */
(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  if (/(^|\.)jbcontractingatx\.com$/.test(location.hostname) && !/notrack/.test(location.search + location.hash)) {
    gtag('config', 'G-QEZESKC3B6', {
      anonymize_ip: true,
      send_page_view: true
    });
  }

  // jbTrack: site-wide conversion helper. Call from form submits, button taps,
  // anywhere you want to record an event.
  // Example: jbTrack('generate_lead', { service: 'deck' });
  window.jbTrack = function (eventName, params) {
    try { gtag('event', eventName, params || {}); } catch (e) { /* no-op */ }
  };

  // AI answer engines (ChatGPT, Perplexity, Gemini, Copilot, Claude): record
  // each visit they send as "ai_referral" so AI visibility shows up in GA4.
  (function () {
    var src = (document.referrer || '') + ' ' + location.search;
    var m = src.match(/chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com/i);
    if (m) { window.jbTrack('ai_referral', { ai_source: m[0].toLowerCase(), landing_page: location.pathname }); }
  })();

  // Auto-track every phone-link click as "phone_call_click". Calls are the
  // #1 conversion path for a contractor site, every tap should be counted.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) { window.jbTrack('phone_call_click', { phone: a.getAttribute('href') }); }
  }, true);

  // Required-field check shared by both handlers below. ui.js (loaded on every
  // page) shows a plain-words message under each missing field; if it ever
  // fails to load, we still stop the send and focus the first gap.
  function jbCheckRequired(form, names) {
    if (window.jbValidate) { return window.jbValidate(form, names); }
    for (var i = 0; i < names.length; i++) {
      var field = form.querySelector('[name="' + names[i] + '"]');
      if (field && !String(field.value || '').trim()) { field.focus(); return false; }
    }
    return true;
  }

  // jbSubmitQuote: the shared handler behind every subpage quote form
  // (onsubmit="return jbSubmitQuote(event)"). Posts to Web3Forms, fires the
  // generate_lead conversion, then swaps the form for its success block.
  // Labelled lead_source, never source: GA4 reserves source for attribution.
  window.jbSubmitQuote = async function (e) {
    e.preventDefault();
    var form = e.target;
    var btn = form.querySelector('.quote-form-submit');
    var successEl = form.querySelector('.quote-form-success');
    var leadSource = form.getAttribute('data-source') || 'subpage_quote_form';

    // We set novalidate on the form so we own the error UX.
    // ui.js writes a message under each missing field; the loop is a fallback.
    var required = ['name', 'phone', 'project', 'zip'];
    if (!jbCheckRequired(form, required)) { return false; }

    var original = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }

    try {
      var res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form)
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || data.success === false) {
        throw new Error(data.message || ('Web3Forms returned ' + res.status));
      }

      var project = form.querySelector('[name="project"]');
      var zip = form.querySelector('[name="zip"]');
      var emailField = form.querySelector('[name="email"]');
      window.jbTrack('generate_lead', {
        service: (project && project.value) || 'unknown',
        zip: (zip && zip.value) || '',
        lead_source: leadSource,
        heard_about: (form.querySelector('[name="heard_about"]') || {}).value || 'not_given',
        has_email: (emailField && emailField.value.trim()) ? 'yes' : 'no',
        value: 1,
        currency: 'USD'
      });

      Array.prototype.forEach.call(form.children, function (el) {
        if (el !== successEl) { el.style.display = 'none'; }
      });
      if (successEl) {
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      console.error('Quote submit failed:', err);
      if (btn) { btn.disabled = false; btn.textContent = original; }
      alert('Something hiccuped sending the form, please call John direct at (512) 587-3914, or text us a quick note. Sorry about that.');
    }
    return false;
  };

  // jbSubmitApplication: the careers form. Deliberately separate from
  // jbSubmitQuote because an applicant is not a sales lead: firing
  // generate_lead here would inflate the conversion count and poison any
  // cost-per-lead maths later. Fires job_application instead.
  window.jbSubmitApplication = async function (e) {
    e.preventDefault();
    var form = e.target;
    var btn = form.querySelector('.quote-form-submit');
    var successEl = form.querySelector('.quote-form-success');

    if (!jbCheckRequired(form, ['name', 'phone'])) { return false; }

    var original = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }

    try {
      var res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form)
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || data.success === false) {
        throw new Error(data.message || ('Web3Forms returned ' + res.status));
      }

      var trade = form.querySelector('[name="trade"]');
      window.jbTrack('job_application', {
        trade: (trade && trade.value) || 'unspecified',
        lead_source: 'careers_form'
      });

      Array.prototype.forEach.call(form.children, function (el) {
        if (el !== successEl) { el.style.display = 'none'; }
      });
      if (successEl) {
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      console.error('Application submit failed:', err);
      if (btn) { btn.disabled = false; btn.textContent = original; }
      alert('Something hiccuped sending that. Email us direct at jbconstructionatx@gmail.com and we will get it. Sorry about that.');
    }
    return false;
  };

  // Auto-track every SMS-link click.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="sms:"]');
    if (a) { window.jbTrack('sms_click', { phone: a.getAttribute('href') }); }
  }, true);
})();
