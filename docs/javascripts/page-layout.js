/* page_layout を指定したページの動き（scripts/layout_hook.py・stylesheets/page-layout.css と組）。
   1. 上の目次バー: 現在の節の表示と、見出しの一覧「目次 ▾」
   2. 集中モード: 帯を消す
   3. figure 型: 表の行に合わせて、左に固定した図を動かし、機器を枠で囲む
   4. procedure 型: 番号を押すと「今の手順」に印を付ける（保存しない）
   JS が無くても、目次・図・手順はすべて読める。instant navigation のたびに document$ で配線し直す。 */
(function () {
  'use strict';
  var off = null; // 前のページの後始末
  var mark = null; // 「今ここ」の印 { path, n }。目次で移動すると本文が作り直されるので、同じページにいる間だけ覚える

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text) { e.textContent = text; }
    return e;
  }

  function bar(root, on) {
    var list = root.querySelector('.ei-bar__list');
    var more = root.querySelector('.ei-bar__more');
    var label = more.querySelector('summary > span');
    var menu = more.querySelector('.ei-bar__menu');
    var items = Array.prototype.slice.call(list.children);
    function target(a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); }
    var heads = items.map(function (li) { return target(li.firstElementChild); });
    var links = Array.prototype.slice.call(menu.querySelectorAll('a')); // 大きな見出しと小見出し（本文の順）
    var spots = links.map(target);
    var current = -1;
    var here = -1; // links の中で、いま読んでいる見出し
    var phone = window.matchMedia('(max-width: 44.9em)');
    var portal = document.getElementById('ei-portal-toggle');

    function fit() {
      // 入りきらない節は後ろから隠す（全部の見出しは「目次 ▾」にある）。スマホ幅では全部隠し、「今の節 ▾」だけにする
      items.forEach(function (li) { li.hidden = phone.matches; });
      for (var i = items.length - 1; i >= 0 && list.scrollWidth > list.clientWidth; i--) { items[i].hidden = true; }
      paint();
    }
    function paint() {
      var inMenu = current >= 0 && items[current].hidden;
      label.textContent = inMenu ? items[current].textContent.trim() : '目次';
      more.classList.toggle('is-current', inMenu);
      function set(a, v) { if (v) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); } }
      items.forEach(function (li, i) {
        li.firstElementChild.classList.toggle('is-done', i < current);
        set(li.firstElementChild, i === current);
      });
      links.forEach(function (a, i) { set(a, i === here); });
    }
    function last(list, line) {
      var n = 0;
      list.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= line) { n = i; } });
      return n;
    }
    function spy() {
      var line = root.getBoundingClientRect().bottom + 40;
      var end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      var n = end ? items.length - 1 : last(heads, line);
      var m = end ? links.length - 1 : last(spots, line);
      if (n === current && m === here) { return; }
      var moved = n !== current;
      current = n;
      here = m;
      // 「目次 ▾」が節の名前に変わると幅が変わるので、入る数を測り直す
      if (moved && (items[n].hidden || more.classList.contains('is-current'))) { fit(); } else { paint(); }
    }
    // 開いたら、いま読んでいる見出しが見える位置まで一覧を送る
    on(more, 'toggle', function () {
      if (!more.open) { return; }
      menu.style.maxHeight = (window.innerHeight - menu.getBoundingClientRect().top - 8) + 'px'; // 下の端を画面内に収める
      var a = links[here];
      if (a) { menu.scrollTop += a.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 2; }
    });
    on(window, 'scroll', spy, { passive: true });
    var ro = new ResizeObserver(fit);
    ro.observe(root);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { if (root.isConnected) { fit(); } }); }

    // 開いたメニューは、外側・Esc・項目を押したら閉じる
    on(document, 'click', function (e) {
      root.querySelectorAll('details[open]').forEach(function (d) {
        if (!d.contains(e.target) || e.target.closest('a')) { d.open = false; }
      });
      if (!e.target.closest('#ei-portal-toggle, .ei-bar__portal, [data-md-component="announce"]')) { portal.checked = false; }
    });
    on(document, 'keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      root.querySelectorAll('details[open]').forEach(function (d) { d.open = false; d.firstElementChild.focus(); });
      if (portal.checked) { portal.checked = false; portal.focus(); }
    });
    spy();
    return function () { ro.disconnect(); };
  }

  function focusMode(root, on) {
    var start = root.querySelector('.ei-bar__focus');
    var end = document.querySelector('.ei-focus-end');
    function set(v) {
      // 帯の高さが変わっても、読んでいる場所を動かさない
      var line = root.getBoundingClientRect().bottom;
      var list = Array.prototype.slice.call(document.querySelectorAll('.ei-page h1, .ei-page h2, .ei-page h3, .ei-page p, .ei-page li, .ei-page tr'));
      var mark = list.find(function (n) { return n.getBoundingClientRect().top >= line; });
      var y = mark && mark.getBoundingClientRect().top;
      document.body.classList.toggle('ei-focus', v);
      document.getElementById('ei-portal-toggle').checked = false;
      if (mark) { window.scrollBy({ top: mark.getBoundingClientRect().top - y, behavior: 'instant' }); }
      (v ? end : start).focus({ preventScroll: true });
    }
    start.hidden = false;
    on(start, 'click', function () { set(true); });
    on(end, 'click', function () { set(false); });
    on(document, 'keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('ei-focus')) { set(false); }
    });
    return function () { document.body.classList.remove('ei-focus'); };
  }

  function fixedFigure(fig, on) {
    var svg = fig.querySelector('svg');
    var regions = JSON.parse(fig.dataset.regions);
    var h = document.getElementById(fig.dataset.table);
    var node = h && h.nextElementSibling;
    while (node && !node.matches('table') && !node.querySelector('table')) { node = node.nextElementSibling; }
    if (!node) { return; }
    svg.querySelectorAll('.ei-ring').forEach(function (g) { g.remove(); });
    var layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    layer.setAttribute('class', 'ei-ring');
    svg.appendChild(layer);
    var wide = window.matchMedia('(min-width: 76.25em)');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var active = null;
    var picked = false; // 行を押した直後は、表の動きで選び直さない

    var rows = [];
    node.querySelectorAll('tbody tr').forEach(function (tr) {
      var sym = tr.cells[1].textContent.trim();
      var key = Object.keys(regions).find(function (k) { return sym.indexOf(k) === 0; });
      if (key) { rows.push({ tr: tr, boxes: regions[key] }); }
    });

    function show(row) {
      if (row === active) { return; }
      active = row;
      layer.textContent = '';
      rows.forEach(function (r) { r.tr.classList.toggle('ei-hit', r === row); });
      if (!row) { return; }
      row.boxes.forEach(function (b) {
        var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        ['x', 'y', 'width', 'height'].forEach(function (k, i) { r.setAttribute(k, b[i]); });
        r.setAttribute('rx', 7);
        layer.appendChild(r);
      });
      var scale = svg.getBoundingClientRect().height / svg.viewBox.baseVal.height;
      var b = row.boxes[0];
      fig.scrollTo({ top: (b[1] + b[3] / 2) * scale - fig.clientHeight / 2, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    function sync() {
      if (!wide.matches) { show(null); return; }
      if (picked) { return; }
      var line = window.innerHeight * 0.45;
      var hit = rows.find(function (r) {
        var q = r.tr.getBoundingClientRect();
        return q.top <= line && q.bottom > line;
      });
      show(hit || null);
    }
    rows.forEach(function (r) {
      on(r.tr, 'click', function (e) {
        if (!wide.matches || e.target.closest('a')) { return; }
        picked = true;
        show(r);
      });
    });
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (t) {
      on(window, t, function () { picked = false; }, { passive: true });
    });
    on(window, 'scroll', sync, { passive: true });
    on(wide, 'change', sync);
    sync();
  }

  function steps(page, on) {
    var all = [];
    function paint() {
      all.forEach(function (b, i) { b.setAttribute('aria-pressed', String(!!mark && mark.n === i)); });
    }
    page.querySelectorAll('.ei-step, .ei-step-note').forEach(function (x) { x.remove(); });
    page.querySelectorAll('.ei-s > ol').forEach(function (ol) {
      var n = ol.start || 1;
      if (!all.length) { ol.before(el('p', 'ei-step-note', '番号を押すと「今ここ」の印が付きます（ページ全体で1か所だけ）。印はページを離れると消えます。作業の記録にはなりません。')); }
      ol.classList.add('is-ready');
      Array.prototype.forEach.call(ol.children, function (li, i) {
        var b = el('button', 'ei-step', String(n + i));
        b.type = 'button';
        b.setAttribute('aria-label', '手順 ' + (n + i) + ' に「今ここ」の印を付ける');
        li.prepend(b);
        var at = all.push(b) - 1;
        on(b, 'click', function () {
          mark = mark && mark.n === at ? null : { path: location.pathname, n: at };
          paint();
        });
      });
    });
    paint();
  }

  function init() {
    if (off) { off(); off = null; }
    if (mark && mark.path !== location.pathname) { mark = null; }
    var page = document.querySelector('.ei-page');
    var root = document.querySelector('.ei-bar');
    if (!page || !root) { return; }
    var ctl = new AbortController();
    function on(t, type, fn, opt) { t.addEventListener(type, fn, Object.assign({ signal: ctl.signal }, opt)); }
    var ends = [bar(root, on), focusMode(root, on)];
    var fig = page.querySelector('.ei-fixed');
    if (fig) { fixedFigure(fig, on); }
    if (page.classList.contains('ei-page--procedure')) { steps(page, on); }
    off = function () { ctl.abort(); ends.forEach(function (f) { f(); }); };
  }

  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(init);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
