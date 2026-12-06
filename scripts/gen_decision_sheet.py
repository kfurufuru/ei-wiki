"""設計標準書（ひな形）の【要記入】を全件取り出し、工場で値を埋める「決定シート」(xlsx) を作る。

使い方:
    python scripts/gen_decision_sheet.py <出力先.xlsx>     # 作る
    python scripts/gen_decision_sheet.py --check            # 取り出し漏れの検査だけ（xlsx は作らない）

- 出力する xlsx には社内の値を入れない（公開ページから取り出した空欄の表）。社内の値を書き込んだ
  xlsx は repo に入れない。
- 取り出し漏れの検査: 取り出した行の【要記入】の数を、別の数え方（全件 − 表の見出し行 − 説明の節）
  と突き合わせ、合わなければ exit 1 で止まる。見出しにだけ【要記入】がある表の行を取りこぼした
  誤り（2026-12-06、200 行を取りこぼし、240 行 → 440 行に修正）を再発させないための検査。
- 標準ライブラリだけで動く（openpyxl 不要）。
"""
import io, re, glob, os, sys, zipfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', '04-sekkei')
if len(sys.argv) != 2:
    sys.exit(__doc__)
CHECK_ONLY = sys.argv[1] == '--check'
OUT = None if CHECK_ONLY else sys.argv[1]
EXCLUDED_H2 = ('30秒まとめ', '根拠', '関連ページ')
BASE = 'https://kfurufuru.github.io/ei-wiki/04-sekkei/'

PAGES = [
    ('design-standard.md', '全体'),
    ('design-standard-common.md', '共通編 1〜4章'),
    ('design-standard-power.md', '電気編 5〜6章'),
    ('design-standard-equipment.md', '電気編 7〜9章'),
    ('design-standard-instrument.md', '計装編 10〜11章'),
    ('design-standard-control.md', '計装編 12〜14章'),
    ('design-standard-exproof-earthing.md', '共通技術編 15〜16章'),
    ('design-standard-cable.md', '共通技術編 17章'),
    ('design-standard-ot-operation.md', '運用編 18〜20章'),
]

# 節番号 -> 決める順（design-standard.md「値を決める順番（案）」）
ORDER = [
    (r'^1\.1$', 1), (r'^1\.3$', 2), (r'^5\.', 3), (r'^8\.3$', 3),
    (r'^15\.', 4), (r'^10\.3$', 5), (r'^20\.4$', 5), (r'^4\.', 6),
    (r'^17\.2$', 7), (r'^8\.5$', 7),
    (r'^7\.6$', 8), (r'^12\.6$', 8), (r'^14\.8$', 8), (r'^17\.5$', 8),
    (r'^8\.6$', 9), (r'^20\.3$', 9), (r'^13\.4$', 10),
]

