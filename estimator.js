/* JB Contracting ATX: ballpark cost estimator.
   Drop <div data-jb-estimator></div> on a page (optionally data-projects="deck"
   to show one project) and this script builds it.

   Every rate below is copied from our own 2026 cost guides. If a guide's
   prices change, change them here too, or the estimator and the guide will
   disagree:
     Decks   blog-deck-cost-austin.html          per sq ft, installed
     Fences  blog-cedar-fence-cost-austin.html   per linear ft, 6 ft cedar, installed
     Patios  blog-concrete-patio-cost-austin.html per sq ft, installed
   Each range times the guide's example size gives the guide's example total
   (300 sq ft deck, 200 ft fence, 400 sq ft patio), so the two always agree. */
(function () {
  'use strict';

  var PROJECTS = {
    deck: {
      label: 'Deck', noun: 'deck', unit: 'sq ft', unitLong: 'square feet',
      min: 100, max: 600, step: 10, start: 300, shape: 'area',
      guide: '/blog-deck-cost-austin.html', guideName: 'deck cost guide',
      service: 'deck', formMatch: 'Deck',
      materials: [
        { id: 'pine', name: 'Pressure-treated pine', lo: 30, hi: 45 },
        { id: 'cedar', name: 'Cedar', lo: 50, hi: 75 },
        { id: 'composite', name: 'Composite or PVC', lo: 60, hi: 100 }
      ],
      start_mat: 'cedar'
    },
    fence: {
      label: 'Fence', noun: 'fence', unit: 'ft', unitLong: 'feet of 6 ft cedar fence',
      min: 50, max: 400, step: 10, start: 200, shape: 'line',
      guide: '/blog-cedar-fence-cost-austin.html', guideName: 'cedar fence cost guide',
      service: 'fence', formMatch: 'Fence',
      materials: [
        { id: 'sbs', name: 'Side-by-side', lo: 32, hi: 48 },
        { id: 'bob', name: 'Board-on-board', lo: 38, hi: 55 },
        { id: 'shadow', name: 'Shadow-box', lo: 40, hi: 58 },
        { id: 'horiz', name: 'Horizontal', lo: 48, hi: 72 }
      ],
      start_mat: 'bob',
      /* Guide: under 100 ft usually rises 10 to 20 percent; 300+ ft often drops 5 to 10 percent. */
      adjust: function (n) {
        if (n < 100) return { lo: 1.10, hi: 1.20, why: 'Runs under 100 ft usually cost 10 to 20 percent more per foot, and that is included.' };
        if (n >= 300) return { lo: 0.90, hi: 0.95, why: 'Runs of 300 ft or more often cost 5 to 10 percent less per foot, and that is included.' };
      }
    },
    patio: {
      label: 'Concrete patio', noun: 'patio', unit: 'sq ft', unitLong: 'square feet',
      min: 100, max: 800, step: 10, start: 400, shape: 'slab',
      guide: '/blog-concrete-patio-cost-austin.html', guideName: 'concrete patio cost guide',
      service: 'hardscape', formMatch: 'Hardscape',
      materials: [
        { id: 'broom', name: 'Broom finish', lo: 8, hi: 15 },
        { id: 'stained', name: 'Stained', lo: 13, hi: 20 },
        { id: 'stamped', name: 'Stamped', lo: 15, hi: 25 },
        { id: 'stampstain', name: 'Stamped and stained', lo: 18, hi: 30 }
      ],
      start_mat: 'stamped',
      /* Guide: under 200 sq ft often rises 15 to 25 percent; 600+ drops slightly (no figure, so not applied). */
      adjust: function (n) {
        if (n < 200) return { lo: 1.15, hi: 1.25, why: 'Patios under 200 sq ft often cost 15 to 25 percent more per foot, and that is included.' };
        if (n >= 600) return { lo: 1, hi: 1, why: 'Patios this size often come in a little lower per foot than shown.' };
      }
    }
  };

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CSS = [
    '.est{--est-ink:var(--navy,#16293d);--est-soft:var(--slate-soft,#5b6b7c);--est-line:var(--line,#e4e2dd);--est-accent:var(--accent,#3d7a63);',
    'display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,0.95fr);gap:40px;align-items:start;color:var(--est-ink);text-align:left}',
    '.est-tabs{display:flex;flex-wrap:wrap;gap:8px;border:0;padding:0;margin:0 0 28px}',
    '.est-tabs legend,.est-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.est-tab{position:relative;cursor:pointer}',
    '.est-tab input,.est-row input{position:absolute;opacity:0;pointer-events:none}',
    '.est-tab span{display:inline-block;padding:10px 18px;border:1px solid var(--est-line);border-radius:999px;font-size:15px;font-weight:600;white-space:nowrap;background:#fff;transition:background-color .2s,border-color .2s,color .2s}',
    '.est-tab:hover span{border-color:var(--est-ink)}',
    '.est-tab input:checked+span{background:var(--est-ink);border-color:var(--est-ink);color:#fff}',
    '.est-tab input:focus-visible+span,.est-row:has(input:focus-visible){outline:2px solid var(--est-accent);outline-offset:2px}',
    '.est-size{margin-bottom:28px}',
    '.est-size-top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:10px}',
    '.est-size label{font-size:15px;font-weight:600}',
    '.est-size output{font-size:15px;color:var(--est-soft);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.est-size output b{color:var(--est-ink);font-size:17px}',
    '.est-size input[type=range]{width:100%;margin:0;height:28px;accent-color:var(--est-accent);cursor:pointer}',
    '.est-size input[type=range]:focus-visible{outline:2px solid var(--est-accent);outline-offset:4px;border-radius:4px}',
    '.est-ends{display:flex;justify-content:space-between;font-size:13px;color:var(--est-soft);font-variant-numeric:tabular-nums}',
    '.est-total{margin:0 0 6px;font-family:Bitter,Georgia,serif;font-weight:700;font-size:clamp(30px,10cqi,52px);line-height:1.08;letter-spacing:-0.01em;font-variant-numeric:tabular-nums}',
    '.est-total span{white-space:nowrap}',
    '.est-total-sub{margin:0 0 24px;font-size:15px;color:var(--est-soft)}',
    '.est-adj{margin:-14px 0 22px;font-size:14px;color:var(--est-ink);padding-left:12px;border-left:2px solid var(--gold,#c9a227)}',
    '.est-rows{display:grid;gap:4px;margin:0 0 20px;padding:0;border:0}',
    '.est-row{display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr) auto;align-items:center;gap:14px;padding:9px 10px;margin:0 -10px;border-radius:9px;cursor:pointer;transition:background-color .2s}',
    '.est-row:hover{background:rgba(22,41,61,0.04)}',
    '.est-row-name{font-size:15px;font-weight:500;line-height:1.25}',
    '.est-row input:checked~.est-row-name{font-weight:700}',
    '.est-track{position:relative;height:10px}',
    '.est-track::before{content:"";position:absolute;left:0;right:0;top:4px;height:2px;background:var(--est-line);border-radius:2px}',
    '.est-bar{position:absolute;top:0;height:10px;border-radius:4px;background:var(--fog,#b9c3cc);transition:left .35s cubic-bezier(.25,.8,.25,1),width .35s cubic-bezier(.25,.8,.25,1),background-color .2s}',
    '.est-row input:checked~.est-track .est-bar{background:var(--est-accent)}',
    '.est-row-val{font-size:14px;color:var(--est-soft);font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right;min-width:9.6em}',
    '.est-row input:checked~.est-row-val{color:var(--est-ink);font-weight:600}',
    '.est-note{font-size:14px;line-height:1.55;color:var(--est-soft);margin:0 0 22px;max-width:36em}',
    '.est-note a{color:var(--est-ink);font-weight:600;text-decoration:underline;text-underline-offset:3px}',
    '.est-budget{font-size:15px;line-height:1.55;color:var(--est-ink);margin:0 0 22px;max-width:36em;padding:14px 16px;background:rgba(201,162,39,0.10);border-radius:10px}',
    '.est-budget strong{font-weight:700}',
    '.est-ctas{display:flex;flex-wrap:wrap;gap:12px}',
    '.est-ctas .btn{white-space:nowrap}',
    '.est-plan{margin:0;background:var(--paper,#f7f6f3);border:1px solid var(--est-line);border-radius:16px;padding:20px 20px 14px;position:sticky;top:110px}',
    '.est-plan svg{display:block;width:100%;height:auto}',
    '.est-plan figcaption{font-size:13px;color:var(--est-soft);margin-top:8px}',
    '.est-plan .p-house{fill:rgba(22,41,61,0.07);stroke:var(--est-ink);stroke-width:1.5}',
    '.est-plan .p-house-t{font:600 11px Archivo,system-ui,sans-serif;letter-spacing:.14em;fill:var(--est-soft)}',
    '.est-plan .p-shape{fill:rgba(61,122,99,0.12);stroke:var(--est-accent);stroke-width:2;transition:all .35s cubic-bezier(.25,.8,.25,1)}',
    '.est-plan .p-fine{stroke:rgba(61,122,99,0.35);stroke-width:1}',
    '.est-plan .p-yard{fill:rgba(61,122,99,0.05);stroke:none}',
    '.est-plan .p-fence{fill:none;stroke:var(--est-accent);stroke-width:3;stroke-linejoin:round}',
    '.est-plan .p-post{fill:var(--est-ink)}',
    '.est-plan .p-dim{stroke:var(--est-soft);stroke-width:1}',
    '.est-plan .p-dim-t{font:600 12px Archivo,system-ui,sans-serif;fill:var(--est-ink);font-variant-numeric:tabular-nums;paint-order:stroke;stroke:var(--paper,#f7f6f3);stroke-width:4px;stroke-linejoin:round}',
    '[data-jb-estimator]{container-type:inline-size}',
    /* Keep each drag frame's layout and paint inside the parts that change. */
    '.est-total,.est-total-sub,.est-rows,.est-svg,.est-size-top{contain:layout paint}',
    '@container (max-width:820px){.est{grid-template-columns:minmax(0,1fr);gap:28px}.est-plan{position:static;order:-1}}',
    '@container (max-width:460px){.est-row{grid-template-columns:minmax(0,1fr) auto;row-gap:6px}.est-track{grid-column:1/-1;grid-row:2}.est-row-val{min-width:0}.est-tab span{padding:9px 14px}}',
    '.est-dragging .est-bar{transition:none}',
    '@media (prefers-reduced-motion:reduce){.est-bar,.est-plan .p-shape,.est-tab span{transition:none}}'
  ].join('\n');

  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function round100(n) { return Math.round(n / 100) * 100; }
  function range(p, m, size) {
    var a = (p.adjust && p.adjust(size)) || { lo: 1, hi: 1 };
    return [round100(m.lo * a.lo * size), round100(m.hi * a.hi * size)];
  }

  /* A rough 4:3 footprint so "300 sq ft" reads as "about 15 x 20 ft". */
  function dims(area) {
    var d = Math.max(4, Math.round(Math.sqrt(area * 3 / 4)));
    return [Math.round(area / d), d];
  }

  function svgPlan(p, size) {
    var W = 320, H = 230, s, out = [];
    out.push('<rect class="p-house" x="20" y="10" width="280" height="34" rx="3"/>');
    out.push('<text class="p-house-t" x="160" y="31" text-anchor="middle">HOUSE</text>');
    if (p.shape === 'line') {
      var back = Math.round(size * 0.4), side = Math.round((size - back) / 2);
      s = Math.min(260 / 160, 160 / 120);
      var w = back * s, h = side * s, x0 = 160 - w / 2, y0 = 44, y1 = y0 + h;
      out.push('<rect class="p-yard" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '"/>');
      out.push('<path class="p-fence p-shape-line" d="M' + x0 + ' ' + y0 + ' V' + y1 + ' H' + (x0 + w) + ' V' + y0 + '"/>');
      var segs = [[x0, y0, x0, y1, side], [x0, y1, x0 + w, y1, back], [x0 + w, y1, x0 + w, y0, side]];
      segs.forEach(function (g) {
        var n = Math.max(1, Math.round(g[4] / 8));
        for (var i = 0; i <= n; i++) {
          var px = g[0] + (g[2] - g[0]) * i / n, py = g[1] + (g[3] - g[1]) * i / n;
          out.push('<circle class="p-post" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="2.2"/>');
        }
      });
      out.push('<text class="p-dim-t" x="160" y="' + Math.min(H - 6, y1 + 18) + '" text-anchor="middle">' + back + ' ft</text>');
      out.push('<text class="p-dim-t" x="' + (x0 - 6) + '" y="' + (y0 + h / 2 + 4) + '" text-anchor="end">' + side + ' ft</text>');
      out.push('<text class="p-dim-t" x="' + (x0 + w + 6) + '" y="' + (y0 + h / 2 + 4) + '">' + side + ' ft</text>');
    } else {
      var dm = dims(size), wft = dm[0], dft = dm[1];
      var maxd = dims(p.max);
      s = Math.min(250 / maxd[0], 150 / maxd[1]);
      var rw = wft * s, rh = dft * s, rx = 160 - rw / 2, ry = 44;
      out.push('<rect class="p-shape" x="' + rx.toFixed(1) + '" y="' + ry + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '"/>');
      if (p.shape === 'area') {
        /* deck boards run parallel to the house */
        for (var by = ry + 0.9 * s; by < ry + rh - 0.5; by += 0.9 * s) {
          out.push('<line class="p-fine" x1="' + (rx + 1).toFixed(1) + '" x2="' + (rx + rw - 1).toFixed(1) + '" y1="' + by.toFixed(1) + '" y2="' + by.toFixed(1) + '"/>');
        }
      } else {
        for (var jx = 1; jx < Math.ceil(wft / 10); jx++) {
          var X = rx + rw * jx / Math.ceil(wft / 10);
          out.push('<line class="p-fine" x1="' + X.toFixed(1) + '" x2="' + X.toFixed(1) + '" y1="' + ry + '" y2="' + (ry + rh).toFixed(1) + '"/>');
        }
        for (var jy = 1; jy < Math.ceil(dft / 10); jy++) {
          var Y = ry + rh * jy / Math.ceil(dft / 10);
          out.push('<line class="p-fine" x1="' + rx.toFixed(1) + '" x2="' + (rx + rw).toFixed(1) + '" y1="' + Y.toFixed(1) + '" y2="' + Y.toFixed(1) + '"/>');
        }
      }
      var yb = ry + rh + 16;
      out.push('<path class="p-dim" d="M' + rx.toFixed(1) + ' ' + (yb - 4) + ' v8 M' + (rx + rw).toFixed(1) + ' ' + (yb - 4) + ' v8 M' + rx.toFixed(1) + ' ' + yb + ' H' + (rx + rw).toFixed(1) + '"/>');
      out.push('<text class="p-dim-t" x="160" y="' + (yb + 4) + '" text-anchor="middle">' + wft + ' ft</text>');
      var xr = rx + rw + 14;
      out.push('<path class="p-dim" d="M' + (xr - 4) + ' ' + ry + ' h8 M' + (xr - 4) + ' ' + (ry + rh).toFixed(1) + ' h8 M' + xr + ' ' + ry + ' V' + (ry + rh).toFixed(1) + '"/>');
      out.push('<text class="p-dim-t" x="' + (xr + 8) + '" y="' + (ry + rh / 2 + 4).toFixed(1) + '">' + dft + ' ft</text>');
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-hidden="true">' + out.join('') + '</svg>';
  }

  function build(root, n) {
    var ids = (root.getAttribute('data-projects') || 'deck,fence,patio').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return PROJECTS[x]; });
    if (!ids.length) return;
    var st = { p: ids[0], size: {}, mat: {} };
    ids.forEach(function (k) { st.size[k] = PROJECTS[k].start; st.mat[k] = PROJECTS[k].start_mat; });
    var quoteHref = root.getAttribute('data-quote') || (document.getElementById('hero-quote-form') ? '#hero-quote-form' : '#quote');
    var uid = 'est' + n;

    var tabs = ids.length > 1 ? '<fieldset class="est-tabs"><legend>Project</legend>' + ids.map(function (k) {
      return '<label class="est-tab"><input type="radio" name="' + uid + '-p" value="' + k + '"' + (k === st.p ? ' checked' : '') + '><span>' + PROJECTS[k].label + '</span></label>';
    }).join('') + '</fieldset>' : '';

    root.innerHTML =
      '<div class="est">' +
        '<div class="est-main">' + tabs +
          '<div class="est-size"><div class="est-size-top"><label for="' + uid + '-s"></label><output for="' + uid + '-s"></output></div>' +
            '<input type="range" id="' + uid + '-s"><div class="est-ends" aria-hidden="true"><span></span><span></span></div></div>' +
          '<p class="est-total" aria-hidden="true"><span></span> to <span></span></p><p class="est-total-sub" aria-hidden="true"></p><p class="est-adj" hidden></p>' +
          '<p class="est-sr" aria-live="polite"></p>' +
          '<fieldset class="est-rows"><legend class="est-sr">Material</legend></fieldset>' +
          '<p class="est-note"></p>' +
          '<p class="est-budget"><strong>Over your budget?</strong> Call John anyway. He&rsquo;s helped plenty of families land on a version that fits, like a smaller size or a different material. And if the cheaper option is right for your yard, he&rsquo;ll tell you.</p>' +
          '<div class="est-ctas"><a class="btn btn-primary est-go" href="' + quoteHref + '">Get my free quote</a><a class="btn btn-outline-navy est-plan-link" href="/project-designer.html">Plan it in detail</a></div>' +
        '</div>' +
        '<figure class="est-plan"><div class="est-svg"></div><figcaption></figcaption></figure>' +
      '</div>';

    var q = function (sel) { return root.querySelector(sel); };
    var slider = q('input[type=range]'), out = q('output'), lab = q('.est-size label');
    var total = q('.est-total'), tA = total.children[0], tB = total.children[1], sub = q('.est-total-sub'), live = q('[aria-live]');
    var adj = q('.est-adj'), rows = q('.est-rows'), note = q('.est-note'), svg = q('.est-svg'), cap = q('figcaption');
    var shown = null, anim = 0, rowEls = [], lastSvg = '';

    function setPair(r) {
      var a = money(r[0]), b = money(r[1]);
      if (tA.textContent !== a) tA.textContent = a;
      if (tB.textContent !== b) tB.textContent = b;
    }

    function cur() { var p = PROJECTS[st.p]; return { p: p, size: st.size[st.p], m: p.materials.filter(function (m) { return m.id === st.mat[st.p]; })[0] }; }

    function drawTotal(target) {
      cancelAnimationFrame(anim);
      if (reduce || !shown) { shown = target; setPair(target); return; }
      var from = shown.slice(), t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / 200), e = 1 - Math.pow(1 - k, 3);
        shown = [from[0] + (target[0] - from[0]) * e, from[1] + (target[1] - from[1]) * e];
        setPair([round100(shown[0]), round100(shown[1])]);
        if (k < 1) anim = requestAnimationFrame(step); else shown = target;
      })(t0);
    }

    function renderRows() {
      var p = PROJECTS[st.p];
      rows.innerHTML = '<legend class="est-sr">Material</legend>' + p.materials.map(function (m) {
        return '<label class="est-row"><input type="radio" name="' + uid + '-m" value="' + m.id + '"' + (m.id === st.mat[st.p] ? ' checked' : '') + '>' +
          '<span class="est-row-name">' + m.name + '</span><span class="est-track" aria-hidden="true"><span class="est-bar"></span></span><span class="est-row-val"></span></label>';
      }).join('');
      rowEls = Array.prototype.map.call(rows.querySelectorAll('.est-row'), function (row) {
        return { bar: row.querySelector('.est-bar'), val: row.querySelector('.est-row-val') };
      });
    }

    function setupProject() {
      var p = PROJECTS[st.p];
      slider.min = p.min; slider.max = p.max; slider.step = p.step; slider.value = st.size[st.p];
      lab.textContent = p.shape === 'line' ? 'How much fence' : 'How big';
      var ends = root.querySelectorAll('.est-ends span');
      ends[0].textContent = p.min + ' ' + p.unit; ends[1].textContent = p.max + ' ' + p.unit;
      note.innerHTML = 'A ballpark from the installed prices in our <a href="' + p.guide + '">' + p.guideName + '</a>, not a quote. ' +
        'Slopes, tear-out, permits and tight access move the number. John measures for free and writes the real one.';
      root.querySelector('.est-plan-link').href = '/project-designer.html?service=' + p.service;
      shown = null;
      renderRows();
      update(true);
    }

    function update(full) {
      var c = cur(), p = c.p, size = c.size;
      var axisMax = Math.max.apply(null, p.materials.map(function (m) { return range(p, m, p.max)[1]; }));
      rowEls.forEach(function (row, i) {
        var m = p.materials[i], r = range(p, m, size);
        row.bar.style.left = (r[0] / axisMax * 100) + '%';
        row.bar.style.width = ((r[1] - r[0]) / axisMax * 100) + '%';
        row.val.textContent = money(r[0]) + ' to ' + money(r[1]);
      });
      var r = range(p, c.m, size);
      if (full === 'drag') { cancelAnimationFrame(anim); shown = r; setPair(r); } else drawTotal(r);
      var shape = 'about ' + size + ' sq ft (' + dims(size).join(' x ') + ' ft)';
      out.innerHTML = '<b>' + size + '</b> ' + p.unit;
      slider.setAttribute('aria-valuetext', size + ' ' + p.unitLong);
      sub.textContent = p.shape === 'line' ? c.m.name + ', ' + size + ' ft of 6 ft cedar fence' : c.m.name + ' ' + p.noun + ', ' + shape;
      var a = p.adjust && p.adjust(size);
      adj.hidden = !a; adj.textContent = a ? a.why : '';
      var svgNext = svgPlan(p, size);
      if (svgNext !== lastSvg) { svg.innerHTML = svgNext; lastSvg = svgNext; }
      cap.textContent = p.shape === 'line' ? 'Drawn as two sides and the back of a yard, with a post about every 8 ft.' :
        'Top view, drawn to scale against the house.';
      if (full !== 'drag') live.textContent = c.m.name + ' ' + p.noun + ', ' + size + ' ' + p.unitLong + ': ' + money(r[0]) + ' to ' + money(r[1]) + '.';
    }

    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === uid + '-p') { st.p = t.value; setupProject(); }
      else if (t.name === uid + '-m') { st.mat[st.p] = t.value; update(); }
      else if (t === slider) { update(); }
    });
    var queued = 0, lastDraw = 0;
    slider.addEventListener('input', function () {
      st.size[st.p] = +slider.value;
      root.classList.add('est-dragging');
      /* At most one redraw per ~30 ms while dragging: smooth to the eye, and it
         leaves every other frame free so slow phones stay above 24 fps. */
      if (queued) return;
      var wait = Math.max(0, 30 - (performance.now() - lastDraw));
      queued = setTimeout(function () {
        requestAnimationFrame(function () { queued = 0; lastDraw = performance.now(); update('drag'); });
      }, wait);
    });
    slider.addEventListener('change', function () { root.classList.remove('est-dragging'); });
    slider.addEventListener('pointerup', function () { root.classList.remove('est-dragging'); });
    slider.addEventListener('blur', function () { root.classList.remove('est-dragging'); });

    /* Carry the ballpark into the quote form, so John sees what they priced. */
    q('.est-go').addEventListener('click', function () {
      var c = cur(), href = this.getAttribute('href');
      var target = href.charAt(0) === '#' ? document.querySelector(href) : null;
      var form = target && (target.tagName === 'FORM' ? target : target.querySelector('form'));
      if (!form) return;
      var sel = form.querySelector('select[name=project]');
      if (sel) for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text.indexOf(c.p.formMatch) === 0) { sel.selectedIndex = i; break; }
      }
      var notes = form.querySelector('textarea[name=notes]');
      if (notes && !notes.value.trim()) {
        var r = range(c.p, c.m, c.size);
        notes.value = 'From the estimator: ' + c.m.name.toLowerCase() + ' ' + c.p.noun + ', about ' + c.size + ' ' + c.p.unit + ' (' + money(r[0]) + ' to ' + money(r[1]) + ').';
      }
      if (window.jbTrack) window.jbTrack('estimator_quote_click', { project: st.p, material: c.m.id, size: c.size });
    });

    setupProject();
  }

  function init() {
    var els = document.querySelectorAll('[data-jb-estimator]');
    if (!els.length) return;
    if (!document.getElementById('jb-est-css')) {
      var st = document.createElement('style'); st.id = 'jb-est-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    for (var i = 0; i < els.length; i++) build(els[i], i);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
