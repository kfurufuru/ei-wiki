"""記事の種類（page_layout）で本文の見せ方を変える MkDocs hook。

mkdocs.yml の `hooks:` から読まれる。frontmatter に `page_layout` を書いたページだけに効き、
書いていないページの HTML は 1 文字も変えない。

frontmatter:
  page_layout: figure | procedure | reading
  page_layout_labels:        # 上の目次バーに出す短い名前（見出しの全文: 短い名前）
    単線結線図の読み方（…）: 単線結線図
  page_layout_figure:        # figure 型だけ。左に固定する図
    id: fig-sld              # <figure id="...">
    size: [360, 1106]        # SVG の viewBox の幅と高さ。図を描き直して変わったら範囲も見直す
    table: kiki-ichiran      # 図と対応させる表の直前の見出し ID
    regions:                 # 表の「記号」列の先頭の語: 図の中の範囲 [[x, y, 幅, 高さ], …]（SVG の座標）
      VCB: [[4, 546, 84, 47]]

見出しや表が変わって対応が外れたら、黙って壊れずにビルドを止める。
"""
import html as html_lib
import json
import re

from mkdocs.exceptions import PluginError

LAYOUTS = ("figure", "procedure", "reading")
META_SLOT = "<!--ei-meta-->"
KEYS = {"page_layout", "page_layout_labels", "page_layout_figure"}
DANGER = re.compile(r'<(?:div|details) class="[^"]*\b(?:danger|warning|failure|error|caution|attention)\b')


def _fail(page, msg):
    raise PluginError(f"page_layout ({page.file.src_uri}): {msg}")


def _plain(fragment):
    return html_lib.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


def _balanced(fragment):
    """節の切り出しが、開いたままの箱をまたいでいないこと。"""
    fragment = re.sub(r"<!--.*?-->", "", fragment, flags=re.S)
    return all(
        len(re.findall(rf"<{t}[\s>]", fragment)) == len(re.findall(rf"</{t}>", fragment))
        for t in ("div", "details", "figure", "table", "ul", "ol", "section", "blockquote")
    )


def _attach_regions(page, section, conf):
    fig_id, table_id, regions, size = conf["id"], conf["table"], conf["regions"], conf["size"]
    fig = re.search(rf'<figure id="{re.escape(fig_id)}".*?</figure>', section, re.S).group(0)
    box = re.search(r'<svg[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"', fig)
    if not box or [float(v) for v in box.groups()] != [float(v) for v in size]:
        _fail(page, f"図 #{fig_id} の viewBox が size {size} と違う。描き直したなら regions も見直す")
    for key, boxes in regions.items():
        if not boxes or not all(
            len(b) == 4 and min(b) >= 0 and b[2] and b[3] and b[0] + b[2] <= size[0] and b[1] + b[3] <= size[1]
            for b in boxes
        ):
            _fail(page, f"regions の {key!r} が [x, y, 幅, 高さ] の形でないか、図の外に出ている")
    m = re.search(rf'id="{re.escape(table_id)}".*?(<table>.*?</table>)', section, re.S)
    if not m:
        _fail(page, f"見出し #{table_id} の後ろに表が無い")
    rows = [re.findall(r"<td[^>]*>(.*?)</td>", r, re.S) for r in re.findall(r"<tr>(.*?)</tr>", m.group(1), re.S)]
    symbols = [_plain(r[1]) for r in rows if len(r) > 1]
    for key in regions:
        if sum(s.startswith(key) for s in symbols) != 1:
            _fail(page, f"regions の {key!r} が、表の「記号」列のちょうど 1 行に当たらない")
    missing = [s for s in symbols if not any(s.startswith(k) for k in regions)]
    if missing:
        _fail(page, f"図の範囲が無い行がある: {missing}")
    data = html_lib.escape(json.dumps(regions, ensure_ascii=False), quote=True)
    return section.replace(
        f'<figure id="{fig_id}"',
        f'<figure id="{fig_id}" class="ei-fixed" tabindex="0" data-table="{table_id}" data-regions="{data}"', 1)


def on_page_content(html, page, config, files):
    used = {k for k in page.meta if str(k).startswith("page_layout")}
    if not used:
        return html
    if used - KEYS:
        _fail(page, f"知らない項目がある: {sorted(used - KEYS)}")
    layout = page.meta.get("page_layout")
    if layout not in LAYOUTS:
        _fail(page, f"{layout!r} は使えない。{LAYOUTS} のどれかにする")

    head, *sections = re.split(r"(?=<h2[\s>])", html)
    if len(sections) < 2 or not all(_balanced(s) for s in [head, *sections]):
        _fail(page, "## の見出しで節に分けられない（箱の中に ## がある可能性）")

    # 上の目次バー
    labels = dict(page.meta.get("page_layout_labels") or {})
    bar = []
    for s in sections:
        m = re.match(r'<h2\b[^>]*?\bid="([^"]+)"[^>]*>(.*?)</h2>', s, re.S)
        if not m:
            _fail(page, "## の見出しに ID が無い")
        title = _plain(re.sub(r'<a class="headerlink".*?</a>', "", m.group(2), flags=re.S))
        sub = [{"id": i, "title": _plain(re.sub(r'<a class="headerlink".*?</a>', "", t, flags=re.S))}
               for i, t in re.findall(r'<h3\b[^>]*?\bid="([^"]+)"[^>]*>(.*?)</h3>', s, re.S)]
        if title.startswith("根拠"):
            sub = []  # 照合や是正の記録は、学ぶときに選ばないので目次に出さない（本文には残る）
        bar.append({"id": m.group(1), "title": title, "label": labels.pop(title, title), "sub": sub})
    if labels:
        _fail(page, f"page_layout_labels に、本文に無い見出しがある: {list(labels)}")
    page.meta["ei_bar"] = bar

    # 題名の扉（H1 と「30秒まとめ」）
    if not bar[0]["title"].startswith("30秒"):
        _fail(page, "最初の ## が「30秒まとめ」ではない")
    if DANGER.search(head + sections[0]):
        _fail(page, "題名の下か30秒まとめに危険・注意の箱がある（扉に入れると目立たなくなるので本文へ出す）")
    out = [f'<div class="ei-hero"><div class="ei-hero__title">{META_SLOT}{head}</div>'
           f'<div class="ei-hero__lead">{sections[0]}</div></div>']

    conf = page.meta.get("page_layout_figure")
    if (layout == "figure") != bool(conf):
        _fail(page, "page_layout_figure は figure 型だけに、必ず書く")
    split = 0
    for s in sections[1:]:
        cls = "ei-s"
        if conf and f'<figure id="{conf["id"]}"' in s:
            s, cls, split = _attach_regions(page, s, conf), "ei-s ei-split", split + 1
        out.append(f'<section class="{cls}">{s}</section>')
    if conf and split != 1:
        _fail(page, f'図 #{conf["id"]} を含む節が {split} 個ある（1 個にする）')
    return f'<div class="ei-page ei-page--{layout}">' + "\n".join(out) + "</div>"
