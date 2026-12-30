"""記事の種類（page_layout）で本文の見せ方を変える MkDocs hook。

mkdocs.yml の `hooks:` から読まれる。最初の ## が「30秒まとめ」の記事は、何も書かなくても reading になる。
索引（index.md）と、「30秒まとめ」の無いページ（用語集・計算ツールなど）の HTML は 1 文字も変えない。

frontmatter（自動で決まるものと変えたいときだけ書く）:
  page_layout: figure | procedure | reading | none   # none は元の見た目のまま
    procedure は、本文の番号つきの列がすべて「順に行う手順」のページだけに書く（番号に「今ここ」の印が付くため）
  page_layout_labels:        # 上の目次バーに出す短い名前（見出しの全文: 短い名前）
    単線結線図の読み方（…）: 単線結線図
  page_layout_figure:        # figure 型だけ。左に固定する図
    id: fig-sld              # <figure id="...">
    size: [360, 1106]        # SVG の viewBox の幅と高さ。図を描き直して変わったら範囲も見直す
    table: kiki-ichiran      # 図と対応させる表の直前の見出し ID
    regions:                 # 表の「記号」列の先頭の語: 図の中の範囲 [[x, y, 幅, 高さ], …]（SVG の座標）
      VCB: [[4, 546, 84, 47]]

題名の扉に入れるのは、まとめの短い文だけ。危険・注意の箱、箇条書き、表、長いまとめは、元の順のまま本文に置く。

frontmatter に書いた指定が見出しや表と合わなくなったら、黙って壊れずにビルドを止める。
自動の記事が節に分けられないときは、元の見た目のまま出し、ビルドの記録に残す。
"""
import html as html_lib
import json
import logging
import re
from html.parser import HTMLParser

from mkdocs.exceptions import PluginError

log = logging.getLogger("mkdocs.hooks.layout")
LAYOUTS = ("figure", "procedure", "reading")
LEAD_MAX = 230  # 扉に入れるまとめの字数の上限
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


class _Blocks(HTMLParser):
    """いちばん外側の要素を (タグ, HTML) の列にする。"""
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

    def __init__(self, fragment):
        super().__init__(convert_charrefs=False)
        self.src, self.out, self.depth, self.tag, self.start = fragment, [], 0, "", 0
        self.lines = [0]
        for m in re.finditer("\n", fragment):
            self.lines.append(m.end())
        self.feed(fragment)

    def _pos(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if not self.depth:
            self.tag, self.start = tag, self._pos()
        if tag not in self.VOID:
            self.depth += 1
        elif not self.depth:
            self.out.append((tag, self.src[self.start:self._pos() + len(self.get_starttag_text())]))

    def handle_startendtag(self, tag, attrs):
        if not self.depth:
            self.out.append((tag, self.get_starttag_text()))

    def handle_endtag(self, tag):
        self.depth -= 1
        if self.depth < 0:  # 開いていない閉じタグ。取りこぼしとして _blocks が見つける
            self.depth = 0
        elif not self.depth:
            self.out.append((self.tag, self.src[self.start:self.src.index(">", self._pos()) + 1]))


def _bare(fragment):
    return re.sub(r"<hr\b[^>]*>|\s", "", fragment)


def _blocks(fragment):
    """いちばん外側の要素の列（区切り線は除く）。1 文字でも取りこぼすなら None。"""
    out = [b for b in _Blocks(fragment).out if b[0] != "hr"]
    return out if _bare("".join(b for _, b in out)) == _bare(fragment) else None


def _split_lead(head, lead):
    """題名の部分と最初の節を (扉の左, 扉の右, 本文に置く残り) に分ける。残りは元の順のまま。"""
    cut = head.index("</h1>") + len("</h1>")
    h1, extra = head[:cut], _blocks(head[cut:])
    if extra is None or any(tag != "p" for tag, _ in extra) or DANGER.search(head):
        return h1, "", [head[cut:], lead]  # 題名の直後に危険の箱など: まとめより先に読ませる
    h1 += "".join(b for _, b in extra)
    blocks = _blocks(lead)
    if not blocks:
        return h1, "", [lead]
    n = 1
    while n < len(blocks) and blocks[n][0] == "p":
        n += 1
    door, rest = "".join(b for _, b in blocks[:n]), blocks[n:]
    if n == 1 or len(_plain(door)) > LEAD_MAX or re.search(r"<(?:div|details|table|pre|ul|ol)\b", door):
        return h1, "", [lead]
    if rest and not rest[0][1].startswith('<div class="admonition'):
        return h1, "", [lead]
    return h1, door, ["".join(b for _, b in rest)] if rest else []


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
    first = re.search(r"<h2[\s>].*?</h2>", html, re.S)
    if page.meta.get("page_layout") == "none" or (not used and (
            page.file.name == "index" or not first or "30秒" not in _plain(first.group(0)))):
        return html
    if used - KEYS:
        _fail(page, f"知らない項目がある: {sorted(used - KEYS)}")
    layout = page.meta.get("page_layout", "reading")
    if layout not in LAYOUTS:
        _fail(page, f"{layout!r} は使えない。{LAYOUTS} のどれかにする")

    head, *sections = re.split(r"(?=<h2[\s>])", html)
    if len(sections) < 2 or "</h1>" not in head or not all(_balanced(s) for s in [head, *sections]) or (
            not used and not all(re.match(r'<h2\b[^>]*\bid="', s) for s in sections)):
        if not used:
            log.info("page_layout (%s): 節に分けられないので、元の見た目のまま出す", page.file.src_uri)
            return html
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
        bar.append({"id": m.group(1), "title": title, "label": labels.pop(title, "根拠" if title.startswith("根拠") else title), "sub": sub})
    if labels:
        _fail(page, f"page_layout_labels に、本文に無い見出しがある: {list(labels)}")
    page.meta["ei_bar"] = bar

    # 題名の扉（H1 と「30秒まとめ」）
    if "30秒" not in bar[0]["title"]:
        _fail(page, "最初の ## が「30秒まとめ」ではない")
    title, lead, rest = _split_lead(head, sections[0])
    if lead:
        out = [f'<div class="ei-hero"><div class="ei-hero__title">{META_SLOT}{title}</div>'
               f'<div class="ei-hero__lead">{lead}</div></div>']
    else:
        out = [f'<div class="ei-hero ei-hero--title"><div class="ei-hero__title">{META_SLOT}{title}</div></div>']
    out += [f'<section class="ei-s">{s}</section>' for s in rest]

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
