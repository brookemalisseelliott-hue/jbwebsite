/* Interactive blueprints (see blueprint.css).
   Markup: a [data-bp] wrapper holding one or more .bp-panel, each with a
   .build-figure (the SVG) and a .build-list of <li data-part="n">. Optional
   .bp-tabs with buttons whose aria-controls names a panel.
   Hover previews a part, a tap or Enter pins it, and the part's description
   shows under the drawing. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canDraw = 'IntersectionObserver' in window && !reduce;

  function initPanel(panel) {
    var fig = panel.querySelector('.build-figure');
    var list = panel.querySelector('.build-list');
    if (!fig || !list) return;
    var items = Array.prototype.slice.call(list.querySelectorAll('li[data-part]'));
    var detail = panel.querySelector('.bp-detail');
    var pinned = null;
    var hint = detail ? detail.innerHTML : '';

    function describe(n) {
      if (!detail) return;
      var li = list.querySelector('li[data-part="' + n + '"]');
      if (!li) { detail.innerHTML = hint; return; }
      var t = li.querySelector('strong');
      var title = t ? t.textContent : '';
      var rest = li.textContent.replace(title, '').replace(/^\s*\d+\s*/, '').trim();
      detail.innerHTML = '<strong>' + n + '. ' + title + '.</strong> ' + rest;
    }
    function show(n) {
      if (n) fig.setAttribute('data-active', n); else fig.removeAttribute('data-active');
      items.forEach(function (li) {
        var on = li.getAttribute('data-part') === n;
        li.classList.toggle('is-active', on && n === pinned);
      });
    }
    function pin(n) {
      pinned = (pinned === n) ? null : n;
      items.forEach(function (li) {
        var b = li.querySelector('.bp-num');
        if (b) b.setAttribute('aria-pressed', li.getAttribute('data-part') === pinned ? 'true' : 'false');
      });
      show(pinned);
      if (pinned) describe(pinned); else if (detail) detail.innerHTML = hint;
    }

    items.forEach(function (li) {
      var n = li.getAttribute('data-part');
      li.addEventListener('mouseenter', function () { show(n); describe(n); });
      li.addEventListener('mouseleave', function () { show(pinned); if (pinned) describe(pinned); else if (detail) detail.innerHTML = hint; });
      li.addEventListener('click', function (e) { if (!e.target.closest('a')) pin(n); });
    });
    Array.prototype.forEach.call(fig.querySelectorAll('.cw-call'), function (g) {
      g.addEventListener('click', function () {
        pin(g.getAttribute('data-part'));
        /* On a phone the list sits below; the description under the drawing already says it. */
      });
    });
  }

  function draw(fig) { if (fig && fig.classList.contains('armed')) fig.classList.add('in'); }

  function init(root) {
    var panels = Array.prototype.slice.call(root.querySelectorAll('.bp-panel'));
    if (!panels.length) panels = [root];
    panels.forEach(initPanel);
    var figs = root.querySelectorAll('.build-figure');
    var seen = false;
    if (canDraw) {
      Array.prototype.forEach.call(figs, function (f) { f.classList.add('armed'); });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          seen = true;
          draw(e.target);
          io.unobserve(e.target);
        });
      }, { threshold: 0.3 });
      Array.prototype.forEach.call(figs, function (f) { io.observe(f); });
    }

    var tabs = Array.prototype.slice.call(root.querySelectorAll('.bp-tab'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (!p) return;
        p.hidden = !on;
        p.classList.toggle('is-showing', on && !reduce);
        if (on && seen) draw(p.querySelector('.build-figure'));
      });
      if (focus) tab.focus();
      if (window.jbTrack) window.jbTrack('blueprint_tab', { tab: tab.getAttribute('data-bp-name') || tab.textContent.trim() });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key, j = null;
        if (k === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = tabs.length - 1;
        if (j === null) return;
        e.preventDefault();
        select(tabs[j], true);
      });
    });
  }

  function start() { Array.prototype.forEach.call(document.querySelectorAll('[data-bp]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
