/* ui.js: small shared interactions, loaded on every page.
 *
 * 1. Field errors. jbValidate(form, names) checks the named required fields,
 *    writes a plain-words message under each empty one, nudges it with a
 *    short shake and focuses the first. Messages clear as soon as the visitor
 *    types. Red is never the only signal: every error is a sentence.
 * 2. Success check. Upgrades the success badges to a drawn check mark and
 *    adds one to success blocks that had none.
 * 3. Gallery placeholders. Photos fade in over a soft shimmer once loaded.
 *
 * Everything here respects the "reduce motion" setting: no shake, no draw,
 * no shimmer, just the end state.
 */
(function () {
  'use strict';

  var ERROR_RED = '#b91c2c';

  var css = [
    /* Field errors */
    '.field-error{display:flex;align-items:flex-start;gap:6px;margin:6px 0 0;font-size:13.5px;font-weight:600;line-height:1.4;color:' + ERROR_RED + ';text-transform:none;letter-spacing:0;text-align:left;animation:jb-err-in .18s cubic-bezier(.2,.7,.3,1) both}',
    '.field-error::before{content:"!";flex:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;margin-top:1px;border-radius:50%;background:' + ERROR_RED + ';color:#fff;font-size:11px;font-weight:800;line-height:1}',
    '[aria-invalid="true"]{border-color:' + ERROR_RED + '!important;scroll-margin-top:120px}',
    '[aria-invalid="true"]:focus,[aria-invalid="true"]:focus-visible{outline:2px solid ' + ERROR_RED + '!important;outline-offset:2px}',
    '.is-shaking{animation:jb-shake .36s cubic-bezier(.36,.07,.19,.97) both}',
    '@keyframes jb-shake{15%{transform:translateX(-5px)}35%{transform:translateX(4px)}55%{transform:translateX(-3px)}75%{transform:translateX(2px)}100%{transform:none}}',
    '@keyframes jb-err-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}',

    /* Success check: the badge pops in, then the tick draws itself */
    '.jb-check-badge{animation:jb-badge-in .42s cubic-bezier(.34,1.4,.64,1) both}',
    '.jb-check-new{display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:var(--accent,#3d7a63);margin-bottom:14px}',
    '.jb-check-badge svg{width:46%;height:46%;overflow:visible}',
    '.jb-check-badge path{fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:30;stroke-dashoffset:30;animation:jb-tick .34s cubic-bezier(.65,0,.35,1) .22s forwards}',
    '@keyframes jb-badge-in{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}',
    '@keyframes jb-tick{to{stroke-dashoffset:0}}',

    /* Gallery placeholders: a slow sheen while the photo loads, then a fade */
    '.jb-img-wait{background-color:#e3e7ea;background-image:linear-gradient(100deg,rgba(247,246,243,0) 30%,rgba(247,246,243,0.022) 32.86%,rgba(247,246,243,0.093) 35.71%,rgba(247,246,243,0.208) 38.57%,rgba(247,246,243,0.342) 41.43%,rgba(247,246,243,0.457) 44.29%,rgba(247,246,243,0.528) 47.14%,rgba(247,246,243,0.55) 50%,rgba(247,246,243,0.528) 52.86%,rgba(247,246,243,0.457) 55.71%,rgba(247,246,243,0.342) 58.57%,rgba(247,246,243,0.208) 61.43%,rgba(247,246,243,0.093) 64.29%,rgba(247,246,243,0.022) 67.14%,rgba(247,246,243,0) 70%);background-size:250% 100%;background-repeat:no-repeat;animation:jb-sheen 1.4s cubic-bezier(.42,0,.58,1) infinite}',
    '.jb-img-wait img{opacity:0}',
    '.jb-img-fade img{transition:opacity .45s cubic-bezier(.2,.7,.3,1),transform .6s ease}',
    '@keyframes jb-sheen{from{background-position:120% 0}to{background-position:-20% 0}}',

    '@media (prefers-reduced-motion:reduce){.field-error,.is-shaking,.jb-check-badge,.jb-img-wait{animation:none}.jb-check-badge path{animation:none;stroke-dashoffset:0}.jb-img-fade img{transition:none}}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'jb-ui-css';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  /* ---------- 1. Field errors ---------- */

  var MESSAGES = {
    name: 'Add your name so John knows who he\u2019s talking to.',
    phone: 'Add a phone number so John can call or text you back.',
    project: 'Pick what we\u2019re building.',
    zip: 'Add the project ZIP so John knows where the job is.',
    email: 'Add your email so we know where to send it.',
    street: 'Add your street address so the seeds can find you.',
    city: 'Add your city.'
  };
  var BAD_EMAIL = 'That email looks off. Check it for a typo.';
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var uid = 0;

  function clearError(field) {
    if (field.getAttribute('aria-invalid') !== 'true') return;
    field.removeAttribute('aria-invalid');
    var id = field.getAttribute('data-err-id');
    var msg = id && document.getElementById(id);
    if (msg) msg.remove();
    var described = (field.getAttribute('aria-describedby') || '')
      .split(' ').filter(function (t) { return t && t !== id; }).join(' ');
    if (described) field.setAttribute('aria-describedby', described);
    else field.removeAttribute('aria-describedby');
  }

  function shake(el) {
    el.classList.remove('is-shaking');
    void el.offsetWidth; // restart the animation on a repeat submit
    el.classList.add('is-shaking');
    el.addEventListener('animationend', function done() {
      el.classList.remove('is-shaking');
      el.removeEventListener('animationend', done);
    });
  }

  // Show one error under one field. Safe to call again on the same field.
  window.jbFieldError = function (field, message) {
    clearError(field);
    var msg = document.createElement('p');
    msg.className = 'field-error';
    msg.id = (field.id || 'jb-field-' + (++uid)) + '-err';
    msg.textContent = message;
    field.insertAdjacentElement('afterend', msg);
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('data-err-id', msg.id);
    var described = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', described ? described + ' ' + msg.id : msg.id);
    shake(field);
    if (!field.__jbClears) {
      field.__jbClears = true;
      var clear = function () { clearError(field); };
      field.addEventListener('input', clear);
      field.addEventListener('change', clear);
    }
  };

  // Check the named fields, flag every one that is missing, focus the first.
  // Returns true when the form is good to send.
  window.jbValidate = function (form, names) {
    var first = null;
    names.forEach(function (name) {
      var field = form.querySelector('[name="' + name + '"]');
      if (!field) return;
      var value = String(field.value || '').trim();
      var message = null;
      if (!value) message = field.getAttribute('data-error') || MESSAGES[name] || 'This one\u2019s needed.';
      else if (name === 'email' && !EMAIL_RE.test(value)) message = BAD_EMAIL;
      if (message) {
        window.jbFieldError(field, message);
        if (!first) first = field;
      } else {
        clearError(field);
      }
    });
    if (first) first.focus();
    return !first;
  };

  /* ---------- 2. Success check ---------- */

  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function upgradeChecks(root) {
    // Existing badges keep their own size and color; they only get the drawn tick.
    root.querySelectorAll('.hero-form-success-icon, .jb-popup-success-icon').forEach(function (el) {
      if (el.querySelector('svg')) return;
      el.classList.add('jb-check-badge');
      el.innerHTML = TICK;
    });
    // Success blocks that had no badge get one.
    root.querySelectorAll('.quote-form-success').forEach(function (el) {
      if (el.querySelector('.jb-check-badge')) return;
      var badge = document.createElement('div');
      badge.className = 'jb-check-badge jb-check-new';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = TICK;
      el.insertBefore(badge, el.firstChild);
    });
  }

  /* ---------- 3. Gallery placeholders ---------- */

  function watchImages(root) {
    root.querySelectorAll('.gallery-item img').forEach(function (img) {
      var box = img.parentElement;
      if (img.complete && img.naturalWidth) return; // already here, nothing to reveal
      box.classList.add('jb-img-wait', 'jb-img-fade');
      var done = function () { box.classList.remove('jb-img-wait'); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function init() {
    upgradeChecks(document);
    watchImages(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
