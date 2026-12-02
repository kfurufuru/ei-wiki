/*
 * a11y-fixups.js — Material テーマ既定の軽微なアクセシビリティ欠落を補修する。
 * axe-core 検出: aria-dialog-name / aria-progressbar-name / region / landmark-unique。
 * instant navigation 後も document$ で再適用する。
 */
(function () {
  'use strict';

  function fix() {
    // 1. サイト内検索ダイアログに accessible name を付与
    var search = document.querySelector('[data-md-component="search"]');
    if (search && !search.getAttribute('aria-label')) {
      search.setAttribute('aria-label', 'サイト内検索');
    }
    var searchBox = document.querySelector('.md-search');
    if (searchBox && !searchBox.getAttribute('aria-label')) {
      searchBox.setAttribute('aria-label', 'サイト内検索');
    }

    // 2. instant-loading のプログレスバーは装飾。a11y ツリーから除外し
    //    aria-progressbar-name / region 警告を解消
    document.querySelectorAll('.md-progress').forEach(function (p) {
      p.setAttribute('aria-hidden', 'true');
    });

    // 3a. セクション nav は aria-labelledby がアイコンのみの <label> を指し
    //     アクセシブル名が空になる（navigation.indexes の仕様）。nav 直下の
    //     .md-nav__title のテキストで明示的に命名する。
    document.querySelectorAll('nav.md-nav[aria-labelledby]').forEach(function (nav) {
      var title = nav.querySelector(':scope > .md-nav__title');
      var name = title ? title.textContent.trim() : '';
      if (name) { nav.setAttribute('aria-label', name); }
    });

    // 3b. landmark-unique: 同名の <nav> が残る場合、2 個目以降に連番を付け一意化。
    var nameCount = {};
    document.querySelectorAll('nav').forEach(function (n) {
      var name = n.getAttribute('aria-label');
      if (!name) {
        var lb = n.getAttribute('aria-labelledby');
        if (lb) {
          var el = document.getElementById(lb);
          name = el ? el.textContent.trim() : '';
        }
      }
      if (!name) { return; }
      if (nameCount[name] === undefined) {
        nameCount[name] = 1;
      } else {
        nameCount[name] += 1;
        n.setAttribute('aria-label', name + ' （' + nameCount[name] + '）');
      }
    });
  }

  // 4. theme-color（スマホのアドレスバー色）の補修。
  //    Material はヘッダの computed background-color から数字を拾って 16 進にするが、
  //    ui-polish.css がヘッダ色を color-mix() で作るため computed が
  //    "color(srgb 0 0.36 0.34)" になり、"#00008dca0051e5b" という無効値が入る
  //    （2026-12-02 実測）。canvas で sRGB 8bit に解決して入れ直す。
  function toHex(color) {
    try {
      var c = document.createElement('canvas');
      c.width = c.height = 1;
      var ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#000';
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      var d = ctx.getImageData(0, 0, 1, 1).data;
      return '#' + [d[0], d[1], d[2]].map(function (n) {
        return (n < 16 ? '0' : '') + n.toString(16);
      }).join('');
    } catch (e) {
      return null;
    }
  }

  function fixThemeColor() {
    var header = document.querySelector('.md-header');
    if (!header) { return; }
    var hex = toHex(getComputedStyle(header).backgroundColor);
    if (!hex) { return; }
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      if (m.getAttribute('content') !== hex) { m.setAttribute('content', hex); }
    });
  }

  function watchThemeColor() {
    fixThemeColor();
    if (typeof MutationObserver === 'undefined') { return; }
    // Material が後から書き戻す（配色切替・ページ遷移）たびに直す。
    // 値が同じなら setAttribute しないので監視は自分の書き込みで回り続けない。
    new MutationObserver(fixThemeColor).observe(document.head, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['content']
    });
    if (document.body) {
      new MutationObserver(fixThemeColor).observe(document.body, {
        attributes: true,
        attributeFilter: ['data-md-color-scheme', 'data-md-color-primary']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchThemeColor);
  } else {
    watchThemeColor();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fix);
  } else {
    fix();
  }

  // Material の instant navigation 後にも再適用
  if (window.document$ && typeof window.document$.subscribe === 'function') {
    try { window.document$.subscribe(fix); } catch (e) { /* noop */ }
  }
})();