def clean(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    s = s.replace('**', '').replace('`', '')
    s = re.sub(r'^\s*(- \[[ x]\] |- |\d+\. )', '', s)
    return s.strip()

rows = []
for fn, hen in PAGES:
    L = io.open(os.path.join(SRC, fn), encoding='utf-8').read().splitlines()
    h2 = h3 = ''
    sec = ''
    header = None
    in_code = False
    for line in L:
        if line.startswith('```'):
            in_code = not in_code
        if in_code:
            continue
        m = re.match(r'^(#{2,4})\s+(.*)', line)
        if m:
            lvl, title = len(m.group(1)), m.group(2).strip()
            if lvl == 2: h2, h3 = title, ''
            else: h3 = title
            mm = re.match(r'^(\d+(?:\.\d+)?)\s', title)
            if mm: sec = mm.group(1)
            elif lvl == 2: sec = ''
            header = None
            continue
        if line.startswith('|'):
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            if all(re.fullmatch(r':?-{2,}:?', c) for c in cells if c):
                continue
            if header is None:
                header = cells
                hdr_yoki = '要記入' in line
                continue  # 見出し行そのものは項目ではない
            if '要記入' not in line and not hdr_yoki:
                continue
            ctx = ' ／ '.join(f'{header[i] if header and i < len(header) else ""}: {clean(c)}'
                              for i, c in enumerate(cells) if c)
            kind = '表のマス'
        else:
            header = None if not line.strip() else header
            if '要記入' not in line:
                continue
            if 'ひな形で、【要記入】の値を決めるまで' in line: continue
            if re.search(r'【要記入】(のまま|ではありません|は、9ページで|398|を全件|を埋める)', line): continue
            if 'このひな形では【要記入】としています' in line or '本文で【要記入】と書く' in line: continue
            ctx = clean(line)
            kind = '文中'
        if fn == 'design-standard.md' or h2 in EXCLUDED_H2:
            continue
        hints = re.findall(r'【要記入[：:]([^】]*)】', line)
        n = max(1, line.count('【要記入'))
        if kind == '表のマス' and '要記入' not in line:
            kind = '表の行（見出しが要記入）'
        prio = ''
        for pat, o in ORDER:
            if sec and re.match(pat, sec):
                prio = o; break
        rows.append([hen, sec, h3 or h2, ctx, ' ／ '.join(hints), kind, n, prio, BASE + fn[:-3] + '/'])

# ---- 取り出し漏れの検査（取り出し処理とは別の数え方で突き合わせる） ----
def independent_count():
    total = 0
    for fn, _ in PAGES:
        if fn == 'design-standard.md':
            continue
        h2, header, code = '', None, False
        for l in io.open(os.path.join(SRC, fn), encoding='utf-8').read().splitlines():
            if l.startswith('```'):
                code = not code
            if code:
                continue
            m = re.match(r'^##\s+(.*)', l)
            if m:
                h2 = m.group(1).strip()
            if not l.startswith('|'):
                header = None
            c = l.count('【要記入')
            if l.startswith('|') and header is None:
                header = l      # 表の見出し行は項目ではない
                continue
            if c and h2 not in EXCLUDED_H2:
                total += c
    return total

inline = sum(r[6] for r in rows if r[5] != '表の行（見出しが要記入）')
expected = independent_count()
header_rows = sum(1 for r in rows if r[5] == '表の行（見出しが要記入）')
print(f'rows={len(rows)} inline_marks={inline} expected_marks={expected} header_yoki_rows={header_rows}')
if inline != expected:
    sys.exit(f'NG: 取り出した【要記入】{inline} か所が、別の数え方の {expected} か所と合わない。取り出し処理を直すこと。')
if header_rows == 0:
    sys.exit('NG: 見出しにだけ【要記入】がある表の行が 0 行。取りこぼしの疑い。')
if CHECK_ONLY:
    print('OK')
    sys.exit(0)

# ---- xlsx writer (stdlib only) ----
def col(i):
    s = ''
    i += 1
    while i:
        i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s

def sheet_xml(data, widths, header_rows=1, filt=True):
    out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
           '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">']
    if header_rows:
        out.append(f'<sheetViews><sheetView workbookViewId="0"><pane ySplit="{header_rows}" topLeftCell="A{header_rows+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>')
    out.append('<cols>' + ''.join(f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>' for i, w in enumerate(widths)) + '</cols>')
    out.append('<sheetData>')
    for r, row in enumerate(data, 1):
        out.append(f'<row r="{r}">')
        for c, v in enumerate(row):
            ref = f'{col(c)}{r}'
            st = 1 if r <= header_rows else (3 if (isinstance(v, str) and v == '') and c >= len(row) else 2)
            if isinstance(v, (int, float)) and v != '':
                out.append(f'<c r="{ref}" s="{st}"><v>{v}</v></c>')
            else:
                out.append(f'<c r="{ref}" s="{st}" t="inlineStr"><is><t xml:space="preserve">{escape(str(v))}</t></is></c>')
        out.append('</row>')
    out.append('</sheetData>')
    if filt and data:
        out.append(f'<autoFilter ref="A{header_rows}:{col(len(data[header_rows-1])-1)}{len(data)}"/>')
    out.append('</worksheet>')
    return '\n'.join(out)

H = ['No', '決める順', '編', '節', '見出し', '決める事項（本文の文脈）', '本文のヒント', '種類', '箇所数',
     '決定値', '決定者', '決定日', '根拠・合意した部門', 'Wiki のページ']
data = [H]
rows.sort(key=lambda r: (r[7] if r[7] != '' else 99))
for i, r in enumerate(rows, 1):
    hen, sec, head, ctx, hint, kind, n, prio, url = r
    data.append([i, prio if prio != '' else 'その他', hen, sec, head, ctx, hint, kind, n, '', '', '', '', url])

guide = [
    ['工場 電気計装設計標準書 — 決定シート'],
    [''],
    ['このシートの目的', '電気計装Wiki の設計標準書（ひな形）の【要記入】を全件並べた表です。社内で値を決めて埋めると、ひな形が工場の標準書になります。'],
    ['取り出し元', 'kfurufuru/ei-wiki の docs/04-sekkei/design-standard*.md（9ページ）。取り出した日: ' + __import__('datetime').date.today().isoformat()],
    ['行の数', f'{len(rows)} 行。本文の【要記入】に加え、見出しに【要記入】がある表（「社内で決める事項【要記入】」の列など）は各行を1件にしています。1行に【要記入】が2つ以上あるものは「箇所数」に数を書いています。各ページの「30秒まとめ」「根拠」「関連ページ」と全体ページは説明文なので入れていません。'],
    [''],
    ['使い方', '1. 「決める順」1〜10 の行を先に決めます。1〜6 は方針、7〜10 は複数の章に出る数値です。'],
    ['', '2. 1〜10 を決めたら、「その他」の行を章ごとに埋めます。選定表のマス（種類＝表のマス）は、1〜6 の方針でまとめて埋まるものが多くあります。'],
    ['', '3. 決めたら「決定値」「決定者」「決定日」「根拠・合意した部門」を書きます。空欄の行が残っている章は、まだ標準として使えません。'],
    ['', '4. 決定値は、会社の標準書（社内の文書）に書き写します。公開の Wiki には書き戻しません。Wiki は公開されているので、社内の値を書くと外に出ます。'],
    [''],
    ['書いてはいけないこと', '法令で決まる値（接地抵抗、地絡時の遮断時間、照度の下限など）は【要記入】ではありません。各章の「法令上の必須要件」の値より緩い値は決められません。'],
    ['', '電圧降下の初期値 2 %（17.2）は内線規程の値として引用される値で、原本は未照合です。採用する前に内線規程の本体で確かめてください。'],
    [''],
    ['発効の条件（案）', '各章の【要記入】が全部埋まり、1.3 の承認者が承認した章から適用します。適用を始めた日と版を「文書管理」シートに書きます。'],
]
docctl = [
    ['項目', '記入欄', '説明'],
    ['文書番号', '', '社内の文書番号の体系で付けます'],
    ['版', '', '初版は 1.0 など'],
    ['制定日', '', ''],
    ['適用開始日', '', '章ごとに適用を始めるときは、下の「章ごとの適用」に書きます'],
    ['制定・改訂の承認者', '', '1.3 で決めた承認者'],
    ['所管部門', '', '改訂の窓口になる部門'],
    ['見直しの周期', '', '例: 毎年、法令改正時'],
    [''],
    ['章', '適用開始日', '承認者', '版', '備考'],
] + [[f'{c}章', '', '', '', ''] for c in range(1, 21)]
dev = [
    ['逸脱申請（1.3 の手順で使う様式の案）', ''],
    ['項目', '記入欄'],
    ['申請番号', ''], ['申請日', ''], ['案件名・設備', ''], ['申請者', ''],
    ['逸脱する標準書の章・節', ''], ['標準の規定', ''], ['今回の仕様', ''],
    ['逸脱の理由', ''], ['法令の必須要件に触れないことの確認', ''],
    ['安全・保全・費用への影響', ''], ['代わりの対策', ''],
    ['MOC（変更管理）の番号', '逸脱の承認と MOC を二重に回さないよう、関係を書きます'],
    ['承認者・承認日', ''], ['標準書の改訂候補にするか', '同じ逸脱が繰り返し出たら改訂候補にします'],
]
rev = [['版', '日付', '改訂した章', '改訂の内容', '承認者']] + [['', '', '', '', '']] * 3

sheets = [
    ('使い方', sheet_xml(guide, [22, 120], header_rows=0, filt=False)),
    ('決定シート', sheet_xml(data, [5, 8, 16, 6, 24, 70, 28, 9, 6, 20, 12, 11, 22, 40])),
    ('文書管理', sheet_xml(docctl, [22, 18, 30, 8, 30], filt=False)),
    ('逸脱申請', sheet_xml(dev, [36, 70], header_rows=2, filt=False)),
    ('改訂履歴', sheet_xml(rev, [8, 12, 16, 60, 14], filt=False)),
]
styles = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="10"/><name val="Meiryo UI"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Meiryo UI"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F5597"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="4"><xf/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf/></cellXfs>
</styleSheet>'''
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
                + ''.join(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(1, len(sheets)+1)) + '</Types>')
    z.writestr('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    z.writestr('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
                + ''.join(f'<sheet name="{n}" sheetId="{i}" r:id="rId{i}"/>' for i, (n, _) in enumerate(sheets, 1))
                + '</sheets>' + f'<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="1" hidden="1">\'決定シート\'!$A$1:$N${len(data)}</definedName></definedNames></workbook>')
    z.writestr('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                + ''.join(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1, len(sheets)+1))
                + f'<Relationship Id="rId{len(sheets)+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    z.writestr('xl/styles.xml', styles)
    for i, (_, x) in enumerate(sheets, 1):
        z.writestr(f'xl/worksheets/sheet{i}.xml', x)

from collections import Counter
print('by_order=' + str(sorted(Counter(str(r[7]) for r in rows).items())))
print('written: ' + OUT)
